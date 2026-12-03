import { Plugin, WorkspaceLeaf } from 'obsidian';
import { ObsidianStorageAdapter } from './adapters/obsidian-storage';
import type { StoryScoreSettings } from './interfaces';
import { DEFAULT_SETTINGS, StoryScoreSettingTab } from './settings';
import { registerStoryScoreCodeBlock } from './ui/codeblock-processor';
import { registerCommands } from './ui/commands';
import { registerRibbons } from './ui/ribbons';
import { StoryScoreView, VIEW_TYPE_STORYSCORE } from './ui/view/manager-view';
import { AudioPlayer } from './ui/player/audio-player';

export default class StoryScorePlugin extends Plugin {
	settings!: StoryScoreSettings;
	storage!: ObsidianStorageAdapter;
	readonly player = new AudioPlayer();

	async onload() {
		this.storage = new ObsidianStorageAdapter(this.app);
		await this.loadSettings();

		this.registerView(
			VIEW_TYPE_STORYSCORE,
			(leaf) => new StoryScoreView(leaf, this)
		);

		registerRibbons(this);
		registerCommands(this);

		this.addSettingTab(new StoryScoreSettingTab(this.app, this));

		registerStoryScoreCodeBlock(this);
	}

	async activateView() {
		const { workspace } = this.app;
		let leaf: WorkspaceLeaf;

		const leaves = workspace.getLeavesOfType(VIEW_TYPE_STORYSCORE);

		if (leaves.length > 0) {
			leaf = leaves[0]!;
		} else {
			leaf = workspace.getLeaf('tab')!;
			await leaf.setViewState({ type: VIEW_TYPE_STORYSCORE, active: true });
		}

		void workspace.revealLeaf(leaf);
	}

	/**
	 * Opens the manager in the Tracks section, filtered by the given soundtrack.
	 */
	async openTracksForSoundtrack(albumId: string) {
		const { workspace } = this.app;
		let leaf = workspace.getLeavesOfType(VIEW_TYPE_STORYSCORE)[0];

		if (!leaf) {
			leaf = workspace.getLeaf('tab')!;
			await leaf.setViewState({ type: VIEW_TYPE_STORYSCORE, active: true });
		}

		if (leaf.view instanceof StoryScoreView) {
			leaf.view.currentTab = 'tracks';
			leaf.view.currentAlbumFilter = albumId;
			await leaf.view.renderView();
		}

		void workspace.revealLeaf(leaf);
	}

	onunload() {
		this.player.stop();
	}

	async loadSettings() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<StoryScoreSettings>,
		);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
