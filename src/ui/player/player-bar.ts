import { setIcon } from 'obsidian';

import NsLogo from '../../../assets/plugin/ns-logo.svg';
import { t } from '../../localization';
import type { PlayerState } from '../../interfaces';
import { AudioPlayer } from './audio-player';

function formatTime(seconds: number): string {
	if (!Number.isFinite(seconds) || seconds < 0) return '0:00';

	const total = Math.floor(seconds);
	const minutes = Math.floor(total / 60);
	const rest = total % 60;
	return `${minutes}:${rest.toString().padStart(2, '0')}`;
}

export class PlayerBar {
	readonly el: HTMLElement;

	private readonly playBtn: HTMLButtonElement;
	private readonly coverEl: HTMLElement;
	private readonly titleEl: HTMLElement;
	private readonly subtitleEl: HTMLElement;
	private readonly seekEl: HTMLInputElement;
	private readonly timeEl: HTMLElement;
	private readonly unsubscribe: () => void;

	private seeking = false;
	private lastPlaying: boolean | null = null;

	constructor(private readonly player: AudioPlayer) {
		this.el = createDiv({ cls: 'storyscore-player-bar' });

		this.coverEl = this.el.createDiv({ cls: 'storyscore-player-cover' });

		const infoEl = this.el.createDiv({ cls: 'storyscore-player-info' });
		this.titleEl = infoEl.createSpan({ cls: 'storyscore-player-title' });
		this.subtitleEl = infoEl.createSpan({ cls: 'storyscore-player-subtitle' });

		const controlsEl = this.el.createDiv({ cls: 'storyscore-player-controls' });

		this.playBtn = controlsEl.createEl('button', { cls: 'storyscore-player-play', attr: { 'aria-label': 'Play' } });
		setIcon(this.playBtn, 'play');
		this.playBtn.onclick = () => this.player.toggleCurrent();

		this.seekEl = controlsEl.createEl('input', {
			cls: 'storyscore-player-seek',
			attr: { type: 'range', min: '0', max: '1000', value: '0' },
		});

		this.seekEl.oninput = () => {
			this.seeking = true;
			const duration = this.player.getState().duration;
			if (duration > 0) {
				this.player.seek((Number(this.seekEl.value) / 1000) * duration);
			}
		};
		this.seekEl.onchange = () => {
			this.seeking = false;
		};

		this.timeEl = controlsEl.createSpan({ cls: 'storyscore-player-time', text: '0:00 / 0:00' });

		this.unsubscribe = this.player.subscribe(state => this.update(state));
	}

	private update(state: PlayerState): void {
		const nowPlaying = state.nowPlaying;
		const hasTrack = nowPlaying !== null;

		this.playBtn.disabled = !hasTrack;
		this.seekEl.disabled = !hasTrack;

		if (!nowPlaying) {
			this.titleEl.setText(t('PLAYER_NOTHING_PLAYING'));
			this.subtitleEl.setText('');
			this.subtitleEl.addClass('is-hidden');

			this.coverEl.style.backgroundImage = `url('data:image/svg+xml;base64,${NsLogo}')`;
			this.coverEl.addClass('is-default');

			if (this.lastPlaying !== false) {
				setIcon(this.playBtn, 'play');
				this.lastPlaying = false;
			}

			if (!this.seeking) this.seekEl.value = '0';
			this.timeEl.setText('0:00 / 0:00');
			return;
		}

		this.titleEl.setText(nowPlaying.title);
		this.subtitleEl.setText(nowPlaying.subtitle ?? '');
		this.subtitleEl.toggleClass('is-hidden', !nowPlaying.subtitle);

		if (nowPlaying.coverUrl) {
			this.coverEl.style.backgroundImage = `url("${nowPlaying.coverUrl}")`;
			this.coverEl.removeClass('is-default');
		} else if (nowPlaying.color) {
			this.coverEl.style.backgroundImage = `linear-gradient(135deg, ${nowPlaying.color} 0%, transparent 100%)`;
			this.coverEl.removeClass('is-default');
		} else {
			this.coverEl.style.backgroundImage = `url('data:image/svg+xml;base64,${NsLogo}')`;
			this.coverEl.addClass('is-default');
		}

		if (this.lastPlaying !== state.playing) {
			setIcon(this.playBtn, state.playing ? 'pause' : 'play');
			this.lastPlaying = state.playing;
		}

		if (!this.seeking) {
			const ratio = state.duration > 0 ? state.currentTime / state.duration : 0;
			this.seekEl.value = String(Math.round(ratio * 1000));
		}

		this.timeEl.setText(`${formatTime(state.currentTime)} / ${formatTime(state.duration)}`);
	}

	destroy(): void {
		this.unsubscribe();
		this.el.remove();
	}
}
