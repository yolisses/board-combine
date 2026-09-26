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

  protected async moveDirect(
    offset: Vector2,
    toBoardPosition = false,
  ): Promise<void> {
    const start = toBoardPosition
      ? this.transformBoardPoint({
          x: this.initialCoordinates[0],
          y: this.initialCoordinates[1],
        })
      : {
          x: this.initialCoordinates[0] + offset.x,
          y: this.initialCoordinates[1] + offset.y,
        };
    const end = toBoardPosition
      ? this.transformBoardPoint({
          x: this.initialCoordinates[2],
          y: this.initialCoordinates[3],
        })
      : {
          x: this.initialCoordinates[2] + offset.x,
          y: this.initialCoordinates[3] + offset.y,
        };
    await eda.pcb_PrimitiveLine.modify(this.raw.getState_PrimitiveId(), {
      startX: start.x,
      startY: start.y,
      endX: end.x,
      endY: end.y,
    });
  }
}
