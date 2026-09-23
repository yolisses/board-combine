import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export abstract class Trace extends Primitive {
  protected abstract moveDirect(offset: Vector2): Promise<void>;

  async prepareMove(rect: Rect): Promise<void> {
    const stagingDistance =
      Math.max(Math.abs(rect.size.x), Math.abs(rect.size.y), 1000) + 1000;
    await this.moveDirect({ x: stagingDistance, y: stagingDistance });
  }

  async move(_offset: Vector2): Promise<void> {}

  async completeMove(offset: Vector2): Promise<void> {
    await this.moveDirect(offset);
  }
}
