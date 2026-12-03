import { App, Modal, setIcon } from 'obsidian';
import NsLogo from '../../../../assets/plugin/ns-logo.svg';
import { TrackResult } from '../../../core/models/track-result';
import { SoundtrackResult } from '../../../core/models/soundtrack-result';
import StoryScorePlugin from '../../../main';
import { t } from '../../../localization';
import { stripWikiLink } from '../../../core/parsing/wiki-link';
import { DIEGESIS_TYPES, TRACK_STATUSES, TRACK_TYPES } from '../../../core/constants/taxonomy';
import { getLeitmotifById } from '../../../core/repository/leitmotif-queries';
import { LeitmotifTagButton } from '../../components/leitmotif-tag';
import { NewTrackModal } from '../creators/add-track';
import { InformationControl } from '../../components/information-control';
import { SoundtrackInfoModal } from './soundtrack-info';
import type { PlayerState } from '../../player/audio-player';

export class TrackInfoModal extends Modal {
	track: TrackResult;
	ost: SoundtrackResult | undefined;
	plugin: StoryScorePlugin;

	private disposePlayer: (() => void) | null = null;

	constructor(app: App, track: TrackResult, ost: SoundtrackResult | undefined, plugin: StoryScorePlugin) {
		super(app);
		this.track = track;
		this.ost = ost;
		this.plugin = plugin;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		this.modalEl.addClass("storyscore-track-info-modal");

		contentEl.createEl("h2", { text: t('INFO_MODAL_TITLE'), cls: "storyscore-info-header" });
		contentEl.createEl("hr", { cls: "storyscore-info-separator" });

		let coverUrl: string | undefined;
		if (this.ost && this.ost.cover) {
			const coverPath = stripWikiLink(this.ost.cover);
			const imageFile = this.app.metadataCache.getFirstLinkpathDest(coverPath, "");
			if (imageFile) {
				coverUrl = this.app.vault.getResourcePath(imageFile);
			}
		}

		let audioUrl: string | undefined;
		if (this.track.audio) {
			const audioPath = stripWikiLink(this.track.audio);
			const audioFile = this.app.metadataCache.getFirstLinkpathDest(audioPath, "");
			if (audioFile) {
				audioUrl = this.app.vault.getResourcePath(audioFile);
			}
		}

		const topSection = contentEl.createDiv({ cls: "storyscore-info-top-section" });

		// Left: album cover, id and actions
		const coverBox = topSection.createDiv({ cls: "storyscore-info-cover-box" });
		const cover = coverBox.createDiv({ cls: "storyscore-info-cover" });

		if (coverUrl) {
			cover.style.backgroundImage = `url("${coverUrl}")`;
			cover.addClass("storyscore-info-cover-transparent");
		} else {
			cover.style.backgroundImage = `url('data:image/svg+xml;base64,${NsLogo}')`;
			cover.addClass("storyscore-info-cover-default");
		}

		coverBox.createDiv({ text: this.track.id, cls: "storyscore-info-id" });

		const actions = coverBox.createDiv({ cls: "storyscore-info-actions" });

		const playBtn = actions.createEl("button", { cls: "storyscore-card-play-btn", attr: { 'aria-label': 'Play' } });
		setIcon(playBtn, "play");

		if (audioUrl) {
			const src = audioUrl;
			this.disposePlayer = this.plugin.player.subscribe((state: PlayerState) => {
				const playing = state.nowPlaying?.src === src && state.playing;
				setIcon(playBtn, playing ? "pause" : "play");
			});

			playBtn.onclick = () => {
				this.plugin.player.toggle({
					src,
					title: this.track.title,
					subtitle: this.ost?.title,
					coverUrl,
					path: this.track.path,
				});
			};
		} else {
			playBtn.disabled = true;
			playBtn.addClass("is-disabled");
		}

		if (this.ost) {
			const ost = this.ost;
			const btnOst = actions.createEl("button", { text: t('INFO_VIEW_SOUNDTRACK'), cls: "storyscore-info-action-btn" });
			btnOst.onclick = () => {
				this.close();
				new SoundtrackInfoModal(this.app, ost, this.plugin).open();
			};
		}

		// Right: name, soundtrack and description
		const detailsBox = topSection.createDiv({ cls: "storyscore-info-details" });

		const addRow = (label: string, value: string, valueCls = "storyscore-info-value") => {
			const row = detailsBox.createDiv({ cls: "storyscore-info-row" });
			row.createSpan({ text: label, cls: "storyscore-info-label" });
			row.createSpan({ text: value, cls: valueCls });
		};

		addRow(t('INFO_NAME'), this.track.title);
		addRow(t('INFO_SOUNDTRACK'), this.ost ? this.ost.title : t('CARD_NO_ALBUM'));
		addRow(t('INFO_DESC'), this.track.description || "-", "storyscore-info-value storyscore-info-desc-value");

		contentEl.createEl("hr", { cls: "storyscore-info-separator" });

		// Bottom: data on the left, lyrics on the right
		const bottomSection = contentEl.createDiv({ cls: "storyscore-info-bottom-section" });

		const leftPanel = bottomSection.createDiv({ cls: "storyscore-info-left-panel" });

		const typeObj = TRACK_TYPES.find(type => type.id === this.track.type);
		const typeStr = typeObj ? t(typeObj.labelKey as Parameters<typeof t>[0]) : (this.track.type || "-");

		const statusObj = TRACK_STATUSES.find(status => status.id === this.track.status);
		const statusStr = statusObj ? t(statusObj.labelKey as Parameters<typeof t>[0]) : (this.track.status || "-");

		const diegesisObj = DIEGESIS_TYPES.find(diegesis => diegesis.id === this.track.diegesis);
		const diegesisStr = diegesisObj ? t(diegesisObj.labelKey as Parameters<typeof t>[0]) : (this.track.diegesis || "-");

		leftPanel.createEl("strong", { text: t('INFO_TYPE') });
		leftPanel.createDiv({ text: typeStr, cls: "storyscore-info-panel-value" });

		leftPanel.createEl("strong", { text: t('INFO_STATUS') });
		leftPanel.createDiv({ text: statusStr, cls: "storyscore-info-panel-value" });

		leftPanel.createEl("strong", { text: t('INFO_DIEGESIS') });
		leftPanel.createDiv({ text: diegesisStr, cls: "storyscore-info-panel-value" });

		leftPanel.createEl("strong", { text: t('INFO_LEITMOTIFS') });
		const lmsBox = leftPanel.createDiv({ cls: "storyscore-info-panel-value", attr: { style: "display: flex; flex-wrap: wrap; gap: 5px;" } });

		if (this.track.leitmotifs && this.track.leitmotifs.length > 0) {
			const baseFolder = this.plugin.settings.baseFolder || 'StoryScore';

			this.track.leitmotifs.forEach(lm => {
				const lmClean = stripWikiLink(lm);
				const lmResult = getLeitmotifById(this.plugin.storage, baseFolder, lmClean);
				if (lmResult) {
					new LeitmotifTagButton(this.app, lmsBox, lmResult, this.plugin, () => {
						this.close();
					});
				} else {
					lmsBox.createSpan({ text: lmClean, cls: 'storyscore-leitmotif-pill', attr: { style: 'opacity: 0.5', title: 'Leitmotif not found' } });
				}
			});
		} else {
			lmsBox.setText("-");
		}

		const rightPanel = bottomSection.createDiv({ cls: "storyscore-info-right-panel" });
		rightPanel.createEl("strong", { text: t('INFO_LYRICS') });
		rightPanel.createDiv({ text: this.track.lyrics || "-", cls: "storyscore-info-lyrics-value" });

		contentEl.createEl("hr", { cls: "storyscore-info-separator" });

		new InformationControl({
			app: this.app,
			plugin: this.plugin,
			containerEl: contentEl,
			filePath: this.track.path,
			id: this.track.id,
			title: this.track.title,
			onEdit: () => new NewTrackModal(this.app, this.track.path, this.plugin).open(),
			onCloseModal: () => this.close()
		});
	}

	onClose() {
		this.disposePlayer?.();
		this.disposePlayer = null;

		const { contentEl } = this;
		contentEl.empty();
	}
}
