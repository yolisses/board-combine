import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class StringPrimitive extends Primitive {
  private readonly initialPosition: Vector2;

  constructor(
    public raw: IPCB_PrimitiveString,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialPosition = { x: raw.getState_X(), y: raw.getState_Y() };
  }

  async move(): Promise<void> {
    const offset = this.getBoardOffset();
    await eda.pcb_PrimitiveString.modify(this.raw.getState_PrimitiveId(), {
      x: this.initialPosition.x + offset.x,
      y: this.initialPosition.y + offset.y,
    });
  }
}
