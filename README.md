# CAMB.AI — Audio Pill Timeline (Frontend Challenge)
Audio-only “iMovie-like” editor:
- Upload audio files and render them as draggable “pills”
- Arrange pills on a timeline across multiple tracks
- Play / pause playback that dynamically reflects timeline changes

## Tech Stack
- React + TypeScript + Vite
- Zustand (state)
- @dnd-kit (drag & drop)
- Web Audio API (playback engine) / HTMLAudioElement metadata for duration (depending on implementation)

## Requirements Covered
- Upload one or multiple audio files → each appears as a “pill”
- Multi-track timeline (add tracks, move clips within/between tracks)
- Drag pills horizontally to change their start time
- Play/Pause + playhead position
- Dynamic updates: reordering during playback immediately affects playback order

---

## Setup

### 1) Install
```bash
npm install

npm run dev

npm run build

npm run preview

npm run lint
npm run format



How to Use

Click Upload and select one or multiple audio files (.mp3, .wav, .m4a, etc.).

Uploaded clips appear as pills on the selected track.

Click + Add Track to create more tracks.

Drag pills horizontally to change their start time on the timeline.

Press Play/Pause:

Playback follows the current timeline arrangement.

If you move a pill during playback, the playback sequence updates to reflect the change.


Project Structure
src/
  audio/          # playback engine (scheduling, seeking, playhead sync)
  store/          # zustand timeline store (tracks, clips, playback state)
  features/
    timeline/     # TimelinePage, Ruler, TrackRow, ClipPill, Header controls
  shared/         # utils (id, clamp, time formatting, etc.)
  types/          # Clip/Track types

Short Technical Write-Up
Approach

State management: Zustand stores tracks, clips, and playback state (playhead, isPlaying, pxPerSec).

Rendering: Timeline width is derived from timelineEndSec * pxPerSec to keep ruler, playhead, and track lanes aligned.

Drag & Drop: @dnd-kit handles dragging pills; on drag end we compute new startSec and update the store, then normalize collisions (no overlaps).

Playback: Playback is driven by a single audio engine and playhead time. The engine reads the current clip layout and schedules accordingly. When the timeline changes, the engine is updated so playback order reflects the latest arrangement.