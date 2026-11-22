import type { CreateDesignPortalComponent } from '../preview/DesignPortalComponents';
import type { DisplayLengthUnit } from './lengthUnits';
import type { PackingSettingKey } from './packingSettingTypes';
import { t } from '../i18n';
import { addPackingSettingRow } from './addPackingSettingRow';
import { PACKING_SETTING_FIELDS } from './packingSettings';

const GENETIC_ALGORITHM_SETTING_KEYS = new Set<PackingSettingKey>([
	'populationSize',
	'generations',
	'tournamentSize',
	'mutationRate',
	'eliteCount',
	'stagnationLimit',
	'seed',
]);

export async function addGeneticAlgorithmOptions(
	createComponent: CreateDesignPortalComponent,
	displayUnit: DisplayLengthUnit,
	getSettingInputProps: (key: PackingSettingKey) => ComponentPropsMap['Input'],
): Promise<void> {
	await createComponent(
		'ga-settings-separator',
		'Flex',
		{ },
		'settings-column',
	);
	await createComponent(
		'ga-settings-title',
		'Text',
		{ value: t('Genetic algorithm parameters'), fontSize: 12 },
		'settings-column',
	);

	for (const { key } of PACKING_SETTING_FIELDS) {
		if (GENETIC_ALGORITHM_SETTING_KEYS.has(key)) {
			await addPackingSettingRow(createComponent, key, displayUnit, getSettingInputProps);
		}
	}
}
