import { Rect } from "../geometry/Rect";
import { Vector2 } from "../geometry/Vector2";
import { Primitive } from "./Primitive";

export class Pad extends Primitive {
  private readonly initialPosition: Vector2;
  private readonly initialRotation: number;
  private readonly initialHoleRotation: number;

  constructor(
    public raw: IPCB_PrimitivePad,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialPosition = { x: raw.getState_X(), y: raw.getState_Y() };
    this.initialRotation = raw.getState_Rotation();
    this.initialHoleRotation = raw.getState_HoleRotation();
  }

  async move(): Promise<void> {
    const position = this.transformBoardPoint(this.initialPosition);
    await eda.pcb_PrimitivePad.modify(this.raw.getState_PrimitiveId(), {
      x: position.x,
      y: position.y,
      rotation: this.getBoardRotation(this.initialRotation),
      holeRotation: this.getBoardRotation(this.initialHoleRotation),
    });
  }
}
