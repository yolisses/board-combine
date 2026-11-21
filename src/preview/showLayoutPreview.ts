import type { Panel } from '../pack/panelizer';
import { t } from '../i18n';
import { milToMm } from '../mmToMil';
import { buildPanelPreviewSvg } from './buildPanelPreviewSvg';

interface PortalEvent {
	data: unknown;
	eventId: string;
}

class DesignPortalEvents {
	private nextId = 0;
	private readonly callbacks = new Map<string, () => void>();

	readonly dispatch = (event: PortalEvent): void => {
		this.callbacks.get(event.eventId)?.();
	};

	register(eventName: string, callback: () => void): Record<string, true> {
		const eventId = String(this.nextId++);
		this.callbacks.set(eventId, callback);
		return { [`__lc_event__${eventName}:${eventId}`]: true };
	}

	clear(): void {
		this.callbacks.clear();
	}
}

export function showLayoutPreview(
	panel: Panel,
	isOverLimit: boolean,
): Promise<boolean> {
	const portal = eda.sys_Dialog.createDesignPortal();
	const events = new DesignPortalEvents();
	const prefix = `board-combine-preview-${crypto.randomUUID()}`;

	return new Promise<boolean>((resolve, reject) => {
		const handles: string[] = [];
		let settled = false;

		const cleanup = () => {
			try {
				for (const handle of handles.reverse()) {
					portal.detachComponent(handle);
				}
			}
			finally {
				events.clear();
			}
		};

		const finish = (approved: boolean) => {
			if (settled) {
				return;
			}
			settled = true;
			try {
				cleanup();
				resolve(approved);
			}
			catch (error) {
				reject(error);
			}
		};

		const createComponent = <T extends keyof ComponentPropsMap>(
			handle: string,
			type: T,
			props: ComponentPropsMap[T],
			parent?: string,
		) => {
			const componentHandle = `${prefix}-${handle}`;
			portal.createComponent(
				componentHandle,
				type,
				props,
				events.dispatch,
				parent ? `${prefix}-${parent}` : undefined,
			);
			handles.push(componentHandle);
		};

		try {
			createComponent(
				'dialog',
				'Dialog',
				{
					title: t('Layout preview'),
					width: 760,
					height: 600,
					modal: true,
					resizeY: true,
					...events.register('onClose', () => finish(false)),
				},
			);
			createComponent(
				'preview-content',
				'Flex',
				{ direction: 'column', gap: 8, padding: [12] },
				'dialog',
			);
			createComponent(
				'panel-size',
				'Text',
				{
					value: t(
						// EasyEDA's translation API uses ${1}-style substitution tokens.
						// eslint-disable-next-line no-template-curly-in-string
						'Panel preview: \${1} x \${2} mm',
						milToMm(panel.width).toFixed(1),
						milToMm(panel.height).toFixed(1),
					),
					fontSize: 14,
				},
				'preview-content',
			);
			if (isOverLimit) {
				createComponent(
					'over-limit-warning',
					'Text',
					{
						value: t('This layout exceeds the configured 100 x 100 mm limit.'),
						color: '#b91c1c',
					},
					'preview-content',
				);
			}
			createComponent(
				'layout-image',
				'Image',
				{
					src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildPanelPreviewSvg(panel))}`,
					title: t('Panel layout preview'),
				},
				'preview-content',
			);
			createComponent(
				'preview-note',
				'Text',
				{
					value: t('Each board is shown as a rectangle; irregular outline shapes are not represented. R marks a 90-degree rotation.'),
					fontSize: 12,
				},
				'preview-content',
			);
			createComponent(
				'preview-actions',
				'Flex',
				{ direction: 'row', alignX: 'end', gap: 8 },
				'preview-content',
			);
			createComponent(
				'cancel-button',
				'Button',
				{
					text: t('Cancel'),
					...events.register('onClick', () => finish(false)),
				},
				'preview-actions',
			);
			createComponent(
				'apply-button',
				'Button',
				{
					text: t('Apply layout'),
					type: 'primary',
					triggerEnter: true,
					...events.register('onClick', () => finish(true)),
				},
				'preview-actions',
			);
		}
		catch (error) {
			settled = true;
			try {
				cleanup();
			}
			catch (cleanupError) {
				reject(cleanupError);
				return;
			}
			reject(error);
		}
	});
}
