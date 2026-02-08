import { Injectable } from '@angular/core'
import { ConfigService } from 'tabby-core'
import { BaseSession, BaseTerminalTabComponent, TerminalDecorator } from 'tabby-terminal'

import { OSC_NOTIFY_CONFIG_KEY } from './config'
import OscNotifyMiddleware from './osc-notify-middleware'

@Injectable()
export default class OscNotifyDecorator extends TerminalDecorator {
    private middlewares = new Map<BaseSession, OscNotifyMiddleware>()
    private sessionTabs = new Map<BaseSession, Set<BaseTerminalTabComponent<any>>>()
    private sessionsByTab = new WeakMap<BaseTerminalTabComponent<any>, Set<BaseSession>>()

    constructor(private readonly config: ConfigService) {
        super()
    }

    attach(tab: BaseTerminalTabComponent<any>): void {
        this.subscribeUntilDetached(tab, tab.sessionChanged$.subscribe(session => {
            if (session) {
                this.attachToSession(tab, session)
            }
        }))

        if (tab.session) {
            this.attachToSession(tab, tab.session)
        }
    }

    detach(tab: BaseTerminalTabComponent<any>): void {
        const sessions = this.sessionsByTab.get(tab)
        if (sessions) {
            for (const session of sessions) {
                this.detachTabFromSession(tab, session)
            }
            sessions.clear()
            this.sessionsByTab.delete(tab)
        }

        super.detach(tab)
    }

    private attachToSession(tab: BaseTerminalTabComponent<any>, session: BaseSession): void {
        let sessionsForTab = this.sessionsByTab.get(tab)
        if (!sessionsForTab) {
            sessionsForTab = new Set()
            this.sessionsByTab.set(tab, sessionsForTab)
        }

        if (sessionsForTab.has(session)) {
            return
        }

        sessionsForTab.add(session)

        let tabsForSession = this.sessionTabs.get(session)
        if (!tabsForSession) {
            tabsForSession = new Set()
            this.sessionTabs.set(session, tabsForSession)
        }
        tabsForSession.add(tab)

        if (!this.middlewares.has(session)) {
            const middleware = new OscNotifyMiddleware({
                getTitle: () => this.resolveSessionTitle(session),
                getRawConfig: () => this.config.store?.[OSC_NOTIFY_CONFIG_KEY],
            })
            session.middleware.push(middleware)
            this.middlewares.set(session, middleware)
        }
    }

    private detachTabFromSession(tab: BaseTerminalTabComponent<any>, session: BaseSession): void {
        const tabsForSession = this.sessionTabs.get(session)
        if (!tabsForSession) {
            return
        }

        tabsForSession.delete(tab)

        if (tabsForSession.size > 0) {
            return
        }

        this.sessionTabs.delete(session)

        const middleware = this.middlewares.get(session)
        if (middleware) {
            session.middleware.remove(middleware)
            this.middlewares.delete(session)
        }
    }

    private resolveSessionTitle(session: BaseSession): string {
        const tabsForSession = this.sessionTabs.get(session)
        if (!tabsForSession) {
            return ''
        }

        for (const tab of tabsForSession) {
            const title = tab.title.trim()
            if (title.length > 0) {
                return title
            }
        }

        return ''
    }
}
