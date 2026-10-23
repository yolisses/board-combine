import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

/**
 * Moving a trace triggers the automatic splitting when it intersects a pad.
 *
 * To bypass this, the trace is moved away of everything before moving other
 * elements, and only moved to the target position after them all.
 */
export abstract class Trace extends Primitive {
  constructor(boardRect: Rect) {
    super(boardRect);
  }

  protected abstract moveDirect(
    offset: Vector2,
    toBoardPosition?: boolean,
  ): Promise<void>;

  async prepareMove(stageIndex = 0): Promise<void> {
    const stagingDistance =
      Math.max(
        Math.abs(this.boardRect.size.x),
        Math.abs(this.boardRect.size.y),
        1000,
      ) + 1000;
    await this.moveDirect({
      x: stagingDistance * (stageIndex + 1),
      y: stagingDistance,
    });
  }

  async move(): Promise<void> {}

  async completeMove(): Promise<void> {
    await this.moveDirect({ x: 0, y: 0 }, true);
  }
}
