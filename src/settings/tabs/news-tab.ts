import { App, Component, MarkdownRenderer } from 'obsidian';
import { getChangelog } from '../../localization';

export function renderNewsTab(container: HTMLElement, app: App, component: Component): void {
	const sections = getChangelog()
		.split(/^\s*---\s*$/m)
		.map((section) => section.trim())
		.filter((section) => section.length > 0);

	for (const section of sections) {
		const box = container.createDiv({ cls: 'storyscore-changelog-box' });
		void MarkdownRenderer.render(app, section, box, '', component);
	}
}
