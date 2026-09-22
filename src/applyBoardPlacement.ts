import { PlacedBoard } from "../pack/types";
import { BoardOrigin } from "./boardPacking";
import { Board } from "./move/board";

export async function applyBoardPlacement(
    board: Board,
    placement: PlacedBoard,
    origin: BoardOrigin,
): Promise<void> {
    const targetX = origin.x + placement.x;
    const targetY = origin.y + placement.y;
    await board.move(targetX, targetY, placement.rotated);
}
