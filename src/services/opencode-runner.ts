import { App, FileSystemAdapter } from "obsidian";
import { execFile } from "child_process";
import * as path from "path";
import { OpenCodeSettings } from "../settings";

export type opencode_session = {
	id: string;
	title?: string;
};

export function split_args(value: string): string[] {
	const args: string[] = [];
	let current = "";
	let quote: "\"" | "'" | null = null;
	let escape = false;

	for (const char of value) {
		if (escape) {
			current += char;
			escape = false;
			continue;
		}

		if (char === "\\") {
			escape = true;
			continue;
		}

		if (quote) {
			if (char === quote) {
				quote = null;
			} else {
				current += char;
			}
			continue;
		}

		if (char === "\"" || char === "'") {
			quote = char;
			continue;
		}

		if (char === " " || char === "\n" || char === "\t") {
			if (current.length > 0) {
				args.push(current);
				current = "";
			}
			continue;
		}

		current += char;
	}

	if (current.length > 0) {
		args.push(current);
	}

	return args;
}

export function resolve_vault_path(app: App): string {
	const adapter = app.vault.adapter;
	if (!(adapter instanceof FileSystemAdapter)) {
		throw new Error("file system adapter required");
	}
	return adapter.getBasePath();
}

export function resolve_cwd(app: App, settings: OpenCodeSettings): string {
	const vault_path = resolve_vault_path(app);
	if (settings.cwdMode === "file") {
		const file = app.workspace.getActiveFile();
		if (file) {
			return path.dirname(path.join(vault_path, file.path));
		}
	}
	return vault_path;
}

export function parse_env(env_text: string): Record<string, string> {
	const env: Record<string, string> = {};
	for (const line of env_text.split("\n")) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith("#")) {
			continue;
		}
		const index = trimmed.indexOf("=");
		if (index === -1) {
			continue;
		}
		const key = trimmed.slice(0, index).trim();
		const value = trimmed.slice(index + 1).trim();
		if (key.length > 0) {
			env[key] = value;
		}
	}
	return env;
}

export async function exec_opencode(
	settings: OpenCodeSettings,
	args: string[],
	cwd: string
): Promise<string> {
	const env_overrides = parse_env(settings.env);
	const env = { ...process.env, ...env_overrides };
	const cmd = settings.opencodePath || "opencode";

	return new Promise((resolve, reject) => {
		execFile(
			cmd,
			args,
			{ cwd, env, maxBuffer: 10 * 1024 * 1024 },
			(error, stdout, stderr) => {
				if (error) {
					return reject(error);
				}
				const output = stdout.trim() || stderr.trim();
				resolve(output);
			}
		);
	});
}

export async function run_prompt(
	app: App,
	settings: OpenCodeSettings,
	prompt: string,
	file_path?: string
): Promise<string> {
	const cwd = resolve_cwd(app, settings);
	const args = ["run", ...split_args(settings.runArgs)];
	if (file_path) {
		args.push("--file", file_path);
	}
	args.push(prompt);
	return exec_opencode(settings, args, cwd);
}

export async function list_sessions(
	app: App,
	settings: OpenCodeSettings
): Promise<opencode_session[]> {
	const cwd = resolve_cwd(app, settings);
	const output = await exec_opencode(settings, ["session", "list", "--format", "json"], cwd);
	try {
		const parsed = JSON.parse(output) as opencode_session[];
		if (Array.isArray(parsed)) {
			return parsed
				.filter((item) => typeof item.id === "string")
				.map((item) => ({ id: item.id, title: item.title }));
		}
		return [];
	} catch {
		return [];
	}
}
