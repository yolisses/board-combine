import { Rect } from "../../geometry/Rect";
import { Item } from "../Item";
import { SelectionResult } from "./SelectionResult";
import { SelectionStrategy } from "./SelectionStrategy";

export class SmallestSideSelectionStrategy extends SelectionStrategy {
  select(items: Item[], emptyRects: Rect[]): SelectionResult {
    throw new Error("Method not implemented.");
  }
}
