import { App } from 'obsidian';
import type StoryScorePlugin from '../../main';
import { getLeitmotifs } from '../../core/repository/leitmotif-queries';
import { renderLeitmotifCard } from '../cards/leitmotif-card';
import { appendSectionActions, createSectionSearch, setupSectionSearch } from '../components/section-toolbar';
import type { SectionSearchCard } from '../components/section-toolbar';
import { NewLeitmotifModal } from '../modals/creators/add-leitmotif';
import { t } from '../../localization';
import type { CardAudioContext } from '../player/audio-player';

export function renderLeitmotifList(
	container: HTMLElement,
	app: App,
	plugin: StoryScorePlugin,
	onRefresh: () => void,
	audioContext?: CardAudioContext
) {
	container.empty();
	const baseFolder = plugin.settings.baseFolder || 'StoryScore';
	const lmList = getLeitmotifs(plugin.storage, baseFolder);

	const listContainer = container.createDiv({ cls: 'storyscore-track-list-container' });

	const toolbar = listContainer.createDiv({ cls: 'storyscore-list-toolbar' });
	const searchInput = createSectionSearch(toolbar);

	appendSectionActions(toolbar, {
		addLabel: t('MANAGER_ADD_LEITMOTIF'),
		onAdd: () => { new NewLeitmotifModal(app, null, plugin).open(); },
		onRefresh,
	});

	const cardsContainer = listContainer.createDiv({ cls: 'storyscore-cards-container' });
	const emptyEl = listContainer.createEl('p', { text: t('MANAGER_EMPTY_FILTER'), cls: 'storyscore-empty-filter' });
	const searchCards: SectionSearchCard[] = [];

	lmList.forEach(lm => {
		const cardWrapper = cardsContainer.createDiv();
		renderLeitmotifCard(cardWrapper, lm, app, plugin, audioContext);

		searchCards.push({
			el: cardWrapper,
			searchText: [
				lm.title,
				lm.description,
				lm.entityType,
				lm.customEntityType,
				lm.motifType,
				lm.musicalAnnotations,
				lm.entityNote,
			].filter(Boolean).join(' '),
		});
	});

	setupSectionSearch(searchInput, searchCards, emptyEl, t('MANAGER_EMPTY_FILTER'));
}
