import { getBoardOutlines } from './create/getBoardOutlines.js';

export async function removeInnerBoardOutlines() {
	const outlines = await getBoardOutlines();
	if (outlines.length === 0) {
		return;
	}

	const deleted = await eda.pcb_PrimitivePolyline.delete(outlines);
	if (!deleted) {
		throw new Error(`Failed to delete ${outlines.length} board outlines.`);
	}
}
