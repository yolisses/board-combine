import type { PackingSettingKey } from './packingSettings';
import { t } from '../i18n';
import { createDesignPortalComponents } from '../preview/DesignPortalComponents';
import { DesignPortalEvents } from '../preview/DesignPortalEvents';
import { createOptionsPreview } from './optionsPreview';
import {
	DEFAULT_PACKING_SETTINGS,
	formatPackingSettings,
	getAllowOverLimit,
	PACKING_SETTING_FIELDS,
	parsePackingSettings,
	readPackingSettings,
	saveOptions,
} from './packingSettings';

export async function showOptionsMenu(): Promise<void> {
	let allowOverLimit = false;
	let packingSettings = { ...DEFAULT_PACKING_SETTINGS };
	let packingSettingsValues = formatPackingSettings(packingSettings);
	try {
		allowOverLimit = getAllowOverLimit();
	}
	catch (error) {
		showReadError(error);
	}
	try {
		packingSettings = readPackingSettings();
		packingSettingsValues = formatPackingSettings(packingSettings);
	}
	catch (error) {
		showReadError(error);
	}

	const portal = eda.sys_Dialog.createDesignPortal();
	const events = new DesignPortalEvents();
	const {
		createComponent,
		updateComponent,
		detachComponent,
		cleanup,
	} = createDesignPortalComponents(portal, events);
	let settled = false;
	let saving = false;
	const settingInputEvents = new Map<PackingSettingKey, Record<string, true>>();
	const preview = createOptionsPreview(
		() => packingSettingsValues,
		createComponent,
		detachComponent,
	);

	const getSettingInputProps = (key: PackingSettingKey) => {
		let inputEvents = settingInputEvents.get(key);
		if (!inputEvents) {
			const changeEvent = events.register('onChange', (value) => {
				if (typeof value === 'string') {
					packingSettingsValues[key] = value;
					preview.schedule();
				}
			});
			const blurEvent = events.register('onBlur', (value) => {
				if (typeof value === 'string' && value.trim() === '') {
					packingSettingsValues[key] = String(DEFAULT_PACKING_SETTINGS[key]);
					updateComponent(`setting-${key}-input`, 'Input', getSettingInputProps(key));
					preview.schedule();
				}
			});
			inputEvents = { ...changeEvent, ...blurEvent };
			settingInputEvents.set(key, inputEvents);
		}
		const field = PACKING_SETTING_FIELDS.find(item => item.key === key);
		if (!field) {
			throw new Error(`Unknown packing setting: ${key}`);
		}
		return {
			type: 'number' as const,
			value: packingSettingsValues[key],
			otherAttr: { min: field.min, step: field.step },
			...inputEvents,
		};
	};

	const close = () => {
		if (settled) {
			return;
		}
		settled = true;
		preview.cancel();
		try {
			cleanup();
		}
		catch (error) {
			showPortalError('Could not close Board Combine options.', error);
		}
	};

	const save = async () => {
		if (saving || settled) {
			return;
		}
		saving = true;
		try {
			const validatedPackingSettings = parsePackingSettings(packingSettingsValues);
			const saved = await saveOptions(allowOverLimit, validatedPackingSettings);
			if (!saved) {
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
		await createComponent(
			'dialog',
			'Dialog',
			{
				title: t('Board Combine Options'),
				modal: true,
				maxDragY: 30,
				...events.register('onClose', close),
			},
		);
		await createComponent(
			'content',
			'Flex',
			{
				direction: 'row',
				gap: 12,
				padding: [16],
				width: '100%',
				height: '100%',
			},
			'dialog',
		);
		await createComponent(
			'settings-column',
			'Flex',
			{ direction: 'column', gap: 10, width: 420, height: '100%' },
			'content',
		);
		await createComponent(
			'preview-column',
			'Flex',
			{ direction: 'column', gap: 8, width: 420, height: '100%' },
			'content',
		);
		await createComponent(
			'packing-settings-title',
			'Text',
			{ value: t('Packing settings'), fontSize: 14 },
			'settings-column',
		);
		for (const { key, label } of PACKING_SETTING_FIELDS) {
			if (key === 'populationSize') {
				await createComponent(
					'ga-settings-separator',
					'Flex',
					{ width: '100%', height: 1, backgroundColor: '#d1d5db' },
					'settings-column',
				);
				await createComponent(
					'ga-settings-title',
					'Text',
					{ value: t('Genetic algorithm parameters'), fontSize: 12 },
					'settings-column',
				);
			}
			await createComponent(
				`setting-${key}-row`,
				'Flex',
				{ direction: 'row', alignY: 'center', gap: 8, width: '100%' },
				'settings-column',
			);
			await createComponent(
				`setting-${key}-label`,
				'Text',
				{ value: t(label), fontSize: 12 },
				`setting-${key}-row`,
			);
			await createComponent(
				`setting-${key}-input-container`,
				'FlexItem',
				{ flexRatio: 1, width: '100%' },
				`setting-${key}-row`,
			);
			await createComponent(
				`setting-${key}-input`,
				'Input',
				getSettingInputProps(key),
				`setting-${key}-input-container`,
			);
		}
		await createComponent(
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
			'settings-column',
		);
		await createComponent(
			'preview-title',
			'Text',
			{ value: t('Layout preview'), fontSize: 14 },
			'preview-column',
		);
		await createComponent(
			'preview-content',
			'Flex',
			{ direction: 'column', gap: 8, width: '100%' },
			'preview-column',
		);
		await createComponent(
			'actions',
			'Flex',
			{ direction: 'row', alignX: 'center', alignY: 'center', gap: 12, width: '100%' },
			'settings-column',
		);
		await createComponent(
			'cancel-button-container',
			'FlexItem',
			{ flexRatio: 0 },
			'actions',
		);
		await createComponent(
			'cancel-button',
			'Button',
			{
				text: t('Cancel'),
				...events.register('onClick', close),
			},
			'cancel-button-container',
		);
		await createComponent(
			'save-button-container',
			'FlexItem',
			{ flexRatio: 0 },
			'actions',
		);
		await createComponent(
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
			'save-button-container',
		);
		void preview.rerun();
	}
	catch (error) {
		settled = true;
		preview.cancel();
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
