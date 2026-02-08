import { App, Modal, Setting } from "obsidian";

export class PromptModal extends Modal {
	private value = "";
	private readonly onSubmit: (value: string) => void;

	constructor(app: App, onSubmit: (value: string) => void) {
		super(app);
		this.onSubmit = onSubmit;
	}

	onOpen(): void {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.createEl("h3", { text: "opencode prompt" });

		const input = contentEl.createEl("textarea");
		input.rows = 6;
		input.addEventListener("input", () => {
			this.value = input.value;
		});
		input.addEventListener("keydown", (event) => {
			if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
				event.preventDefault();
				this.submit();
			}
		});

		new Setting(contentEl).addButton((button) =>
			button.setButtonText("run").setCta().onClick(() => this.submit())
		);

		window.setTimeout(() => input.focus(), 0);
	}

	onClose(): void {
		this.contentEl.empty();
	}

	private submit(): void {
		const value = this.value.trim();
		if (!value) {
			return;
		}
		this.close();
		this.onSubmit(value);
	}
}
