import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { getConfigFields } from './config.js'
import { LiveTime } from './livetime.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class LiveTimeInstance extends InstanceBase {
	/** @type {LiveTime | undefined} */
	server

	async init(config, _isFirstInit, secrets) {
		this.setActionDefinitions(getActions(this))
		await this.configUpdated(config, secrets)
	}

	async configUpdated(config, secrets) {
		await this.destroy()
		this.server = new LiveTime(
			{ host: config.host, password: secrets?.password },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
		void this.server.connect()
	}

	async destroy() {
		this.server?.destroy()
		this.server = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
