export type CutLineMode = 'disabled' | 'solder-mask' | 'silkscreen' | 'v-cut';

export interface PackingSettings {
	kerfMm: number;
	paddingMm: number;
	maxWidthMm: number;
	maxHeightMm: number;
	populationSize: number;
	generations: number;
	tournamentSize: number;
	mutationRate: number;
	eliteCount: number;
	stagnationLimit: number;
	seed: number;
}

export type PackingSettingKey = keyof PackingSettings;
