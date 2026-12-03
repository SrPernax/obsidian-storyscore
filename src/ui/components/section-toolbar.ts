import { t } from '../../localization';

export interface SectionActions {
	addLabel: string;
	onAdd: () => void;
	onRefresh: () => void;
}

export interface SectionSearchCard {
	el: HTMLElement;
	searchText: string;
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

/**
 * Adds a search box to a section toolbar.
 */
export function createSectionSearch(parent: HTMLElement): HTMLInputElement {
	return parent.createEl('input', {
		cls: 'storyscore-search-input',
		attr: {
			type: 'search',
			placeholder: t('MANAGER_SEARCH'),
			'aria-label': t('MANAGER_SEARCH'),
			spellcheck: 'false',
		},
	});
}

/**
 * Filters the rendered cards of a section without re-rendering the list,
 * so the search box keeps its focus and value while typing.
 */
export function setupSectionSearch(
	input: HTMLInputElement,
	cards: SectionSearchCard[],
	emptyEl: HTMLElement,
	emptyText: string,
): void {
	const apply = () => {
		const query = input.value.trim().toLowerCase();
		let visible = 0;

		for (const card of cards) {
			const matches = query.length === 0 || card.searchText.toLowerCase().includes(query);
			card.el.toggleClass('storyscore-hidden', !matches);
			if (matches) visible++;
		}

		if (cards.length === 0) {
			emptyEl.setText(emptyText);
			emptyEl.removeClass('storyscore-hidden');
			return;
		}

		if (visible === 0) {
			emptyEl.setText(t('MANAGER_NO_RESULTS'));
			emptyEl.removeClass('storyscore-hidden');
		} else {
			emptyEl.addClass('storyscore-hidden');
		}
	};

	input.addEventListener('input', apply);
	apply();
}
