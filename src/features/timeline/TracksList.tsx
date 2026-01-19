import { DndContext, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import type { DragEndEvent } from "@dnd-kit/core";
import { restrictToHorizontalAxis } from "@dnd-kit/modifiers";
import { useTimelineStore } from "../../store/timeline.store";
import TrackRow from "./TrackRow";

type Props = { scrollRef: React.RefObject<HTMLDivElement | null> };

export default function TracksList({ scrollRef }: Props) {
    const tracks = useTimelineStore((s) => s.tracks);
    const pxPerSec = useTimelineStore((s) => s.pxPerSec);
    const moveClip = useTimelineStore((s) => s.moveClip);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
    );

    const onDragEnd = (e: DragEndEvent) => {
        const activeId = String(e.active.id);
        const overId = e.over?.id ? String(e.over.id) : null;
        if (!overId) return;

        if (!overId.startsWith("track:")) return;

        const toTrackId = overId.replace("track:", "");

        const dx = e.delta.x;
        const dSec = dx / pxPerSec;

        // берём текущую позицию клипа из стора (без селектора с вычислениями)
        const clip = useTimelineStore.getState().clips.find((c) => c.id === activeId);
        if (!clip) return;

        moveClip(activeId, toTrackId, clip.startSec + dSec);
    };

    return (
        <DndContext sensors={sensors} modifiers={[restrictToHorizontalAxis]} onDragEnd={onDragEnd}>
            <div className="tracks">
                {tracks.map((t) => (
                    <TrackRow key={t.id} track={t} scrollRef={scrollRef} />
                ))}
            </div>
        </DndContext>
    );
}
