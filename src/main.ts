import { Plugin } from "obsidian";
import { DEFAULT_SETTINGS, OpenCodeSettings, OpenCodeSettingTab } from "./settings";
import { register_commands } from "./commands";

export default class OpenCodePlugin extends Plugin {
	settings: OpenCodeSettings;

	async onload() {
		await this.loadSettings();
		this.addSettingTab(new OpenCodeSettingTab(this.app, this));
		register_commands(this);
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
}
