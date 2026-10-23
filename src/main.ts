import { Board } from "./Board";
import { createBoards } from "./create/createBoards";
import { createPanelBoardOutline } from "./createPanelBoardOutline";
import { removeBoardFromDesignators } from "./designators/removeBoardFromDesignators";
import { drawCutLines } from "./drawCutLines";
import { Vector2 } from "./geometry/Vector2";
import { mmToMil } from "./mmToMil";
import { Board as GaBoard, runGA } from "./pack/panelizer";
import { removeInnerBoardOutlines } from "./removeInnerBoardOutlines";

export async function main() {
  await removeBoardFromDesignators();

  eda.sys_Message.showToastMessage(
    "Fixed the designators",
    ESYS_ToastMessageType.INFO,
  );

  eda.sys_Message.showToastMessage(
    "Starting genetic algorithmic search",
    ESYS_ToastMessageType.INFO,
  );

  const boards = await createBoards();

  console.log(boards);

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
  eda.sys_Message.showToastMessage(
    "Placing the boards",
    ESYS_ToastMessageType.INFO,
  );

  const boardsById = new Map<string, Board>();
  boards.forEach((board) => {
    boardsById.set(board.id, board);
  });
  const boardMoves = result.panel.boards.map((placedGaBoard) => {
    const board = boardsById.get(placedGaBoard.id)!;
    const offset: Vector2 = {
      x: placedGaBoard.x - board.rect.position.x,
      y: -placedGaBoard.y - board.rect.position.y,
    };
    return { board, offset, rotated: placedGaBoard.rotated };
  });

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

  await eda.pcb_Document.zoomToBoardOutline();

  eda.sys_Message.showToastMessage(
    "BoardCombine ran successfully",
    ESYS_ToastMessageType.SUCCESS,
  );

  await removeInnerBoardOutlines();

  await drawCutLines(result.panel);

  await createPanelBoardOutline(result.panel);

  // await rebuildAllPours();
}
