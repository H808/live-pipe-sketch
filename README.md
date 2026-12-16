# Live pipe sketch

A one-page tool for drawing isometric piping sketches on an iPad.
One laser shot plus one pen stroke draws one pipe leg with its length.

- Open it in the **Bluefy** browser on iPad (Safari has no Bluetooth for web pages).
- Laser: MakaGiC L7 over Bluetooth Low Energy. The page only listens (service `fff0`, channel `fff1`). It never sends anything to the laser.
- Sketches are saved only in the browser on the device that drew them.
