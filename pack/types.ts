// All linear units are whole mils (1/1000 inch) on an integer grid — every
// position, dimension and margin is an integer. Nothing is ever placed at
// a fractional mil, so cut positions always land on marks a ruler/knife
// can actually hit. Use mmToMils() from units.ts to convert incoming
// millimeter dimensions; it always rounds UP so a board never ends up
// smaller than specified.

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A single PCB design's bounding box, as given by the consumer/caller. */
export interface BoardSpec {
  /** Unique id for this individual board instance. */
  id: string;
  width: number;
  height: number;
  /**
   * Identifies boards that share the same PCB design. Used for clustering
   * so identical designs land next to each other and can share cut lines.
   * Defaults to `id` if omitted (i.e. treated as unique).
   */
  designId?: string;
  /** Whether this board may be rotated 90deg to improve packing. Default true. */
  allowRotation?: boolean;
  /**
   * Convenience field: if > 1, the packer will expand this single spec into
   * `quantity` BoardSpecs (ids suffixed with -0, -1, ...) sharing designId.
   */
  quantity?: number;
}

/** A board after placement, in panel coordinates (top-left origin). */
export interface PlacedBoard {
  id: string;
  designId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotated: boolean;
  /** Which shelf row this board landed in. Useful for grouping/rendering. */
  shelfIndex: number;
}

export interface PanelizerConfig {
  panelWidth: number;
  panelHeight: number;
  /** Safety distance kept between any board and the panel edge. */
  edgeMargin: number;
  /** Minimum safety distance kept between two adjacent boards. */
  boardMargin: number;
  /**
   * Free rectangles smaller than this (in either dimension) are discarded
   * as unusable waste instead of being kept around and fragmenting further.
   * Defaults to a small value derived from margins if not provided.
   */
  minUsableDimension?: number;
}

export type CutOrientation = 'horizontal' | 'vertical';

/** A single straight, edge-to-edge cut within whatever piece it belongs to. */
export interface CutLine {
  orientation: CutOrientation;
  /** x for a vertical cut, y for a horizontal cut. */
  position: number;
  /** Perpendicular-axis start coordinate of the cut segment. */
  start: number;
  /** Perpendicular-axis end coordinate of the cut segment. */
  end: number;
  /** Pass 1 = separates shelves/rows; Pass 2 = separates boards within a shelf. */
  pass: 1 | 2;
}

export interface PanelResult {
  panel: PanelizerConfig;
  placed: PlacedBoard[];
  unplaced: BoardSpec[];
  cutList: CutLine[];
}

export interface ValidationIssue {
  type: 'out-of-bounds' | 'overlap' | 'margin-violation';
  message: string;
  boardIds: string[];
}
