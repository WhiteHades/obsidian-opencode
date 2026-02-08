import { ItemView, Notice, Platform, WorkspaceLeaf } from "obsidian";
import OpenCodePlugin from "../main";
import { t } from "../i18n/strings";
import { OpenCodeTerminal } from "../services/opencode-terminal";

export const opencode_view_type = "opencode-tui";

export class OpenCodeView extends ItemView {
	private readonly plugin: OpenCodePlugin;
	private terminal: OpenCodeTerminal | null = null;
	private extra_args: string[] = [];

	constructor(leaf: WorkspaceLeaf, plugin: OpenCodePlugin) {
		super(leaf);
		this.plugin = plugin;
	}

	getViewType(): string {
		return opencode_view_type;
	}

	getDisplayText(): string {
		return "opencode";
	}

	getIcon(): string {
		return "terminal";
	}

	async onOpen(): Promise<void> {
		this.contentEl.empty();
		this.contentEl.addClass("opencode-view");

		if (!Platform.isDesktopApp) {
			this.contentEl.setText(t("notice.desktop_only"));
			return;
		}

		const container = this.contentEl.createDiv({ cls: "opencode-terminal-container" });

		try {
			this.terminal = new OpenCodeTerminal(
				this.app,
				this.plugin.settings,
				container,
				this.plugin.get_plugin_dir()
			);
			await this.terminal.open(this.extra_args);
		} catch {
			const message = "failed to start opencode tui.";
			container.setText(message);
			new Notice(message);
		}
	}

	async setState(state: { extraArgs?: string[] }): Promise<void> {
		this.extra_args = state?.extraArgs ?? [];
	}

	async onClose(): Promise<void> {
		this.terminal?.dispose();
		this.terminal = null;
	}

	onResize(): void {
		this.terminal?.resize();
	}

	focus_terminal(): void {
		this.terminal?.focus();
	}

	send_input(text: string): void {
		this.terminal?.send_input(text);
	}
}
