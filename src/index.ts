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

import { applyBoardPlacement } from "./applyBoardPlacement";
import { packOutlines } from "./boardPacking";
import { findComponentGroups } from "./componentGroups";
import { getPolylineBoundingRect } from "./getPolylineBoundingRect";

const BOARD_OUTLINE_LAYER = 11;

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
  const componentGroups = findComponentGroups(boundingRects, components);
  const { origin, result } = packOutlines(boundingRects);

  await Promise.all(
    result.placed.map(async (placement) => {
      const index = Number(placement.id);
      await applyBoardPlacement(
        outlines[index],
        boundingRects[index],
        components,
        componentGroups[index],
        placement,
        origin,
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
