---
title: Docket
domain: TOOLS · AGENTS
status: IN USE
statusDetail: command line, Claude Code pane and web page over Markdown files
live: false
stack: [Node.js (no dependencies), Claude Code hooks and mod, Vanilla JS, Server-Sent Events, Markdown, node:test]
repo: https://github.com/carlitoswillis/docket
gallery:
  - src: /media/docket-phone-light.png
    alt: Docket on a phone in light mode, with invented conversations. Under Now, a card for a garden plan has an unanswered question, an item in progress with a comment under it and a finished one, and a card for a kitchen refit has an answered question and a finished item. Under History, earlier conversations take one row each.
    width: 750
    height: 1624
  - src: /media/docket-phone-dark.png
    alt: The same page in dark mode. An answer to the garden question, about raised beds, is being typed under it, with a Save button and a character count.
    width: 750
    height: 1624
galleryCaption: "Invented conversations: live ones and history, then a question being answered."
summary: A very short to-do list for each Claude Code conversation, shared by me and Claude. It shows what is open and whose move it is, from the command line, from a pane inside Claude Code or on my phone. Each list is a small Markdown file with several writers, so much of the work went into making sure none of them loses another's change.
---

## The problem

I often have several Claude Code conversations going at once, each on something
different. Each one knows what it is waiting for, but that sits in its own
scroll, and the question I need to answer is somewhere up there.
[Working Memory](/projects/working-memory/) is where I keep a full board with
its history. Docket is the sticky note on each conversation: a short list that
Claude and I can both read and change.

## One docket per conversation

An item is one line. It is open, in progress or done, and it belongs to me or to
Claude. A docket is live for as long as its Claude Code process runs, however
long it sits idle. Hooks mark the start and the end, and a process check catches
a crash, so that one drops into history too. History stays readable and
editable, and resuming a conversation makes its docket live again.

Some items are questions only I can answer. I answer in one line under the
question, and that makes it Claude's move. The item stays open until Claude has
acted on it. Any other item takes a one-line comment, which Claude is told about
but which changes neither its owner nor its state.

## Three ways in

Inside a conversation, `docket` in the command line works on that
conversation's list. Printing it takes about 0.03 seconds on my Mac.

A Claude Code mod shows the list beside the chat, as a sidebar in a wide
terminal or a framed block above the prompt in a narrow one, driven by keys or
the mouse:

```
 Ready for planting by the first warm week

┃○ ? Raised beds or pots? @me
 ◐ Draft a planting calendar @claude
 ✓ Measure the plot @claude

 enter answer  space done  s start  g give
 e edit  a add  d drop  u undo
```

The web panel is a single page, laid out for a phone first, with live
conversations under Now and past ones under History. It can show everything,
only my items or only Claude's, and it updates as the files change, catching up
after my phone has slept or the server has restarted. It has no login: it
answers the machine it runs on, the local network and a Tailscale network, and
refuses other addresses.

## Telling the agent

A change I make should reach the conversation it belongs to. A prompt hook hands
Claude what changed along with my next message, each change once and in its
final state. The pane does not wait for that: after a few seconds of quiet it
sends one short update, which starts a turn if Claude is idle. I can turn that
off for a conversation.

## The limits

An item is at most 60 characters, an answer or comment 120, and a docket holds
seven open items. Going over is refused, and the message says how much to cut or suggests
an item to finish or drop first. Agents write long when nothing stops them, and
a list I have to scroll is one I stop reading. Due dates, priorities and tags
are left out for the same reason.

## Several writers, one file

Two writers that read a file, each change a line and save it will lose one of
the changes. So every write takes that docket's **lock**, reads the file again,
makes one change to the fresh copy, writes it to a temporary file and renames it
into place. A reader sees the old list or the new one, never half of each.

A process can die holding the lock. The lock carries its owner's process id, so
a waiting writer can tell and clear it. Two writers could both decide it is dead
and the slower one delete the faster one's new lock, so only one process may
clear at a time, and it **checks again** first. A writer also confirms it still
holds the lock just before it saves.

## Undo and hand edits

Every change adds a line to that docket's log: when, who, what it was before and
after. `docket undo` reverses the latest one, whoever made it, and restores only
the fields it touched. The web page is stricter: its undo means "the thing I
just did", so if the docket has changed since, it says so and does nothing.

The files are plain Markdown, so I can also open one in an editor. New lines
typed by hand get an id on the next read, and a line Docket can't parse is
reported and left where it is. The lock can't cover a text editor, though:
saving an old copy over a newer file still replaces it.

## Tests

82 tests run on Node's built-in runner: 42 for the store, 17 for the command
line, 20 for the web panel and 3 for moving the old single list over. In one,
20 processes add to the same docket at once, each finishing its item to stay
under the limit, and all 20 are there with different ids. Another repeats that
with a lock left behind by a dead process. The pane has 14 more tests, run by
Claude Code's mod test runner against a stand-in for the command. None of them
drives the web page in a browser.
