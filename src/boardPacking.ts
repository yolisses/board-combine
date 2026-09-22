import { packShelf } from "../pack/shelfPacker";
import { BoardSpec, PanelResult } from "../pack/types";
import { mmToMils } from "../pack/units";
import { Rect } from "./Rect";

const BOARD_MARGIN_MM = 1;
const EDGE_MARGIN_MM = 1;

export interface BoardOrigin {
    x: number;
    y: number;
}

export function packOutlines(rects: Rect[]): {
    origin: BoardOrigin;
    result: PanelResult;
} {
    const boards: BoardSpec[] = rects.map((rect, index) => ({
        id: String(index),
        width: mmToMils(rect.size.x),
        height: mmToMils(rect.size.y),
        allowRotation: true,
    }));
    const boardMargin = mmToMils(BOARD_MARGIN_MM);
    const edgeMargin = mmToMils(EDGE_MARGIN_MM);
    const panelWidth =
        boards.reduce((width, board) => width + board.width, 0) +
        edgeMargin * 2 +
        boardMargin * 2 * Math.max(boards.length - 1, 0);
    const panelHeight =
        Math.max(...boards.map((board) => Math.max(board.width, board.height))) +
        edgeMargin * 2;
    const result = packShelf(boards, {
        panelWidth,
        panelHeight,
        edgeMargin,
        boardMargin,
    });

    if (result.unplaced.length > 0) {
        throw new Error(
            `Unable to place ${result.unplaced.length} board outline(s).`,
        );
    }

    const origin = rects.reduce(
        (current, rect) => ({
            x: Math.min(current.x, rect.position.x),
            y: Math.min(current.y, rect.position.y),
        }),
        { x: Number.POSITIVE_INFINITY, y: Number.POSITIVE_INFINITY },
    );

    return { origin, result };
}
