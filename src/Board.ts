import { Vector2 } from "./geometry/Vector2";
import { Primitive } from "./primitives/Primitive";
import { Rect } from "./Rect";

export class Board {
  constructor(
    public rect: Rect,
    public primitives: Primitive[],
  ) {}

  async move(offset: Vector2): Promise<void> {
    this.rect.position.x += offset.x;
    this.rect.position.y += offset.y;

    await Promise.all(
      this.primitives.map((primitive) => {
        return primitive.move(offset);
      }),
    );
  }
}
