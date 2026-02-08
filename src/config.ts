import { ConfigProvider } from 'tabby-core'

export const OSC_NOTIFY_CONFIG_KEY = 'mingzeOscNotify'

export interface OscNotifyConfig {
    enabled: boolean
    ignoreOsc9Progress: boolean
    ignoreEmptyBody: boolean
    ignorePureNumberBody: boolean
    minIntervalMs: number
    defaultTitle: string
    trimBody: boolean
}

export const DEFAULT_OSC_NOTIFY_CONFIG: OscNotifyConfig = {
    enabled: true,
    ignoreOsc9Progress: true,
    ignoreEmptyBody: true,
    ignorePureNumberBody: false,
    minIntervalMs: 250,
    defaultTitle: 'Tabby',
    trimBody: true,
}

export class OscNotifyConfigProvider extends ConfigProvider {
    defaults = {
        [OSC_NOTIFY_CONFIG_KEY]: DEFAULT_OSC_NOTIFY_CONFIG,
    }
}

export function normalizeOscNotifyConfig(rawConfig: unknown): OscNotifyConfig {
    const raw = isRecord(rawConfig) ? rawConfig : {}

    return {
        enabled: asBoolean(raw.enabled, DEFAULT_OSC_NOTIFY_CONFIG.enabled),
        ignoreOsc9Progress: asBoolean(raw.ignoreOsc9Progress, DEFAULT_OSC_NOTIFY_CONFIG.ignoreOsc9Progress),
        ignoreEmptyBody: asBoolean(raw.ignoreEmptyBody, DEFAULT_OSC_NOTIFY_CONFIG.ignoreEmptyBody),
        ignorePureNumberBody: asBoolean(raw.ignorePureNumberBody, DEFAULT_OSC_NOTIFY_CONFIG.ignorePureNumberBody),
        minIntervalMs: asNonNegativeInteger(raw.minIntervalMs, DEFAULT_OSC_NOTIFY_CONFIG.minIntervalMs),
        defaultTitle: asString(raw.defaultTitle, DEFAULT_OSC_NOTIFY_CONFIG.defaultTitle),
        trimBody: asBoolean(raw.trimBody, DEFAULT_OSC_NOTIFY_CONFIG.trimBody),
    }
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object'
}

function asBoolean(value: unknown, fallback: boolean): boolean {
    return typeof value === 'boolean' ? value : fallback
}

function asString(value: unknown, fallback: string): string {
    if (typeof value !== 'string') {
        return fallback
    }

    const normalized = value.trim()
    return normalized.length > 0 ? normalized : fallback
}

function asNonNegativeInteger(value: unknown, fallback: number): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return fallback
    }

    const intValue = Math.floor(value)
    return intValue >= 0 ? intValue : fallback
}
