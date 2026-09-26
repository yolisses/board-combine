import { Board } from "./Board";
import { createBoards } from "./create/createBoards";
import { removeBoardFromDesignators } from "./designators/removeBoardFromDesignators";
import { Vector2 } from "./geometry/Vector2";
import { Board as GaBoard, runGA } from "./pack/panelizer";

export async function main() {
  console.log(eda);

  await removeBoardFromDesignators();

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

  console.log(gaBoards);

  const boardsById = new Map<string, Board>();
  boards.forEach((board) => {
    boardsById.set(board.id, board);
  });

  const result = runGA(gaBoards, { kerf: 60 });
  console.log(result);

  await Promise.all(
    result.panel.boards.map((placedGaBoard) => {
      const board = boardsById.get(placedGaBoard.id)!;

      // const targetGlobalY = -placedGaBoard.y;
      // const currentGlobalY = board.rect.position.y;
      // const globalYOffset = targetGlobalY - currentGlobalY;

      const offset: Vector2 = {
        x: placedGaBoard.x - board.rect.position.x,
        y: -placedGaBoard.y - board.rect.position.y,
      };
      return board.move(offset, placedGaBoard.rotated);
    }),
  );
}
