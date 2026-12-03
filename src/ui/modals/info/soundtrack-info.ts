import { App, Modal, Notice } from 'obsidian';
import { SoundtrackResult } from '../../../core/models/soundtrack-result';
import type StoryScorePlugin from '../../../main';
import { t } from '../../../localization';
import { NewSoundtrackModal } from '../creators/add-soundtrack';
import { getAllTracks } from '../../../core/repository/track-queries';
import { ConfirmDeleteModal } from '../../components/confirm-delete';
import { InformationControl } from '../../components/information-control';
import { stripWikiLink } from '../../../core/parsing/wiki-link';
import NsLogo from '../../../../assets/plugin/ns-logo.svg';
import { renderTrackCard } from '../../cards/track-card';
import { AudioPlayer } from '../../player/audio-player';
import type { CardAudioContext } from '../../player/audio-player';

function formatDuration(totalSeconds: number): string {
	const total = Math.max(0, Math.round(totalSeconds));
	const minutes = Math.floor(total / 60);
	const seconds = total % 60;
	return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function getTrackDuration(app: App, audioLink: string): Promise<number> {
	const path = stripWikiLink(audioLink);
	const file = app.metadataCache.getFirstLinkpathDest(path, "");
	if (!file) return Promise.resolve(0);

	return new Promise<number>((resolve) => {
		const audio = new Audio();
		let settled = false;

		const done = (value: number) => {
			if (settled) return;
			settled = true;
			audio.removeAttribute('src');
			audio.load();
			resolve(value);
		};

		audio.addEventListener('loadedmetadata', () => {
			done(Number.isFinite(audio.duration) ? audio.duration : 0);
		});
		audio.addEventListener('error', () => done(0));
		audio.src = app.vault.getResourcePath(file);
	});
}

export class SoundtrackInfoModal extends Modal {
	ost: SoundtrackResult;
	plugin: StoryScorePlugin;

	private readonly player = new AudioPlayer();
	private cardDisposers: Array<() => void> = [];

	constructor(app: App, ost: SoundtrackResult, plugin: StoryScorePlugin) {
		super(app);
		this.ost = ost;
		this.plugin = plugin;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		this.modalEl.addClass("storyscore-track-info-modal");

		this.modalEl.style.width = "800px";
		this.modalEl.style.maxWidth = "90vw";

		contentEl.style.display = "flex";
		contentEl.style.flexDirection = "column";
		contentEl.style.overflow = "hidden";
		contentEl.style.height = "85vh";

		contentEl.createEl("h2", { text: t('OST_INFO_TITLE'), cls: "story-info-title", attr: { style: "flex-shrink: 0; margin: 0 0 6px 0;" } });

		contentEl.createEl("hr", { cls: "storyinfo-separator", attr: { style: "flex-shrink: 0; margin: 8px 0 12px 0;" } });

		const topSection = contentEl.createDiv({ attr: { style: "display: flex; gap: 16px; align-items: center; margin-bottom: 10px; flex-shrink: 0;" } });

		const leftCol = topSection.createDiv({ attr: { style: "flex-shrink: 0;" } });
		const rightCol = topSection.createDiv({ attr: { style: "flex-grow: 1; display: flex; flex-direction: column; gap: 6px;" } });

		const imgDiv = leftCol.createDiv({ attr: { style: "text-align: center;" } });
		const imgEl = imgDiv.createEl("img", { attr: { style: "max-width: 160px; max-height: 160px; object-fit: cover; border-radius: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.25);" } });

		let hasCover = false;

		if (this.ost.cover) {
			const coverPath = stripWikiLink(this.ost.cover);
			const imageFile = this.app.metadataCache.getFirstLinkpathDest(coverPath, "");
			if (imageFile) {
				imgEl.src = this.app.vault.getResourcePath(imageFile);
				hasCover = true;
			}
		}

		if (!hasCover) {
			imgEl.src = `data:image/svg+xml;base64,${NsLogo}`;
			imgEl.style.width = "160px";
			imgEl.style.height = "160px";
			imgEl.style.boxShadow = "none";
		}

		leftCol.createEl("p", { text: this.ost.id, attr: { style: "font-size: 12px; font-family: monospace; color: var(--text-muted); text-align: center; margin: 4px 0 0;" } });

		rightCol.createEl("h3", { text: this.ost.title, attr: { style: "margin: 0; font-size: 1.3em; font-weight: bold;" } });

		if (this.ost.description) {
			rightCol.createEl("p", { text: this.ost.description, attr: { style: "margin: 0; font-size: 0.95em; opacity: 0.85;" } });
		}

		const baseFolder = this.plugin.settings.baseFolder || 'StoryScore';
		const allTracks = getAllTracks(this.plugin.storage, baseFolder);
		const linkedTracks = allTracks.filter(t => t.albumId === this.ost.id);

		const countText = t('OST_INFO_TRACK_COUNT', String(linkedTracks.length));
		const metaEl = rightCol.createEl("p", { cls: "storyscore-ost-meta", attr: { style: "margin: 2px 0 0; font-size: 0.85em; color: var(--text-muted);" } });
		metaEl.setText(countText);

		void (async () => {
			const durations = await Promise.all(
				linkedTracks.map(track => track.audio ? getTrackDuration(this.app, track.audio) : Promise.resolve(0)),
			);
			const total = durations.reduce((sum, value) => sum + value, 0);
			metaEl.setText(`${countText} • ${t('OST_INFO_TOTAL_DURATION', formatDuration(total))}`);
		})();

		if (linkedTracks.length > 0) {
			contentEl.createEl("hr", { cls: "storyinfo-separator", attr: { style: "flex-shrink: 0; margin: 8px 0;" } });
			contentEl.createEl("h3", { text: "Tracks (" + linkedTracks.length + ")", attr: { style: "margin: 0 0 8px 0; flex-shrink: 0;" } });

			const tracksScroll = contentEl.createDiv({ attr: { style: "flex: 1; min-height: 0; overflow-y: auto; padding-right: 10px;" } });
			const tracksContainer = tracksScroll.createDiv({ attr: { style: "display: flex; flex-direction: column; gap: 8px;" } });

			const audioContext: CardAudioContext = {
				player: this.player,
				registerDispose: (dispose) => { this.cardDisposers.push(dispose); },
			};

			for (const track of linkedTracks) {
				const cardWrapper = tracksContainer.createDiv();
				renderTrackCard(cardWrapper, track, this.ost, this.app, this.plugin, audioContext);
			}
		}

		const footerDiv = contentEl.createDiv({ attr: { style: "flex-shrink: 0; margin-top: auto;" } });
		footerDiv.createEl("hr", { cls: "storyinfo-separator" });

		new InformationControl({
			app: this.app,
			plugin: this.plugin,
			containerEl: footerDiv,
			filePath: this.ost.path,
			id: this.ost.id,
			title: this.ost.title,
			onEdit: () => new NewSoundtrackModal(this.app, this.ost.path, this.plugin).open(),
			onCloseModal: () => this.close(),
			onDelete: () => {
				const baseFolder = this.plugin.settings.baseFolder || 'StoryScore';
				const allTracks = getAllTracks(this.plugin.storage, baseFolder);
				const linkedTracks = allTracks.filter(t => t.albumId === this.ost.id);

				if (linkedTracks.length === 0) {
					new ConfirmDeleteModal(this.app, this.ost.path, this.ost.title).open();
				} else {
					const modal = new Modal(this.app);
					modal.titleEl.setText(t('CARD_DELETE_TITLE'));

					modal.contentEl.createEl("p", { text: t('OST_DELETE_HAS_TRACKS', this.ost.title, linkedTracks.length.toString()) });

					const btnContainer = modal.contentEl.createDiv({ cls: "storyscore-modal-buttons", attr: { style: "flex-direction: column; gap: 8px;" } });

					const keepTracksBtn = btnContainer.createEl("button", { text: t('OST_DELETE_DETACH'), cls: "mod-warning" });
					keepTracksBtn.onclick = async () => {
						for (const track of linkedTracks) {
							await this.plugin.storage.updateNote(track.path, (fm) => {
								fm.album_id = "";
							});
						}
						await this.plugin.storage.deleteNote(this.ost.path);
						new Notice(t('OST_DELETED_DETACH_NOTICE', linkedTracks.length.toString()));
						modal.close();
					};

					const deleteAllBtn = btnContainer.createEl("button", { text: t('OST_DELETE_ALL'), cls: "mod-warning" });
					deleteAllBtn.onclick = async () => {
						for (const track of linkedTracks) {
							await this.plugin.storage.deleteNote(track.path);
						}
						await this.plugin.storage.deleteNote(this.ost.path);
						new Notice(t('OST_DELETED_ALL_NOTICE', linkedTracks.length.toString()));
						modal.close();
					};

					const cancelBtn = btnContainer.createEl("button", { text: t('CANCEL') });
					cancelBtn.onclick = () => modal.close();

					modal.open();
				}
			}
		});
	}

	onClose() {
		this.cardDisposers.forEach(dispose => dispose());
		this.cardDisposers = [];
		this.player.stop();

		const { contentEl } = this;
		contentEl.empty();
	}
}
