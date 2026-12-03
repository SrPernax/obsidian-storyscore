import type StoryScorePlugin from '../main';
import { t } from '../localization';
import { NewLeitmotifModal } from './modals/creators/add-leitmotif';
import { NewSoundtrackModal } from './modals/creators/add-soundtrack';
import { NewTrackModal } from './modals/creators/add-track';

export function registerRibbons(plugin: StoryScorePlugin): void {
	plugin.addRibbonIcon('library', t('CMD_OPEN_STORYSCORE'), () => {
		void plugin.activateView();
	});

	plugin.addRibbonIcon('disc', t('CMD_NEW_SOUNDTRACK'), (_evt: MouseEvent) => {
		new NewSoundtrackModal(plugin.app, null, plugin).open();
	});

	plugin.addRibbonIcon('music', t('CMD_NEW_TRACK'), () => {
		new NewTrackModal(plugin.app, undefined, plugin).open();
	});

	plugin.addRibbonIcon('audio-lines', t('CMD_NEW_LEITMOTIF'), () => {
		new NewLeitmotifModal(plugin.app, null, plugin).open();
	});
}
