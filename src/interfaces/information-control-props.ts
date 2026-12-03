import type { App } from 'obsidian';
import type StoryScorePlugin from '../main';

export interface InformationControlProps {
	app: App;
	plugin: StoryScorePlugin;
	containerEl: HTMLElement;
	filePath: string;
	id: string;
	title: string;
	onEdit: () => void;
	onCloseModal: () => void;
	onDelete?: () => void;
}
