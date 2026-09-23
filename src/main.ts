import { createBoards } from "./createBoards";

export async function main() {
  console.log(eda);
  const boards = await createBoards();
  console.log(boards);
  const offset = { x: 100, y: 0 };
  await Promise.all(boards.map((board) => board.move(offset)));
}
