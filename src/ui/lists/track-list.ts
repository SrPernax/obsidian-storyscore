import { App } from 'obsidian';
import type StoryScorePlugin from '../../main';
import { getSoundtracks } from '../../core/repository/soundtrack-queries';
import { getAllTracks } from '../../core/repository/track-queries';
import { renderTrackCard } from '../cards/track-card';
import { appendSectionActions, createSectionSearch, setupSectionSearch } from '../components/section-toolbar';
import type { SectionSearchCard } from '../components/section-toolbar';
import { NewTrackModal } from '../modals/creators/add-track';
import { t } from '../../localization';
import { stripWikiLink } from '../../core/parsing/wiki-link';
import type { CardAudioContext } from '../player/audio-player';

export function renderTrackList(
	container: HTMLElement,
	app: App,
	plugin: StoryScorePlugin,
	currentAlbumFilter: string,
	onFilterChange: (newFilter: string) => void,
	onRefresh: () => void,
	audioContext?: CardAudioContext
) {
	container.empty();
	const baseFolder = plugin.settings.baseFolder || 'StoryScore';
	const ostList = getSoundtracks(plugin.storage, baseFolder);
	const trackList = getAllTracks(plugin.storage, baseFolder);

	const trackListContainer = container.createDiv({ cls: 'storyscore-track-list-container' });

	const toolbar = trackListContainer.createDiv({ cls: 'storyscore-list-toolbar' });
	const searchInput = createSectionSearch(toolbar);

	const projectSelect = toolbar.createEl('select', { cls: 'dropdown storyscore-project-select' });
	projectSelect.createEl('option', { text: t('MANAGER_ALL_TRACKS'), value: 'all' });

	ostList.forEach(ost => {
		const opt = projectSelect.createEl('option', { text: ost.title, value: ost.id });
		if (ost.id === currentAlbumFilter) {
			opt.selected = true;
		}
	});

	projectSelect.onchange = () => {
		onFilterChange(projectSelect.value);
	};

	appendSectionActions(toolbar, {
		addLabel: t('MANAGER_ADD_TRACK'),
		onAdd: () => { new NewTrackModal(app, undefined, plugin).open(); },
		onRefresh,
	});

	let filteredTracks = trackList;
	if (currentAlbumFilter !== 'all') {
		filteredTracks = trackList.filter(track => track.albumId === currentAlbumFilter);
	}

	const cardsContainer = trackListContainer.createDiv({ cls: 'storyscore-cards-container' });
	const emptyEl = trackListContainer.createEl('p', { text: t('MANAGER_EMPTY_FILTER'), cls: 'storyscore-empty-filter' });
	const searchCards: SectionSearchCard[] = [];

	filteredTracks.forEach(track => {
		const cardWrapper = cardsContainer.createDiv();
		const ost = ostList.find(o => o.id === track.albumId);
		renderTrackCard(cardWrapper, track, ost, app, plugin, audioContext);

		searchCards.push({
			el: cardWrapper,
			searchText: [
				track.title,
				track.description,
				track.type,
				track.status,
				track.diegesis,
				ost?.title,
				...(track.leitmotifs ?? []).map(stripWikiLink),
			].filter(Boolean).join(' '),
		});
	});

	setupSectionSearch(searchInput, searchCards, emptyEl, t('MANAGER_EMPTY_FILTER'));
}
