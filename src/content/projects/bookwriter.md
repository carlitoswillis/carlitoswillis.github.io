---
title: Bookwriter
domain: WEB · SPEECH
status: IN PROGRESS
statusDetail: runs on my Mac · invite only
live: false
stack: [Next.js, TypeScript, SQLite, mlx-whisper, transformers.js (Whisper, Kokoro in the browser), Server-Sent Events, Kokoro + Chatterbox (local voices), ffmpeg]
still:
  src: /media/bookwriter-home.png
  alt: The Bookwriter home screen for an invented memoir, The Orchard Years — a blue book cover, the last line written, word and chapter counts, a Continue writing button, and totals for words, minutes recorded and editors' notes.
  width: 1280
  height: 700
gallery:
  - src: /media/bookwriter-phone-editor.png
    alt: The editor on a phone — a chapter titled The house on Alder Street, a paragraph with a 0:00 play button above it, and a docked bar with a Record button and the chapter the recording goes into.
    width: 750
    height: 1465
  - src: /media/bookwriter-listen.png
    alt: The Listen player on a phone — an invented book's cover, a progress bar, skip and pause controls, and buttons for speed, sleep timer, chapters and voice.
    width: 780
    height: 1523
galleryCaption: "Invented books and names throughout: the home screen, the editor on a phone with Record docked at the bottom, and the Listen player."
sourceNote: source private
summary: A private web app for writing a book by talking. You press Record and tell the story; it becomes paragraphs you can edit, and every paragraph can play back the moment you said it. When you want to hear how it reads, a voice reads the book back to you. The speech-to-text and the voice run on my Mac, or in the writer's own browser; no recording or page goes to a cloud AI service.
---

## The problem

Plenty of people have a book in them and will never sit down and type it: a
parent's memories, a childhood, the family recipes and the stories behind
them. Most of them can tell those stories out loud without trying. The tools
that turn speech into text are built for meetings and short dictation, not a
book written over months by someone who isn't technical — and the obvious
way to build one sends every recording to a cloud service. I wanted a calm
writing page for exactly those people, phone first, where talking is the main
way in and nothing personal leaves the machine.

## What I built

An invite-only web app. A book has chapters, and can have sections and
special pieces (prologue, foreword, epilogue and the rest). You record into a
chapter from the phone, or upload a voice memo, and the words arrive as
paragraphs. From there it is a proper editor: one box per paragraph or a
"flow" mode where a chapter is one page and a selection can run across
paragraphs; reorder, split and join; four themes; private notes, including
spoken ones; and a set of rule-based writing checks — repeated words, missing
spaces, very long sentences, likely transcription slips — that stay quiet
when they aren't sure and go easy on quoted dialogue.

The author can invite people by email address, or send one share link
that people join through, to comment and suggest changes, and can let any
one of them write. Every paragraph keeps its own history, and deleted
paragraphs, chapters and books go to a trash for 30 days.

## How it works

**Transcription on the Mac.** One worker takes recordings in order, converts
each with ffmpeg, and runs Whisper (`whisper-large-v3-turbo` through
mlx-whisper) locally. The model is told not to lean on earlier text, and
segments with no letters, or whose audio is near-silent, are dropped: on
pure silence this model returns "Thank you.", and its own no-speech score
stays near zero, so the library's silence check never fires. The timestamped segments are grouped into
paragraphs — a pause of more than a second and a half starts a new one, and
long stretches break at a sentence end near 600 characters — and each
paragraph keeps its start and end time, so its play button plays the
recording from exactly that moment.

**Live, without sending text.** Every open copy of a book listens on a
Server-Sent Events stream. An event says only which book, chapter or
paragraph changed — ids, never text — and the page refetches through the
normal API, which checks access again. Saves carry the version of the
paragraph they were typed over; if someone else changed it in the meantime,
the save is refused rather than merged, and the writer gets **Keep mine**,
**Use theirs** or **See both**, with the other version kept in History either
way.

**Listening back.** A local neural voice (Chatterbox on MLX by default,
Kokoro as a faster option) reads the book aloud, with lock-screen controls,
a sleep timer and per-person speed and position. Audio is cached per
sentence, keyed by its words and the voice, so fixing one word re-voices
about one sentence instead of the chapter, and a chapter file is the cached
sentences joined without re-encoding. The first listen records which
paragraphs exist; after that, **Play what's new** reads only what was added
or changed since. Voice work waits while a transcription is running or the
Mac is busy.

**The same models in the browser.** Two engine switches, `TRANSCRIBER` and
`TTS`, let the server run no model at all. Then the writer's browser writes a
recording down with Whisper base through transformers.js in a Web Worker
(WebGPU where it works outside iOS, WebAssembly everywhere else, chosen from
measurements on this Mac), and Kokoro reads aloud on the device. The page asks
before the one-time download. Kokoro at 16-bit on WebGPU was the fastest
option measured and came back entirely silent (every sample NaN), so it is
not used, and every sentence made on a device is checked for NaN or silence
before it plays. When the Mac is on, a helper redoes device transcripts with
large Whisper; it replaces only paragraphs nobody has touched and offers
the rest as suggestions, so an edit is never overwritten.

## Where it stands

It is in progress and invite only, and the copy in use runs on my Mac; the
source is private. The browser engines, the Mac helper and a hosted setup
(Docker image, Render config, S3-compatible storage for audio and backups)
are built and tested with invented data but not in use: nothing is hosted
yet. The repo has 62 test files for the server logic and the pure parts of
the editor.
