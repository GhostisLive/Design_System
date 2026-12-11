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

1. Open **Ledger** in the gallery to inspect its finance dashboard. Switch themes or export the starter page.
2. Select **Import kit** to preview your own component HTML and optional stylesheets. Embed images and fonts as data URLs. Imported previews render inside sandboxed frames.
3. Select **Generate from source** and choose [the sample Markdown guide](examples/DESIGN.md) or enter a public website URL. Review the generated design and select **Save to library**.

The AI path calls the OpenAI Responses API and requires an API key with model access. Enter a key in the local dialog or set `OPENAI_API_KEY` before starting the server. `OPENAI_MODEL` overrides the default model. URL extraction uses hosted web search and depends on the page content available to the model. API charges may apply.

## How it works

`index.html` contains the gallery, editors, preview renderer and export flow. `server.mjs` serves the page on loopback and handles AI requests. Saved kits live in the browser's local storage for this origin. Export HTML to carry a kit to another project. GitHub hosts the project source; the AI endpoint runs on your machine.

## Checks

Run `npm test` for the server smoke test. It starts a separate instance on a temporary port, checks the gallery and request validation, and requires no API key. GitHub Actions runs it on pushes and pull requests. Live model generation requires a separate manual check.


