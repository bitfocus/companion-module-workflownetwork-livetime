const MODES = [
	{ id: 'up', label: 'Count Up' },
	{ id: 'down', label: 'Count Down' },
	{ id: 'time', label: 'Time of Day' },
]
const CHANGES = [
	{ id: 'add', label: 'Add Time' },
	{ id: 'subtract', label: 'Subtract Time' },
]

const seconds = { type: 'number', id: 'sec', label: 'Time (in sec)', default: 60, min: 0, max: 359999 }

export function getActions(instance) {
	const action = (name, run, options = []) => ({
		name,
		options,
		callback: async (event) => instance.server && run(instance.server, event.options),
	})

	const timerActions = (timer, name) => ({
		[`${timer}Set`]: action(`${name} - Set`, (server, { mode, sec }) => server.setTimer(timer, mode, sec), [
			{ ...seconds, isVisibleExpression: `$(options:mode) != 'time'` },
			{
				type: 'dropdown',
				id: 'mode',
				label: 'Counter Mode',
				default: 'down',
				choices: MODES,
				disableAutoExpression: true,
			},
		]),
		[`${timer}Start`]: action(`${name} - Start`, (server) => server.startTimer(timer)),
		[`${timer}Stop`]: action(`${name} - Stop`, (server) => server.stopTimer(timer)),
		[`${timer}Reset`]: action(`${name} - Reset`, (server, { start }) => server.resetTimer(timer, start), [
			{ type: 'checkbox', id: 'start', label: 'Auto-Start', default: false, disableAutoExpression: true },
		]),
		[`${timer}Update`]: action(`${name} - Update`, (server, { mode, sec }) => server.changeTimer(timer, mode, sec), [
			seconds,
			{
				type: 'dropdown',
				id: 'mode',
				label: 'Update Type',
				default: 'add',
				choices: CHANGES,
				disableAutoExpression: true,
			},
		]),
	})

	return {
		...timerActions('main', 'Main Timer'),
		...timerActions('aux', 'Aux Timer'),
		overlayShow: action('Overlay - Show', (server) => server.showOverlay(true)),
		overlayHide: action('Overlay - Hide', (server) => server.showOverlay(false)),
		presetRecall: action('Preset - Recall', (server, { id }) => server.recallPreset(id), [
			{ type: 'number', id: 'id', label: 'Preset ID', default: 1, min: 1, max: 9999 },
		]),
		presetPrev: action('Preset - Previous', (server) => server.stepPreset('previous')),
		presetNext: action('Preset - Next', (server) => server.stepPreset('next')),
	}
}
