import { DesignPortalEvents } from './preview/DesignPortalEvents';

export function openMinimalModalTest(): void {
	const portal = eda.sys_Dialog.createDesignPortal();
	const events = new DesignPortalEvents();
	const handles = [
		'minimal-modal-test-dialog',
		'minimal-modal-test-input',
		'minimal-modal-test-close',
	];
	let closed = false;

	const close = () => {
		if (closed) {
			return;
		}
		closed = true;
		try {
			for (const handle of [...handles].reverse()) {
				portal.detachComponent(handle);
			}
		}
		finally {
			events.clear();
		}
	};

	portal.createComponent(
		'minimal-modal-test-dialog',
		'Dialog',
		{
			title: 'Bare API Modal Test',
			width: 400,
			height: 180,
			modal: true,
			// maxDragX: 1000,
			maxDragY: 30,
			...events.register('onClose', close),
		},
		events.dispatch,
	);
	portal.createComponent('minimal-board', 'Board', {
		title: 'Test 1',
	}, events.dispatch, 'minimal-modal-test-dialog');
	portal.createComponent(
		'minimal-modal-test-input',
		'Input',
		{
			type: 'text',
			value: 'Click here and try typing',
		},
		events.dispatch,
		'minimal-board',
	);
	portal.createComponent(
		'minimal-modal-test-close',
		'Button',
		{
			text: 'Close',
			...events.register('onClick', close),
		},
		events.dispatch,
		'minimal-modal-test-dialog',
	);
}
