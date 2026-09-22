type Component = IPCB_PrimitiveComponent;

export type ComponentGroup = Set<string>;

export function findComponentGroups(
    rects: Array<{ position: { x: number; y: number }; size: { x: number; y: number } }>,
    components: Component[],
): ComponentGroup[] {
    return rects.map((rect) => {
        const groups = new Set<string>();
        for (const component of components) {
            if (!isInside(rect, component.getState_X(), component.getState_Y())) {
                continue;
            }

            const properties = component.getState_OtherProperty();
            const groupId = properties?.["Group ID"];
            const reuseBlock = properties?.["Reuse Block"];
            if (typeof groupId === "string") {
                groups.add(makeGroupKey(reuseBlock, groupId));
            }
        }
        return groups;
    });
}

export function componentsInGroups(
    components: Component[],
    groups: ComponentGroup,
): Component[] {
    return components.filter((component) => {
        const properties = component.getState_OtherProperty();
        const groupId = properties?.["Group ID"];
        const reuseBlock = properties?.["Reuse Block"];
        return (
            typeof groupId === "string" &&
            groups.has(makeGroupKey(reuseBlock, groupId))
        );
    });
}

function isInside(
    rect: { position: { x: number; y: number }; size: { x: number; y: number } },
    x: number,
    y: number,
): boolean {
    return (
        x >= rect.position.x &&
        x <= rect.position.x + rect.size.x &&
        y >= rect.position.y &&
        y <= rect.position.y + rect.size.y
    );
}

function makeGroupKey(
    reuseBlock: string | number | boolean | undefined,
    groupId: string,
): string {
    return `${typeof reuseBlock === "string" ? reuseBlock : ""}:${groupId}`;
}
