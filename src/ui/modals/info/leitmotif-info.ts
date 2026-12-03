import { App, Modal, setIcon } from 'obsidian';
import { LeitmotifResult } from '../../../core/models/leitmotif-result';
import { SoundtrackResult } from '../../../core/models/soundtrack-result';
import type StoryScorePlugin from '../../../main';
import { t } from '../../../localization';
import { NewLeitmotifModal } from '../creators/add-leitmotif';
import { InformationControl } from '../../components/information-control';
import { stripWikiLink } from '../../../core/parsing/wiki-link';
import { getAllTracks } from '../../../core/repository/track-queries';
import { getSoundtrackById } from '../../../core/repository/soundtrack-queries';
import { TrackInfoModal } from './track-info';
import type { PlayerState } from '../../player/audio-player';

export class LeitmotifInfoModal extends Modal {
	lm: LeitmotifResult;
	plugin: StoryScorePlugin;

	private readonly disposers: Array<() => void> = [];

	constructor(app: App, lm: LeitmotifResult, plugin: StoryScorePlugin) {
		super(app);
		this.lm = lm;
		this.plugin = plugin;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		this.modalEl.addClass("storyscore-track-info-modal");

		if (this.lm.color) {
			contentEl.style.background = `radial-gradient(250px 120px at center, ${this.lm.color}22 0%, transparent 100%)`;
		}

		const titleStr = t('INFO_MODAL_TITLE').replace('TRACK', 'LEITMOTIF').replace('TRACK', 'LEITMOTIF');
		contentEl.createEl("h2", { text: titleStr, cls: "storyscore-info-header" });
		contentEl.createEl("hr", { cls: "storyscore-info-separator" });

		const baseFolder = this.plugin.settings.baseFolder || 'StoryScore';
		const audioUrl = this.resolveAudioUrl(this.lm.audio);

		// Title + play button
		const titleRow = contentEl.createDiv({ cls: "storyscore-lm-title-row" });
		titleRow.createEl("h3", { text: this.lm.title, cls: "storyscore-lm-title" });

		const playBtn = titleRow.createEl("button", { cls: "storyscore-card-play-btn", attr: { 'aria-label': 'Play' } });
		setIcon(playBtn, "play");

		if (audioUrl) {
			const src = audioUrl;
			this.disposers.push(this.plugin.player.subscribe((state: PlayerState) => {
				const playing = state.nowPlaying?.src === src && state.playing;
				setIcon(playBtn, playing ? "pause" : "play");
			}));

			playBtn.onclick = () => {
				this.plugin.player.toggle({
					src,
					title: this.lm.title,
					subtitle: this.lm.motifType ?? this.lm.entityType,
					color: this.lm.color,
					path: this.lm.path,
				});
			};
		} else {
			playBtn.disabled = true;
			playBtn.addClass("is-disabled");
		}

		// Info rows
		const detailsBox = contentEl.createDiv({ cls: "storyscore-info-details" });

		if (this.lm.description) {
			detailsBox.createDiv({ text: this.lm.description, cls: "storyscore-lm-description" });
		}

		if (this.lm.entityType) {
			const entityRow = detailsBox.createDiv({ cls: "storyscore-info-row" });
			entityRow.createSpan({ text: t('LM_ENTITY_TYPE'), cls: "storyscore-info-label" });

			const entityValue = entityRow.createSpan({ cls: "storyscore-info-value" });
			const entityName = this.lm.entityType === 'custom' && this.lm.customEntityType
				? this.lm.customEntityType
				: this.lm.entityType;
			entityValue.appendText(entityName);

			if (this.lm.entityNote) {
				entityValue.appendText(" - ");
				const noteName = stripWikiLink(this.lm.entityNote);
				const linkEl = entityValue.createEl("a", { text: noteName, cls: "internal-link" });
				linkEl.onclick = (e) => {
					e.preventDefault();
					void this.app.workspace.openLinkText(noteName, this.lm.path, true);
					this.close();
				};
			}
		}

		if (this.lm.motifType) {
			const motifRow = detailsBox.createDiv({ cls: "storyscore-info-row" });
			motifRow.createSpan({ text: t('LM_TYPE'), cls: "storyscore-info-label" });
			motifRow.createSpan({ text: this.lm.motifType, cls: "storyscore-info-value" });
		}

		if (this.lm.musicalAnnotations) {
			const notesRow = detailsBox.createDiv({ cls: "storyscore-info-row" });
			notesRow.createSpan({ text: t('LM_NOTES'), cls: "storyscore-info-label" });
			notesRow.createSpan({ text: this.lm.musicalAnnotations, cls: "storyscore-info-value storyscore-lm-notes" });
		}

		// Tracks using this leitmotif
		const allTracks = getAllTracks(this.plugin.storage, baseFolder);
		const linkedTracks = allTracks.filter(track =>
			(track.leitmotifs ?? []).some(link => {
				const value = stripWikiLink(link);
				return value === this.lm.basename || value === this.lm.id || value === this.lm.title;
			}),
		);

		contentEl.createEl("hr", { cls: "storyscore-info-separator" });
		contentEl.createEl("h3", { text: `${t('LM_INFO_TRACKS')} (${linkedTracks.length})`, cls: "storyscore-lm-tracks-title" });

		if (linkedTracks.length === 0) {
			contentEl.createDiv({ text: t('LM_NO_TRACKS'), cls: "storyscore-empty-filter" });
		} else {
			const list = contentEl.createDiv({ cls: "storyscore-lm-track-list" });

			for (const track of linkedTracks) {
				const ost = getSoundtrackById(this.plugin.storage, baseFolder, track.albumId);
				const trackAudioUrl = this.resolveAudioUrl(track.audio);
				const coverUrl = this.resolveCoverUrl(ost);

				const row = list.createDiv({ cls: "storyscore-lm-track-row" });
				row.createSpan({ text: track.title, cls: "storyscore-lm-track-title" });

				const rowPlayBtn = row.createEl("button", { cls: "storyscore-card-play-btn is-small", attr: { 'aria-label': 'Play' } });
				setIcon(rowPlayBtn, "play");

				if (trackAudioUrl) {
					const src = trackAudioUrl;
					this.disposers.push(this.plugin.player.subscribe((state: PlayerState) => {
						const playing = state.nowPlaying?.src === src && state.playing;
						setIcon(rowPlayBtn, playing ? "pause" : "play");
					}));

					rowPlayBtn.onclick = () => {
						this.plugin.player.toggle({
							src,
							title: track.title,
							subtitle: ost?.title,
							coverUrl,
							path: track.path,
						});
					};
				} else {
					rowPlayBtn.disabled = true;
					rowPlayBtn.addClass("is-disabled");
				}

				const infoBtn = row.createEl("button", { cls: "storyscore-card-play-btn is-small", attr: { 'aria-label': 'Info' } });
				setIcon(infoBtn, "arrow-right");
				infoBtn.onclick = () => {
					new TrackInfoModal(this.app, track, ost, this.plugin).open();
				};
			}
		}

		contentEl.createEl("hr", { cls: "storyscore-info-separator" });

		new InformationControl({
			app: this.app,
			plugin: this.plugin,
			containerEl: contentEl,
			filePath: this.lm.path,
			id: this.lm.id,
			title: this.lm.title,
			onEdit: () => new NewLeitmotifModal(this.app, this.lm.path, this.plugin).open(),
			onCloseModal: () => this.close()
		});
	}

	private resolveAudioUrl(audioLink?: string): string | undefined {
		if (!audioLink) return undefined;

		const path = stripWikiLink(audioLink);
		const file = this.app.metadataCache.getFirstLinkpathDest(path, "");
		return file ? this.app.vault.getResourcePath(file) : undefined;
	}

	private resolveCoverUrl(ost?: SoundtrackResult): string | undefined {
		if (!ost || !ost.cover) return undefined;

		const path = stripWikiLink(ost.cover);
		const file = this.app.metadataCache.getFirstLinkpathDest(path, "");
		return file ? this.app.vault.getResourcePath(file) : undefined;
	}

	onClose() {
		this.disposers.forEach(dispose => dispose());
		this.disposers.length = 0;

		const { contentEl } = this;
		contentEl.empty();
	}
}
