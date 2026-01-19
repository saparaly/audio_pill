import { useRef } from "react";
import TimelineHeader from "../features/timeline/TimelineHeader";
import TimelineRuler from "../features/timeline/TimelineRuler";
import TracksList from "../features/timeline/TracksList";

export default function TimelinePage() {
    const scrollRef = useRef<HTMLDivElement | null>(null);

    return (
        <div className="editor">
            <div className="editor__frame">
                <TimelineHeader />
                <div className="surface">
                    <div className="timelineScroll" ref={scrollRef}>
                        <TimelineRuler scrollRef={scrollRef} />
                        <TracksList scrollRef={scrollRef} />
                    </div>
                </div>
            </div>
        </div>
    );
}
