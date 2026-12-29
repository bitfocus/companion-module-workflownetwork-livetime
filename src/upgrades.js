const TIMED_ACTIONS = ['mainSet', 'mainUpdate', 'auxSet', 'auxUpdate']

/** The API also accepts mm:ss and hh:mm:ss, so these may have been saved */
const toSeconds = (text) => text.split(':').reduce((total, part) => total * 60 + Number(part), 0)

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the password moved to the secrets store, and times were text
	(_context, { config, secrets, actions }) => {
		const result = { updatedConfig: null, updatedSecrets: null, updatedActions: [], updatedFeedbacks: [] }
		if (config?.password !== undefined) {
			result.updatedSecrets = { ...secrets, password: secrets?.password || config.password }
			delete config.password
			result.updatedConfig = config
		}
		for (const action of actions) {
			if (!TIMED_ACTIONS.includes(action.actionId)) continue
			// The time could be left empty
			const sec = action.options.sec ?? { isExpression: false, value: '' }
			if (typeof sec.value !== 'string' || sec.isExpression) continue
			const number = toSeconds(sec.value)
			if (Number.isNaN(number)) continue
			action.options.sec = { isExpression: false, value: number }
			result.updatedActions.push(action)
		}
		return result
	},
]
