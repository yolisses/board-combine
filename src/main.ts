import type { Board } from './Board';
import type { Vector2 } from './geometry/Vector2';
import type { Board as GaBoard } from './pack/panelizer';
import { createBoards } from './create/createBoards';
import { createPanelBoardOutline } from './createPanelBoardOutline';
import { removeBoardFromDesignators } from './designators/removeBoardFromDesignators';
import { drawCutLines } from './drawCutLines';
import { milToMm, mmToMil } from './mmToMil';
import { getAllowOverLimit } from './options';
import { runGA } from './pack/panelizer';
import { removeInnerBoardOutlines } from './removeInnerBoardOutlines';

export async function main() {
	let changesStarted = false;

	try {
		const allowOverLimit = getAllowOverLimit();
		eda.sys_Message.showToastMessage(
			'Starting genetic algorithmic search',
			ESYS_ToastMessageType.INFO,
		);

		const boards = await createBoards();
		if (boards.length === 0) {
			throw new Error('No PCB board outlines were found in this document.');
		}

		const gaBoards: GaBoard[] = boards.map((board) => {
			return {
				id: board.id,
				w: board.rect.size.x,
				h: board.rect.size.y,
			};
		});

		const result = runGA(gaBoards, {
			kerf: 40,
			generations: 10000,
			populationSize: 400,
			maxHeight: mmToMil(100),
			maxWidth: mmToMil(100),
		});
		if (!result.feasible) {
			if (!allowOverLimit) {
				throw new Error(
					'No feasible panel layout was found within the 100 x 100 mm limit. No changes were made.',
				);
			}

			const widthMm = milToMm(result.panel.width).toFixed(1);
			const heightMm = milToMm(result.panel.height).toFixed(1);
			const shouldContinue = await new Promise<boolean>((resolve) => {
				eda.sys_Dialog.showConfirmationMessage(
					`Best-fit layout is ${widthMm} x ${heightMm} mm, beyond the 100 x 100 mm limit. Continue?`,
					'Over-limit panel warning',
					'Continue',
					'Cancel',
					resolve,
				);
			});
			if (!shouldContinue) {
				eda.sys_Message.showToastMessage(
					'Board Combine cancelled; no changes were made.',
					ESYS_ToastMessageType.INFO,
				);
				return;
			}
			eda.sys_Message.showToastMessage(
				'Warning: placing an over-limit best-fit panel.',
				ESYS_ToastMessageType.WARNING,
			);
		}

		const boardsById = new Map<string, Board>();
		boards.forEach((board) => {
			boardsById.set(board.id, board);
		});
		const boardMoves = result.panel.boards.map((placedGaBoard) => {
			const board = boardsById.get(placedGaBoard.id);
			if (!board) {
				throw new Error(`No source board found for ${placedGaBoard.id}.`);
			}

			const offset: Vector2 = {
				x: placedGaBoard.x - board.rect.position.x,
				y: -placedGaBoard.y - board.rect.position.y,
			};
			return { board, offset, rotated: placedGaBoard.rotated };
		});
		if (boardMoves.length !== boards.length) {
			throw new Error('The packing algorithm did not place every board.');
		}

		changesStarted = true;
		await removeBoardFromDesignators();

		eda.sys_Message.showToastMessage(
			'Fixed the designators',
			ESYS_ToastMessageType.INFO,
		);
		eda.sys_Message.showToastMessage(
			'Placing the boards',
			ESYS_ToastMessageType.INFO,
		);

		// const traceIds = await getTraceIds();

		let firstTraceIndex = 0;
		await Promise.all(
			boardMoves.map(({ board, offset, rotated }) => {
				const traceIndex = firstTraceIndex;
				firstTraceIndex += board.traceCount;
				return board.prepareMove(offset, rotated, traceIndex);
			}),
		);
		// assertTraceIdsUnchanged(traceIds, await getTraceIds(), "prepareMove");

		await Promise.all(boardMoves.map(({ board }) => board.movePrimitives()));
		// assertTraceIdsUnchanged(traceIds, await getTraceIds(), "move");

		await Promise.all(boardMoves.map(({ board }) => board.completeMove()));
		// assertTraceIdsUnchanged(traceIds, await getTraceIds(), "completeMove");

		await removeInnerBoardOutlines();
		await drawCutLines(result.panel);
		await createPanelBoardOutline(result.panel);
		await eda.pcb_Document.zoomToBoardOutline();

		eda.sys_Message.showToastMessage(
			'BoardCombine ran successfully',
			ESYS_ToastMessageType.SUCCESS,
		);

		// await rebuildAllPours();
	}
	catch (error) {
		const detail = error instanceof Error ? error.message : String(error);
		const recoveryMessage = changesStarted
			? ' The PCB may be partially modified. Reopen a saved copy; no automatic rollback is available.'
			: '';
		eda.sys_Message.showToastMessage(
			`Board Combine failed: ${detail}${recoveryMessage}`,
			ESYS_ToastMessageType.ERROR,
		);
		throw error;
	}
}
