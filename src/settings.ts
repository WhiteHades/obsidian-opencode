import { App, PluginSettingTab, Setting } from "obsidian";
import OpenCodePlugin from "./main";
import { t } from "./i18n/strings";

export type cwd_mode = "vault" | "file";
export type insert_mode = "append" | "replace";

export interface OpenCodeSettings {
	opencodePath: string;
	pythonPath: string;
	ptyHelperPath: string;
	cwdMode: cwd_mode;
	tuiArgs: string;
	runArgs: string;
	env: string;
	insertMode: insert_mode;
}

export const DEFAULT_SETTINGS: OpenCodeSettings = {
	opencodePath: "opencode",
	pythonPath: "python3",
	ptyHelperPath: "resources/pty-helper.py",
	cwdMode: "vault",
	tuiArgs: "",
	runArgs: "",
	env: "",
	insertMode: "append",
};

export class OpenCodeSettingTab extends PluginSettingTab {
	plugin: OpenCodePlugin;

	constructor(app: App, plugin: OpenCodePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;

		containerEl.empty();
		containerEl.createEl("h2", { text: t("settings.title") });

		new Setting(containerEl)
			.setName(t("settings.opencode_path"))
			.setDesc(t("settings.opencode_path_desc"))
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.opencodePath)
					.setValue(this.plugin.settings.opencodePath)
					.onChange(async (value) => {
						this.plugin.settings.opencodePath = value.trim();
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t("settings.python_path"))
			.setDesc(t("settings.python_path_desc"))
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.pythonPath)
					.setValue(this.plugin.settings.pythonPath)
					.onChange(async (value) => {
						this.plugin.settings.pythonPath = value.trim();
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t("settings.pty_helper_path"))
			.setDesc(t("settings.pty_helper_path_desc"))
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.ptyHelperPath)
					.setValue(this.plugin.settings.ptyHelperPath)
					.onChange(async (value) => {
						this.plugin.settings.ptyHelperPath = value.trim();
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t("settings.cwd_mode"))
			.setDesc(t("settings.cwd_mode_desc"))
			.addDropdown((dropdown) =>
				dropdown
					.addOption("vault", "vault")
					.addOption("file", "active file")
					.setValue(this.plugin.settings.cwdMode)
					.onChange(async (value: cwd_mode) => {
						this.plugin.settings.cwdMode = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t("settings.tui_args"))
			.setDesc(t("settings.tui_args_desc"))
			.addText((text) =>
				text
					.setPlaceholder("--model openai/gpt-4.1")
					.setValue(this.plugin.settings.tuiArgs)
					.onChange(async (value) => {
						this.plugin.settings.tuiArgs = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t("settings.run_args"))
			.setDesc(t("settings.run_args_desc"))
			.addText((text) =>
				text
					.setPlaceholder("--model openai/gpt-4.1")
					.setValue(this.plugin.settings.runArgs)
					.onChange(async (value) => {
						this.plugin.settings.runArgs = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(t("settings.env"))
			.setDesc(t("settings.env_desc"))
			.addTextArea((text) =>
				text
					.setPlaceholder("opencode_server_password=secret")
					.setValue(this.plugin.settings.env)
					.onChange(async (value) => {
						this.plugin.settings.env = value.trim();
						await this.plugin.saveSettings();
					})
			);

		containerEl.querySelectorAll("textarea").forEach((el) => {
			el.rows = 4;
		});

		new Setting(containerEl)
			.setName(t("settings.insert_mode"))
			.setDesc(t("settings.insert_mode_desc"))
			.addDropdown((dropdown) =>
				dropdown
					.addOption("append", "append")
					.addOption("replace", "replace")
					.setValue(this.plugin.settings.insertMode)
					.onChange(async (value: insert_mode) => {
						this.plugin.settings.insertMode = value;
						await this.plugin.saveSettings();
					})
			);
	}
}
