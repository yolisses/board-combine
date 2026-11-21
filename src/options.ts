import { t } from './i18n';

const ALLOW_OVER_LIMIT_KEY = 'board-combine.allow-over-limit';

export function getAllowOverLimit(): boolean {
	const value: unknown = eda.sys_Storage.getExtensionUserConfig(
		ALLOW_OVER_LIMIT_KEY,
	);
	if (value === undefined) {
		return false;
	}
	if (typeof value !== 'boolean') {
		throw new TypeError(t('Saved Board Combine options are invalid.'));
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
			// EasyEDA's translation API uses ${1}-style substitution tokens.
			// eslint-disable-next-line no-template-curly-in-string
			t('Could not read Board Combine options: \${1}', detail),
			ESYS_ToastMessageType.ERROR,
		);
	}

	eda.sys_Dialog.showConfirmationMessage(
		[
			t(allowOverLimit ? 'Current setting: over-limit best-fit is allowed.' : 'Current setting: enforce the 100 x 100 mm limit.'),
			t('Choose whether to allow a best-fit layout beyond the limit.'),
		].join('\n'),
		t('Board Combine Options'),
		t('Allow best-fit'),
		t('Enforce limit'),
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
			throw new Error(t('EasyEDA Pro did not save the setting.'));
		}
		eda.sys_Message.showToastMessage(
			allow
				? t('Over-limit best-fit layouts are enabled.')
				: t('The 100 x 100 mm limit is enforced.'),
			ESYS_ToastMessageType.SUCCESS,
		);
	}
	catch (error) {
		const detail = error instanceof Error ? error.message : String(error);
		console.error('Failed to save Board Combine options', error);
		eda.sys_Message.showToastMessage(
			// EasyEDA's translation API uses ${1}-style substitution tokens.
			// eslint-disable-next-line no-template-curly-in-string
			t('Could not save Board Combine options: \${1}', detail),
			ESYS_ToastMessageType.ERROR,
		);
	}
}
