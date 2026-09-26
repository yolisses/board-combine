import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Image extends Primitive {
  private readonly initialPosition: Vector2;
  private readonly initialRotation: number;

  constructor(
    public raw: IPCB_PrimitiveImage,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialPosition = { x: raw.getState_X(), y: raw.getState_Y() };
    this.initialRotation = raw.getState_Rotation();
  }

  async move(): Promise<void> {
    const position = this.transformBoardPoint(this.initialPosition);
    await eda.pcb_PrimitiveImage.modify(this.raw.getState_PrimitiveId(), {
      x: position.x,
      y: position.y,
      rotation:
        (this.initialRotation + (this.boardRect.rotated ? 90 : 0)) % 360,
    });
  }
}
