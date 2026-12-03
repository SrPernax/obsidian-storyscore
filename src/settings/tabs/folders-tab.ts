import { Setting } from 'obsidian';
import { t } from '../../localization';
import type StoryScorePlugin from '../../main';

export function renderFoldersTab(container: HTMLElement, plugin: StoryScorePlugin): void {
	new Setting(container)
		.setName(t('SETTINGS_BASE_FOLDER_NAME'))
		.setDesc(t('SETTINGS_BASE_FOLDER_DESC'))
		.addText((text) =>
			text
				.setPlaceholder(t('SETTINGS_BASE_FOLDER_PLACEHOLDER'))
				.setValue(plugin.settings.baseFolder)
				.onChange(async (value) => {
					plugin.settings.baseFolder = value.trim() || 'StoryScore';
					await plugin.saveSettings();
				}),
		);
}
