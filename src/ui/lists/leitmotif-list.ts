import { App } from 'obsidian';
import type StoryScorePlugin from '../../main';
import { getLeitmotifs } from '../../core/repository/leitmotif-queries';
import { renderLeitmotifCard } from '../cards/leitmotif-card';
import { appendSectionActions } from '../components/section-toolbar';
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
	appendSectionActions(toolbar, {
		addLabel: t('MANAGER_ADD_LEITMOTIF'),
		onAdd: () => { new NewLeitmotifModal(app, null, plugin).open(); },
		onRefresh,
	});

	if (lmList.length === 0) {
		listContainer.createEl('p', { text: t('MANAGER_EMPTY_FILTER'), cls: 'storyscore-empty-filter' });
	} else {
		lmList.forEach(lm => {
			const cardWrapper = listContainer.createDiv();
			renderLeitmotifCard(cardWrapper, lm, app, plugin, audioContext);
		});
	}
}
