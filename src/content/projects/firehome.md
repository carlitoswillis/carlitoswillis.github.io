---
title: FireHome
domain: ANDROID · KOTLIN
status: IN USE
statusDetail: one Fire TV · Fire OS 7.7
live: false
stack: [Kotlin, Android Views (no AndroidX), Accessibility service, AlarmManager, JUnit, adb + make]
gallery:
  - src: /media/firehome-mockup.jpg
    alt: A FireHome design mockup on a dark ground — a menu strip, a clock, and a grid of app tiles with invented names, one tile focused.
    width: 1920
    height: 1080
galleryCaption: "A mockup from the planning stage, with invented app names. The screen on the TV has changed since; captures from the TV itself carry real viewing history, so they stay off this page."
sourceNote: source private
summary: An ad-free home screen for one Fire TV, written in Kotlin on plain Android Views. Fire OS doesn't let another launcher own the Home button, so a small accessibility service notices Amazon's home appearing and sends you to FireHome instead. Installing it is reversible by design — a snapshot before, an uninstall that restores exactly what it changed, and a diff to prove it.
---

## The problem

The TV's own home screen is mostly advertising. Fire OS will happily run a
third-party launcher, but it won't let one answer the Home button: on Fire OS
7.7 the key never reaches an app, `set-home-activity` reports success and is
ignored, and Amazon's launcher is a protected package that can't be disabled.
I didn't want to disable it anyway. The goal was a quiet screen of my own apps
that leaves the TV exactly as it was underneath.

## What I built

A launcher under 1 MB: a grid of apps ordered by last opened, the HDMI inputs
one menu away, a clock and the weather, and a watch-list row fed from my film
log (the taste project, further down the record). It is Kotlin with **plain
`android.view` Views — no AndroidX, no Leanback, no Compose** — because the TV
has about 1.4 GB of RAM and one input device, a D-pad, and Android's own focus
search is all a grid of tiles needs.

## How the Home button gets here

A **redirect, not an interception.** An accessibility service listens for
window-state changes only, reads nothing but package and class names, and when
Amazon's home activity appears it launches FireHome over it. Android 9 delays
any app switch for five seconds after Home is pressed, so the launch goes
through an `AlarmManager` `PendingIntent`: the system process fires it, and
starts from the system are exempt. That needs one global setting, which the
install owns and the uninstall puts back. An opaque overlay covers Amazon's
screen while FireHome draws, so in practice Home lands here within a second or
two.

The decision about when to redirect lives in a pure class with unit tests: it
waits out a cooldown, stands down when you deliberately open Amazon's home from
the menu, and cancels a queued launch if you have already opened another app,
so it never yanks you out of something you just started. Long-press Home still
opens Amazon's quick menu; FireHome never filters keys.

## Reversible by design

FireHome changes a short, fixed list of settings — its accessibility entry, the
alarm setting, one battery-whitelist entry — and nothing else. Nothing is
disabled, hidden, or written to the system partition. `make snapshot` records
the TV's settings before install; `make uninstall` reverses exactly those edits,
opens Amazon's home, removes the app, and **diffs the result against the
pre-install snapshot, printing PASS or FAIL**. It refuses to run against a
different TV model, has a dry-run mode that prints every command without
touching anything, and the string edits it makes have their own device-free
tests. There is also an in-app "Restore Amazon home & uninstall" for when no
computer is around.

## A network layer that says no

The first versions had no network permission at all. When the TV started
pulling its own weather and watch list, it got exactly one network file, and a
policy check runs before any socket opens: an exact match against a short
allowlist of hosts, HTTPS only (plain HTTP only to a private address named in
the config),
no user-info, **no redirects followed**, 10-second timeouts, a 30-second
watchdog per request, and a 4 MB body cap. Cleartext is also off app-wide in
Android's network config, so a miss in one gate is caught by the other. Images
are measured before they are decoded and anything over 4 megapixels is
skipped. One menu switch turns all of it off.

## Testing a TV app without the TV

Layout and timing rules live in pure Kotlin "math" objects — rail sizes,
detail-screen geometry, when the evening picks appear and leave — kept apart
from the Views that draw them, so they run as plain JVM tests on the Mac. There
are 71 test files, and `make unit` needs no device. What can only be judged on
the TV goes in a QA ledger: one line per issue, and **nothing is closed without
a screenshot from the TV and a walk through it with the remote.**
