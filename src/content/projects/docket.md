---
title: Docket
domain: TOOLS · AGENTS
status: IN USE
statusDetail: command line and phone page over one Markdown file
live: false
stack: [Node.js (no dependencies), Vanilla JS, Server-Sent Events, Markdown, node:test]
repo: https://github.com/carlitoswillis/docket
gallery:
  - src: /media/docket-phone-light.png
    alt: Docket on a phone in light mode, showing an invented list. Cards for Garden, Kitchen and Trip each have a goal and a few one-line items. Square marks are mine and round marks are Claude's; two red question marks are decisions waiting on me, a half-filled circle is in progress and a ticked one is done.
    width: 750
    height: 1624
  - src: /media/docket-phone-dark.png
    alt: The same list in dark mode, filtered to my items. One has just been ticked off and struck through, and a bar at the bottom reads Done, with an Undo button.
    width: 750
    height: 1624
galleryCaption: "An invented list: all of it, and then only my items, just after ticking one off."
summary: A very short to-do list that I share with the Claude Code sessions running on my Mac. It shows what is open and whose move it is, from the command line or on my phone. The whole list is one small Markdown file with many writers, so most of the work went into making sure none of them loses another's change.
---

## The problem

I often have several Claude Code sessions going at once, each on something
different. Each one knows what it is waiting for, but that sits in its own
conversation, and the question I need to answer is somewhere up the scroll.
[Working Memory](/projects/working-memory/) is where I keep a full board with
its history. This is the sticky note beside it: one list that every session
and I can read and change.

## What it does

An item is one line under a topic. It is open, in progress or done, and it
belongs to me or to Claude. A question only I can answer gets a flag and sorts
to the top of its topic. `docket` prints everything open; `docket add Garden "Raised bed or
pots?" --ask` adds a question for me. Every write prints the topic it changed,
so a session writes and checks in one call. Printing a short list takes about
0.03 seconds on my Mac.

The other way in is a single web page, laid out for a phone first. It has a
filter for my items or Claude's, and it answers only my Mac and private network
addresses, such as my home network and my Tailscale network. The server watches the folder and pushes
changes over server-sent events, so an item added in a terminal appears on the
page without a refresh.

## The limits

An item is at most 60 characters. A topic holds seven open items, and there are
seven topics. Going over is refused, and the message says how much to cut or
suggests an item to finish or drop first. Agents write long when nothing stops
them, and a list I have to scroll is one I stop reading. Due dates, priorities,
tags and comments are left out for the same reason. Finished items stay until
the end of the next day, then move to an archive file.

## Many writers, one file

Two sessions that read the file, each add a line and save it will lose one of
the lines. So every write from the command line or the page takes a **lock**,
reads the file again, makes one change to that fresh copy, writes it to a
temporary file and renames it into place. A reader sees the old list or the new
one, never half of each.

The lock is a file too, and a process can die holding it. It carries its
owner's process id, so a waiting writer can tell when that process is gone and
clear the lock, or when it is far older than any write should take. Clearing
has its own race: two writers can both decide the lock is dead, and the slower
one deletes the new lock the faster one just took. So only one process may
clear at a time, and it **checks again** before it does. A writer also confirms
it still holds the lock just before it saves.

## Undo and hand edits

Every change adds a line to a log: when, who, what it was before and after.
`docket undo` reads that log and reverses the latest change, whoever made it,
and running it again goes back one more. It restores only the fields that
change touched. The page is stricter: its undo button means "the thing I just
did", so if something else has changed the list since, it says so and does
nothing.

The file is plain Markdown, so I can also open it in an editor. New lines typed
by hand get an id on the next read. A line Docket can't parse is reported and
left exactly where it is, because only lines that change are rewritten. The
lock can't cover a text editor, though: saving an old copy over a newer file
still replaces it.

## Tests

30 tests run on Node's built-in runner. 24 cover the list and the command
line. One starts 20 processes that each add an item at the same moment, then
checks that all 20 are there with different ids. Another does the same with a
lock left behind by a process that no longer exists. The other 6 run the page's
HTTP API and live updates: writes through it, refusals, its stricter undo, who
it turns away, and a change from another process reaching an open page. None of
them drives the page in a browser.
