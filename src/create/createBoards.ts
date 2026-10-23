import { Board } from "../Board";
import { Rect } from "../geometry/Rect";
import { createBoardPrimitives } from "./createBoardPrimitives";
import { getBoardOutlines } from "./getBoardOutlines";
import { getOutlineBoundingRect } from "./getOutlineBoundingRect";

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

  const allBounds = boardData.map(({ bounds }) => bounds);
  const stagingRect = new Rect(
    {
      x: Math.min(...allBounds.map(({ position, size }) => position.x)),
      y: Math.max(...allBounds.map(({ position, size }) => position.y)),
    },
    {
      x:
        Math.max(
          ...allBounds.map(({ position, size }) => position.x + size.x),
        ) - Math.min(...allBounds.map(({ position }) => position.x)),
      y: Math.max(...allBounds.map(({ position }) => position.y)) -
        Math.min(
          ...allBounds.map(({ position, size }) => position.y - size.y),
        ),
    },
  );

  return boardData.map(
    ({ rect, primitives }) => new Board(rect, primitives, stagingRect),
  );
}
