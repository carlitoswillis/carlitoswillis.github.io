---
title: Clove
domain: TOOLS · AGENTS
status: IN USE
statusDetail: Claude Code over iMessage, kept up by launchd
live: false
stack: [Bash, Node.js, launchd, tmux, Claude Code, iMessage channel plugin, ollama, node:test]
repo: https://github.com/carlitoswillis/clove
gallery:
  - src: /media/clove-demo.png
    alt: A staged iMessage thread with Clove, not a real chat. Someone asks whether a made-up repo's tests pass, adds a note to an inbox and starts a dependency update; the assistant answers in short replies, the last one after its 5:00 restart.
    width: 1400
    height: 1400
galleryCaption: "A staged conversation, not a real chat: every message in it is invented."
summary: An assistant I text over iMessage. It is an ordinary Claude Code session on my Mac with the iMessage channel plugin; Clove is the launcher, watchdog, guard and health check around it that keep it running unattended. The model was the easy part. Keeping it up, and keeping it from changing its own setup, took the work.
---

## The problem

Claude Code has a channel plugin that lets a running session receive and
answer iMessages, so a session in a terminal tab becomes an assistant I can
text. Until the tab dies. A session that crashes, runs out of context or sits
behind a permission prompt at 3 a.m. fails quietly: the texts just go
unanswered. Clove is the part around the session: plain shell and Node scripts
driven by launchd, with no server, no database and no model code. I've used it
every day since November 2026.

## What it does

One `claude` process runs in tmux, in a terminal window I can attach to and
watch. Four LaunchAgents surround it: one opens the session window, a watchdog
checks on it every minute, a daily relaunch starts a fresh conversation, and a
health check reports when things stay broken. Every launch is a new
conversation; anything worth keeping goes into memory files the briefing tells
it to maintain.

## Staying alive

The watchdog runs every 60 seconds and works through a decision table where the
first match wins: paused, still starting, live and attached, live with no
window, exited, or gone. Most of the rules came from something going wrong.

A slow start looks dead to the next run, so a **launch lock** stops the
watchdog from killing a session that is still starting. A session that dies on
startup would be relaunched every minute all night, so a **crash-loop
breaker** stops after five launches in thirty minutes and leaves the dead pane
visible. Resuming the previous conversation is off: a conversation that crashed
the session would crash it again on every resume. A fresh start each morning,
only when the session is idle, keeps context small. Texts sent while nothing was
listening are read back from the Messages database and handed to the next
session; the watermark only moves once the new session has stayed up 90
seconds, so a launch that dies replays the same texts.

## Limiting what it can change

An unattended agent that hits a problem with its own setup tries to help: it
edits its watchdog, pauses itself to stop the restarts, or unloads a
LaunchAgent. Two layers say no. **Deny rules** block the edit tool on the
scripts, the config, the pause file, the state folder, the LaunchAgents, the
channel state and its Claude Code settings. A **PreToolUse guard** parses shell commands and refuses the
ones that would write to those paths or run `launchctl`, `tmux kill-session`
or the pause command against itself, and tells the session to hand me the
command instead. It is a guardrail against well-meant self-modification, not a
sandbox, and the tests show what it does and does not catch.

## Knowing when it fails

The watchdog can't tell me it has given up. A separate health check runs every
two minutes and alerts once when the session has been down for five minutes,
the breaker has tripped, or the watchdog itself has stopped, then once more on
recovery. It also scans for replies that were handed to Messages and never
sent, a failure the session can't see from the inside. Alerts go through a
command or URL that doesn't depend on the session, carry no message text, and
never fire during a pause.

## Patching the channel plugin

Some fixes had to go into my installed copy of the plugin. iCloud sync once
backfilled years-old history into the Messages database with new row ids, and
old texts arrived as if new, so rows older than a few minutes are now dropped.
Replies addressed to the chat a text came in on sometimes went out as me,
talking to myself, so sends to the Mac's own aliases are redirected to the one
allowlisted chat. Others fix how long messages are read and retry sends that
AppleScript can't address. The repo describes these edits rather than shipping
them, because a plugin update overwrites local changes.

## A local-model mode

`clove-local.sh` stands in for the session with a small model on ollama, to
show the transport doesn't care what writes the answer. It is chat only: no
tools, six turns of memory, and every reply marked `[local]`. Both would answer
every text if they ran together, so the wrapper pauses the real session, waits
for it to exit and refuses to go on if it doesn't, then restores it on exit.
The model round trip and the pause and restore paths are tested; it hasn't sent
a real reply end to end yet.

## Tests

66 tests in six files, on Node's built-in runner with no dependencies: the
guard, the health check, relaunch and the control commands, the watchdog's
decision table, catch-up and the launcher.
