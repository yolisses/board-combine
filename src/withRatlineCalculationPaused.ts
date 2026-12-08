export async function withRatlineCalculationPaused<T>(
	operation: () => T | Promise<T>,
): Promise<T> {
	const document = eda.pcb_Document;
	if (
		typeof document.getCalculatingRatlineStatus !== 'function'
		|| typeof document.stopCalculatingRatline !== 'function'
		|| typeof document.startCalculatingRatline !== 'function'
	) {
		return operation();
	}

	const status = await document.getCalculatingRatlineStatus();
	if (status !== 'active') {
		return operation();
	}

	if (!await document.stopCalculatingRatline()) {
		throw new Error('Failed to pause ratline calculation.');
	}

	const resume = async () => {
		if (!await document.startCalculatingRatline()) {
			throw new Error('Failed to resume ratline calculation.');
		}
	};

	let result: T;
	try {
		result = await operation();
	}
	catch (error) {
		try {
			await resume();
		}
		catch (resumeError) {
			if (error instanceof Error) {
				throw new AggregateError(
					[error, resumeError],
					`${error.message} Also, ${String(resumeError)}`,
				);
			}
			throw new AggregateError(
				[error, resumeError],
				'PCB edit failed and ratline calculation could not be restored.',
			);
		}
		throw error;
	}

	await resume();
	return result;
}
