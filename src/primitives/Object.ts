import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class ObjectPrimitive extends Primitive {
  constructor(public raw: IPCB_PrimitiveObject) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    const x = this.raw.getState_TopLeftX();
    const y = this.raw.getState_TopLeftY();
    await eda.pcb_PrimitiveObject.modify(this.raw.getState_PrimitiveId(), {
      topLeftX: x === undefined ? undefined : x + offset.x,
      topLeftY: y === undefined ? undefined : y + offset.y,
    });
  }
}
