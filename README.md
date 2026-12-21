# Paper Atlas render farm

Renders a Paper Atlas film on GitHub's runners instead of one local machine: the film is cut into
segments, every segment renders in its own job at the same time, and the segments are joined after.
A 14-minute film renders in about four minutes.

## The two repositories

- **`paper-atlas-render`** (this one, public) - the engine: drawing core, `tools/capture.mjs`, the
  fonts, the example film, and the workflow that does the rendering. It is public on purpose:
  standard GitHub runners in public repositories are free and do not touch the account's monthly
  minutes, so rendering costs nothing. It holds no film of ours.
- **`jio-film`** and every film after it (private) - the film itself: `script.json`, `data/`,
  `src/shots.js`, `src/scenes/`. Private, checked out by the workflow with a token. Nobody outside
  can read it; the segments it produces live in a private release on the same private repo.

Narration never goes to GitHub. Segments render video-only and the voice is muxed locally.

## Render a new film - four steps

1. **Push the film** to its private repo: `script.json`, `data/`, `src/`. Nothing else is needed.
2. **Run the workflow**: Actions -> `film` -> *Run workflow*. Set `film_repo`, `duration` in
   seconds, and leave `segments` at 20.
3. **Wait about four minutes.** The segments land in a private release on the film repo.
4. **Download and mux**: `gh release download <tag> -R <owner>/<film-repo> -D segs`, concat the
   segments in order with ffmpeg, then mux the narration over the result.

Every segment is uploaded twice: the full-quality `seg_NN.mp4` and a `preview_NN.mp4` at 854x480
(CRF 30, ~200 kbps, no audio, about 0.5-1 MB per segment). To show someone the film quickly,
download the previews instead, concat them with `-c copy` and mux the narration - that is seconds
of work with no re-encode, against ten minutes to re-encode the 350 MB master.

`tools/assemble.sh` in the film repo does the concat and the mux if `data/mix.wav` is present
locally.

## Why 20 segments

GitHub Free runs at most 20 jobs at once. Twenty segments is exactly one wave: every job starts
immediately and none waits for a slot. More segments add a second wave that mostly idles; fewer
leave runners unused. Measured on the 851-second film: 57 segments took 3 min 56 s and would have
cost 64 billed minutes; 20 segments took 3 min 52 s and 38. Same wall clock, 40% less quota.

## What runs where

- `tools/capture.mjs` drives headless Chrome (preinstalled on the runner) frame by frame and pipes
  JPEGs into ffmpeg. ffmpeg is fetched once and cached, because a fresh runner does not have it and
  a slow package mirror once cost two minutes on a single job.
- The film's own `tools/jcap.mjs` is used when the film ships one; both take the same arguments.

## Licence

The two bundled fonts are under the SIL Open Font License 1.1; see `ATTRIBUTION.md`.
Everything else here is this project's own code.
