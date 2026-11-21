import type { DesignPortalEvents } from './DesignPortalEvents';

const COMPONENT_CREATION_INTERVAL_MS = 10;

export function createDesignPortalComponents(
	portal: IDesignPortal,
	events: DesignPortalEvents,
	namespace: string,
) {
	const prefix = `${namespace}-${crypto.randomUUID()}`;
	const componentHandles = new Map<string, string>();
	const createdHandles: string[] = [];
	let nextId = 0;
	let disposed = false;

	const createComponent = async <T extends keyof ComponentPropsMap>(
		name: string,
		type: T,
		props: ComponentPropsMap[T],
		parent?: string,
	): Promise<void> => {
		if (disposed) {
			return;
		}
		if (componentHandles.has(name)) {
			throw new Error(`Duplicate design portal component name: ${name}`);
		}
		const parentHandle = parent ? componentHandles.get(parent) : undefined;
		if (parent && !parentHandle) {
			throw new Error(`Unknown design portal parent component: ${parent}`);
		}

		const componentHandle = `${prefix}-${nextId++}-${name}`;
		portal.createComponent(
			componentHandle,
			type,
			props,
			events.dispatch,
			parentHandle,
		);
		componentHandles.set(name, componentHandle);
		createdHandles.push(componentHandle);
		await new Promise<void>(resolve => setTimeout(resolve, COMPONENT_CREATION_INTERVAL_MS));
	};

	const cleanup = () => {
		if (disposed) {
			return;
		}
		disposed = true;
		try {
			for (const handle of createdHandles.reverse()) {
				portal.detachComponent(handle);
			}
		}
		finally {
			events.clear();
		}
	};

	return { createComponent, cleanup };
}
