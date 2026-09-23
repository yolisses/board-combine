import { Board } from "./Board";
import { getBoardOutlines } from "./getBoardOutlines";
import { getOutlineBoundingRect } from "./getOutlineBoundingRect";

export async function main() {
  const boardOutlines = await getBoardOutlines();
  const boards = boardOutlines.map((outline) => {
    const rect = getOutlineBoundingRect(outline);
    const board = new Board(rect);
    const rawPrimitives = eda.pcb_Primitive.getPrimitiveBoardLine;
    return board;
  });
  console.log(boards);
}
