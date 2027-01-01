# How the 3D letters were made
`letters.js` is a small Three.js scene: a photo studio with a warm lamp and a blue lamp.
Each letter has three layers: a coloured body, a frame and a glossy front. Each era has its own game font and colours:

| Era | Font | Style |
|---|---|---|
| 1980s | Press Start 2P | pixel blocks |
| 1990s | Bungee | chunky, blue to purple |
| 2000s | Goldman | slanted racing style |
| 2010s | Orbitron | sci-fi, pink to blue |

We rendered the title and every year from 1980 to 2016 once, and saved them in `src/assets/letters`.
The website only shows the pictures, so the letters cost the laptop nothing.
This folder is not part of the website. Extra package it used: `opentype.js`. All fonts are free (OFL).
