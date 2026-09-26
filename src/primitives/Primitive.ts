import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";

/** Unfortunately, the extension API doesn't expose a simple `move` method for
moving a board, so for each possible primitive there should be a concrete class
with it's own moving. */
export abstract class Primitive {
  protected readonly initialBoardPosition: Vector2;

  constructor(protected readonly boardRect: Rect) {
    this.initialBoardPosition = { ...boardRect.position };
  }

  abstract move(): Promise<void>;

  protected getBoardOffset(): Vector2 {
    return {
      x: this.boardRect.position.x - this.initialBoardPosition.x,
      y: this.boardRect.position.y - this.initialBoardPosition.y,
    };
  }

  async completeMove(): Promise<void> {}

  async prepareMove(): Promise<void> {}
}
