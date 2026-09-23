import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";

export abstract class Primitive {
  abstract move(offset: Vector2): Promise<void>;

  async completeMove(_offset: Vector2): Promise<void> {}

  async prepareMove(_rect: Rect): Promise<void> {}
}
