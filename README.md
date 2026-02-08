# tabby-mingze-osc-notify

`tabby-mingze-osc-notify` is a Tabby plugin that turns OSC 9 messages into system notifications while avoiding false positives from OSC progress sequences (for example `OSC 9;4;...`).

## Why this plugin

The legacy OSC notify plugin can incorrectly show notifications with body `4` when a process emits `OSC 9;4;state;progress` taskbar/progress sequences. This plugin separates these cases by parser logic.

## Features

- Parses OSC sequences with both terminators:
  - `BEL` (`\a`)
  - `ST` (`ESC \\`)
- Handles chunked terminal output (escape sequence split across buffers)
- Supports normal OSC notify payloads: `OSC 9;message ST`
- Ignores `OSC 9;4;...` progress messages by default
- Optional rate limit and body filters via config

## Install (local development)

```bash
cd /path/to/tabby-mingze-osc-notify
yarn install
yarn build
```

Then load the plugin package in Tabby as usual for local plugin development.

## Config

This plugin adds a config section:

```yaml
mingzeOscNotify:
  enabled: true
  ignoreOsc9Progress: true
  ignoreEmptyBody: true
  ignorePureNumberBody: false
  minIntervalMs: 250
  defaultTitle: Tabby
  trimBody: true
```

## Quick test

Inside a Tabby terminal:

```bash
# normal notification
printf '\e]9;hello\a'

# progress-like OSC 9;4 message (should be ignored by default)
printf '\e]9;4;3\a'

# ST terminator form (should notify)
printf '\e]9;hello via st\e\\'
```

## tmux passthrough example

```bash
printf '\033Ptmux;\033\033]9;hello from tmux\007\033\\'
```
