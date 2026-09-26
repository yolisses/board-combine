import { Rect } from "../geometry/Rect";
import { Primitive } from "./Primitive";

export class Attribute extends Primitive {
  private readonly initialPosition: { x: number | null; y: number | null };
  private readonly initialRotation: number;

  constructor(
    public raw: IPCB_PrimitiveAttribute,
    boardRect: Rect,
  ) {
    super(boardRect);
    this.initialPosition = {
      x: raw.getState_X(),
      y: raw.getState_Y(),
    };
    this.initialRotation = raw.getState_Rotation();
  }

  async move(): Promise<void> {
    const offset = this.getBoardOffset();
    const position = this.transformBoardPoint({
      x: this.initialPosition.x ?? this.initialBoardPosition.x,
      y: this.initialPosition.y ?? this.initialBoardPosition.y,
    });
    await eda.pcb_PrimitiveAttribute.modify(this.raw.getState_PrimitiveId(), {
      x: this.initialPosition.x === null ? undefined : position.x,
      y: this.initialPosition.y === null ? undefined : position.y,
      rotation: this.getBoardRotation(this.initialRotation),
    });
  }
}
