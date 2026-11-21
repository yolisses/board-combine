import type { Panel } from './pack/panelizer';
import { getPanelPadding } from './createPanelBoardOutline';

export async function drawCutLines(panel: Panel) {
	const lineWidth = 6;
	const padding = getPanelPadding(panel);
	await Promise.all(
		panel.cuts.flatMap((cut) => {
			const { x1, x2, y1, y2 } = cut;
			const layerIds = [
				EPCB_LayerId.TOP_SOLDER_MASK,
				EPCB_LayerId.BOTTOM_SOLDER_MASK,
			] as const;
			return layerIds.map((layerId) => {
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
				return eda.pcb_PrimitivePolyline.create(
					'',
					layerId,
					polygon,
					lineWidth,
				);
			});
		}),
	);
}
