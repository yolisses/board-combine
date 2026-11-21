import { t } from './i18n';
import { DesignPortalEvents } from './preview/DesignPortalEvents';

const ALLOW_OVER_LIMIT_KEY = 'board-combine.allow-over-limit';
const PREVIEW_BEFORE_RUN_KEY = 'board-combine.preview-before-run';

export function getAllowOverLimit(): boolean {
	return readBooleanOption(ALLOW_OVER_LIMIT_KEY);
}

export function getPreviewBeforeRun(): boolean {
	return readBooleanOption(PREVIEW_BEFORE_RUN_KEY);
}

function readBooleanOption(key: string): boolean {
	const value: unknown = eda.sys_Storage.getExtensionUserConfig(key);
	if (value === undefined) {
		return false;
	}
	if (typeof value !== 'boolean') {
		throw new TypeError(t('Saved Board Combine options are invalid.'));
	}
	return value;
}

export function openOptions(): void {
	let allowOverLimit = false;
	let previewBeforeRun = false;
	try {
		allowOverLimit = getAllowOverLimit();
	}
	catch (error) {
		showReadError(error);
	}
	try {
		previewBeforeRun = getPreviewBeforeRun();
	}
	catch (error) {
		showReadError(error);
	}

	const portal = eda.sys_Dialog.createDesignPortal();
	const events = new DesignPortalEvents();
	const prefix = `board-combine-options-${crypto.randomUUID()}`;
	const handles: string[] = [];
	let settled = false;
	let saving = false;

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

	const close = () => {
		if (settled) {
			return;
		}
		settled = true;
		try {
			cleanup();
		}
		catch (error) {
			showPortalError('Could not close Board Combine options.', error);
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

	const save = async () => {
		if (saving || settled) {
			return;
		}
		saving = true;
		try {
			const limitSaved = await eda.sys_Storage.setExtensionUserConfig(
				ALLOW_OVER_LIMIT_KEY,
				allowOverLimit,
			);
			const previewSaved = await eda.sys_Storage.setExtensionUserConfig(
				PREVIEW_BEFORE_RUN_KEY,
				previewBeforeRun,
			);
			if (!limitSaved || !previewSaved) {
				throw new Error(t('EasyEDA Pro did not save the setting.'));
			}
			close();
			eda.sys_Message.showToastMessage(
				t('Options saved.'),
				ESYS_ToastMessageType.SUCCESS,
			);
		}
		catch (error) {
			showSaveError(error);
		}
		finally {
			saving = false;
		}
	};

	try {
		createComponent(
			'dialog',
			'Dialog',
			{
				title: t('Board Combine Options'),
				width: 560,
				height: 340,
				modal: true,
				...events.register('onClose', close),
			},
		);
		createComponent(
			'content',
			'Flex',
			{ direction: 'column', gap: 12, padding: [16], width: '100%' },
			'dialog',
		);
		createComponent(
			'over-limit-option',
			'CheckBox',
			{
				checked: allowOverLimit,
				text: t('Allow over-limit best-fit layouts'),
				...events.register('onChange', (value) => {
					if (typeof value === 'boolean') {
						allowOverLimit = value;
					}
				}),
			},
			'content',
		);
		createComponent(
			'preview-option',
			'CheckBox',
			{
				checked: previewBeforeRun,
				text: t('Preview layout before applying'),
				...events.register('onChange', (value) => {
					if (typeof value === 'boolean') {
						previewBeforeRun = value;
					}
				}),
			},
			'content',
		);
		createComponent(
			'preview-description',
			'Text',
			{
				value: t('Preview is off by default. When enabled, Run shows a layout preview before modifying the PCB.'),
				fontSize: 12,
			},
			'content',
		);
		createComponent(
			'actions',
			'Flex',
			{ direction: 'row', alignX: 'center', gap: 12, width: '100%' },
			'content',
		);
		createComponent(
			'cancel-button',
			'Button',
			{
				text: t('Cancel'),
				...events.register('onClick', close),
			},
			'actions',
		);
		createComponent(
			'save-button',
			'Button',
			{
				text: t('Save options'),
				type: 'primary',
				triggerEnter: true,
				...events.register('onClick', () => {
					void save();
				}),
			},
			'actions',
		);
	}
	catch (error) {
		settled = true;
		try {
			cleanup();
		}
		catch (cleanupError) {
			console.error('Failed to clean up Board Combine Options', cleanupError);
		}
		showPortalError('Could not open Board Combine options.', error);
	}
}

function showReadError(error: unknown): void {
	const detail = error instanceof Error ? error.message : String(error);
	console.error('Failed to read Board Combine options', error);
	eda.sys_Message.showToastMessage(
		`${t('Could not read Board Combine options')}: ${detail}`,
		ESYS_ToastMessageType.ERROR,
	);
}

function showSaveError(error: unknown): void {
	const detail = error instanceof Error ? error.message : String(error);
	console.error('Failed to save Board Combine options', error);
	eda.sys_Message.showToastMessage(
		`${t('Could not save Board Combine options')}: ${detail}`,
		ESYS_ToastMessageType.ERROR,
	);
}

function showPortalError(message: 'Could not close Board Combine options.' | 'Could not open Board Combine options.', error: unknown): void {
	const detail = error instanceof Error ? error.message : String(error);
	console.error(message, error);
	eda.sys_Message.showToastMessage(
		`${t(message)}: ${detail}`,
		ESYS_ToastMessageType.ERROR,
	);
}
