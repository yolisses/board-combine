import { Rect } from "../../geometry/Rect";
import { Item } from "../Item";
import { SelectionResult } from "./SelectionResult";
import { SelectionStrategy } from "./SelectionStrategy";

export class SmallestSideSelectionStrategy extends SelectionStrategy {
  select(items: Item[], emptyRects: Rect[]): SelectionResult {
    let selectedItem = items[0];
    let value = Math.min(selectedItem.size.x, selectedItem.size.y);

    items.forEach((item) => {
      const { size } = item;
      const min = Math.min(size.x, size.y);
      if (min < value) {
        value = min;
        selectedItem = item;
      }
    });

    const result: SelectionResult = {
      item:selectedItem,
      emptyRect:
    }
    return result;
  }
}
