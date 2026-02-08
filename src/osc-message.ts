export type Osc9Event =
    | { type: 'notify'; message: string; raw: string }
    | { type: 'progress'; raw: string }
    | { type: 'empty'; raw: string }

export function parseOsc9Sequence(oscSequence: string): Osc9Event | null {
    const separatorIndex = oscSequence.indexOf(';')
    const oscCode = separatorIndex === -1 ? oscSequence : oscSequence.slice(0, separatorIndex)

    if (oscCode !== '9') {
        return null
    }

    const payload = separatorIndex === -1 ? '' : oscSequence.slice(separatorIndex + 1)
    if (payload.length === 0) {
        return { type: 'empty', raw: oscSequence }
    }

    const firstSeparatorInPayload = payload.indexOf(';')
    const firstParam = firstSeparatorInPayload === -1 ? payload : payload.slice(0, firstSeparatorInPayload)

    if (firstParam === '4' && firstSeparatorInPayload !== -1) {
        return { type: 'progress', raw: oscSequence }
    }

    return {
        type: 'notify',
        message: payload,
        raw: oscSequence,
    }
}
