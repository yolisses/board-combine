import type { Vector2 } from "./geometry/Vector2";

export class Rect {
  constructor(
    public position: Vector2,
    public size: Vector2,
  ) {}
}
