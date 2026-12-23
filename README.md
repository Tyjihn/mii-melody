# Mii Melody

An interactive virtual music stage built from scratch in WebGL2 and hosted on GitHub Pages.

🔗 **Live demo:** [tyjihn.github.io/mii-melody](https://tyjihn.github.io/mii-melody/)

## Overview

A four-piece band of stylized characters performs a full song in real time. Every character is assembled procedurally from primitives, and their movement is driven by a beat timeline rather than baked animation, so the performance stays in sync with the music.

Built as the final project for CS380 Introduction to Computer Graphics.

## Features

- **Procedural characters** — built entirely from primitives, with no imported character models
- **Music-driven animation** — position, motion, and shader intensity synced to the track by a custom time-based animation conductor
- **Toon shading** — for all objects, plus a separate shader for the instruments
- **Color-ID picking** — click a character to focus the camera on them
- **Picture-in-picture** — the stage jumbotron is rendered to a texture

## Controls

- **P** — play / pause the music (press to start the performance)
- **Click** a character or press **1–4** — focus the camera on that band member
- **Drag** — orbit the camera; **Scroll** — zoom
- **Orbit** button — sweep the camera in a semicircle around the stage
- **Singer Centered** button — keep the camera on whoever is singing
- **Music Volume** slider — adjust playback volume

## Tech Stack

- **JavaScript** — scene graph, animation, and camera logic
- **WebGL2** — rendering, framebuffers, and render-to-texture
- **GLSL** — custom vertex and fragment shaders for toon shading, the skybox, and picking
- **[gl-matrix](https://glmatrix.net/)** — matrix and vector math
- **[webgl-obj-loader](https://github.com/frenchtoast747/webgl-obj-loader)** — loading the imported instrument model

## Project Structure

```
├── index.html        # Entry page
├── main.js           # App setup and WebGL2 context
├── webgl.css         # Page styles
├── modules/
│   ├── cs380/        # Course framework: shaders, meshes, camera, picking
│   ├── lab/          # Mii Melody scene: band characters, instruments, conductor
│   └── *.js          # Shader program wrappers
└── resources/        # GLSL shaders, audio, instrument model, skybox textures
```

## Running Locally

No build step required, but the demo loads shaders and models with `fetch`, so it must be served over HTTP rather than opened directly:

```bash
git clone https://github.com/Tyjihn/mii-melody.git
cd mii-melody
python -m http.server 8000
```

Then visit `http://localhost:8000` in a browser that supports WebGL2.

## Deployment

Hosted on **GitHub Pages**. Pushing to the `main` branch publishes the demo automatically.

## Contact

- **LinkedIn:** [LinkedIn Profile](https://www.linkedin.com/in/lucy-zheng-93b03a294)
- **GitHub:** [@Tyjihn](https://github.com/Tyjihn)