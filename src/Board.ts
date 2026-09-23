import type { Primitive } from "./Primitive";
import type { Rect } from "./Rect";
import { Vector2 } from "./Vector2";

export class Board {
  constructor(
    public rect: Rect,
    public primitives: Primitive[],
  ) {}

  move(offset: Vector2) {
    this.rect.position.x += offset.x;
    this.rect.position.y += offset.y;

    this.primitives.forEach((primitive) => {
      primitive.move(offset);
    });
  }
}
