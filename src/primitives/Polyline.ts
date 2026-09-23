import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";
import { movePolygon } from "./movePolygon";

export class Polyline extends Primitive {
  constructor(public raw: IPCB_PrimitivePolyline) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    await eda.pcb_PrimitivePolyline.modify(this.raw.getState_PrimitiveId(), {
      polygon: movePolygon(this.raw.getState_Polygon(), offset),
    });
  }
}
