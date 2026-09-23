import { createBoards } from "./createBoards";

export async function main() {
  console.log(eda);
  const boards = await createBoards();
  console.log(boards);
  boards[0].move({ x: 10, y: 0 });
}
