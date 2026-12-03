import { Editor, MarkdownFileInfo, MarkdownView } from 'obsidian';
import type StoryScorePlugin from '../main';
import { t } from '../localization';
import { NewLeitmotifModal } from './modals/creators/add-leitmotif';
import { NewSoundtrackModal } from './modals/creators/add-soundtrack';
import { NewTrackModal } from './modals/creators/add-track';
import { LeitmotifInsertModal } from './modals/insert/insert-leitmotif';
import { SoundtrackInsertModal } from './modals/insert/insert-soundtrack';
import { TrackInsertModal } from './modals/insert/insert-track';

export function registerCommands(plugin: StoryScorePlugin): void {
	plugin.addCommand({
		id: 'open-lobby',
		name: t('CMD_OPEN_MANAGER'),
		callback: () => {
			void plugin.activateView();
		},
	});

	plugin.addCommand({
		id: 'add-new-track',
		name: t('CMD_NEW_TRACK'),
		callback: () => {
			new NewTrackModal(plugin.app, undefined, plugin).open();
		},
	});

	plugin.addCommand({
		id: 'add-new-ost',
		name: t('CMD_NEW_SOUNDTRACK'),
		callback: () => {
			new NewSoundtrackModal(plugin.app, null, plugin).open();
		},
	});

	plugin.addCommand({
		id: 'add-new-leitmotif',
		name: t('CMD_NEW_LEITMOTIF'),
		callback: () => {
			new NewLeitmotifModal(plugin.app, null, plugin).open();
		},
	});

	plugin.addCommand({
		id: 'insert-track',
		name: t('CMD_INSERT_TRACK'),
		editorCallback: (editor: Editor, _view: MarkdownView | MarkdownFileInfo) => {
			new TrackInsertModal(plugin.app, editor, plugin).open();
		},
	});

	plugin.addCommand({
		id: 'insert-ost',
		name: t('CMD_INSERT_OST') || 'Insert Soundtrack Card',
		editorCallback: (editor: Editor, _view: MarkdownView | MarkdownFileInfo) => {
			new SoundtrackInsertModal(plugin.app, editor, plugin).open();
		},
	});

	plugin.addCommand({
		id: 'insert-lm',
		name: t('CMD_INSERT_LM') || 'Insert Leitmotif Card',
		editorCallback: (editor: Editor, _view: MarkdownView | MarkdownFileInfo) => {
			new LeitmotifInsertModal(plugin.app, editor, plugin).open();
		},
	});
}
