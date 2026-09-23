import { Primitive } from "./Primitive";
import type { Vector2 } from "./Vector2";

export class Via extends Primitive {
  move(offset: Vector2): Promise<void> {
    throw new Error("Method not implemented.");
  }
}
