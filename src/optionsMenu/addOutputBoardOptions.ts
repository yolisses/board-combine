import type { CreateDesignPortalComponent } from '../preview/DesignPortalComponents';
import type { DesignPortalEvents } from '../preview/DesignPortalEvents';
import type { CutLineMode } from './packingSettingTypes';
import { t } from '../i18n';

export async function addOutputBoardOptions(
	createComponent: CreateDesignPortalComponent,
	events: DesignPortalEvents,
	cutLineMode: CutLineMode,
	setCutLineMode: (value: CutLineMode) => void,
	removeBoardAffixes: boolean,
	setRemoveBoardAffixes: (value: boolean) => void,
): Promise<void> {
	await createComponent(
		'cut-line-mode-title',
		'Text',
		{ value: t('Cut line output'), fontSize: 12 },
		'settings-column',
	);
	await createComponent(
		'cut-line-mode',
		'RadioGroup',
		{
			group: [
				{ value: 'disabled', text: t('Disabled') },
				{ value: 'solder-mask', text: t('Solder mask') },
				{ value: 'silkscreen', text: t('Silkscreen') },
				{ value: 'v-cut', text: t('V-cut') },
			],
			selectedValue: cutLineMode,
			gap: 8,
			...events.register('onChange', (value) => {
				if (
					value === 'disabled'
					|| value === 'solder-mask'
					|| value === 'silkscreen'
					|| value === 'v-cut'
				) {
					setCutLineMode(value);
				}
			}),
		},
		'settings-column',
	);
	await createComponent(
		'remove-board-affixes-option',
		'CheckBox',
		{
			checked: removeBoardAffixes,
			text: t('Remove board affixes from designators'),
			...events.register('onChange', (value) => {
				if (typeof value === 'boolean') {
					setRemoveBoardAffixes(value);
				}
			}),
		},
		'settings-column',
	);
}
