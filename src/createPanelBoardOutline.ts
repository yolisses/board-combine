import { PANEL_PADDING, type Panel } from './pack/panelizer';
import { getPanelBoardOutlineSource } from './pack/panelizer';

export function getPanelPadding(panel: Panel): number {
	return panel.padding ?? PANEL_PADDING;
}

export async function createPanelBoardOutline(panel: Panel) {
	const lineWidth = 6;
	const source = getPanelBoardOutlineSource(panel) as TPCB_PolygonSourceArray;

	const polygon = eda.pcb_MathPolygon.createPolygon(source);
	if (!polygon) {
		throw new Error('Failed to create cut line polygon');
	}

	return eda.pcb_PrimitivePolyline.create(
		'',
		EPCB_LayerId.BOARD_OUTLINE,
		polygon,
		lineWidth,
	);
}
