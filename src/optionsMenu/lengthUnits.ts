import type { TranslationKey } from '../i18n';
import { t } from '../i18n.js';
import { milToMm, mmToMil } from '../mmToMil.js';

export type DisplayLengthUnit = 'mm' | 'mil' | 'cm' | 'dm' | 'm' | 'inch' | 'in';

export async function getDisplayLengthUnit(): Promise<DisplayLengthUnit> {
	const unit = await eda.sys_Unit.getFrontendDataUnit();
	switch (unit) {
		case ESYS_Unit.MIL:
			return 'mil';
		case ESYS_Unit.CENTIMETER:
			return 'cm';
		case ESYS_Unit.DECIMETER:
			return 'dm';
		case ESYS_Unit.METER:
			return 'm';
		case ESYS_Unit.INCH:
			return 'inch';
		case ESYS_Unit.IN:
			return 'in';
		case ESYS_Unit.MILLIMETER:
		case undefined:
			return 'mm';
	}
}

export function getLengthSettingLabel(
	label: TranslationKey,
	unit: DisplayLengthUnit,
): string {
	return `${t(label)} (${unit})`;
}

export function displayLengthToMm(value: number, unit: DisplayLengthUnit): number {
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

export function mmToDisplayLength(value: number, unit: DisplayLengthUnit): number {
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
