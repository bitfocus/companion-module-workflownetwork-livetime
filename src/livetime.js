import { InstanceStatus } from '@companion-module/base'

const PORT = 1909
const TIMEOUT = 5000
const RETRY = 30_000

export class LiveTime {
	#base
	#password
	#events
	#retry
	#abort = new AbortController()

	/**
	 * @param {{ host: string, password: string }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, password }, events) {
		this.#events = events
		if (!host || !password) {
			events.onStatus(InstanceStatus.BadConfig, `Enter the ${host ? 'server password' : 'address of the server'}`)
			return
		}
		this.#base = `http://${host.includes(':') ? `[${host}]` : host}:${PORT}/api/`
		this.#password = password
		events.onStatus(InstanceStatus.Connecting)
	}

	destroy() {
		clearTimeout(this.#retry)
		this.#abort.abort()
	}

	/** Checks that the server answers, and keeps trying until it does */
	async connect() {
		if (!this.#base) return
		clearTimeout(this.#retry)
		try {
			await this.#request('GET', 'status')
		} catch (err) {
			if (this.#abort.signal.aborted) return
			this.#events.onStatus(InstanceStatus.ConnectionFailure, describe(err))
			clearTimeout(this.#retry)
			this.#retry = setTimeout(() => this.connect(), RETRY)
		}
	}

	startTimer(timer) {
		return this.#send(`timer/${timer}/start`)
	}

	stopTimer(timer) {
		return this.#send(`timer/${timer}/stop`)
	}

	setTimer(timer, mode, seconds) {
		return this.#send(`timer/${timer}/start?countmode=${mode}${mode === 'time' ? '' : `&time=${seconds}`}`)
	}

	resetTimer(timer, start) {
		return this.#send(`timer/${timer}/reset?start=${start}`)
	}

	/** @param {'add' | 'subtract'} change */
	changeTimer(timer, change, seconds) {
		return this.#send(`timer/${timer}/${change}?time=${seconds}`)
	}

	showOverlay(show) {
		return this.#send(`overlay/${show ? 'show' : 'hide'}`)
	}

	recallPreset(id) {
		return this.#send(`presets/${id}/restore`)
	}

	stepPreset(direction) {
		return this.#send(`presets/${direction}`)
	}

	async #send(command) {
		if (!this.#base) return
		this.#events.onLog('debug', `Sending: ${command}`)
		try {
			const status = await this.#request('POST', command)
			if (status >= 400) this.#events.onLog('warn', `LiveTime refused ${command}: HTTP ${status}`)
		} catch (err) {
			if (this.#abort.signal.aborted) return
			this.#events.onLog('warn', `Command failed: ${describe(err)}`)
			await this.connect()
		}
	}

	async #request(method, path) {
		const response = await fetch(this.#base + path, {
			method,
			headers: { password: this.#password, ...(method === 'POST' && { 'Content-Type': 'application/json' }) },
			body: method === 'POST' ? '{}' : undefined,
			signal: AbortSignal.any([this.#abort.signal, AbortSignal.timeout(TIMEOUT)]),
		})
		await response.arrayBuffer()
		clearTimeout(this.#retry)
		if (response.status === 401 || response.status === 403)
			this.#events.onStatus(InstanceStatus.AuthenticationFailure, 'Check the server password')
		else this.#events.onStatus(InstanceStatus.Ok)
		return response.status
	}
}

function describe(err) {
	if (err.name === 'TimeoutError') return 'LiveTime does not answer'
	if (err.cause?.code === 'ECONNREFUSED') return 'Connection refused. Is the API turned on?'
	return err.cause?.message || err.message
}
