/**
 * 入口文件 / Entry File
 *
 * 本文件为默认扩展入口文件，如果你想要配置其它文件作为入口文件，
 * 请修改 `extension.json` 中的 `entry` 字段。
 * This is the default extension entry file. If you want to use another file as the entry,
 * please modify the `entry` field in `extension.json`.
 *
 * 请在此处使用 `export`  导出所有你希望在 `headerMenus` 中引用的方法，
 * 方法通过方法名与 `headerMenus` 关联。
 * Please use `export` here to export all methods you want to reference in `headerMenus`.
 * Methods are associated with `headerMenus` by their method names.
 *
 * 如需了解更多开发细节，请阅读：
 * https://prodocs.lceda.cn/cn/api/guide/
 * For more development details, please visit:
 * https://prodocs.easyeda.com/en/api/guide/
 */

import { packShelf } from "../pack/shelfPacker";
import { BoardSpec } from "../pack/types";
import { mmToMils } from "../pack/units";
import { getPolylineBoundingRect } from "./getPolylineBoundingRect";

const BOARD_OUTLINE_LAYER = 11;
const BOARD_MARGIN_MM = 1;
const EDGE_MARGIN_MM = 1;
const MILS_PER_MM = 1 / 0.0254;

// eslint-disable-next-line unused-imports/no-unused-vars
export function activate(status?: "onStartupFinished", arg?: string): void { }

export async function main(): Promise<void> {
  const polylines = await eda.pcb_PrimitivePolyline.getAll();
  const outlines = polylines.filter(
    (polyline) => polyline.getState_Layer() === BOARD_OUTLINE_LAYER,
  );

  if (outlines.length === 0) {
    eda.sys_Dialog.showInformationMessage(
      "No board outlines found on the board outline layer.",
      "Board Combine",
    );
    return;
  }

  const boundingRects = outlines.map(getPolylineBoundingRect);
  const components = await eda.pcb_PrimitiveComponent.getAll();
  const componentGroups = boundingRects.map((rect) => {
    const groups = new Set<string>();
    for (const component of components) {
      const x = component.getState_X();
      const y = component.getState_Y();
      if (
        x < rect.position.x ||
        x > rect.position.x + rect.size.x ||
        y < rect.position.y ||
        y > rect.position.y + rect.size.y
      ) {
        continue;
      }

      const properties = component.getState_OtherProperty();
      const groupId = properties?.["Group ID"];
      const reuseBlock = properties?.["Reuse Block"];
      if (typeof groupId === "string") {
        groups.add(
          `${typeof reuseBlock === "string" ? reuseBlock : ""}:${groupId}`,
        );
      }
    }
    return groups;
  });
  const boards: BoardSpec[] = boundingRects.map((rect, index) => ({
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

  const origin = boundingRects.reduce(
    (current, rect) => ({
      x: Math.min(current.x, rect.position.x),
      y: Math.min(current.y, rect.position.y),
    }),
    { x: Number.POSITIVE_INFINITY, y: Number.POSITIVE_INFINITY },
  );

  await Promise.all(
    result.placed.map(async (placement) => {
      const index = Number(placement.id);
      const rect = boundingRects[index];
      const width = placement.rotated ? rect.size.y : rect.size.x;
      const height = placement.rotated ? rect.size.x : rect.size.y;
      const polygon = eda.pcb_MathPolygon.createPolygon([
        "R",
        origin.x + placement.x / MILS_PER_MM,
        origin.y + placement.y / MILS_PER_MM,
        width,
        height,
        0,
        0,
      ]);

      if (!polygon) {
        throw new Error(`Unable to create outline polygon for board ${index}.`);
      }

      await eda.pcb_PrimitivePolyline.modify(outlines[index], { polygon });

      const source = boundingRects[index];
      const targetX = origin.x + placement.x / MILS_PER_MM;
      const targetY = origin.y + placement.y / MILS_PER_MM;
      const groups = componentGroups[index];
      await Promise.all(
        components
          .filter((component) => {
            const properties = component.getState_OtherProperty();
            const groupId = properties?.["Group ID"];
            const reuseBlock = properties?.["Reuse Block"];
            return (
              typeof groupId === "string" &&
              groups.has(
                `${typeof reuseBlock === "string" ? reuseBlock : ""}:${groupId}`,
              )
            );
          })
          .map(async (component) => {
            const relativeX = component.getState_X() - source.position.x;
            const relativeY = component.getState_Y() - source.position.y;
            if (!placement.rotated) {
              component.setState_X(targetX + relativeX);
              component.setState_Y(targetY + relativeY);
              return;
            }

            component.setState_X(targetX + source.size.y - relativeY);
            component.setState_Y(targetY + relativeX);
            component.setState_Rotation(component.getState_Rotation() + 90);
          }),
      );
    }),
  );

  console.log(`Placed ${result.placed.length} board outline(s).`);
  // eda.sys_Dialog.showInformationMessage(
  // 	eda.sys_I18n.text(
  // 		'EasyEDA extension SDK v',
  // 		undefined,
  // 		undefined,
  // 		extensionConfig.version,
  // 	),
  // 	eda.sys_I18n.text('Board Combine'),
  // );
}
