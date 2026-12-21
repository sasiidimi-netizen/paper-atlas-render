# Paper Atlas render farm

Renders a Paper Atlas film on GitHub-hosted runners instead of one local machine: the film is
cut into segments, each segment renders in its own job in parallel, and the segments are joined
afterwards. A 12-minute film is 24 segments of 30 seconds and finishes in about four minutes of
wall clock.

This repository holds the **engine** only - the drawing core, `tools/capture.mjs`, the fonts and
an example film. The **film itself** (script, shot data, `src/shots.js`) lives in a separate
private repository, so a film is never public.

## How a film is rendered

The workflow checks the private film repository out with a token, copies the engine into it,
renders each segment, and uploads every segment to a private release on the film repository.
Nothing of the film is ever uploaded to this repository, and nothing is uploaded as a workflow
artifact - artifacts on a public repository are downloadable by anyone with read access.

## One-time setup (already done)

1. A private repository for the film, e.g. `jio-film`, containing `script.json`, `data/`,
   `src/shots.js` and any film-specific code. Audio is not needed and should not be committed.
2. A repository secret `FILM_PAT` here: a GitHub token that can read the film repository and
   write its releases. Classic token with `repo` scope works; a fine-grained token limited to
   that one repository (contents: read and write) is safer.
3. The engine files in the film repository are overwritten by this workflow on every run, so
   keep the film's own `src/shots.js` and `data/` - they are what make it that film.

## Each film after that

1. Push the film to its private repository: `script.json`, `data/lines.json`, `data/words.json`,
   `src/shots.js`. This is the only content step.
2. Actions -> **film** -> *Run workflow*: set the film repository, segments (24 for 12 minutes
   at 30 s each), seconds per segment, and the aspect.
3. When the run finishes, download the segments from the release on the film repository
   (`gh release download <tag> -R <owner>/<film-repo>`), join them in order with ffmpeg, and mux
   the narration over the result locally.
4. Delete the release when the film is delivered. The repository keeps its own copy of the film;
   the release is only a transfer.

## What runs where

- Renderer: `tools/capture.mjs` drives headless Chrome (preinstalled on the runner) frame by
  frame, pipes JPEGs into ffmpeg. ffmpeg is the one thing the runner lacks, so the workflow
  installs it first (about 15 seconds).
- Audio is never rendered here. A film renders silent and the narration is muxed on the local
  machine.

## Licence

The two bundled fonts are under the SIL Open Font License 1.1; see `ATTRIBUTION.md`.
Everything else here is this project's own code.
