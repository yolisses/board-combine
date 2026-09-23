import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";
import { RawPrimitive } from "./RawPrimitive";

export class UnknownPrimitive extends Primitive {
  constructor(rawPrimitive: RawPrimitive) {
    super();
  }

  async move(offset: Vector2): Promise<void> {
    console.log("Method not implemented.");
  }
}
