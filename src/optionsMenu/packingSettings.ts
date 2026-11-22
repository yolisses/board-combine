import type { TranslationKey } from '../i18n';
import type { GAOptions } from '../pack/panelizer';
import type {
	CutLineMode,
	DisplayLengthUnit,
	PackingSettingKey,
	PackingSettings,
} from './packingSettingTypes';
import { t } from '../i18n.js';
import { milToMm, mmToMil } from '../mmToMil.js';
import { PANEL_PADDING } from '../pack/panelizer.js';

export type {
	CutLineMode,
	DisplayLengthUnit,
	PackingSettingKey,
	PackingSettings,
} from './packingSettingTypes';

const ALLOW_OVER_LIMIT_KEY = 'board-combine.allow-over-limit';
const PACKING_SETTINGS_KEY = 'board-combine.packing-settings';
const CUT_LINE_MODE_KEY = 'board-combine.cut-line-mode';
const REMOVE_BOARD_AFFIXES_KEY = 'board-combine.remove-board-affixes';

export const DEFAULT_CUT_LINE_MODE: CutLineMode = 'solder-mask';
export const DEFAULT_REMOVE_BOARD_AFFIXES = true;

export const DEFAULT_PACKING_SETTINGS: PackingSettings = {
	kerfMm: 1.016,
	paddingMm: milToMm(PANEL_PADDING),
	maxWidthMm: 100,
	maxHeightMm: 100,
	populationSize: 400,
	generations: 10000,
	tournamentSize: 4,
	mutationRate: 0.3,
	eliteCount: 2,
	stagnationLimit: 60,
	seed: 123456789,
};

export const PACKING_SETTING_FIELDS: {
	key: PackingSettingKey;
	label: TranslationKey;
	step: string;
	min: string;
}[] = [
	{ key: 'kerfMm', label: 'Kerf (mm)', step: 'any', min: '0' },
	{ key: 'paddingMm', label: 'Padding (mm)', step: 'any', min: '0' },
	{ key: 'maxWidthMm', label: 'Maximum panel width (mm)', step: 'any', min: '0.001' },
	{ key: 'maxHeightMm', label: 'Maximum panel height (mm)', step: 'any', min: '0.001' },
	{ key: 'populationSize', label: 'Population size', step: '1', min: '2' },
	{ key: 'generations', label: 'Generations', step: '1', min: '1' },
	{ key: 'tournamentSize', label: 'Tournament size', step: '1', min: '1' },
	{ key: 'mutationRate', label: 'Mutation rate (0-1)', step: 'any', min: '0' },
	{ key: 'eliteCount', label: 'Elite count', step: '1', min: '0' },
	{ key: 'stagnationLimit', label: 'Stagnation limit', step: '1', min: '1' },
	{ key: 'seed', label: 'Random seed', step: '1', min: '0' },
];

export function getAllowOverLimit(): boolean {
	return readBooleanOption(ALLOW_OVER_LIMIT_KEY);
}

export function getCutLineMode(): CutLineMode {
	const value: unknown = eda.sys_Storage.getExtensionUserConfig(CUT_LINE_MODE_KEY);
	if (value === undefined) {
		return DEFAULT_CUT_LINE_MODE;
	}
	if (
		value !== 'disabled'
		&& value !== 'solder-mask'
		&& value !== 'silkscreen'
		&& value !== 'v-cut'
	) {
		throw new TypeError(t('Saved Board Combine options are invalid.'));
	}
	return value;
}

export function getRemoveBoardAffixes(): boolean {
	const value: unknown = eda.sys_Storage.getExtensionUserConfig(REMOVE_BOARD_AFFIXES_KEY);
	if (value === undefined) {
		return DEFAULT_REMOVE_BOARD_AFFIXES;
	}
	if (typeof value !== 'boolean') {
		throw new TypeError(t('Saved Board Combine options are invalid.'));
	}
	return value;
}

export function getPackingOptions(): GAOptions {
	const settings = readPackingSettings();
	return {
		kerf: mmToMil(settings.kerfMm),
		padding: mmToMil(settings.paddingMm),
		maxWidth: mmToMil(settings.maxWidthMm),
		maxHeight: mmToMil(settings.maxHeightMm),
		populationSize: settings.populationSize,
		generations: settings.generations,
		tournamentSize: settings.tournamentSize,
		mutationRate: settings.mutationRate,
		eliteCount: settings.eliteCount,
		stagnationLimit: settings.stagnationLimit,
		seed: settings.seed,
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

export function readPackingSettings(): PackingSettings {
	const value: unknown = eda.sys_Storage.getExtensionUserConfig(PACKING_SETTINGS_KEY);
	if (value === undefined) {
		return { ...DEFAULT_PACKING_SETTINGS };
	}
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		throw new TypeError(t('Saved Board Combine options are invalid.'));
	}

	const settings = {
		...DEFAULT_PACKING_SETTINGS,
		...(value as Partial<Record<PackingSettingKey, unknown>>),
	};
	for (const { key } of PACKING_SETTING_FIELDS) {
		if (typeof settings[key] !== 'number' || !Number.isFinite(settings[key])) {
			throw new TypeError(t('Saved Board Combine options are invalid.'));
		}
	}
	const parsed = settings as PackingSettings;
	validatePackingSettings(parsed);
	return parsed;
}

export function parsePackingSettings(
	values: Record<PackingSettingKey, string>,
	displayUnit: DisplayLengthUnit = 'mm',
): PackingSettings {
	const settings = {} as PackingSettings;
	for (const { key } of PACKING_SETTING_FIELDS) {
		const rawValue = values[key].trim();
		const value = Number(rawValue);
		if (rawValue === '' || !Number.isFinite(value)) {
			throw new TypeError(t('Enter valid values for all packing settings.'));
		}
		settings[key] = (key === 'kerfMm' || key === 'paddingMm')
			? toMm(value, displayUnit)
			: value;
	}
	validatePackingSettings(settings);
	return settings;
}

export function validatePackingSettings(settings: PackingSettings): void {
	const isInteger = (value: number) => Number.isInteger(value);
	if (
		settings.kerfMm < 0
		|| settings.paddingMm < 0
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
		|| !isInteger(settings.seed)
		|| settings.seed < 0
	) {
		throw new TypeError(t('Enter valid values for all packing settings.'));
	}
}

export function formatPackingSettings(
	settings: PackingSettings,
	displayUnit: DisplayLengthUnit = 'mm',
): Record<PackingSettingKey, string> {
	return Object.fromEntries(
		PACKING_SETTING_FIELDS.map(({ key }) => [
			key,
			String(
				(key === 'kerfMm' || key === 'paddingMm')
					? fromMm(settings[key], displayUnit)
					: settings[key],
			),
		]),
	) as Record<PackingSettingKey, string>;
}

function toMm(value: number, unit: DisplayLengthUnit): number {
	switch (unit) {
		case 'mm':
			return value;
		case 'mil':
			return milToMm(value);
		case 'cm':
			return value * 10;
		case 'dm':
			return value * 100;
		case 'm':
			return value * 1000;
		case 'inch':
		case 'in':
			return value * 25.4;
	}
}

function fromMm(value: number, unit: DisplayLengthUnit): number {
	switch (unit) {
		case 'mm':
			return value;
		case 'mil':
			return mmToMil(value);
		case 'cm':
			return value / 10;
		case 'dm':
			return value / 100;
		case 'm':
			return value / 1000;
		case 'inch':
		case 'in':
			return value / 25.4;
	}
}

export async function saveOptions(
	allowOverLimit: boolean,
	packingSettings: PackingSettings,
	cutLineMode: CutLineMode,
	removeBoardAffixes: boolean,
): Promise<boolean> {
	const limitSaved = await eda.sys_Storage.setExtensionUserConfig(
		ALLOW_OVER_LIMIT_KEY,
		allowOverLimit,
	);
	const packingSaved = await eda.sys_Storage.setExtensionUserConfig(
		PACKING_SETTINGS_KEY,
		packingSettings,
	);
	const cutLineModeSaved = await eda.sys_Storage.setExtensionUserConfig(
		CUT_LINE_MODE_KEY,
		cutLineMode,
	);
	const removeBoardAffixesSaved = await eda.sys_Storage.setExtensionUserConfig(
		REMOVE_BOARD_AFFIXES_KEY,
		removeBoardAffixes,
	);
	return limitSaved && packingSaved && cutLineModeSaved && removeBoardAffixesSaved;
}
