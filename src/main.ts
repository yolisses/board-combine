import { BOARD_OUTLINE_LAYER } from ".";
import { applyBoardPlacement } from "./applyBoardPlacement";
import { packOutlines } from "./boardPacking";
import { findComponentGroups } from "./componentGroups";
import { getPolylineBoundingRect } from "./getPolylineBoundingRect";


export async function main(): Promise<void> {
    const polylines = await eda.pcb_PrimitivePolyline.getAll();
    const outlines = polylines.filter(
        (polyline) => polyline.getState_Layer() === BOARD_OUTLINE_LAYER
    );

    if (outlines.length === 0) {
        eda.sys_Dialog.showInformationMessage(
            "No board outlines found on the board outline layer.",
            "Board Combine"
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
                origin
            );
        })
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
