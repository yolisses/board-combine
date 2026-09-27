import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class StringPrimitive extends Primitive {
  private readonly initialPosition: Vector2;
  private readonly initialRotation: number;

  constructor(
    public raw: IPCB_PrimitiveString,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialPosition = { x: raw.getState_X(), y: raw.getState_Y() };
    this.initialRotation = raw.getState_Rotation();
  }

  async move(): Promise<void> {
    const position = this.transformBoardPoint(this.initialPosition);
    const layer = this.raw.getState_Layer();
    const isBottomLayer =
      layer === EPCB_LayerId.BOTTOM ||
      layer === EPCB_LayerId.BOTTOM_SILKSCREEN ||
      layer === EPCB_LayerId.BOTTOM_SOLDER_MASK ||
      layer === EPCB_LayerId.BOTTOM_ASSEMBLY;
    await eda.pcb_PrimitiveString.modify(this.raw.getState_PrimitiveId(), {
      x: position.x,
      y: position.y,
      rotation:
        (this.getBoardRotation(this.initialRotation) +
          (this.boardRect.rotated && isBottomLayer ? 180 : 0)) %
        360,
    });
  }
}
