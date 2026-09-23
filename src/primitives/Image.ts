import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Image extends Primitive {
  constructor(public raw: IPCB_PrimitiveImage) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    await eda.pcb_PrimitiveImage.modify(this.raw.getState_PrimitiveId(), {
      x: this.raw.getState_X() + offset.x,
      y: this.raw.getState_Y() + offset.y,
    });
  }
}
