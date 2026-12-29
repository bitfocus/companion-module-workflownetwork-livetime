import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UpgradeScripts } from '../src/upgrades.js'

const upgrade = (props) =>
	UpgradeScripts[0]({ currentConfig: {} }, { config: null, secrets: null, actions: [], feedbacks: [], ...props })

test('the password moves to the secrets', () => {
	const result = upgrade({ config: { host: '10.0.0.1', password: 'pw' } })
	assert.deepEqual(result.updatedConfig, { host: '10.0.0.1' })
	assert.deepEqual(result.updatedSecrets, { password: 'pw' })
	assert.equal(upgrade({ config: { host: '10.0.0.1' } }).updatedConfig, null)
})

test('times become seconds', () => {
	const action = (value, isExpression = false) => ({
		id: 'a',
		controlId: 'c',
		actionId: 'mainSet',
		options: { sec: { isExpression, value }, mode: { isExpression: false, value: 'down' } },
	})
	const actions = [action('90'), action('01:01:30'), action(''), action('x'), action('90', true), action(5)]
	assert.deepEqual(
		upgrade({ actions }).updatedActions.map((a) => a.options.sec.value),
		[90, 3690, 0],
	)
})
