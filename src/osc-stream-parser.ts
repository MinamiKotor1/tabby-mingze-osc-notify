const ESC = 0x1b
const BEL = 0x07
const RIGHT_BRACKET = 0x5d
const BACKSLASH = 0x5c

enum ParserState {
    Idle,
    SawEscape,
    InOsc,
    InOscSawEscape,
}

export class OSCStreamParser {
    private state = ParserState.Idle
    private currentBytes: number[] = []

    feed(data: Buffer): string[] {
        const sequences: string[] = []

        for (const byte of data.values()) {
            switch (this.state) {
                case ParserState.Idle:
                    if (byte === ESC) {
                        this.state = ParserState.SawEscape
                    }
                    break

                case ParserState.SawEscape:
                    if (byte === RIGHT_BRACKET) {
                        this.currentBytes = []
                        this.state = ParserState.InOsc
                    } else if (byte === ESC) {
                        this.state = ParserState.SawEscape
                    } else {
                        this.state = ParserState.Idle
                    }
                    break

                case ParserState.InOsc:
                    this.handleInOscByte(byte, sequences)
                    break

                case ParserState.InOscSawEscape:
                    if (byte === BACKSLASH) {
                        this.emit(sequences)
                    } else {
                        this.currentBytes.push(ESC)
                        this.state = ParserState.InOsc
                        this.handleInOscByte(byte, sequences)
                    }
                    break
            }
        }

        return sequences
    }

    reset(): void {
        this.state = ParserState.Idle
        this.currentBytes = []
    }

    private handleInOscByte(byte: number, sequences: string[]): void {
        if (byte === BEL) {
            this.emit(sequences)
            return
        }

        if (byte === ESC) {
            this.state = ParserState.InOscSawEscape
            return
        }

        this.currentBytes.push(byte)
    }

    private emit(sequences: string[]): void {
        sequences.push(Buffer.from(this.currentBytes).toString())
        this.currentBytes = []
        this.state = ParserState.Idle
    }
}
