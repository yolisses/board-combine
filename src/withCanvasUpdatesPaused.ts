export async function withCanvasUpdatesPaused<T>(
	operation: () => T | Promise<T>,
): Promise<T> {
	const document = eda.pcb_Document;
	if (
		typeof document.getCanvasUpdateCalculationStatus !== 'function'
		|| typeof document.stopCanvasUpdateCalculation !== 'function'
		|| typeof document.startCanvasUpdateCalculation !== 'function'
		|| typeof document.triggerCanvasUpdateCalculation !== 'function'
	) {
		return operation();
	}

	const status = await document.getCanvasUpdateCalculationStatus();
	if (status !== 'active') {
		return operation();
	}

	if (!await document.stopCanvasUpdateCalculation()) {
		throw new Error('Failed to pause canvas update calculation.');
	}

	const resume = async () => {
		if (!await document.startCanvasUpdateCalculation()) {
			throw new Error('Failed to resume canvas update calculation.');
		}
		if (!await document.triggerCanvasUpdateCalculation()) {
			throw new Error('Failed to refresh the canvas after PCB changes.');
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
				'PCB edit failed and canvas updates could not be restored.',
			);
		}
		throw error;
	}

	await resume();
	return result;
}
