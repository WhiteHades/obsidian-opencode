import { MarkdownView, Notice } from "obsidian";
import OpenCodePlugin from "../main";
import { t } from "../i18n/strings";
import { run_prompt } from "../services/opencode-runner";
import { PromptModal } from "../ui/prompt-modal";

export function register_commands(plugin: OpenCodePlugin): void {
	plugin.addCommand({
		id: "opencode-run-prompt",
		name: t("command.run_prompt"),
		callback: () => open_prompt_modal(plugin),
	});

	plugin.addCommand({
		id: "opencode-run-selection",
		name: t("command.run_selection"),
		editorCallback: (editor, view) => {
			if (!(view instanceof MarkdownView)) {
				new Notice(t("notice.no_active_editor"));
				return;
			}
			const selection = editor.getSelection().trim();
			if (!selection) {
				new Notice(t("notice.no_selection"));
				return;
			}
			run_and_insert(plugin, selection, view);
		},
	});
}

function open_prompt_modal(plugin: OpenCodePlugin): void {
	new PromptModal(plugin.app, (value) => run_and_insert(plugin, value)).open();
}

async function run_and_insert(
	plugin: OpenCodePlugin,
	prompt: string,
	view?: MarkdownView
): Promise<void> {
	const active_view = view ?? plugin.app.workspace.getActiveViewOfType(MarkdownView);
	if (!active_view) {
		new Notice(t("notice.no_active_editor"));
		return;
	}

	try {
		const output = await run_prompt(plugin.app, plugin.settings, prompt);
		insert_output(active_view, output, plugin.settings.insertMode);
	} catch {
		new Notice(t("notice.run_failed"));
	}
}

function insert_output(view: MarkdownView, output: string, mode: "append" | "replace"): void {
	const editor = view.editor;
	const text = output ? `${output}\n` : "";
	if (mode === "replace" && editor.getSelection()) {
		editor.replaceSelection(text);
		return;
	}

	const cursor = editor.getCursor();
	editor.replaceRange(text, cursor);
}
