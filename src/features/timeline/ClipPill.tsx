import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import type { Clip } from "../../types/timeline";
import { useTimelineStore } from "../../store/timeline.store";

export default function ClipPill({ clip, pxPerSec }: { clip: Clip; pxPerSec: number }) {
    const seek = useTimelineStore((s) => s.seek);
    const toggle = useTimelineStore((s) => s.toggle);

    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
        id: clip.id,
    });

    const left = clip.startSec * pxPerSec;
    const width = Math.max(140, clip.durationSec * pxPerSec);

    return (
        <div
            ref={setNodeRef}
            className="pill"
            {...listeners}
            {...attributes}
            onDoubleClick={() => {
                seek(clip.startSec);
                void toggle();
            }}
            style={{
                position: "absolute",
                left,
                width,
                transform: CSS.Translate.toString(transform),
                zIndex: isDragging ? 10 : 1,
                opacity: isDragging ? 0.9 : 1,
            }}
            title={clip.fileName}
        >
            <span className="pill__name">{shortName(clip.fileName)}</span>
            <span className="pill__sub">{fmtTime(clip.durationSec)}</span>
        </div>
    );
}

function shortName(name: string) {
    const base = name.replace(/\.[^/.]+$/, "");
    return base.length > 22 ? base.slice(0, 21) + "…" : base;
}

function fmtTime(sec: number) {
    const s = Math.max(0, Math.floor(sec));
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    return `${mm}:${String(ss).padStart(2, "0")}`;
}
