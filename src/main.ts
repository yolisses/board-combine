import { createBoards } from "./createBoards";

export async function main() {
  console.log(eda);
  const boards = await createBoards();
  console.log(boards);
}
