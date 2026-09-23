import { createBoards } from "./create/createBoards";

export async function main() {
  console.log(eda);
  const boards = await createBoards();
  console.log(boards);
  const offset = { x: 100, y: 0 };
  await Promise.all(
    boards
      // DEBUG
      // .slice(1)
      .map((board) => board.move(offset)),
  );
}
