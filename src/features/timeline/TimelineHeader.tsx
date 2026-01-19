import { useRef } from "react";
import { useTimelineStore } from "../../store/timeline.store";

export default function TimelineHeader() {
    const inputRef = useRef<HTMLInputElement | null>(null);

    const tracks = useTimelineStore((s) => s.tracks);
    const clipsCount = useTimelineStore((s) => s.clips.length);

    const uploadTrackId = useTimelineStore((s) => s.uploadTrackId);
    const setUploadTrackId = useTimelineStore((s) => s.setUploadTrackId);

    const addTrack = useTimelineStore((s) => s.addTrack);
    const addFilesToTrack = useTimelineStore((s) => s.addFilesToTrack);

    const isPlaying = useTimelineStore((s) => s.isPlaying);
    const toggle = useTimelineStore((s) => s.toggle);

    const pxPerSec = useTimelineStore((s) => s.pxPerSec);
    const setPxPerSec = useTimelineStore((s) => s.setPxPerSec);

    const playheadSec = useTimelineStore((s) => s.playheadSec);

    const onUploadClick = () => inputRef.current?.click();

    const onFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.length) return;
        await addFilesToTrack(e.target.files, uploadTrackId);
        e.target.value = "";
    };

    return (
        <div className="topbar">
            <div className="topbar__left">
                <div className="brand">
                    <span className="brand__dot" />
                    <span className="brand__text">Audio Timeline</span>
                </div>
            </div>

            <div className="topbar__center">
                <button className="btn" onClick={() => void toggle()} disabled={clipsCount === 0}>
                    {isPlaying ? "Pause" : "Play"}
                </button>

                <span className="kbd">{fmtTime(playheadSec)}</span>

                <button className="btn btn--primary" onClick={onUploadClick}>
                    Upload
                </button>

                <select
                    className="select"
                    value={uploadTrackId}
                    onChange={(e) => setUploadTrackId(e.target.value)}
                    title="Upload to track"
                >
                    {tracks.map((t) => (
                        <option key={t.id} value={t.id}>
                            {t.name}
                        </option>
                    ))}
                </select>

                <span className="kbd">{clipsCount} clips</span>

                <button className="btn" onClick={() => setPxPerSec(pxPerSec - 10)}>
                    –
                </button>
                <span className="kbd">{pxPerSec}px/s</span>
                <button className="btn" onClick={() => setPxPerSec(pxPerSec + 10)}>
                    +
                </button>

                <input
                    ref={inputRef}
                    type="file"
                    accept="audio/*"
                    multiple
                    onChange={onFiles}
                    style={{ display: "none" }}
                />
            </div>

            <div className="topbar__right">
                <button className="btn" onClick={addTrack}>
                    + Add Track
                </button>
            </div>
        </div>
    );
}

function fmtTime(sec: number) {
    const s = Math.max(0, Math.floor(sec));
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}
