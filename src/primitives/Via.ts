import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Trace } from "./Trace";

export class Via extends Trace {
  private readonly initialPosition: Vector2;

  constructor(
    public raw: IPCB_PrimitiveVia,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialPosition = { x: raw.getState_X(), y: raw.getState_Y() };
  }

  protected async moveDirect(
    offset: Vector2,
    toBoardPosition = false,
  ): Promise<void> {
    const position = toBoardPosition
      ? this.transformBoardPoint(this.initialPosition)
      : {
          x: this.initialPosition.x + offset.x,
          y: this.initialPosition.y + offset.y,
        };
    await eda.pcb_PrimitiveVia.modify(this.raw.getState_PrimitiveId(), {
      x: position.x,
      y: position.y,
    });
  }
}
