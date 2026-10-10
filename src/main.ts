import { Board } from "./Board";
import { createBoards } from "./create/createBoards";
import { removeBoardFromDesignators } from "./designators/removeBoardFromDesignators";
import { Vector2 } from "./geometry/Vector2";
import { Board as GaBoard, runGA } from "./pack/panelizer";

export async function main() {
  // await deleteAllPcbPrimitives();

  // await eda.pcb_Document.importChanges();

  // let importing = true;
  // do {
  //   const primitives = await eda.pcb_Document.getPrimitivesInRegion(
  //     -1000000000,
  //     1000000000,
  //     1000000000,
  //     -1000000000,
  //   );
  //   importing = primitives.length === 0;
  // } while (importing);

  // await new Promise((resolve) =>
  //   setTimeout(() => {
  //     resolve(undefined);
  //   }, 2000),
  // );

  await removeBoardFromDesignators();
  eda.sys_Message.showToastMessage(
    "Fixed the designators",
    ESYS_ToastMessageType.INFO,
  );

  const boards = await createBoards();

  console.log(boards);

  // Test movement
  // const offset = { x: 100, y: 0 };
  // await Promise.all(boards.map((board) => board.move(offset)));

  const gaBoards: GaBoard[] = boards.map((board) => {
    return {
      id: board.id,
      w: board.rect.size.x,
      h: board.rect.size.y,
    };
  });

  const boardsById = new Map<string, Board>();
  boards.forEach((board) => {
    boardsById.set(board.id, board);
  });

  eda.sys_Message.showToastMessage(
    "Starting genetic algorithmic search",
    ESYS_ToastMessageType.INFO,
  );
  const result = runGA(gaBoards, {
    kerf: 60,
    generations: 10000,
    populationSize: 400,
  });
  eda.sys_Message.showToastMessage(
    "Placing the boards",
    ESYS_ToastMessageType.INFO,
  );

  const boardMoves = result.panel.boards.map((placedGaBoard) => {
    const board = boardsById.get(placedGaBoard.id)!;
    const offset: Vector2 = {
      x: placedGaBoard.x - board.rect.position.x,
      y: -placedGaBoard.y - board.rect.position.y,
    };
    return { board, offset, rotated: placedGaBoard.rotated };
  });

  // const traceIds = await getTraceIds();

  await Promise.all(
    boardMoves.map(({ board, offset, rotated }) =>
      board.prepareMove(offset, rotated),
    ),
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

  // await rebuildAllPours();
}
