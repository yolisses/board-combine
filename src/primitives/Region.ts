import { Rect } from "../geometry/Rect";
import { Primitive } from "./Primitive";
import { movePolygonSource } from "./movePolygon";

export class Region extends Primitive {
  private readonly initialPolygonSource: TPCB_PolygonSourceArray;

  constructor(
    public raw: IPCB_PrimitiveRegion,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialPolygonSource = [...raw.getState_ComplexPolygon().getSource()];
  }

  async move(): Promise<void> {
    await eda.pcb_PrimitiveRegion.modify(this.raw.getState_PrimitiveId(), {
      complexPolygon: movePolygonSource(
        this.initialPolygonSource,
        this.boardRect.rotated ? { x: 0, y: 0 } : this.getBoardOffset(),
        this.boardRect.rotated
          ? (point) => this.transformBoardPoint(point)
          : undefined,
      ),
    });
  }
}
