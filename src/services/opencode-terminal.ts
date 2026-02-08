import { App } from "obsidian";
import { spawn, ChildProcessWithoutNullStreams } from "child_process";
import { Terminal } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import { Writable } from "stream";
import * as fs from "fs";
import * as path from "path";
import { OpenCodeSettings } from "../settings";
import { parse_env, resolve_cwd, split_args } from "./opencode-runner";

export class OpenCodeTerminal {
	private readonly app: App;
	private readonly settings: OpenCodeSettings;
	private readonly container: HTMLElement;
	private readonly plugin_dir: string;
	private term: Terminal | null = null;
	private fit_addon: FitAddon | null = null;
	private proc: ChildProcessWithoutNullStreams | null = null;
	private resize_timer: number | null = null;

	constructor(
		app: App,
		settings: OpenCodeSettings,
		container: HTMLElement,
		plugin_dir: string
	) {
		this.app = app;
		this.settings = settings;
		this.container = container;
		this.plugin_dir = plugin_dir;
	}

	async open(extra_args: string[] = []): Promise<void> {
		if (process.platform === "win32") {
			throw new Error("pty helper not supported on windows");
		}

		this.container.empty();
		const terminal_el = this.container.createDiv({ cls: "opencode-terminal" });

		const term = new Terminal({
			convertEol: true,
			cursorBlink: true,
		});
		const fit_addon = new FitAddon();

		term.loadAddon(fit_addon);
		term.open(terminal_el);
		fit_addon.fit();

		this.term = term;
		this.fit_addon = fit_addon;

		const helper_path = this.resolve_helper_path();
		if (!fs.existsSync(helper_path)) {
			throw new Error("pty helper not found");
		}

		const cmd = this.settings.opencodePath || "opencode";
		const args = [cmd, ...split_args(this.settings.tuiArgs), ...extra_args];
		const cwd = resolve_cwd(this.app, this.settings);
		const env = { ...process.env, ...parse_env(this.settings.env) };

		const proc = spawn(this.settings.pythonPath, [helper_path, ...args], {
			cwd,
			env,
			stdio: ["pipe", "pipe", "pipe", "pipe"],
			windowsHide: true,
		});
		this.proc = proc;

		await new Promise<void>((resolve, reject) => {
			proc.once("spawn", () => resolve());
			proc.once("error", (error) => reject(error));
		});

		proc.stdout.on("data", (data) => term.write(data.toString("utf8")));
		proc.stderr.on("data", (data) => term.write(data.toString("utf8")));
		proc.on("exit", () => this.dispose());
		term.onData((data) => proc.stdin.write(data));
		term.onResize(() => this.schedule_resize());
		this.resize();
		term.focus();
	}

	dispose(): void {
		if (this.resize_timer) {
			window.clearTimeout(this.resize_timer);
			this.resize_timer = null;
		}
		if (this.proc) {
			this.proc.kill();
			this.proc = null;
		}
		if (this.term) {
			this.term.dispose();
			this.term = null;
		}
		this.fit_addon = null;
	}

	resize(): void {
		if (!this.term || !this.fit_addon || !this.proc) {
			return;
		}
		this.fit_addon.fit();
		const pipe = this.proc.stdio[3] as Writable | undefined;
		if (!pipe) {
			return;
		}
		const size = new Uint16Array([this.term.rows, this.term.cols, 0, 0]);
		pipe.write(Buffer.from(size.buffer));
	}

	focus(): void {
		this.term?.focus();
	}

	send_input(text: string): void {
		this.proc?.stdin.write(text);
	}

	private schedule_resize(): void {
		if (this.resize_timer) {
			window.clearTimeout(this.resize_timer);
		}
		this.resize_timer = window.setTimeout(() => this.resize(), 50);
	}

	private resolve_helper_path(): string {
		const helper = this.settings.ptyHelperPath || "resources/pty-helper.py";
		if (path.isAbsolute(helper)) {
			return helper;
		}
		return path.join(this.plugin_dir, helper);
	}
}
