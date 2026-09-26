import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Trace } from "./Trace";

export class Line extends Trace {
  private readonly initialCoordinates: [number, number, number, number];

  constructor(
    public raw: IPCB_PrimitiveLine,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialCoordinates = [
      raw.getState_StartX(),
      raw.getState_StartY(),
      raw.getState_EndX(),
      raw.getState_EndY(),
    ];
  }

  protected async moveDirect(offset: Vector2): Promise<void> {
    await eda.pcb_PrimitiveLine.modify(this.raw.getState_PrimitiveId(), {
      startX: this.initialCoordinates[0] + offset.x,
      startY: this.initialCoordinates[1] + offset.y,
      endX: this.initialCoordinates[2] + offset.x,
      endY: this.initialCoordinates[3] + offset.y,
    });
  }
}
