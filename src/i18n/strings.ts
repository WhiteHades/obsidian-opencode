export type string_key =
	| "command.open_panel"
	| "command.toggle_panel"
	| "command.focus_panel"
	| "command.continue_session"
	| "command.run_prompt"
	| "command.run_selection"
	| "command.send_active_file"
	| "command.send_selection"
	| "notice.no_active_editor"
	| "notice.opencode_missing"
	| "notice.run_failed"
	| "notice.no_selection"
	| "notice.no_panel"
	| "notice.desktop_only"
	| "settings.title"
	| "settings.opencode_path"
	| "settings.opencode_path_desc"
	| "settings.python_path"
	| "settings.python_path_desc"
	| "settings.pty_helper_path"
	| "settings.pty_helper_path_desc"
	| "settings.cwd_mode"
	| "settings.cwd_mode_desc"
	| "settings.tui_args"
	| "settings.tui_args_desc"
	| "settings.run_args"
	| "settings.run_args_desc"
	| "settings.env"
	| "settings.env_desc"
	| "settings.insert_mode"
	| "settings.insert_mode_desc";

const strings: Record<string_key, string> = {
	"command.open_panel": "opencode: open panel",
	"command.toggle_panel": "opencode: toggle panel",
	"command.focus_panel": "opencode: focus panel",
	"command.continue_session": "opencode: continue last session",
	"command.run_prompt": "opencode: run prompt",
	"command.run_selection": "opencode: run selection",
	"command.send_active_file": "opencode: send active file",
	"command.send_selection": "opencode: send selection",
	"notice.no_active_editor": "no active editor.",
	"notice.opencode_missing": "opencode not found. check settings.",
	"notice.run_failed": "opencode run failed.",
	"notice.no_selection": "no selection to send.",
	"notice.no_panel": "opencode panel is not open.",
	"notice.desktop_only": "opencode panel is desktop only.",
	"settings.title": "opencode settings",
	"settings.opencode_path": "opencode path",
	"settings.opencode_path_desc": "path to the opencode executable",
	"settings.python_path": "python path",
	"settings.python_path_desc": "python executable for the pty helper",
	"settings.pty_helper_path": "pty helper path",
	"settings.pty_helper_path_desc": "relative path inside the plugin folder",
	"settings.cwd_mode": "working directory",
	"settings.cwd_mode_desc": "start in vault root or active file folder",
	"settings.tui_args": "tui args",
	"settings.tui_args_desc": "extra args for the tui command",
	"settings.run_args": "run args",
	"settings.run_args_desc": "extra args for opencode run",
	"settings.env": "extra env",
	"settings.env_desc": "one per line: key=value",
	"settings.insert_mode": "insert mode",
	"settings.insert_mode_desc": "append or replace selection",
};

export function t(key: string_key): string {
	return strings[key];
}
