import { Rect } from "../geometry/Rect";
import { Primitive } from "./Primitive";

export class Attribute extends Primitive {
  private readonly initialPosition: { x: number | null; y: number | null };

  constructor(
    public raw: IPCB_PrimitiveAttribute,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialPosition = {
      x: raw.getState_X(),
      y: raw.getState_Y(),
    };
  }

  async move(): Promise<void> {
    const offset = this.getBoardOffset();
    await eda.pcb_PrimitiveAttribute.modify(this.raw.getState_PrimitiveId(), {
      x:
        this.initialPosition.x === null
          ? undefined
          : this.initialPosition.x + offset.x,
      y:
        this.initialPosition.y === null
          ? undefined
          : this.initialPosition.y + offset.y,
    });
  }
}
