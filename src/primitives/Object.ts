import { Rect } from "../geometry/Rect";
import { Primitive } from "./Primitive";

export class ObjectPrimitive extends Primitive {
  private readonly initialPosition: {
    x: number | undefined;
    y: number | undefined;
  };

  constructor(
    public raw: IPCB_PrimitiveObject,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialPosition = {
      x: raw.getState_TopLeftX(),
      y: raw.getState_TopLeftY(),
    };
  }

  async move(): Promise<void> {
    const offset = this.getBoardOffset();
    await eda.pcb_PrimitiveObject.modify(this.raw.getState_PrimitiveId(), {
      topLeftX:
        this.initialPosition.x === undefined
          ? undefined
          : this.initialPosition.x + offset.x,
      topLeftY:
        this.initialPosition.y === undefined
          ? undefined
          : this.initialPosition.y + offset.y,
    });
  }
}
