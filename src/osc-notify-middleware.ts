import { SessionMiddleware } from 'tabby-terminal'

import { normalizeOscNotifyConfig, OscNotifyConfig } from './config'
import { parseOsc9Sequence } from './osc-message'
import { OSCStreamParser } from './osc-stream-parser'

export interface OscNotifyMiddlewareOptions {
    getTitle: () => string
    getRawConfig: () => unknown
}

export default class OscNotifyMiddleware extends SessionMiddleware {
    private readonly parser = new OSCStreamParser()
    private permissionRequested = false
    private lastNotificationAt = 0

    constructor(private readonly options: OscNotifyMiddlewareOptions) {
        super()
    }

    feedFromSession(data: Buffer): void {
        for (const sequence of this.parser.feed(data)) {
            this.processSequence(sequence)
        }

        super.feedFromSession(data)
    }

    close(): void {
        this.parser.reset()
        super.close()
    }

    private processSequence(sequence: string): void {
        const parsed = parseOsc9Sequence(sequence)
        if (!parsed) {
            return
        }

        const config = normalizeOscNotifyConfig(this.options.getRawConfig())
        if (!config.enabled) {
            return
        }

        if (parsed.type === 'progress' && config.ignoreOsc9Progress) {
            return
        }

        if (parsed.type !== 'notify') {
            return
        }

        let body = parsed.message
        if (config.trimBody) {
            body = body.trim()
        }

        if (config.ignoreEmptyBody && body.length === 0) {
            return
        }

        if (config.ignorePureNumberBody && /^\d+$/.test(body)) {
            return
        }

        if (config.minIntervalMs > 0 && Date.now() - this.lastNotificationAt < config.minIntervalMs) {
            return
        }

        if (!this.canNotify()) {
            return
        }

        this.lastNotificationAt = Date.now()
        this.showNotification(this.resolveTitle(config), body)
    }

    private resolveTitle(config: OscNotifyConfig): string {
        const title = this.options.getTitle().trim()
        return title.length > 0 ? title : config.defaultTitle
    }

    private canNotify(): boolean {
        if (typeof Notification === 'undefined') {
            return false
        }

        if (Notification.permission === 'granted') {
            return true
        }

        if (Notification.permission === 'default' && !this.permissionRequested) {
            this.permissionRequested = true
            void Notification.requestPermission().catch(() => undefined)
        }

        return false
    }

    private showNotification(title: string, body: string): void {
        try {
            new Notification(title, { body })
        } catch (error) {
            console.debug('[tabby-mingze-osc-notify] Failed to display notification:', error)
        }
    }
}
