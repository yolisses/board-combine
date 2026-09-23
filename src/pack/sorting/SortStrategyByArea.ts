import { Item } from "../Item";
import { SortStrategy } from "./SortStrategy";

export class SortStrategyByArea extends SortStrategy {
  sort(items: Item[]): Item[] {
    return items.sort((a, b) => {
      const aArea = a.size.x * a.size.y;
      const bArea = b.size.x * b.size.y;
      return aArea - bArea;
    });
  }
}
