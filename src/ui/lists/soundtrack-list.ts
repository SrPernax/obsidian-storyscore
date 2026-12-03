import { App } from 'obsidian';
import type StoryScorePlugin from '../../main';
import { getSoundtracks } from '../../core/repository/soundtrack-queries';
import { renderSoundtrackCard } from '../cards/soundtrack-card';
import { appendSectionActions, createSectionSearch, setupSectionSearch } from '../components/section-toolbar';
import type { SectionSearchCard } from '../components/section-toolbar';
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
	const searchInput = createSectionSearch(toolbar);

	appendSectionActions(toolbar, {
		addLabel: t('MANAGER_ADD_SOUNDTRACK'),
		onAdd: () => { new NewSoundtrackModal(app, null, plugin).open(); },
		onRefresh,
	});

	const cardsContainer = listContainer.createDiv({ cls: 'storyscore-cards-container' });
	const emptyEl = listContainer.createEl('p', { text: t('MANAGER_EMPTY_FILTER'), cls: 'storyscore-empty-filter' });
	const searchCards: SectionSearchCard[] = [];

	ostList.forEach(ost => {
		const cardWrapper = cardsContainer.createDiv();
		renderSoundtrackCard(cardWrapper, ost, app, plugin);

		searchCards.push({
			el: cardWrapper,
			searchText: [ost.title, ost.description].filter(Boolean).join(' '),
		});
	});

	setupSectionSearch(searchInput, searchCards, emptyEl, t('MANAGER_EMPTY_FILTER'));
}
