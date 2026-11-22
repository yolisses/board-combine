import type { CreateDesignPortalComponent } from '../preview/DesignPortalComponents';
import type { DisplayLengthUnit } from './lengthUnits';
import type { PackingSettingKey } from './packingSettingTypes';
import { t } from '../i18n';
import { getLengthSettingLabel } from './lengthUnits';
import { PACKING_SETTING_FIELDS } from './packingSettings';

export async function addPackingSettingRow(
	createComponent: CreateDesignPortalComponent,
	key: PackingSettingKey,
	displayUnit: DisplayLengthUnit,
	getSettingInputProps: (key: PackingSettingKey) => ComponentPropsMap['Input'],
): Promise<void> {
	const field = PACKING_SETTING_FIELDS.find(item => item.key === key);
	if (!field) {
		throw new Error(`Unknown packing setting: ${key}`);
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
		{
			value: key === 'kerfMm' || key === 'paddingMm'
				? getLengthSettingLabel(field.label, displayUnit)
				: t(field.label),
			fontSize: 12,
		},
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
