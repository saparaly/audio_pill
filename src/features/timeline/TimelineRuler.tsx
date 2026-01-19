import { useMemo } from "react";
import { useTimelineStore } from "../../store/timeline.store";

type Props = { scrollRef: React.RefObject<HTMLDivElement | null> };

export default function TimelineRuler({ scrollRef }: Props) {
    const pxPerSec = useTimelineStore((s) => s.pxPerSec);
    const playheadSec = useTimelineStore((s) => s.playheadSec);
    const seek = useTimelineStore((s) => s.seek);
    const end = useTimelineStore((s) => s.getTimelineEndSec());

    const width = Math.max(900, Math.ceil((end + 2) * pxPerSec));
    const ticks = useMemo(() => {
        const step = 5; // seconds
        const count = Math.ceil((end + 2) / step);
        return Array.from({ length: count + 1 }, (_, i) => i * step);
    }, [end]);

    const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left + (scrollRef.current?.scrollLeft ?? 0);
        const sec = x / pxPerSec;
        seek(sec);
    };

    return (
        <div className="ruler" style={{ minWidth: width }} onMouseDown={onClick}>
            {ticks.map((t) => (
                <div
                    key={t}
                    className="tick"
                    style={{ left: t * pxPerSec }}
                >
                    <span className="tick__label">{fmtTime(t)}</span>
                </div>
            ))}
            <div className="playhead" style={{ left: playheadSec * pxPerSec }} />
        </div>
    );
}

function fmtTime(sec: number) {
    const s = Math.max(0, Math.floor(sec));
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    return `${mm}:${String(ss).padStart(2, "0")}`;
}
