# Pattern Shelf

A local design-system library for comparing visual styles, importing component kits, and reusing a design in another project.

![Pattern Shelf gallery showing six distinct component previews](docs/gallery.png)

## Run locally

Install Node.js 22 or newer. From the project directory, run:

```sh
npm start
```

Open **http://127.0.0.1:4378**. From Windows PowerShell in a WSL network folder, use `node server.mjs` and `node --test tests/server.test.mjs` directly. The application uses Node built-ins and vanilla JavaScript, so there is no dependency installation step.

## Try the project

1. Open **Ledger** in the gallery to inspect its finance dashboard. Open Live Mockups or download the ZIP from Export Desk.
2. Choose **Add system → Import a design kit** to preview your own component HTML and optional stylesheets. Embed images and fonts as data URLs. Imported previews render inside sandboxed frames.
3. Use **Import website URL** or **Upload design.md** and choose [the sample Markdown guide](examples/DESIGN.md) or enter a public website URL. Review the generated design and select **Save to library**.

The default generator runs Codex CLI using your ChatGPT login. Install Codex on the machine running Node, run `codex login`, and check `codex login status`. Set `CODEX_BIN` to the executable path if needed. Leave Model ID blank for the CLI default. Generation uses your account quota and sends the reference to the model. Public links use Jina Reader.

For API-based alternatives choose Gemini, Anthropic, Groq, OpenRouter, OpenAI, or a custom HTTPS chat completions endpoint. Enter a model ID and its matching provider key. Presets also support GEMINI_API_KEY, ANTHROPIC_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, and OPENAI_API_KEY respectively. Website imports use hosted web search with OpenAI and Jina Reader with other providers. Reader text may omit visual styling. Provider charges may apply.

## How it works

`index.html` loads the application shell. The server assembles HTML from `views/`. Browser logic lives in `scripts/` and shared styling in `styles/`. `server.mjs` serves the page on loopback and handles AI requests. Templates and favorites live in `.pattern-shelf.json` in the server working directory. The first browser with existing kits or favorites seeds this file. All browsers using this server share it. Keep a copy before removing the project. Export HTML to carry a kit to another project. GitHub hosts the project source; the AI endpoint runs on your machine.

## Checks

Run `npm test` for the server smoke test. It starts a separate instance on a temporary port, checks the gallery and request validation, and requires no API key. GitHub Actions runs it on pushes and pull requests. Live model generation requires a separate manual check.



