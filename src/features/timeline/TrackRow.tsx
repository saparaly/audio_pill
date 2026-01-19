import { useDroppable } from "@dnd-kit/core";
import { useMemo } from "react";
import type { Track } from "../../types/timeline";
import { useTimelineStore } from "../../store/timeline.store";
import ClipPill from "./ClipPill";

type Props = {
    track: Track;
    scrollRef: React.RefObject<HTMLDivElement | null>;
};

export default function TrackRow({ track }: Props) {
    const pxPerSec = useTimelineStore((s) => s.pxPerSec);
    const allClips = useTimelineStore((s) => s.clips);
    const end = useTimelineStore((s) => s.getTimelineEndSec());

    const clips = useMemo(() => {
        return allClips
            .filter((c) => c.trackId === track.id)
            .slice()
            .sort((a, b) => a.startSec - b.startSec || a.createdAt - b.createdAt);
    }, [allClips, track.id]);

    const { setNodeRef } = useDroppable({ id: `track:${track.id}` });

    const width = Math.max(900, Math.ceil((end + 2) * pxPerSec));

    return (
        <div className="track" style={{ minWidth: width }}>
            <div className="track__label">
                <div className="track__title">{track.name}</div>
                <div className="track__meta">{clips.length} clips</div>
            </div>

            <div className="track__lane" ref={setNodeRef} style={{ minWidth: width }}>
                {clips.map((c) => (
                    <ClipPill key={c.id} clip={c} pxPerSec={pxPerSec} />
                ))}
            </div>
        </div>
    );
}
