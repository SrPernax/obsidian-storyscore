import { ItemView, WorkspaceLeaf, debounce } from 'obsidian';

import LogoBlack from '../../../assets/plugin/logo-black.svg';
import LogoWhite from '../../../assets/plugin/logo-white.svg';
import { renderTrackList } from "../lists/track-list";
import { renderSoundtrackList } from "../lists/soundtrack-list";
import { renderLeitmotifList } from "../lists/leitmotif-list";
import { t } from "../../localization";
import type StoryScorePlugin from '../../main';
import { AudioPlayer } from "../player/audio-player";
import type { CardAudioContext } from "../player/audio-player";
import { PlayerBar } from "../player/player-bar";

export const VIEW_TYPE_STORYSCORE = "storyscore-view";

export class StoryScoreView extends ItemView {
	currentAlbumFilter: string = "all";
	currentTab: 'soundtracks' | 'tracks' | 'leitmotifs' = 'tracks';
	plugin: StoryScorePlugin;

	private readonly player = new AudioPlayer();
	private playerBar: PlayerBar | null = null;
	private cardDisposers: Array<() => void> = [];

	debouncedRender = debounce(() => {
		void this.renderView();
	}, 500, true);

	constructor(leaf: WorkspaceLeaf, plugin: StoryScorePlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType() { return VIEW_TYPE_STORYSCORE; }
	getDisplayText() { return t('MANAGER_TITLE'); }
	getIcon(): string { return "music"; }

	async onOpen() {
		this.playerBar = new PlayerBar(this.player);
		await this.renderView();

		this.registerEvent(this.app.metadataCache.on('changed', this.debouncedRender));
		this.registerEvent(this.app.vault.on('create', this.debouncedRender));
		this.registerEvent(this.app.vault.on('delete', this.debouncedRender));
		this.registerEvent(this.app.vault.on('rename', this.debouncedRender));
		this.registerEvent(this.app.workspace.on('css-change', this.debouncedRender));
	}

	async renderView() {
		this.disposeCardSubscriptions();

		const container = this.contentEl;
		container.empty();

		const settings = this.plugin.settings;
		const baseFolder = settings.baseFolder || 'StoryScore';
		const isDarkTheme = document.body.classList.contains('theme-dark');

		container.addClass('storyscore-manager-container');
		if (isDarkTheme) {
			container.addClass('storyscore-theme-dark');
		}

		this.renderHeader(container, isDarkTheme);

		const listContainer = container.createDiv({ cls: 'storyscore-list-wrapper' });
		const refresh = () => { void this.renderView(); };
		const audioContext: CardAudioContext = {
			player: this.player,
			registerDispose: (dispose) => { this.cardDisposers.push(dispose); },
		};

		if (this.currentTab === 'soundtracks') {
			renderSoundtrackList(listContainer, this.app, this.plugin, refresh);
		} else if (this.currentTab === 'tracks') {
			renderTrackList(listContainer, this.app, this.plugin, this.currentAlbumFilter, (val) => {
				this.currentAlbumFilter = val;
				void this.renderView();
			}, refresh, audioContext);
		} else if (this.currentTab === 'leitmotifs') {
			renderLeitmotifList(listContainer, this.app, this.plugin, refresh, audioContext);
		}

		// Re-attach the persistent player bar after emptying the container,
		// so playback keeps going across section changes.
		if (this.playerBar) {
			container.appendChild(this.playerBar.el);
		}
	}

	private disposeCardSubscriptions() {
		this.cardDisposers.forEach(dispose => dispose());
		this.cardDisposers = [];
	}

	renderHeader(container: HTMLElement, isDarkTheme: boolean) {
		const headerBox = container.createDiv({ cls: 'storyscore-header' });

		const titleBox = headerBox.createDiv({ cls: 'storyscore-title-box' });

		const logoData = "data:image/svg+xml;base64," + (isDarkTheme ? LogoWhite : LogoBlack);
		const logo = titleBox.createEl('img', { cls: 'storyscore-logo' });
		logo.src = logoData;

		const textContainer = titleBox.createDiv({ cls: 'storyscore-text-container' });
		textContainer.createEl('h2', { text: t('MANAGER_TITLE'), cls: 'storyscore-title' });
		textContainer.createSpan({ text: `v${this.plugin.manifest.version}`, cls: 'storyscore-version' });

		this.renderTabs(headerBox);
	}

	renderTabs(container: HTMLElement) {
		const tabsBox = container.createDiv({ cls: 'storyscore-tabs-container' });

		const btnSoundtracks = tabsBox.createEl('button', { text: "Soundtracks", cls: 'storyscore-tab-btn' });
		const btnTracks = tabsBox.createEl('button', { text: "Tracks", cls: 'storyscore-tab-btn' });
		const btnLeitmotifs = tabsBox.createEl('button', { text: "Leitmotifs", cls: 'storyscore-tab-btn' });

		if (this.currentTab === 'soundtracks') btnSoundtracks.addClass('active');
		if (this.currentTab === 'tracks') btnTracks.addClass('active');
		if (this.currentTab === 'leitmotifs') btnLeitmotifs.addClass('active');

		btnSoundtracks.onclick = () => { this.currentTab = 'soundtracks'; void this.renderView(); };
		btnTracks.onclick = () => { this.currentTab = 'tracks'; void this.renderView(); };
		btnLeitmotifs.onclick = () => { this.currentTab = 'leitmotifs'; void this.renderView(); };
	}

	async onClose() {
		this.disposeCardSubscriptions();
		this.player.stop();
		this.playerBar?.destroy();
		this.playerBar = null;
	}
}
