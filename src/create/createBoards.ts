import { Board } from "../Board";
import { createBoardPrimitives } from "./createBoardPrimitives";
import { getBoardOutlines } from "./getBoardOutlines";
import { getOutlineBoundingRect } from "./getOutlineBoundingRect";

export async function createBoards(): Promise<Board[]> {
  const boardOutlines = await getBoardOutlines();
  const boards = await Promise.all(
    boardOutlines.map(async (outline) => {
      const rect = getOutlineBoundingRect(outline);
      const primitives = await createBoardPrimitives(rect);
      const board = new Board(rect, primitives);
      return board;
    }),
  );
  return boards;
}
