import type { DisplayLengthUnit } from './lengthUnits';
import type { CutLineMode, PackingSettingKey } from './packingSettingTypes';
import { getBoardBounds } from '../create/createBoards';
import { t } from '../i18n';
import { milToMm, mmToMil } from '../mmToMil';
import { getPanelDimensions, runGA } from '../pack/panelizer';
import { buildPanelPreviewSvg } from '../preview/buildPanelPreviewSvg';
import { parsePackingSettings } from './packingSettings';

type CreateComponent = <T extends keyof ComponentPropsMap>(
	name: string,
	type: T,
	props: ComponentPropsMap[T],
	parent?: string,
) => Promise<void>;

export function createOptionsPreview(
	getValues: () => Record<PackingSettingKey, string>,
	getCutLineMode: () => CutLineMode,
	displayUnit: DisplayLengthUnit,
	createComponent: CreateComponent,
	detachComponent: (name: string) => void,
) {
	let timer: ReturnType<typeof setTimeout> | undefined;
	let request = 0;
	let settled = false;

	async function rerun(): Promise<void> {
		const currentRequest = ++request;
		detachComponent('preview-status');
		detachComponent('preview-image');
		try {
			const settings = parsePackingSettings(getValues(), displayUnit);
			await createComponent(
				'preview-status',
				'Text',
				{ value: t('Running preview...'), fontSize: 12 },
				'preview-content',
			);

			const boardBounds = await getBoardBounds();
			if (currentRequest !== request || settled) {
				return;
			}
			if (boardBounds.length === 0) {
				throw new Error(t('No PCB board outlines were found in this document.'));
			}
			const result = runGA(
				boardBounds.map(({ id, rect, label }) => ({
					id,
					w: rect.size.x,
					h: rect.size.y,
					label,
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
			const { width, height } = getPanelDimensions(result.panel);
			await createComponent(
				'preview-status',
				'Text',
				{
					value: `${t('Panel preview')}: ${milToMm(width).toFixed(1)} x ${milToMm(height).toFixed(1)} mm${result.feasible ? '' : ` - ${t('This layout exceeds the configured panel-size limit.')}`}`,
					fontSize: 12,
					color: result.feasible ? undefined : '#b91c1c',
				},
				'preview-content',
			);
			await createComponent(
				'preview-image',
				'Image',
				{
					src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(buildPanelPreviewSvg(result.panel, getCutLineMode()))}`,
					title: t('Panel layout preview'),
				},
				'preview-content',
			);
		}
		catch (error) {
			if (currentRequest !== request || settled) {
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

	return {
		rerun,
		schedule(): void {
			if (timer) {
				clearTimeout(timer);
			}
			timer = setTimeout(() => {
				void rerun();
			}, 300);
		},
		cancel(): void {
			settled = true;
			request++;
			if (timer) {
				clearTimeout(timer);
				timer = undefined;
			}
		},
	};
}
