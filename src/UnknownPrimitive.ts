import { Primitive } from "./Primitive";
import { RawPrimitive } from "./RawPrimitive";
import { Vector2 } from "./Vector2";

export class UnknownPrimitive extends Primitive {
  constructor(rawPrimitive: RawPrimitive) {
    super();
  }

  move(offset: Vector2): Promise<void> {
    throw new Error("Method not implemented.");
  }
}
