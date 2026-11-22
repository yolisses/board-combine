import type { Panel } from '../pack/panelizer.js';
import { t } from '../i18n';
import { milToMm } from '../mmToMil';
import { getCutLineMode } from '../optionsMenu/packingSettings';
import { getPanelDimensions } from '../pack/panelizer.js';
import { buildPanelPreviewSvg } from './buildPanelPreviewSvg';
import { DesignPortalEvents } from './DesignPortalEvents';

export function showLayoutPreview(
	panel: Panel,
	isOverLimit: boolean,
	maxWidth: number,
	maxHeight: number,
): Promise<boolean> {
	const portal = eda.sys_Dialog.createDesignPortal();
	const events = new DesignPortalEvents();
	const prefix = `board-combine-preview-${crypto.randomUUID()}`;

	return new Promise<boolean>((resolve, reject) => {
		const handles: string[] = [];
		let settled = false;
		const { width, height } = getPanelDimensions(panel);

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
					width: 800,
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
					value: `${t('Panel preview')}: ${milToMm(width).toFixed(1)} x ${milToMm(height).toFixed(1)} mm`,
					fontSize: 14,
				},
				'preview-content',
			);
			if (isOverLimit) {
				createComponent(
					'over-limit-warning',
					'Text',
					{
						value: `${t('This layout exceeds the configured panel-size limit.')}: ${milToMm(maxWidth).toFixed(1)} x ${milToMm(maxHeight).toFixed(1)} mm.`,
						color: '#b91c1c',
					},
					'preview-content',
				);
			}
			createComponent(
				'preview-note',
				'Text',
				{
					value: t('Each board is shown as a rectangle; irregular outlines and board rotations are not represented.'),
					fontSize: 12,
				},
				'preview-content',
			);
			createComponent(
				'layout-image',
				'Image',
				{
					src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildPanelPreviewSvg(panel, getCutLineMode()))}`,
					title: t('Panel layout preview'),
				},
				'preview-content',
			);
			createComponent(
				'preview-actions',
				'Flex',
				{ direction: 'row', alignX: 'center', gap: 12, width: '100%' },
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
