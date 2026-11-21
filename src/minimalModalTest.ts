export function openMinimalModalTest(): void {
	const portal = eda.sys_Dialog.createDesignPortal();
	const dispatch = () => {};

	portal.createComponent(
		'minimal-modal-test-dialog',
		'Dialog',
		{
			title: 'Bare API Modal Test',
			width: 400,
			height: 180,
			modal: true,
		},
		dispatch,
	);
	portal.createComponent(
		'minimal-modal-test-input',
		'Input',
		{
			type: 'text',
			value: 'Click here and try typing',
		},
		dispatch,
		'minimal-modal-test-dialog',
	);
}
