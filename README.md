<p align="center"><img src="icon.png" width="112" alt="Suggestion Switch"></p>

<h1 align="center">VS Code Suggestion Switch</h1>
<p align="center"><strong>Your code. Your choice. One key.</strong></p>

[![Release](https://img.shields.io/github/v/release/atalyy/vscode-suggestion-switch)](https://github.com/atalyy/vscode-suggestion-switch/releases/latest)
[![MIT](https://img.shields.io/github/license/atalyy/vscode-suggestion-switch)](LICENSE)
[![Downloads](https://img.shields.io/github/downloads/atalyy/vscode-suggestion-switch/total)](https://github.com/atalyy/vscode-suggestion-switch/releases)

[![Download VSIX](https://img.shields.io/badge/Download-VSIX-0969da?style=for-the-badge&logo=github)](https://github.com/atalyy/vscode-suggestion-switch/releases/latest/download/vscode-suggestion-switch.vsix)
[Türkçe](README.tr.md)

Press **F8** to pause automatic suggestions and parameter hints in VS Code. Press again to restore your settings. The switch at the bottom right does the same thing.

| Feature | What happens |
| --- | --- |
| Suggestions OFF | Pauses quick suggestions, trigger characters, inline completions, parameter hints, word completions, snippets and Tab completion. |
| Suggestions ON | Returns to your preferences. Features you had disabled stay disabled. |
| Exam Mode | Pauses all seven types and shows time remaining for timed sessions. |
| Editor feedback | Syntax colors, diagnostics, linting and debugging settings stay intact. |

## Installation

1. Download the latest GitHub release above. Use VS Code 1.100 or later.
2. In Extensions, open **… → Install from VSIX…** and select the file. Or run `code --install-extension vscode-suggestion-switch.vsix`.
3. Press **F8** in a code editor. Use **Esc** to dismiss any already open completion list.

## Keyboard shortcuts and commands

F8 conflicts with VS Code’s **Go to Next Problem** in a focused editor. In Keyboard Shortcuts, find `suggestionSwitch.toggle` and rebind it to an available shortcut such as **Ctrl+Alt+8**.

Search for **Suggestion Switch** in the Command Palette to find **Toggle Suggestions**, **Enable Suggestions**, **Disable Suggestions**, **Start Exam Mode**, **Stop Exam Mode**, **Restore Original Settings** and **Open Settings**.

## Exam Mode

Run **Start Exam Mode** and choose 30, 60 or 90 minutes, or Unlimited. F8, the switch and **Stop Exam Mode** return to the previous mode. Timed sessions do this automatically. If VS Code closes, the deadline is checked when you reopen that workspace.

**For practice only. Exam Mode provides no secure proctoring.** It hides standard inline completions, including GitHub Copilot suggestions. Manual completion via Ctrl+Space, chat, custom suggestion interfaces and other AI tools may remain accessible.

## Settings

| Setting | Default | Purpose |
| --- | --- | --- |
| `suggestionSwitch.statusBar` | `true` | Show the switch. |
| `suggestionSwitch.notifications` | `true` | Announce mode changes. |
| `suggestionSwitch.types` | All seven | Pick names below for F8 and automatic pauses. |
| `suggestionSwitch.languages` | `[]` | For example, `["python","go"]` pauses on entering either language and restores on leaving. |
| `suggestionSwitch.language` | `auto` | Use `auto`, `tr` or `en` for status and messages. Command titles follow VS Code’s display language. |

`quickSuggestions`, `suggestOnTriggerCharacters`, `inlineSuggest.enabled`, `parameterHints.enabled`, `wordBasedSuggestions`, `snippetSuggestions`, `tabCompletion`.

## Before uninstalling

Clear the automatic language list. Run **Suggestion Switch: Restore Original Settings** in every workspace you used. Repeat in an empty window if you used the switch without a folder. If restoration fails, check write access and retry.

The extension uses VS Code’s configuration API to temporarily change workspace settings and any necessary folder and language overrides. Without a workspace it uses user settings, which can affect other windows. Keep temporary changes out of Git. Restoration removes previously absent values and preserves current values that differ from what the extension wrote.

## Contributing

Clone the repository and run these commands with Node.js 24. Press F5 to open an Extension Development Host. Send a pull request describing the change and how you tested it.

```sh
npm ci
npm run compile
npm test
npm run test:host
npx @vscode/vsce package
```

## License

[MIT](LICENSE) · atalyy
