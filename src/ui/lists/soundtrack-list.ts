import { App } from 'obsidian';
import type StoryScorePlugin from '../../main';
import { getSoundtracks } from '../../core/repository/soundtrack-queries';
import { renderSoundtrackCard } from '../cards/soundtrack-card';
import { appendSectionActions } from '../components/section-toolbar';
import { NewSoundtrackModal } from '../modals/creators/add-soundtrack';
import { t } from '../../localization';

export function renderSoundtrackList(
	container: HTMLElement,
	app: App,
	plugin: StoryScorePlugin,
	onRefresh: () => void
) {
	container.empty();
	const baseFolder = plugin.settings.baseFolder || 'StoryScore';
	const ostList = getSoundtracks(plugin.storage, baseFolder);

	const listContainer = container.createDiv({ cls: 'storyscore-track-list-container' });

	const toolbar = listContainer.createDiv({ cls: 'storyscore-list-toolbar' });
	appendSectionActions(toolbar, {
		addLabel: t('MANAGER_ADD_SOUNDTRACK'),
		onAdd: () => { new NewSoundtrackModal(app, null, plugin).open(); },
		onRefresh,
	});

	if (ostList.length === 0) {
		listContainer.createEl('p', { text: t('MANAGER_EMPTY_FILTER'), cls: 'storyscore-empty-filter' });
	} else {
		ostList.forEach(ost => {
			const cardWrapper = listContainer.createDiv();
			renderSoundtrackCard(cardWrapper, ost, app, plugin);
		});
	}
}
