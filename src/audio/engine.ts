import type { Clip } from "../types/timeline";

type BufferEntry = { clipId: string; buffer: AudioBuffer };

export class AudioEngine {
    private ctx: AudioContext | null = null;
    private master: GainNode | null = null;

    private buffers = new Map<string, BufferEntry>(); // clipId -> buffer
    private playingNodes: AudioBufferSourceNode[] = [];

    private playing = false;
    private startedAtCtxTime = 0;
    private startedAtTimelineSec = 0;

    private tickRaf: number | null = null;
    private onTick: ((sec: number) => void) | null = null;
    private timelineEndSec = 0;

    private ensure = async () => {
        if (!this.ctx) {
            this.ctx = new AudioContext();
            this.master = this.ctx.createGain();
            this.master.gain.value = 1;
            this.master.connect(this.ctx.destination);
        }
        // must be resumed after user gesture
        if (this.ctx.state !== "running") {
            await this.ctx.resume();
        }
    };

    setTickHandler(cb: (sec: number) => void) {
        this.onTick = cb;
    }

    setTimelineEndSec(end: number) {
        this.timelineEndSec = end;
    }

    async decodeFile(clipId: string, file: File): Promise<number> {
        await this.ensure();
        const ctx = this.ctx!;
        const arr = await file.arrayBuffer();
        const buffer = await ctx.decodeAudioData(arr);
        this.buffers.set(clipId, { clipId, buffer });
        return buffer.duration;
    }

    removeBuffer(clipId: string) {
        this.buffers.delete(clipId);
    }

    isPlaying() {
        return this.playing;
    }

    pause(currentTimelineSec: number) {
        if (!this.playing) return;
        this.stopAllNodes();

        this.playing = false;
        this.stopTick();
        this.startedAtTimelineSec = currentTimelineSec;
    }

    async play(clips: Clip[], playheadSec: number) {
        await this.ensure();
        const ctx = this.ctx!;
        const master = this.master!;
        this.stopAllNodes();

        this.playing = true;
        this.startedAtCtxTime = ctx.currentTime;
        this.startedAtTimelineSec = playheadSec;

        // Важно: мульти-трек = клипы могут звучать параллельно.
        // Мы просто планируем все клипы, которые пересекаются с [playhead .. end]
        const end = this.timelineEndSec || Math.max(0, ...clips.map(c => c.startSec + c.durationSec));

        for (const clip of clips) {
            const clipStart = clip.startSec;
            const clipEnd = clip.startSec + clip.durationSec;

            if (clipEnd <= playheadSec) continue;     // уже закончился
            if (clipStart >= end) continue;

            const entry = this.buffers.get(clip.id);
            if (!entry) continue;

            const offset = Math.max(0, playheadSec - clipStart);
            const when = Math.max(0, clipStart - playheadSec);

            const src = ctx.createBufferSource();
            src.buffer = entry.buffer;

            src.connect(master);

            // start(whenFromNowInCtx, offsetInBuffer)
            src.start(ctx.currentTime + when, offset);

            this.playingNodes.push(src);
        }

        this.startTick();
    }

    seek(clips: Clip[], nextSec: number) {
        if (!this.ctx) return;
        if (!this.playing) return;

        // рескейджулим всё заново
        void this.play(clips, nextSec);
    }

    getCurrentTimelineSec() {
        if (!this.ctx) return this.startedAtTimelineSec;
        if (!this.playing) return this.startedAtTimelineSec;

        const dt = this.ctx.currentTime - this.startedAtCtxTime;
        return this.startedAtTimelineSec + dt;
    }

    private startTick() {
        this.stopTick();
        const loop = () => {
            if (!this.playing) return;

            const sec = this.getCurrentTimelineSec();
            this.onTick?.(sec);

            if (this.timelineEndSec > 0 && sec >= this.timelineEndSec) {
                this.pause(this.timelineEndSec);
                this.onTick?.(this.timelineEndSec);
                return;
            }

            this.tickRaf = requestAnimationFrame(loop);
        };
        this.tickRaf = requestAnimationFrame(loop);
    }

    private stopTick() {
        if (this.tickRaf != null) cancelAnimationFrame(this.tickRaf);
        this.tickRaf = null;
    }

    private stopAllNodes() {
        for (const n of this.playingNodes) {
            try { n.stop(); } catch {}
            try { n.disconnect(); } catch {}
        }
        this.playingNodes = [];
    }
}

export const audioEngine = new AudioEngine();
