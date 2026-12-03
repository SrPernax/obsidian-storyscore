import { App, Component, PluginSettingTab, setIcon } from 'obsidian';
import type StoryScorePlugin from '../main';
import { t } from '../localization';
import { renderFoldersTab } from './tabs/folders-tab';
import { renderHelpTab } from './tabs/help-tab';
import { renderNewsTab } from './tabs/news-tab';

import LogoBlack from '../../assets/plugin/logo-black.svg';
import LogoWhite from '../../assets/plugin/logo-white.svg';
import PernaxLogo from '../../assets/plugin/pernax-logo.svg';

export class StoryScoreSettingTab extends PluginSettingTab {
	plugin: StoryScorePlugin;
	activeTab: 'news' | 'folders' | 'help' = 'news';
	private newsComponent: Component | null = null;

	constructor(app: App, plugin: StoryScorePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	hide(): void {
		this.newsComponent?.unload();
		this.newsComponent = null;
	}

	display(): void {
		this.newsComponent?.unload();
		this.newsComponent = null;

		const { containerEl } = this;
		containerEl.empty();

		const headerBox = containerEl.createDiv({ cls: 'storyscore-settings-header' });

		const isDarkTheme = document.body.classList.contains('theme-dark');
		const logoData = 'data:image/svg+xml;base64,' + (isDarkTheme ? LogoWhite : LogoBlack);

		const logo = headerBox.createEl('img', { cls: 'storyscore-settings-logo' });
		logo.src = logoData;

		const textContainer = headerBox.createDiv({ cls: 'storyscore-settings-title-box' });
		textContainer.createSpan({ text: 'StoryScore', cls: 'storyscore-settings-title' });
		textContainer.createSpan({ text: `v${this.plugin.manifest.version}`, cls: 'storyscore-settings-version' });

		const wrapper = containerEl.createDiv({ cls: 'storyscore-settings-wrapper' });

		const sidebar = wrapper.createDiv({ cls: 'storyscore-settings-sidebar' });

		this.createSidebarButton(sidebar, 'star', t('SETTINGS_TAB_NEWS'), 'news');
		this.createSidebarButton(sidebar, 'folder', t('SETTINGS_TAB_FOLDERS'), 'folders');
		this.createSidebarButton(sidebar, 'help-circle', t('SETTINGS_TAB_HELP'), 'help');

		const footer = sidebar.createDiv({ cls: 'storyscore-settings-footer' });

		const pernaxImg = footer.createEl('img', { cls: 'storyscore-settings-pernax-logo' });
		pernaxImg.src = 'data:image/svg+xml;base64,' + PernaxLogo;

		footer.createSpan({ text: t('SETTINGS_CREATED_BY') });
		const authorBtn = footer.createEl('button', { text: 'Pernax', cls: 'storyscore-settings-author-btn' });
		authorBtn.onclick = () => window.open('https://github.com/SrPernax');

		const content = wrapper.createDiv({ cls: 'storyscore-settings-content' });

		if (this.activeTab === 'news') {
			this.newsComponent = new Component();
			this.newsComponent.load();
			renderNewsTab(content, this.app, this.newsComponent);
		} else if (this.activeTab === 'folders') {
			renderFoldersTab(content, this.plugin);
		} else if (this.activeTab === 'help') {
			renderHelpTab(content);
		}
	}

	createSidebarButton(container: HTMLElement, iconId: string, label: string, tabId: 'news' | 'folders' | 'help') {
		const btn = container.createEl('button', { cls: 'storyscore-settings-tab-btn' });
		if (this.activeTab === tabId) {
			btn.addClass('is-active');
		}

		const iconEl = btn.createSpan();
		setIcon(iconEl, iconId);
		btn.createSpan({ text: label });

		btn.onclick = () => {
			this.activeTab = tabId;
			this.display();
		};
	}
}
