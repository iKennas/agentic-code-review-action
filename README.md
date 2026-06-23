# agentic-code-review-action

GitHub Action that pulls a PR diff, sends it to Gemini, and posts the result as a comment. Useful as a second pair of eyes on small teams — not a replacement for human review.

## Usage

```yaml
name: PR Review
on:
  pull_request:
    types: [opened, synchronize, reopened]

permissions:
  contents: read
  pull-requests: write

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ./  # or your-org/agentic-code-review-action@v1
        with:
          gemini_api_key: ${{ secrets.GEMINI_API_KEY }}
          model: gemini-2.0-flash
          max_files: "15"
          max_diff_lines: "200"
```

See [examples/workflow.yml](examples/workflow.yml) for a copy-paste version.

## Inputs

| Input | Required | Default | Notes |
|-------|----------|---------|-------|
| `gemini_api_key` | yes | — | Google AI Studio key |
| `model` | no | `gemini-2.0-flash` | Any Gemini text model |
| `max_files` | no | `15` | Caps context size |
| `max_diff_lines` | no | `200` | Per-file patch limit |

## Build

The committed `dist/` bundle is built with `@vercel/ncc`:

```bash
npm install
npm run build
npm test
```

## Limitations

- Only runs on `pull_request` events.
- Large PRs get truncated — you'll miss files beyond `max_files`.
- LLM reviews can be wrong or nitpicky; treat output as hints.
- Needs `pull-requests: write` on `GITHUB_TOKEN`.
- Rate limits apply on both GitHub and Google side.

MIT license.
