import type { CutLineMode } from './optionsMenu/packingSettingTypes';
import type { Panel } from './pack/panelizer';
import { getPanelPadding } from './createPanelBoardOutline';
import { connectCutLineSegments, getCutLineSegments } from './getCutLineSegments';

export async function drawCutLines(
	panel: Panel,
	mode: CutLineMode = 'solder-mask',
	kerf = 0,
): Promise<void> {
	if (mode === 'disabled') {
		return;
	}

	const lineWidth = 6;
	const padding = getPanelPadding(panel);
	const layerIds = mode === 'silkscreen'
		? [EPCB_LayerId.TOP_SILKSCREEN, EPCB_LayerId.BOTTOM_SILKSCREEN] as const
		: mode === 'v-cut'
			? [EPCB_LayerId.BOARD_OUTLINE] as const
			: [EPCB_LayerId.TOP_SOLDER_MASK, EPCB_LayerId.BOTTOM_SOLDER_MASK] as const;

	for (let index = 0; index < panel.cuts.length; index++) {
		const cut = panel.cuts[index];
		const segments = mode === 'v-cut'
			? [connectCutLineSegments(cut, panel.cuts, kerf / 2)]
			: getCutLineSegments(cut, panel.cuts.slice(0, index));
		for (const segment of segments) {
			const { x1, x2, y1, y2 } = segment;
			for (const layerId of layerIds) {
				const source: TPCB_PolygonSourceArray = [
					x1 + padding,
					panel.height - y1 + padding,
					'L',
					x2 + padding,
					panel.height - y2 + padding,
				];
				const polygon = eda.pcb_MathPolygon.createPolygon(source);
				if (!polygon) {
					throw new Error('Failed to create cut line polygon');
				}
				const created = await eda.pcb_PrimitivePolyline.create(
					'',
					layerId,
					polygon,
					lineWidth,
				);
				if (!created) {
					throw new Error('Failed to create cut line primitive');
				}
			}
		}
	}
}
