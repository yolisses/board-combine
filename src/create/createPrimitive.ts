import { Rect } from "../geometry/Rect";
import { Arc } from "../primitives/Arc";
import { Attribute } from "../primitives/Attribute";
import { Component } from "../primitives/Component";
import { Dimension } from "../primitives/Dimension";
import { Fill } from "../primitives/Fill";
import { Image } from "../primitives/Image";
import { Line } from "../primitives/Line";
import { ObjectPrimitive } from "../primitives/Object";
import { Pad } from "../primitives/Pad";
import { Polyline } from "../primitives/Polyline";
import { Pour } from "../primitives/Pour";
import { Primitive } from "../primitives/Primitive";
import { RawPrimitive } from "../primitives/RawPrimitive";
import { Region } from "../primitives/Region";
import { StringPrimitive } from "../primitives/String";
import { Via } from "../primitives/Via";

export function createPrimitive(
  rawPrimitive: RawPrimitive,
  boardRect: Rect,
): Primitive {
  const type = rawPrimitive.getState_PrimitiveType();
  switch (type) {
    case EPCB_PrimitiveType.ARC:
      return new Arc(rawPrimitive as IPCB_PrimitiveArc, boardRect);
    case EPCB_PrimitiveType.ATTRIBUTE:
      return new Attribute(rawPrimitive as IPCB_PrimitiveAttribute, boardRect);
    case EPCB_PrimitiveType.COMPONENT:
      return new Component(
        rawPrimitive.getState_PrimitiveId(),
        {
          x: (rawPrimitive as IPCB_PrimitiveComponent).getState_X(),
          y: (rawPrimitive as IPCB_PrimitiveComponent).getState_Y(),
        },
        (rawPrimitive as IPCB_PrimitiveComponent).getState_Rotation(),
        boardRect,
      );
    case EPCB_PrimitiveType.DIMENSION:
      return new Dimension(rawPrimitive as IPCB_PrimitiveDimension, boardRect);
    case EPCB_PrimitiveType.FILL:
      return new Fill(rawPrimitive as IPCB_PrimitiveFill, boardRect);
    case EPCB_PrimitiveType.IMAGE:
      return new Image(rawPrimitive as IPCB_PrimitiveImage, boardRect);
    case EPCB_PrimitiveType.LINE:
      return new Line(rawPrimitive as IPCB_PrimitiveLine, boardRect);
    case EPCB_PrimitiveType.OBJECT:
      return new ObjectPrimitive(
        rawPrimitive as IPCB_PrimitiveObject,
        boardRect,
      );
    case EPCB_PrimitiveType.PAD:
      // case EPCB_PrimitiveType.COMPONENT_PAD:
      return new Pad(rawPrimitive as IPCB_PrimitivePad, boardRect);
    case EPCB_PrimitiveType.POLYLINE:
      return new Polyline(rawPrimitive as IPCB_PrimitivePolyline, boardRect);
    case EPCB_PrimitiveType.POUR:
      return new Pour(rawPrimitive as IPCB_PrimitivePour, boardRect);
    case EPCB_PrimitiveType.REGION:
      return new Region(rawPrimitive as IPCB_PrimitiveRegion, boardRect);
    case EPCB_PrimitiveType.STRING:
      return new StringPrimitive(
        rawPrimitive as IPCB_PrimitiveString,
        boardRect,
      );
    case EPCB_PrimitiveType.VIA:
      return new Via(rawPrimitive as IPCB_PrimitiveVia, boardRect);
    default:
      throw new Error(`Unsupported primitive type: ${type}`);
  }
}
