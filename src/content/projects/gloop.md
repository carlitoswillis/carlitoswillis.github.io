---
title: gloop
domain: GAME · PHYSICS
status: PLAYABLE
statusDetail: mobile Safari · no public link yet
live: false
stack: [JavaScript (ES modules), Canvas 2D, Web Audio, Pointer Events, Service Worker, Playwright (QA)]
gallery:
  - src: /media/gloop-merge.png
    alt: A gloop board early in a run — a large purple blob at the bottom of the tub, a blue blob beside it, and a green pair squashing together mid-merge with a ×3 chain marker.
    width: 430
    height: 932
  - src: /media/gloop-chain.png
    alt: Later in the same run — the tub fuller, a blue blob formed by a ×2 merge pressing down on the pile beneath it.
    width: 430
    height: 932
galleryCaption: "Two frames from a recorded run on a phone-sized screen."
sourceNote: not public yet
summary: An original merge puzzle for phones, built in vanilla JavaScript and Canvas with its own soft-body physics. You flick blobs into a tub; two of the same size merge into a bigger one, and the pile squashes, sags and settles like something soft. The sound is synthesized on the fly and the phone ticks in your hand.
---

## The idea

I wanted a game I'd reach for on my phone, where the satisfying part is the
material itself: things that dent when they land and ooze into gaps instead of
stacking like coins. Blobs wait on a short rail at the top of the tub; you pull
one back and let go to launch it. Same-size blobs that touch merge into the
next size up, quick merges chain into a score multiplier, and the run ends
when the pile stays over the line too long. There is one undo per run, a few
earned power-ups, and nothing to install: it is a web page that can be added
to the Home Screen.

## A physics engine of its own

**No library.** Each blob is a ring of beads — more beads for bigger blobs,
up to 32 — held together by a skin between neighbouring beads and a gas
pressure that keeps its area, solved at a fixed 120 Hz inside each frame. Under load the rings squash and fill the gaps between them,
then settle and hold their set rather than jittering forever. The engine is
deterministic and touches no DOM, so a whole board can be saved between
frames and restored exactly; that is how a run survives closing the tab.

**Merges have rules.** Two blobs merge only if they are the same size, have
been touching for two substeps in a row, and have a clear line between their
centres, so a small blob wedged between two big ones doesn't trigger a merge
through it. The new blob is born inside the pair's combined outline, slightly
small, and springs out to full size, nudging its neighbours instead of
swelling over them.

**The rail is a second world.** The launch rail runs the same engine with
gravity pointing sideways, so waiting blobs pack to one side and can merge
there too. A launched blob leaves that world and enters the tub through a
ceiling that lets it pass on the way in and turns solid behind it.

## Sound and touch

Every sound is synthesized with Web Audio as it happens — landings, bumps, the
merge, the warning tick — with no sample files, scaled to the size of what
made it. Android phones get vibration. Safari has no vibration API, so on an
iPhone the game uses the system tick that iOS plays when an HTML switch
control is toggled, fired only from touch handlers, where Safari allows it.

## Checking the feel

Feel is hard to test, so the `qa/` folder is mostly measurement: a headless
physics self-test (overlaps, resting piles, merge timing, dense high-tier
stacks), scripts for throws, undo and save/restore, and Playwright recordings
of whole runs turned into contact sheets, so a change to the physics can be
compared frame by frame against the last one.
