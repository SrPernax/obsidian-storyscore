import { t } from '../../localization';

export interface SectionActions {
	addLabel: string;
	onAdd: () => void;
	onRefresh: () => void;
}

/**
 * Appends the add and refresh buttons of a single manager section.
 * Refresh only re-renders the section it belongs to.
 */
export function appendSectionActions(parent: HTMLElement, actions: SectionActions): void {
	const group = parent.createDiv({ cls: 'storyscore-list-actions' });

	const addBtn = group.createEl('button', { cls: 'storyscore-toolbar-btn', text: actions.addLabel });
	addBtn.onclick = () => actions.onAdd();

	const refreshBtn = group.createEl('button', { cls: 'storyscore-toolbar-btn', text: t('MANAGER_REFRESH') });
	refreshBtn.onclick = () => actions.onRefresh();
}
