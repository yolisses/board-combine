export async function removeBoardFromDesignators(
	handledPrimitiveIds: ReadonlySet<string> = new Set(),
) {
	const all = await eda.pcb_PrimitiveComponent.getAll();

	// Only real parts have a designator — skip sheet symbols, netports, etc.
	const parts = all.filter((component) => {
		return component.getState_PrimitiveType() === 'Component'
			&& !handledPrimitiveIds.has(component.getState_PrimitiveId())
			&& component.getState_Designator();
	});

	await Promise.all(
		parts.map(async (comp) => {
			const original = comp.getState_Designator();
			if (!original)
				return;

			const cleaned = original.split('$')[0]; // "C1$CBB?" -> "C1"

			if (cleaned !== original) {
				await eda.pcb_PrimitiveComponent.modify(comp.getState_PrimitiveId(), {
					designator: cleaned,
				});
			}
		}),
	);
}
