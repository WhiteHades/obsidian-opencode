# obsidian opencode

embed opencode inside obsidian with a dockable tui panel and quick cli commands.

## requirements

- opencode installed and available on your path
- python 3 for the embedded tui helper
- obsidian desktop (this plugin is desktop only)
- embedded tui requires linux or macos

## development

- run `npm install`
- run `npm run dev`
- copy `main.js`, `manifest.json`, and `styles.css` into your vault under `.obsidian/plugins/obsidian-opencode/`

## usage

- open the panel with the command palette: `opencode: open panel`
- run a prompt from selection: `opencode: run selection`
- continue a session: `opencode: continue last session`
- send active file ref to the panel: `opencode: send active file`
- send selection to the panel: `opencode: send selection`

## settings

- opencode path
- python path and pty helper path
- working directory mode (vault or active file folder)
- tui args and run args
