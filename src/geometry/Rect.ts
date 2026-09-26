import type { Vector2 } from "./Vector2";

export class Rect {
  rotated = false;

  constructor(
    public position: Vector2,
    public size: Vector2,
  ) {}
}
