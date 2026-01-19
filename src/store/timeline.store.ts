import { create } from "zustand";
import { v4 as uuidv4 } from "uuid";
import type { Clip, Track } from "../types/timeline";
import { audioEngine } from "../audio/engine";

type State = {
    tracks: Track[];
    clips: Clip[];

    uploadTrackId: string;

    pxPerSec: number;
    playheadSec: number;
    isPlaying: boolean;

    addTrack: () => void;
    setUploadTrackId: (id: string) => void;

    addFilesToTrack: (files: FileList, trackId: string) => Promise<void>;

    setPxPerSec: (v: number) => void;
    setPlayhead: (sec: number) => void;

    play: () => Promise<void>;
    pause: () => void;
    toggle: () => Promise<void>;
    seek: (sec: number) => void;

    moveClip: (clipId: string, toTrackId: string, nextStartSec: number) => void;
    normalizeTrack: (trackId: string) => void;

    getTimelineEndSec: () => number;
};

function clamp(n: number, min: number, max: number) {
    return Math.max(min, Math.min(max, n));
}

function getEnd(clips: Clip[]) {
    if (!clips.length) return 0;
    return Math.max(...clips.map((c) => c.startSec + c.durationSec));
}

function packNoOverlap(clips: Clip[]): Clip[] {
    const sorted = clips.slice().sort((a, b) => a.startSec - b.startSec || a.createdAt - b.createdAt);
    let cursor = 0;
    return sorted.map((c) => {
        const start = Math.max(c.startSec, cursor);
        cursor = start + c.durationSec;
        return { ...c, startSec: start };
    });
}

export const useTimelineStore = create<State>((set, get) => {
    const t1: Track = { id: uuidv4(), name: "Track 1" };

    audioEngine.setTickHandler((sec) => {
        set({ playheadSec: sec });
    });

    return {
        tracks: [t1],
        clips: [],

        uploadTrackId: t1.id,

        pxPerSec: 70,
        playheadSec: 0,
        isPlaying: false,

        addTrack: () => {
            const n = get().tracks.length + 1;
            const tr: Track = { id: uuidv4(), name: `Track ${n}` };
            set((s) => ({ tracks: [...s.tracks, tr] }));
            if (!get().uploadTrackId) set({ uploadTrackId: tr.id });
        },

        setUploadTrackId: (id) => set({ uploadTrackId: id }),

        addFilesToTrack: async (filesLike, trackId) => {
            const files = Array.from(filesLike);
            const now = Date.now();

            const existing = get().clips.filter((c) => c.trackId === trackId);
            const tail = existing.length ? Math.max(...existing.map(c => c.startSec + c.durationSec)) : 0;

            let cursor = tail;

            const newClips: Clip[] = [];

            for (const f of files) {
                const id = uuidv4();
                const url = URL.createObjectURL(f);

                const durationSec = await audioEngine.decodeFile(id, f);

                newClips.push({
                    id,
                    trackId,
                    fileName: f.name,
                    objectUrl: url,
                    durationSec: Math.max(0.01, durationSec),
                    startSec: cursor,
                    createdAt: now + newClips.length,
                });

                cursor += Math.max(0.01, durationSec);
            }

            set((s) => ({ clips: [...s.clips, ...newClips] }));

            get().normalizeTrack(trackId);
        },

        setPxPerSec: (v) => set({ pxPerSec: clamp(v, 20, 200) }),

        setPlayhead: (sec) => set({ playheadSec: Math.max(0, sec) }),

        getTimelineEndSec: () => getEnd(get().clips),

        play: async () => {
            const { clips, playheadSec } = get();
            const end = getEnd(clips);
            audioEngine.setTimelineEndSec(end);
            await audioEngine.play(clips, playheadSec);
            set({ isPlaying: true });
        },

        pause: () => {
            const { playheadSec } = get();
            audioEngine.pause(playheadSec);
            set({ isPlaying: false });
        },

        toggle: async () => {
            if (get().isPlaying) get().pause();
            else await get().play();
        },

        seek: (sec) => {
            const next = Math.max(0, sec);
            set({ playheadSec: next });

            if (get().isPlaying) {
                audioEngine.setTimelineEndSec(getEnd(get().clips));
                audioEngine.seek(get().clips, next);
            }
        },

        moveClip: (clipId, toTrackId, nextStartSec) => {
            set((s) => {
                const clip = s.clips.find((c) => c.id === clipId);
                if (!clip) return s;

                const updated = s.clips.map((c) =>
                    c.id === clipId
                        ? { ...c, trackId: toTrackId, startSec: Math.max(0, nextStartSec) }
                        : c
                );

                return { ...s, clips: updated };
            });

            const fromTrackId = get().clips.find((c) => c.id === clipId)?.trackId;
            if (fromTrackId) get().normalizeTrack(fromTrackId);
            get().normalizeTrack(toTrackId);

            if (get().isPlaying) {
                audioEngine.setTimelineEndSec(getEnd(get().clips));
                audioEngine.seek(get().clips, get().playheadSec);
            }
        },

        normalizeTrack: (trackId) => {
            set((s) => {
                const inTrack = s.clips.filter((c) => c.trackId === trackId);
                const rest = s.clips.filter((c) => c.trackId !== trackId);
                const packed = packNoOverlap(inTrack);
                return { ...s, clips: [...rest, ...packed] };
            });
        },
    };
});
