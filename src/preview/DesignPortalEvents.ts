interface PortalEvent {
	data: unknown;
	eventId: string;
}

export class DesignPortalEvents {
	private nextId = 0;
	private readonly callbacks = new Map<string, (data: unknown) => void>();

	readonly dispatch = (event: PortalEvent): void => {
		this.callbacks.get(event.eventId)?.(event.data);
	};

	register(
		eventName: string,
		callback: (data: unknown) => void,
	): Record<string, true> {
		const eventId = String(this.nextId++);
		this.callbacks.set(eventId, callback);
		return { [`__lc_event__${eventName}:${eventId}`]: true };
	}

	clear(): void {
		this.callbacks.clear();
	}
}
