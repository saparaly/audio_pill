export type Track = {
    id: string;
    name: string;
};

export type Clip = {
    id: string;
    trackId: string;
    fileName: string;
    objectUrl: string;
    durationSec: number;
    startSec: number;
    createdAt: number;
};
