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

  protected transformBoardPoint(point: Vector2): Vector2 {
    const relativeX = point.x - this.initialBoardPosition.x;
    const relativeY = point.y - this.initialBoardPosition.y;

    if (this.boardRect.rotated) {
      return {
        x: this.boardRect.position.x + this.boardRect.size.x + relativeY,
        y: this.boardRect.position.y - relativeX,
      };
    }

    return {
      x: this.boardRect.position.x + relativeX,
      y: this.boardRect.position.y + relativeY,
    };
  }

  protected getBoardRotation(initialRotation = 0): number {
    return (initialRotation + (this.boardRect.rotated ? 270 : 0)) % 360;
  }

  async completeMove(): Promise<void> {}

  async prepareMove(_stageIndex?: number): Promise<void> {}
}
