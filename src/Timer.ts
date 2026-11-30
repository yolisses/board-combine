export class Timer {
	timings: { name: string; durationMs: number }[] = [];
	startedAt: number;

	constructor() {
		this.startedAt = performance.now();
	}

	async add<T>(name: string,	operation: () => T | Promise<T>): Promise<T> {
		const stepStartedAt = performance.now();
		try {
			return await operation();
		}
		finally {
			this.timings.push({
				name,
				durationMs: performance.now() - stepStartedAt,
			});
		}
	}

	log() {
		const totalDuration = performance.now() - this.startedAt;
		const timingSummary = [
			...this.timings.map(
				({ name, durationMs }) => `${name}: ${durationMs.toFixed(1)} ms`,
			),
			`Total: ${totalDuration.toFixed(1)} ms`,
		].join('\n');
		console.log(`[Board Combine] Timings\n${timingSummary}`);
	}
}
