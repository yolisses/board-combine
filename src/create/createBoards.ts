import type { Rect } from '../geometry/Rect';
import { Board } from '../Board';
import {
	createBoardPrimitives,
	getBoardPrimitivesWithBounds,
} from './createBoardPrimitives';
import { getBoardOutlines } from './getBoardOutlines';
import { getBoardReuseBlockLabel } from './getBoardReuseBlockLabel';
import { getOutlineBoundingRect } from './getOutlineBoundingRect';

export interface BoardBounds {
	id: string;
	rect: Rect;
	label?: string;
}

// 79b02197402304ef
export async function getBoardBounds(): Promise<BoardBounds[]> {
	const boardOutlines = await getBoardOutlines();
	if (boardOutlines.length === 0) {
		return [];
	}

	const components = (await eda.pcb_PrimitiveComponent.getAll()).map((component) => {
		const reuseBlock = component.getState_OtherProperty()?.['Reuse Block'];
		return {
			x: component.getState_X(),
			y: component.getState_Y(),
			reuseBlock: typeof reuseBlock === 'string' ? reuseBlock : undefined,
		};
	});
	return boardOutlines.map((outline) => {
		const rect = getOutlineBoundingRect(outline);
		return {
			id: crypto.randomUUID(),
			rect,
			label: getBoardReuseBlockLabel(rect, components),
		};
	});
}

export async function createBoards(
	boardBounds: BoardBounds[],
	removeBoardAffixes = false,
): Promise<Board[]> {
	if (boardBounds.length === 0) {
		return [];
	}
	const primitivesWithBounds = await getBoardPrimitivesWithBounds();
	return boardBounds.map(({ id, rect }) => {
		const primitives = createBoardPrimitives(
			rect,
			primitivesWithBounds,
			removeBoardAffixes,
		);
		return new Board(rect, primitives, id);
	});
}
