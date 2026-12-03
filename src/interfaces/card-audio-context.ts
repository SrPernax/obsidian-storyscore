import type { AudioPlayer } from '../ui/player/audio-player';

/**
 * Context handed to manager cards so they can drive the shared player
 * instead of rendering their own <audio controls> element.
 */
export interface CardAudioContext {
	player: AudioPlayer;
	registerDispose: (dispose: () => void) => void;
}
