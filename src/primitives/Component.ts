import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Component extends Primitive {
  constructor(public readonly primitiveId: string) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    const current = await eda.pcb_PrimitiveComponent.get(this.primitiveId);
    if (!current) {
      return;
    }

    await eda.pcb_PrimitiveComponent.modify(this.primitiveId, {
      x: current.getState_X() + offset.x,
      y: current.getState_Y() + offset.y,
    });
  }
}
