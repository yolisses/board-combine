import { Primitive } from "../primitives/Primitive";
import { RawPrimitive } from "../primitives/RawPrimitive";
import { UnknownPrimitive } from "../primitives/UnknownPrimitive";
import { Via } from "../primitives/Via";

export function createPrimitive(rawPrimitive: RawPrimitive): Primitive {
  console.log(rawPrimitive);
  const type = rawPrimitive.getState_PrimitiveType();
  if (type === EPCB_PrimitiveType.VIA) {
    return new Via(rawPrimitive);
  } else {
    return new UnknownPrimitive(rawPrimitive);
  }
}
