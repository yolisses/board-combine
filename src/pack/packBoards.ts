import type { Board as RealBoard } from '../Board';
import type { Board as GaBoard } from './panelizer';
import { runGA } from './panelizer';

export function packBoards(realBoards: RealBoard[]) {
	const gaBoards: GaBoard[] = realBoards.map((realBoard) => {
		return {
			h: realBoard.rect.size.y,
			w: realBoard.rect.size.x,
			id: crypto.randomUUID(),
			data: realBoard,
		};
	});
	const result = runGA(gaBoards);
}
