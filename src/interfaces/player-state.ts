import type { NowPlaying } from './now-playing';

export interface PlayerState {
	nowPlaying: NowPlaying | null;
	playing: boolean;
	currentTime: number;
	duration: number;
}
