import { PlacedBoard } from "../pack/types";
import { BoardOrigin } from "./boardPacking";
import { BoardPrimitives, moveBoardPrimitives } from "./move/moveBoardPrimitives";
import { Rect } from "./Rect";

export async function applyBoardPlacement(
    outline: IPCB_PrimitivePolyline,
    rect: Rect,
    primitives: BoardPrimitives,
    placement: PlacedBoard,
    origin: BoardOrigin,
): Promise<void> {
    const targetX = origin.x + placement.x;
    const targetY = origin.y + placement.y;
    const width = placement.rotated ? rect.size.y : rect.size.x;
    const height = placement.rotated ? rect.size.x : rect.size.y;
    const polygon = eda.pcb_MathPolygon.createPolygon([
        "R",
        targetX,
        targetY,
        width,
        height,
        0,
        0,
    ]);

    if (!polygon) {
        throw new Error(`Unable to create outline polygon for board ${placement.id}.`);
    }

    await eda.pcb_PrimitivePolyline.modify(outline, { polygon });
    await moveBoardPrimitives(
        rect,
        targetX,
        targetY,
        placement.rotated,
        primitives,
    );
}
