# obsidian opencode

embed opencode inside obsidian with a dockable tui panel and quick cli commands.

## requirements

- opencode installed and available on your path
- obsidian desktop (this plugin is desktop only)

## development

- run `npm install`
- run `npm run dev`
- copy `main.js`, `manifest.json`, and `styles.css` into your vault under `.obsidian/plugins/obsidian-opencode/`

## usage

- open the panel with the command palette: `opencode: open panel`
- run a prompt from selection: `opencode: run selection`

## settings

- opencode path
- working directory mode (vault or active file folder)
