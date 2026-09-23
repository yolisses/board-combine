import { Item } from "../Item";

export abstract class SortStrategy {
  abstract sort(items: Item[]): Item[];
}
