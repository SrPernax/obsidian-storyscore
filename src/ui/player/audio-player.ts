export interface NowPlaying {
	src: string;
	title: string;
	subtitle?: string;
	coverUrl?: string;
	color?: string;
	path?: string;
}

export interface PlayerState {
	nowPlaying: NowPlaying | null;
	playing: boolean;
	currentTime: number;
	duration: number;
}

export type PlayerListener = (state: PlayerState) => void;

/**
 * Context handed to manager cards so they can drive the shared player
 * instead of rendering their own <audio controls> element.
 */
export interface CardAudioContext {
	player: AudioPlayer;
	registerDispose: (dispose: () => void) => void;
}

/**
 * Single audio instance shared by the whole manager view, so playback
 * survives section changes and re-renders.
 */
export class AudioPlayer {
	private readonly audio = new Audio();
	private nowPlaying: NowPlaying | null = null;
	private readonly listeners = new Set<PlayerListener>();

	constructor() {
		this.audio.preload = 'metadata';

		const notify = () => this.notify();
		for (const event of ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'durationchange']) {
			this.audio.addEventListener(event, notify);
		}
	}

	subscribe(listener: PlayerListener): () => void {
		this.listeners.add(listener);
		listener(this.getState());
		return () => {
			this.listeners.delete(listener);
		};
	}

	getState(): PlayerState {
		const duration = this.audio.duration;
		return {
			nowPlaying: this.nowPlaying,
			playing: !this.audio.paused && !this.audio.ended,
			currentTime: this.audio.currentTime || 0,
			duration: Number.isFinite(duration) ? duration : 0,
		};
	}

	isPlaying(src: string): boolean {
		return this.nowPlaying?.src === src && !this.audio.paused && !this.audio.ended;
	}

	toggle(nowPlaying: NowPlaying): void {
		if (this.nowPlaying?.src === nowPlaying.src) {
			this.toggleCurrent();
			return;
		}

		this.nowPlaying = nowPlaying;
		this.audio.src = nowPlaying.src;
		this.audio.currentTime = 0;
		void this.playSafely();
		this.notify();
	}

	toggleCurrent(): void {
		if (!this.nowPlaying) return;

		if (this.audio.paused || this.audio.ended) {
			void this.playSafely();
		} else {
			this.audio.pause();
		}
	}

	seek(seconds: number): void {
		if (!Number.isFinite(seconds)) return;

		const duration = this.audio.duration;
		const target = Math.max(seconds, 0);
		this.audio.currentTime = Number.isFinite(duration) ? Math.min(target, duration) : target;
	}

	stop(): void {
		this.audio.pause();
		this.audio.currentTime = 0;
		this.nowPlaying = null;
		this.notify();
	}

	private playSafely(): Promise<void> {
		return this.audio.play().catch(() => undefined);
	}

	private notify(): void {
		const state = this.getState();
		this.listeners.forEach(listener => listener(state));
	}
}
