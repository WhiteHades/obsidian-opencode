import { FileSystemAdapter, Plugin, WorkspaceLeaf } from "obsidian";
import * as path from "path";
import { DEFAULT_SETTINGS, OpenCodeSettings, OpenCodeSettingTab } from "./settings";
import { register_commands } from "./commands";
import { OpenCodeView, opencode_view_type } from "./views/opencode-view";

export default class OpenCodePlugin extends Plugin {
	settings: OpenCodeSettings;
	private vault_path: string | null = null;
	private plugin_dir: string | null = null;

	async onload() {
		await this.loadSettings();
		this.capture_paths();
		this.registerView(opencode_view_type, (leaf) => new OpenCodeView(leaf, this));
		this.addSettingTab(new OpenCodeSettingTab(this.app, this));
		register_commands(this);
	}

	onunload() {
		this.app.workspace.getLeavesOfType(opencode_view_type).forEach((leaf) => leaf.detach());
	}

	async loadSettings() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			(await this.loadData()) as Partial<OpenCodeSettings>
		);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	get_plugin_dir(): string {
		if (!this.plugin_dir) {
			throw new Error("plugin dir not available");
		}
		return this.plugin_dir;
	}

	async open_panel(extra_args: string[] = []): Promise<void> {
		const leaf = this.get_panel_leaf() ?? this.app.workspace.getRightLeaf(false);
		await leaf.setViewState({ type: opencode_view_type, active: true, state: { extraArgs: extra_args } });
		this.app.workspace.revealLeaf(leaf);
		this.app.workspace.setActiveLeaf(leaf, { focus: true });
		const view = this.get_panel_view(leaf);
		view?.focus_terminal();
	}

	async toggle_panel(): Promise<void> {
		const leaf = this.get_panel_leaf();
		if (leaf) {
			leaf.detach();
			return;
		}
		await this.open_panel();
	}

	focus_panel(): boolean {
		const leaf = this.get_panel_leaf();
		if (!leaf) {
			return false;
		}
		this.app.workspace.revealLeaf(leaf);
		this.app.workspace.setActiveLeaf(leaf, { focus: true });
		this.get_panel_view(leaf)?.focus_terminal();
		return true;
	}

	async continue_session(): Promise<void> {
		const leaf = this.get_panel_leaf();
		if (leaf) {
			this.focus_panel();
			this.get_panel_view(leaf)?.send_input("/sessions\n");
			return;
		}
		await this.open_panel(["--continue"]);
	}

	send_to_panel(text: string): boolean {
		const leaf = this.get_panel_leaf();
		if (!leaf) {
			return false;
		}
		this.get_panel_view(leaf)?.send_input(text);
		this.focus_panel();
		return true;
	}

	private capture_paths(): void {
		const adapter = this.app.vault.adapter;
		if (!(adapter instanceof FileSystemAdapter)) {
			return;
		}
		this.vault_path = adapter.getBasePath();
		if (this.manifest.dir) {
			this.plugin_dir = path.join(this.vault_path, this.manifest.dir);
		}
	}

	private get_panel_leaf(): WorkspaceLeaf | null {
		const leaves = this.app.workspace.getLeavesOfType(opencode_view_type);
		return leaves.length > 0 ? leaves[0] : null;
	}

	private get_panel_view(leaf: WorkspaceLeaf): OpenCodeView | null {
		const view = leaf.view;
		return view instanceof OpenCodeView ? view : null;
	}
}
