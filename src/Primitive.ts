import type { Vector2 } from "./Vector2";

export abstract class Primitive {
  abstract move(offset: Vector2): Promise<void>;
}
