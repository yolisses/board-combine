import { Vector2 } from "../geometry/Vector2";

export abstract class Primitive {
  abstract move(offset: Vector2): Promise<void>;
}
