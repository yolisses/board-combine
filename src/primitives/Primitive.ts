import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";

// Unfortunately, the extension API doesn't expose a simple `move` method for
// moving a board, so for each possible primitive there should be a concrete
// class with it's own moving.
export abstract class Primitive {
  abstract move(offset: Vector2): Promise<void>;

  async completeMove(_offset: Vector2): Promise<void> {}

  async prepareMove(_rect: Rect): Promise<void> {}
}
