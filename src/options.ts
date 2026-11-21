import type { TranslationKey } from './i18n';
import type { GAOptions } from './pack/panelizer';
import { t } from './i18n';
import { mmToMil } from './mmToMil';
import { DesignPortalEvents } from './preview/DesignPortalEvents';

const ALLOW_OVER_LIMIT_KEY = 'board-combine.allow-over-limit';
const PREVIEW_BEFORE_RUN_KEY = 'board-combine.preview-before-run';
const PACKING_SETTINGS_KEY = 'board-combine.packing-settings';

interface PackingSettings {
	kerfMm: number;
	maxWidthMm: number;
	maxHeightMm: number;
	populationSize: number;
	generations: number;
	tournamentSize: number;
	mutationRate: number;
	eliteCount: number;
	stagnationLimit: number;
}

type PackingSettingKey = keyof PackingSettings;

const DEFAULT_PACKING_SETTINGS: PackingSettings = {
	kerfMm: 1.016,
	maxWidthMm: 100,
	maxHeightMm: 100,
	populationSize: 400,
	generations: 10000,
	tournamentSize: 4,
	mutationRate: 0.3,
	eliteCount: 2,
	stagnationLimit: 60,
};

const PACKING_SETTING_FIELDS: {
	key: PackingSettingKey;
	label: TranslationKey;
	step: string;
	min: string;
}[] = [
	{ key: 'kerfMm', label: 'Kerf (mm)', step: 'any', min: '0' },
	{ key: 'maxWidthMm', label: 'Maximum panel width (mm)', step: 'any', min: '0.001' },
	{ key: 'maxHeightMm', label: 'Maximum panel height (mm)', step: 'any', min: '0.001' },
	{ key: 'populationSize', label: 'GA population size', step: '1', min: '2' },
	{ key: 'generations', label: 'GA generations', step: '1', min: '1' },
	{ key: 'tournamentSize', label: 'GA tournament size', step: '1', min: '1' },
	{ key: 'mutationRate', label: 'GA mutation rate (0-1)', step: 'any', min: '0' },
	{ key: 'eliteCount', label: 'GA elite count', step: '1', min: '0' },
	{ key: 'stagnationLimit', label: 'GA stagnation limit', step: '1', min: '1' },
];

export function getAllowOverLimit(): boolean {
	return readBooleanOption(ALLOW_OVER_LIMIT_KEY);
}

export function getPreviewBeforeRun(): boolean {
	return readBooleanOption(PREVIEW_BEFORE_RUN_KEY);
}

export function getPackingOptions(): GAOptions {
	const settings = readPackingSettings();
	return {
		kerf: mmToMil(settings.kerfMm),
		maxWidth: mmToMil(settings.maxWidthMm),
		maxHeight: mmToMil(settings.maxHeightMm),
		populationSize: settings.populationSize,
		generations: settings.generations,
		tournamentSize: settings.tournamentSize,
		mutationRate: settings.mutationRate,
		eliteCount: settings.eliteCount,
		stagnationLimit: settings.stagnationLimit,
	};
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

function readPackingSettings(): PackingSettings {
	const value: unknown = eda.sys_Storage.getExtensionUserConfig(PACKING_SETTINGS_KEY);
	if (value === undefined) {
		return { ...DEFAULT_PACKING_SETTINGS };
	}
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		throw new TypeError(t('Saved Board Combine options are invalid.'));
	}

	const settings = value as Partial<Record<PackingSettingKey, unknown>>;
	for (const { key } of PACKING_SETTING_FIELDS) {
		if (typeof settings[key] !== 'number' || !Number.isFinite(settings[key])) {
			throw new TypeError(t('Saved Board Combine options are invalid.'));
		}
	}
	const parsed = settings as PackingSettings;
	validatePackingSettings(parsed);
	return parsed;
}

function parsePackingSettings(values: Record<PackingSettingKey, string>): PackingSettings {
	const settings = {} as PackingSettings;
	for (const { key } of PACKING_SETTING_FIELDS) {
		const rawValue = values[key].trim();
		const value = Number(rawValue);
		if (rawValue === '' || !Number.isFinite(value)) {
			throw new TypeError(t('Enter valid values for all packing settings.'));
		}
		settings[key] = value;
	}
	validatePackingSettings(settings);
	return settings;
}

function validatePackingSettings(settings: PackingSettings): void {
	const isInteger = (value: number) => Number.isInteger(value);
	if (
		settings.kerfMm < 0
		|| settings.maxWidthMm <= 0
		|| settings.maxHeightMm <= 0
		|| !isInteger(settings.populationSize)
		|| settings.populationSize < 2
		|| !isInteger(settings.generations)
		|| settings.generations < 1
		|| !isInteger(settings.tournamentSize)
		|| settings.tournamentSize < 1
		|| settings.mutationRate < 0
		|| settings.mutationRate > 1
		|| !isInteger(settings.eliteCount)
		|| settings.eliteCount < 0
		|| settings.eliteCount >= settings.populationSize
		|| !isInteger(settings.stagnationLimit)
		|| settings.stagnationLimit < 1
	) {
		throw new TypeError(t('Enter valid values for all packing settings.'));
	}
}

export function openOptions(): void {
	let allowOverLimit = false;
	let previewBeforeRun = false;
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
			const validatedPackingSettings = parsePackingSettings(packingSettingsValues);
			const limitSaved = await eda.sys_Storage.setExtensionUserConfig(
				ALLOW_OVER_LIMIT_KEY,
				allowOverLimit,
			);
			const previewSaved = await eda.sys_Storage.setExtensionUserConfig(
				PREVIEW_BEFORE_RUN_KEY,
				previewBeforeRun,
			);
			const packingSaved = await eda.sys_Storage.setExtensionUserConfig(
				PACKING_SETTINGS_KEY,
				validatedPackingSettings,
			);
			if (!limitSaved || !previewSaved || !packingSaved) {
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
				width: 640,
				height: 'auto',
				modal: true,
				...events.register('onClose', close),
			},
		);
		createComponent(
			'content',
			'Flex',
			{ direction: 'column', gap: 10, padding: [16] },
			'dialog',
		);
		createComponent(
			'packing-settings-title',
			'Text',
			{ value: t('Packing settings'), fontSize: 14 },
			'content',
		);
		createComponent(
			'packing-settings-grid',
			'Grid',
			{ columns: ['1fr', '1fr'], rowGap: 8, colGap: 16 },
			'content',
		);
		for (const { key, label, step, min } of PACKING_SETTING_FIELDS) {
			const fieldHandle = `setting-${key}`;
			createComponent(
				fieldHandle,
				'Flex',
				{ direction: 'column', gap: 3, width: '100%' },
				'packing-settings-grid',
			);
			createComponent(
				`${fieldHandle}-label`,
				'Text',
				{ value: t(label), fontSize: 12 },
				fieldHandle,
			);
			createComponent(
				`${fieldHandle}-input`,
				'Input',
				{
					type: 'number',
					value: packingSettingsValues[key],
					otherAttr: { min, step },
					...events.register('onChange', (value) => {
						if (typeof value === 'string') {
							packingSettingsValues[key] = value;
						}
					}),
				},
				fieldHandle,
			);
		}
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
			{ direction: 'row', alignX: 'center', gap: 12 },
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

function formatPackingSettings(settings: PackingSettings): Record<PackingSettingKey, string> {
	return Object.fromEntries(
		PACKING_SETTING_FIELDS.map(({ key }) => [
			key,
			String(settings[key]),
		]),
	) as Record<PackingSettingKey, string>;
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
