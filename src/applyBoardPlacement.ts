import { PlacedBoard } from "../pack/types";
import { BoardOrigin } from "./boardPacking";
import { ComponentGroup, componentsInGroups } from "./componentGroups";
import { Rect } from "./Rect";

const MILS_PER_MM = 1 / 0.0254;

type Component = IPCB_PrimitiveComponent;

export async function applyBoardPlacement(
    outline: IPCB_PrimitivePolyline,
    rect: Rect,
    components: Component[],
    groups: ComponentGroup,
    placement: PlacedBoard,
    origin: BoardOrigin,
): Promise<void> {
    const targetX = origin.x + placement.x / MILS_PER_MM;
    const targetY = origin.y + placement.y / MILS_PER_MM;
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
    moveComponents(rect, targetX, targetY, placement.rotated, componentsInGroups(components, groups));
}

function moveComponents(
    source: Rect,
    targetX: number,
    targetY: number,
    rotated: boolean,
    components: Component[],
): void {
    for (const component of components) {
        const relativeX = component.getState_X() - source.position.x;
        const relativeY = component.getState_Y() - source.position.y;
        if (!rotated) {
            component.setState_X(targetX + relativeX);
            component.setState_Y(targetY + relativeY);
            continue;
        }

        component.setState_X(targetX + source.size.y - relativeY);
        component.setState_Y(targetY + relativeX);
        component.setState_Rotation(component.getState_Rotation() + 90);
    }
}
