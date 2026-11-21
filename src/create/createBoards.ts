import { Board } from '../Board';
import { Rect } from '../geometry/Rect';
import { createBoardPrimitives } from './createBoardPrimitives';
import { getBoardOutlines } from './getBoardOutlines';
import { getOutlineBoundingRect } from './getOutlineBoundingRect';

export async function createBoards(): Promise<Board[]> {
	const boardOutlines = await getBoardOutlines();
	const boardData = await Promise.all(
		boardOutlines.map(async (outline) => {
			const rect = getOutlineBoundingRect(outline);
			const { primitives, bounds } = await createBoardPrimitives(rect);
			return { rect, primitives, bounds };
		}),
	);

	if (boardData.length === 0) {
		return [];
	}

	return boardData.map(
		({ rect, primitives }) => new Board(rect, primitives),
	);
}
