import type { DesignPortalEvents } from './DesignPortalEvents';

const COMPONENT_CREATION_INTERVAL_MS = 10;

export function createDesignPortalComponents(
	portal: IDesignPortal,
	events: DesignPortalEvents,
) {
	const componentNames = new Set<string>();
	const createdHandles: string[] = [];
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
		if (componentNames.has(name)) {
			throw new Error(`Duplicate design portal component name: ${name}`);
		}
		if (parent && !componentNames.has(parent)) {
			throw new Error(`Unknown design portal parent component: ${parent}`);
		}

		portal.createComponent(
			name,
			type,
			props,
			events.dispatch,
			parent,
		);
		componentNames.add(name);
		createdHandles.push(name);
		await new Promise<void>(resolve => setTimeout(resolve, COMPONENT_CREATION_INTERVAL_MS));
	};

	const updateComponent = <T extends keyof ComponentPropsMap>(
		name: string,
		type: T,
		props: ComponentPropsMap[T],
	): void => {
		if (disposed) {
			return;
		}
		if (!componentNames.has(name)) {
			throw new Error(`Unknown design portal component name: ${name}`);
		}

		portal.updateComponent(name, type, props, events.dispatch);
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

	const detachComponent = (name: string) => {
		if (!componentNames.delete(name)) {
			return;
		}
		portal.detachComponent(name);
		const index = createdHandles.lastIndexOf(name);
		if (index >= 0) {
			createdHandles.splice(index, 1);
		}
	};

	return { createComponent, updateComponent, detachComponent, cleanup };
}

export type CreateDesignPortalComponent = ReturnType<
	typeof createDesignPortalComponents
>['createComponent'];
