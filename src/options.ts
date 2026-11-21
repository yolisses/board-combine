const ALLOW_OVER_LIMIT_KEY = 'board-combine.allow-over-limit';

export function getAllowOverLimit(): boolean {
	const value: unknown = eda.sys_Storage.getExtensionUserConfig(
		ALLOW_OVER_LIMIT_KEY,
	);
	if (value === undefined) {
		return false;
	}
	if (typeof value !== 'boolean') {
		throw new TypeError('Saved Board Combine options are invalid.');
	}
	return value;
}

export function openOptions(): void {
	let allowOverLimit = false;
	try {
		allowOverLimit = getAllowOverLimit();
	}
	catch (error) {
		const detail = error instanceof Error ? error.message : String(error);
		eda.sys_Message.showToastMessage(
			`Could not read Board Combine options: ${detail}`,
			ESYS_ToastMessageType.ERROR,
		);
	}

	eda.sys_Dialog.showConfirmationMessage(
		`${allowOverLimit ? 'Current setting: over-limit best-fit is allowed.' : 'Current setting: enforce the 100 x 100 mm limit.'}\nChoose whether to allow a best-fit layout beyond the limit.`,
		'Board Combine Options',
		'Allow best-fit',
		'Enforce limit',
		(allow) => {
			void saveAllowOverLimit(allow);
		},
	);
}

async function saveAllowOverLimit(allow: boolean): Promise<void> {
	try {
		const saved = await eda.sys_Storage.setExtensionUserConfig(
			ALLOW_OVER_LIMIT_KEY,
			allow,
		);
		if (!saved) {
			throw new Error('EasyEDA Pro did not save the setting.');
		}
		eda.sys_Message.showToastMessage(
			allow
				? 'Over-limit best-fit layouts are enabled.'
				: 'The 100 x 100 mm limit is enforced.',
			ESYS_ToastMessageType.SUCCESS,
		);
	}
	catch (error) {
		const detail = error instanceof Error ? error.message : String(error);
		console.error('Failed to save Board Combine options', error);
		eda.sys_Message.showToastMessage(
			`Could not save Board Combine options: ${detail}`,
			ESYS_ToastMessageType.ERROR,
		);
	}
}
