import type { Rect } from '../geometry/Rect';
import { Board } from '../Board';
import { createBoardPrimitives, getBoardPrimitives } from './createBoardPrimitives';
import { getBoardOutlines } from './getBoardOutlines';
import { getOutlineBoundingRect } from './getOutlineBoundingRect';

export interface BoardBounds {
	id: string;
	rect: Rect;
}

export async function getBoardBounds(): Promise<BoardBounds[]> {
	const boardOutlines = await getBoardOutlines();
	return boardOutlines.map(outline => ({
		id: crypto.randomUUID(),
		rect: getOutlineBoundingRect(outline),
	}));
}

export async function createBoards(boardBounds: BoardBounds[]): Promise<Board[]> {
	if (boardBounds.length === 0) {
		return [];
	}
	const rawPrimitives = await getBoardPrimitives();
	return Promise.all(
		boardBounds.map(async ({ id, rect }) => {
			const primitives = await createBoardPrimitives(rect, rawPrimitives);
			return new Board(rect, primitives, id);
		}),
	);
}
