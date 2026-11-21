import type { TranslationKey } from './i18n';
import type { GAOptions } from './pack/panelizer';
import { getBoardBounds } from './create/createBoards';
import { t } from './i18n';
import { milToMm, mmToMil } from './mmToMil';
import { PANEL_PADDING, runGA } from './pack/panelizer';
import { buildPanelPreviewSvg } from './preview/buildPanelPreviewSvg';
import { createDesignPortalComponents } from './preview/DesignPortalComponents';
import { DesignPortalEvents } from './preview/DesignPortalEvents';

const ALLOW_OVER_LIMIT_KEY = 'board-combine.allow-over-limit';
const PACKING_SETTINGS_KEY = 'board-combine.packing-settings';

interface PackingSettings {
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

type PackingSettingKey = keyof PackingSettings;

const DEFAULT_PACKING_SETTINGS: PackingSettings = {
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

const PACKING_SETTING_FIELDS: {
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

function readPackingSettings(): PackingSettings {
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

export async function openOptions(): Promise<void> {
	await openOptionsPage();
}

async function openOptionsPage(): Promise<void> {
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
	let previewTimer: ReturnType<typeof setTimeout> | undefined;
	let previewRequest = 0;
	const settingInputEvents = new Map<PackingSettingKey, Record<string, true>>();

	const getSettingInputProps = (key: PackingSettingKey) => {
		let inputEvents = settingInputEvents.get(key);
		if (!inputEvents) {
			const changeEvent = events.register('onChange', (value) => {
				if (typeof value === 'string') {
					packingSettingsValues[key] = value;
					schedulePreview();
				}
			});
			const blurEvent = events.register('onBlur', (value) => {
				if (typeof value === 'string' && value.trim() === '') {
					packingSettingsValues[key] = String(DEFAULT_PACKING_SETTINGS[key]);
					updateComponent(`setting-${key}-input`, 'Input', getSettingInputProps(key));
					schedulePreview();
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
		if (previewTimer) {
			clearTimeout(previewTimer);
		}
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
			const limitSaved = await eda.sys_Storage.setExtensionUserConfig(
				ALLOW_OVER_LIMIT_KEY,
				allowOverLimit,
			);
			const packingSaved = await eda.sys_Storage.setExtensionUserConfig(
				PACKING_SETTINGS_KEY,
				validatedPackingSettings,
			);
			if (!limitSaved || !packingSaved) {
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

	async function rerunPreview(): Promise<void> {
		const request = ++previewRequest;
		detachComponent('preview-status');
		detachComponent('preview-image');
		try {
			const settings = parsePackingSettings(packingSettingsValues);
			await createComponent(
				'preview-status',
				'Text',
				{ value: t('Running preview...'), fontSize: 12 },
				'preview-content',
			);

			const boardBounds = await getBoardBounds();
			if (request !== previewRequest || settled) {
				return;
			}
			if (boardBounds.length === 0) {
				throw new Error(t('No PCB board outlines were found in this document.'));
			}
			const result = runGA(
				boardBounds.map(({ id, rect }) => ({
					id,
					w: rect.size.x,
					h: rect.size.y,
				})),
				{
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
				},
			);

			detachComponent('preview-status');
			await createComponent(
				'preview-status',
				'Text',
				{
					value: `${t('Panel preview')}: ${milToMm(result.panel.width).toFixed(1)} x ${milToMm(result.panel.height).toFixed(1)} mm${result.feasible ? '' : ` - ${t('This layout exceeds the configured panel-size limit.')}`}`,
					fontSize: 12,
					color: result.feasible ? undefined : '#b91c1c',
				},
				'preview-content',
			);
			await createComponent(
				'preview-image',
				'Image',
				{
					src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildPanelPreviewSvg(result.panel))}`,
					title: t('Panel layout preview'),
				},
				'preview-content',
			);
		}
		catch (error) {
			if (request !== previewRequest || settled) {
				return;
			}
			detachComponent('preview-status');
			const detail = error instanceof Error ? error.message : String(error);
			await createComponent(
				'preview-status',
				'Text',
				{ value: detail, fontSize: 12, color: '#b91c1c' },
				'preview-content',
			);
		}
	}

	function schedulePreview(): void {
		if (previewTimer) {
			clearTimeout(previewTimer);
		}
		previewTimer = setTimeout(() => {
			void rerunPreview();
		}, 300);
	}

	try {
		await createComponent(
			'dialog',
			'Dialog',
			{
				title: t('Board Combine Options'),
				modal: true,
				maxDragY: 30, // prevents blocking the fields area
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
		void rerunPreview();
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
