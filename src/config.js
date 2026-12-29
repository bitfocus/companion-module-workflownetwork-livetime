export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the server',
			width: 6,
			default: '127.0.0.1',
			minLength: 1,
		},
		{
			type: 'secret-text',
			id: 'password',
			label: 'Server password',
			description: 'The API needs one. Turn it on in LiveTime under Preferences > Use Server Password',
			width: 6,
			default: '',
			minLength: 1,
		},
	]
}
