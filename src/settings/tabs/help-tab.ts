import { Setting, sanitizeHTMLToDom, setIcon } from 'obsidian';
import { t } from '../../localization';

export function renderHelpTab(container: HTMLElement): void {
	const guides = [
		{ title: t('HELP_GUIDE1_TITLE'), desc: t('HELP_GUIDE1_DESC') },
		{ title: t('HELP_GUIDE2_TITLE'), desc: t('HELP_GUIDE2_DESC') },
		{ title: t('HELP_GUIDE3_TITLE'), desc: t('HELP_GUIDE3_DESC') },
		{ title: t('HELP_GUIDE4_TITLE'), desc: t('HELP_GUIDE4_DESC') },
		{ title: t('HELP_GUIDE5_TITLE'), desc: t('HELP_GUIDE5_DESC') },
	];

	for (const guide of guides) {
		const details = container.createEl('details', { cls: 'storyscore-help-guide' });
		const summary = details.createEl('summary', { cls: 'storyscore-help-guide-summary' });
		summary.setText(guide.title);

		const contentDiv = details.createDiv({ cls: 'storyscore-help-guide-content' });
		contentDiv.appendChild(sanitizeHTMLToDom(guide.desc));
	}

	const s1 = new Setting(container)
		.setName(t('HELP_SUPPORT_DEV'))
		.setDesc(t('HELP_SUPPORT_DEV_DESC'))
		.addButton((btn) =>
			btn.setButtonText(t('HELP_BUY_COFFEE')).onClick(() => {
				window.open('https://ko-fi.com/pernax');
			}),
		);
	const i1 = s1.nameEl.createSpan({ cls: 'storyscore-help-icon' });
	setIcon(i1, 'heart');
	s1.nameEl.prepend(i1);
	s1.nameEl.addClass('storyscore-setting-name');

	const s2 = new Setting(container)
		.setName(t('HELP_PLUGIN_INFO'))
		.setDesc(t('HELP_PLUGIN_INFO_DESC'))
		.addButton((btn) =>
			btn.setButtonText(t('HELP_GITHUB')).onClick(() => {
				window.open('https://github.com/SrPernax/obsidian-storyscore');
			}),
		);
	const i2 = s2.nameEl.createSpan({ cls: 'storyscore-help-icon' });
	setIcon(i2, 'info');
	s2.nameEl.prepend(i2);
	s2.nameEl.addClass('storyscore-setting-name');

	const s3 = new Setting(container)
		.setName(t('HELP_CONTACT'))
		.setDesc(t('HELP_CONTACT_DESC'))
		.addButton((btn) =>
			btn.setButtonText(t('HELP_OPEN_ISSUE')).onClick(() => {
				window.open('https://github.com/SrPernax/obsidian-storyscore/issues/new');
			}),
		);
	const i3 = s3.nameEl.createSpan({ cls: 'storyscore-help-icon' });
	setIcon(i3, 'bug');
	s3.nameEl.prepend(i3);
	s3.nameEl.addClass('storyscore-setting-name');
}
