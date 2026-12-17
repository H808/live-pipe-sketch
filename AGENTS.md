# Rules for coding agents in this repository

This repository holds "Live pipe sketch". It is a field tool. It draws piping isometric sketches from laser lengths.

## Layout
- `index.html` (repository root) = version 1.2. It is proven with the real laser. Do not change it.
- `v2/` = version 2 web app. `v2/index.html` is BUILT from `v2/src/` by `v2/build.sh` (run it with bash, it needs node). Edit the sources, then build again. Never edit `v2/index.html` by hand.
- `app/` = iPad and iPhone app shell (Capacitor) around the version 2 web code.

## Safety rules (these are hard rules)
1. The laser (MakaGiC L7, Bluetooth Low Energy) is LISTEN ONLY. Code may subscribe to notifications on characteristic `0000fff1-0000-1000-8000-00805f9b34fb` of service `0000fff0-0000-1000-8000-00805f9b34fb`. Code must never write to any characteristic of the laser. One byte (0xCC) starts a calibration. Do not guess commands.
2. Never ask for, read, store or print passwords, Apple IDs, tokens or keys. The owner signs and installs the app by hand.
3. Do not push to `main`. `main` is the live website (GitHub Pages).
4. Stay inside this repository folder.
5. Sketch data and photos stay on the device. Do not add analytics, trackers or new network calls.

## Style
- The web app is plain JavaScript in one built file. No framework.
- The web app must keep working in a plain browser (Bluefy on iPad, Web Bluetooth) when no native layer is present.
- Units are US feet and inches. Every sheet says "not to scale, not for construction".
- Write user-facing text in short plain words.
