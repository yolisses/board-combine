import type { DisplayLengthUnit } from './lengthUnits';
import type {
	CutLineMode,
	PackingSettingKey,
} from './packingSettingTypes';
import { t } from '../i18n';
import { createDesignPortalComponents } from '../preview/DesignPortalComponents';
import { DesignPortalEvents } from '../preview/DesignPortalEvents';
import { addGeneticAlgorithmOptions } from './addGeneticAlgorithmOptions';
import { addOutputBoardOptions } from './addOutputBoardOptions';
import { addPackingSettingRow } from './addPackingSettingRow';
import { getDisplayLengthUnit } from './lengthUnits';
import { createOptionsPreview } from './optionsPreview';
import {
	DEFAULT_CUT_LINE_MODE,
	DEFAULT_PACKING_SETTINGS,
	DEFAULT_REMOVE_BOARD_AFFIXES,
	formatPackingSettings,
	getAllowOverLimit,
	getCutLineMode,
	getRemoveBoardAffixes,
	PACKING_SETTING_FIELDS,
	parsePackingSettings,
	readPackingSettings,
	saveOptions,
} from './packingSettings';

export async function showOptionsMenu(): Promise<void> {
	let allowOverLimit = false;
	let cutLineMode: CutLineMode = DEFAULT_CUT_LINE_MODE;
	let removeBoardAffixes = DEFAULT_REMOVE_BOARD_AFFIXES;
	let displayUnit: DisplayLengthUnit;
	try {
		displayUnit = await getDisplayLengthUnit();
	}
	catch (error) {
		showUnitReadError(error);
		return;
	}
	let packingSettings = { ...DEFAULT_PACKING_SETTINGS };
	let packingSettingsValues = formatPackingSettings(packingSettings, displayUnit);
	try {
		allowOverLimit = getAllowOverLimit();
		cutLineMode = getCutLineMode();
		removeBoardAffixes = getRemoveBoardAffixes();
	}
	catch (error) {
		showReadError(error);
	}
	try {
		packingSettings = readPackingSettings();
		packingSettingsValues = formatPackingSettings(packingSettings, displayUnit);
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
		displayUnit,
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
					packingSettingsValues[key] = formatPackingSettings(
						DEFAULT_PACKING_SETTINGS,
						displayUnit,
					)[key];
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
			const validatedPackingSettings = parsePackingSettings(packingSettingsValues, displayUnit);
			const saved = await saveOptions(
				allowOverLimit,
				validatedPackingSettings,
				cutLineMode,
				removeBoardAffixes,
			);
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
		for (const key of ['kerfMm', 'paddingMm', 'maxWidthMm', 'maxHeightMm'] as const) {
			await addPackingSettingRow(
				createComponent,
				key,
				displayUnit,
				getSettingInputProps,
			);
		}
		await addOutputBoardOptions(
			createComponent,
			events,
			cutLineMode,
			(value) => {
				cutLineMode = value;
			},
			removeBoardAffixes,
			(value) => {
				removeBoardAffixes = value;
			},
		);
		await addGeneticAlgorithmOptions(createComponent, displayUnit, getSettingInputProps);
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
			{ flexRatio: 0, width: 84 },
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
			{ flexRatio: 0, width: 120 },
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

function showUnitReadError(error: unknown): void {
	const detail = error instanceof Error ? error.message : String(error);
	console.error('Failed to read the current display unit', error);
	eda.sys_Message.showToastMessage(
		`${t('Could not read the current display unit')}: ${detail}`,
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
