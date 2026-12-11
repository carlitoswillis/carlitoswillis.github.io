---
title: Termdeck
domain: TOOLS · SECURITY
status: IN USE
statusDetail: iTerm2 → phone, over Tailscale
live: false
stack: [Python, aiohttp, iTerm2 Python API, WebSockets, Tailscale, pytest]
repo: https://github.com/carlitoswillis/Termdeck
gallery:
  - src: /media/termdeck-session.png
    alt: Termdeck on a phone — a terminal session showing a build's output, with a row of terminal keys and a composer below it.
    width: 750
    height: 1624
  - src: /media/termdeck-share.png
    alt: The read-only view a share link opens — the same session, marked live and read-only, with wrap and text-size controls.
    width: 750
    height: 1624
galleryCaption: "Demo mode, made-up sessions: a session on the phone, and the read-only page its share link opens."
summary: A small server that mirrors my Mac's iTerm2 sessions to my phone over Tailscale, so I can read and type into whatever is running without walking over to it. It talks to iTerm2's own API, so it shows the real windows, tabs and scrollback. Because it hands out a shell, most of the work went into who can reach it.
---

## The problem

I run long jobs in iTerm2 — builds, tests, agents waiting on an answer — and
want to check them from the couch. SSH plus tmux would mean moving everything
into tmux. iTerm2 already has a Python API that sees every window, tab and
pane with its scrollback, so Termdeck uses that and shows the sessions I
already have open, grouped the way they sit on screen, with a dot on anything
still running or waiting on me.

## What it does

The phone gets a session list and, for each session, its scrollback, fetched
further back as you scroll. You can type two ways: compose a line and send it,
or go live and send every keystroke, for editors and prompts. A session can
also become a **read-only share link**. It runs under pm2 or a launchd agent,
so it comes back after a crash or a reboot, and a demo mode serves made-up
sessions with no iTerm2 behind it — that's where these screenshots come from.

## Who can reach it

**It binds only loopback and the Tailscale interface**, never a public
address, and re-checks the Tailscale address every 30 seconds in case it
changes.

**DNS rebinding.** A hostile page can point its own domain at 127.0.0.1 after
the browser has loaded it, and the connection then looks local. So every
request's Host header, and its Origin when the browser sends one, has to name
an address Termdeck actually binds; anything else is refused before it reaches
a handler.

**Passwords.** The password file on disk holds a salted PBKDF2-SHA256 hash
(200,000 iterations), compared in constant time. Without a password set, the
installer and the server both warn at startup, because then anything that can
reach the port gets a shell.

**Share links.** A link is a long random token at `/s/<token>`, and it can
only watch: nothing typed there reaches the session. Making one takes two taps,
with an explanation first, on purpose. Revoking it closes every viewer at once,
closing the session revokes its link, and if a revoke lands while a viewer is
still connecting, the revoke wins. Tailscale Funnel can publish that `/s`
prefix to the open internet and nothing else; the session list and typing stay
on the tailnet.

## Reconnecting without stepping on itself

All reads share one connection to iTerm2's API socket. When it breaks, several
readers notice at once, and a naive "reset on error" lets a late reader tear
down the fresh connection someone else just opened. So the connection carries
a **generation counter**: a caller notes the generation before using it and
can only reset that one; a stale reset does nothing. While iTerm2 is closed,
retries back off instead of polling every few seconds forever.

## Tests

A pytest suite of 23 files covers the auth checks (including the rebinding
cases), share links and their lifecycle, reconnects and the generation rule,
streaming, scrollback reads, resizing, and demo mode.
