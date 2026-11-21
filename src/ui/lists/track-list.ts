import { App } from 'obsidian';
import type StoryScorePlugin from '../../main';
import { getSoundtracks } from '../../core/repository/soundtrack-queries';
import { getAllTracks } from '../../core/repository/track-queries';
import { renderTrackCard } from '../cards/track-card';
import { appendSectionActions } from '../components/section-toolbar';
import { NewTrackModal } from '../modals/creators/add-track';
import { t } from '../../localization';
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

	if (filteredTracks.length === 0) {
		trackListContainer.createEl('p', { text: t('MANAGER_EMPTY_FILTER'), cls: 'storyscore-empty-filter' });
	} else {
		filteredTracks.forEach(track => {
			const cardWrapper = trackListContainer.createDiv();
			const ost = ostList.find(o => o.id === track.albumId);
			renderTrackCard(cardWrapper, track, ost, app, plugin, audioContext);
		});
	}
}
