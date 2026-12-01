# React Portfolio Lab

Three interactive demos by Jinho Kim. Each is a self-contained React workspace inside a small static Vite app. All records, documents, and scenarios are fictional. Nothing is sent to a server.

| Demo | Workflow |
|---|---|
| [Dispatch Desk](apps/dispatch) | Review the service queue, prioritize incoming work, and manage assignments. |
| [Release Proof](apps/qa) | Filter regression results, inspect evidence, and evaluate release readiness. |
| [Field Manual](apps/manual) | Search a local technical corpus and inspect the sources behind each result. |

## Screenshots

![Portfolio index with three demos](docs/screenshots/00-portfolio.png)

- [Dispatch Desk](docs/screenshots/01-dispatch.png)
- [Release Proof](docs/screenshots/02-release-proof.png)
- [Field Manual](docs/screenshots/03-field-manual.png)
- [Mobile layout](docs/screenshots/04-mobile.png)

## Run locally

```sh
npm ci
npm run dev
```

The dev server prints its local URL; open it in your browser. Hash links like `#manual` open a demo directly and also work on static hosts.

## Verify

```sh
npm run build
npx playwright install chromium
npm run test:e2e
```

Tests launch the production build, verify the demos, and capture the README screenshots. No API keys or accounts are required.

## Design notes

- Components and styles are isolated per demo; the launcher lazy-loads each workspace.
- The retrieval demo is deterministic. It does not call an LLM or claim to generate answers.
- The static build is portable. Use the `dist/` folder on any static web host.

## Related project

[Cabinet Plan QA Lab](https://github.com/jasonkim9068/cabinet-plan-qa-lab): a separate .NET and React demonstration of XML merge validation and traceable failure cases.

