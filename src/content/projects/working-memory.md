---
title: Working Memory
domain: WEB · EVENT SOURCING
status: LIVE
statusDetail: workingmemory.onrender.com
live: true
stack: [Next.js, TypeScript, SQLite, Server-Sent Events, Web Push, Litestream, Backblaze B2, Docker]
demo: https://workingmemory.onrender.com
repo: https://github.com/carlitoswillis/workingmemory
video: /media/wm-scrubber.mp4
poster: /media/wm-scrubber.jpg
videoAlt: Screen recording of the live demo — dragging the time-machine scrubber rewinds the board through three weeks of history, then snaps back to now.
videoCaption: "The live demo, rewound: dragging the scrubber re-renders the board as it was."
gallery:
  - src: /media/wm-phone-now.png
    alt: The phone app's Now screen — today's tasks as single-tap rows, with a bottom tab bar.
    width: 750
    height: 1624
  - src: /media/wm-phone-card.png
    alt: The phone app's Lists screen with a card sheet open, showing that card's sub-cards as full rows.
    width: 750
    height: 1624
galleryCaption: "The phone version is its own layout: rows you can tick in one tap, sub-cards as full rows inside a card."
summary: I wanted to know what a task app would look like if history wasn't an afterthought. Instead of updating rows in place, every edit becomes an event, so the board can be replayed from the beginning or inspected at any moment in its past. It has grown a phone app of its own with Web Push, shared boards that update live, and a weekly review written from that history.
---

**<a href="https://workingmemory.onrender.com" target="_blank" rel="noopener noreferrer">Try the live demo</a>** — no signup; you get
your own throwaway board pre-loaded with three weeks of history, so the time
machine has somewhere to go. (Free-tier host: the first load after an idle spell
takes about a minute.)

## The problem

For years I kept one perpetually rewritten note — today's priorities at the top,
things I was waiting on, a brain-dump at the bottom. It worked until I asked it a
question it couldn't answer: *what was I actually worried about three weeks ago?*
The note only ever knew **now**; every rewrite quietly destroyed the previous me.
Todo apps don't fix this either. Trello, Notion and Linear keep track of current
state well; they just don't keep the earlier versions of it around.

## What I built

A small kanban-style board (Today · Focus · Waiting · Backlog · Brain Dump, plus
a pinned daily note) where **every change to every card is recorded in an
append-only event log**. The board shows now; the time machine scrubs backward
through every moment the board ever changed and re-renders it as it was —
read-only, drill-down and all. Sub-cards nest to arbitrary depth with their own
histories, daily-repeating tasks reset at local midnight without deleting
anything, and multi-select drag plus undo keep it quick enough to use every day.

On a phone it's its own app shell rather than the desktop board at 375px — the same
data and server actions, but one vertical feed you can tick through, a paged Lists
screen, and bottom sheets for everything else (card details, capture, search, time
travel) — and
adding it to the iOS Home Screen also turns on Web Push notifications, which iOS
only allows for installed web apps. The
[repo README](https://github.com/carlitoswillis/workingmemory#the-phone-app)
covers both.

## How it works

**History is enforced by the database, not the app.** Every insert or update on
`items` fires a SQLite trigger that appends to `item_events` — so any client
(the desktop board, the phone app, a script) records history just by writing.
Time travel is a pure function that replays events backward from now. History
isn't a feature some code path can forget; it's a property of the storage layer.

**Durability without paying for it.** The hosted instance runs on Render's free tier
with deliberately **no persistent disk**: Litestream continuously replicates the
SQLite database to a Backblaze B2 bucket and restores it on every boot, which
means every deploy is also a disaster-recovery drill. Daily automated pulls keep
a local backup.

**Multi-tenancy in one file.** All accounts live in a single replicated SQLite
database, scoped per-user in every query, with stateless HMAC cookie sessions.
Anonymous visitors get isolated, rate-limited, auto-expiring demo boards seeded
with fabricated-but-consistent history — the same app, no signup.

**Shared boards, live.** A board can be shared with another account by username.
Every write pokes an in-process bus, and a membership-gated Server-Sent Events
stream sends the board's latest event id to anyone watching; the client refetches
when that number moves. It is notify-then-pull rather than syncing state over the
wire, so there is no second data path to keep correct, and a client that reconnects
with a higher id knows it missed something. Refreshes hold off while you are
dragging a card or time-travelling. History records who made each change.

**A weekly review written from the history.** Because nothing is overwritten, the
log can answer "what did this week actually look like": what was finished, what
moved, what has sat in Waiting. A script on my own machine reads the log, drafts
the review with a language model, and posts it back to a read-only slot on the
board. The hosted app holds no API key and makes no model calls.

**Tests.** `npm test` runs 26 plain Node suites — time travel, the journal, auth,
boards and sharing, the real-time bus (including a check that a hundred
connect/disconnect cycles leave no listeners behind), recurrence, push, and the
phone app's logic — and a few browser scripts drive the phone gestures with
real touch input.
