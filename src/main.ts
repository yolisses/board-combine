import type { Board } from './Board';
import type { Vector2 } from './geometry/Vector2';
import type { Board as GaBoard } from './pack/panelizer';
import { createBoards, getBoardBounds } from './create/createBoards';
import {
	createPanelBoardOutline,
	getPanelPadding,
} from './createPanelBoardOutline';
import { removeBoardFromDesignators } from './designators/removeBoardFromDesignators';
import { drawCutLines } from './drawCutLines';
import { t } from './i18n';
import { milToMm } from './mmToMil';
import {
	getAllowOverLimit,
	getCutLineMode,
	getPackingOptions,
	getRemoveBoardAffixes,
} from './optionsMenu/packingSettings';
import { getPanelDimensions, runGA } from './pack/panelizer';
import { removeInnerBoardOutlines } from './removeInnerBoardOutlines';

export async function main() {
	let changesStarted = false;

	try {
		const allowOverLimit = getAllowOverLimit();
		const cutLineMode = getCutLineMode();
		const removeBoardAffixes = getRemoveBoardAffixes();
		const packingOptions = getPackingOptions();
		eda.sys_Message.showToastMessage(
			t('Starting genetic algorithmic search'),
			ESYS_ToastMessageType.INFO,
		);

		const boardBounds = await getBoardBounds();
		if (boardBounds.length === 0) {
			throw new Error(t('No PCB board outlines were found in this document.'));
		}

		const gaBoards: GaBoard[] = boardBounds.map(({ id, rect, label }) => {
			return {
				id,
				w: rect.size.x,
				h: rect.size.y,
				label,
			};
		});

		const result = runGA(gaBoards, packingOptions);
		const isOverLimit = !result.feasible;
		if (isOverLimit && !allowOverLimit) {
			throw new Error(
				t('No feasible panel layout was found within the configured panel-size limit. No changes were made.'),
			);
		}

		let shouldApply = true;
		if (isOverLimit) {
			const { width, height } = getPanelDimensions(result.panel);
			const widthMm = milToMm(width).toFixed(1);
			const heightMm = milToMm(height).toFixed(1);
			const limitWidthMm = milToMm(packingOptions.maxWidth).toFixed(1);
			const limitHeightMm = milToMm(packingOptions.maxHeight).toFixed(1);
			shouldApply = await new Promise<boolean>((resolve) => {
				eda.sys_Dialog.showConfirmationMessage(
					`${t('Best-fit panel dimensions')}: ${widthMm} x ${heightMm} mm.\n${t('This layout exceeds the configured panel-size limit.')}: ${limitWidthMm} x ${limitHeightMm} mm.`,
					t('Over-limit panel warning'),
					t('Continue'),
					t('Cancel'),
					resolve,
				);
			});
		}
		if (!shouldApply) {
			eda.sys_Message.showToastMessage(
				t('Board Combine cancelled; no changes were made.'),
				ESYS_ToastMessageType.INFO,
			);
			return;
		}
		if (isOverLimit) {
			eda.sys_Message.showToastMessage(
				t('Warning: placing an over-limit best-fit panel.'),
				ESYS_ToastMessageType.WARNING,
			);
		}

		const boards = await createBoards(boardBounds);
		const boardsById = new Map<string, Board>();
		boards.forEach((board) => {
			boardsById.set(board.id, board);
		});
		const boardMoves = result.panel.boards.map((placedGaBoard) => {
			const board = boardsById.get(placedGaBoard.id);
			if (!board) {
				throw new Error(`No source board found for ${placedGaBoard.id}.`);
			}

			const padding = getPanelPadding(result.panel);
			const offset: Vector2 = {
				x: padding + placedGaBoard.x - board.rect.position.x,
				y:
					padding
					+ result.panel.height
					- placedGaBoard.y
					- board.rect.position.y,
			};
			return { board, offset, rotated: placedGaBoard.rotated };
		});
		if (boardMoves.length !== boards.length) {
			throw new Error('The packing algorithm did not place every board.');
		}

		changesStarted = true;
		if (removeBoardAffixes) {
			await removeBoardFromDesignators();
			eda.sys_Message.showToastMessage(
				t('Fixed the designators'),
				ESYS_ToastMessageType.INFO,
			);
		}
		eda.sys_Message.showToastMessage(
			t('Placing the boards'),
			ESYS_ToastMessageType.INFO,
		);

		// const traceIds = await getTraceIds();

		await Promise.all(
			boardMoves.map(({ board, offset, rotated }) => {
				return board.prepareMove(offset, rotated);
			}),
		);
		// assertTraceIdsUnchanged(traceIds, await getTraceIds(), "prepareMove");

		await Promise.all(boardMoves.map(({ board }) => board.movePrimitives()));
		// assertTraceIdsUnchanged(traceIds, await getTraceIds(), "move");

		await Promise.all(boardMoves.map(({ board }) => board.completeMove()));
		// assertTraceIdsUnchanged(traceIds, await getTraceIds(), "completeMove");

		await removeInnerBoardOutlines();
		await drawCutLines(result.panel, cutLineMode, packingOptions.kerf);
		await createPanelBoardOutline(result.panel);
		await eda.pcb_Document.zoomToBoardOutline();

		eda.sys_Message.showToastMessage(
			t('Board Combine ran successfully.'),
			ESYS_ToastMessageType.SUCCESS,
		);

		// await rebuildAllPours();
	}
	catch (error) {
		const detail = error instanceof Error ? error.message : String(error);
		const recoveryMessage = changesStarted
			? t(' The PCB may be partially modified. Reopen a saved copy; no automatic rollback is available.')
			: '';
		eda.sys_Message.showToastMessage(
			`${t('Board Combine failed:')} ${detail}${recoveryMessage}`,
			ESYS_ToastMessageType.ERROR,
		);
		throw error;
	}
}
