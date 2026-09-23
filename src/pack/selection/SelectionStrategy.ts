import { Rect } from "../../geometry/Rect";
import { Item } from "../Item";
import { SelectionResult } from "./SelectionResult";

export abstract class SelectionStrategy {
  abstract select(items: Item[], emptyRects: Rect[]): SelectionResult;
}
