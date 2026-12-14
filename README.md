# GraphiQL (Takosumi Edge Static Edition)

A self-contained interactive GraphQL IDE powered by [graphql/graphiql](https://github.com/graphql/graphiql) and [graphql/graphql-js](https://github.com/graphql/graphql-js). Explore schemas, write queries with real-time autocomplete, customize HTTP headers, and test either the built-in offline sandbox schema or any live GraphQL endpoint URL directly from the browser.

## Features

- Official GraphiQL IDE with query editor, variables editor, custom HTTP headers editor, documentation explorer, query history, and multi-tab support
- Built-in **Offline Sandbox** schema executed locally via `graphql-js` for instant schema exploration and testing with zero external network calls
- Configurable **Remote Endpoint** bar supporting any HTTPS GraphQL API URL, custom headers, and optional cookie credentials
- 100% static offline bundle with zero external CDN dependencies

## Build & Deployment

This repository packages a zero-script static-only `StaticAssetBundle/1.0.0` OpenTofu module at `deploy/takoform-edge-v1/` for Takosumi / Takoserver Edge.

```bash
npm install
npm run build
```

## Upstream Attribution & Licenses

- **Upstream IDE**: [graphql/graphiql](https://github.com/graphql/graphiql) (`v3.9.0`) — Copyright (c) GraphQL Contributors — Verified SPDX: `MIT`
- **GraphQL engine**: [graphql/graphql-js](https://github.com/graphql/graphql-js) (`v16.10.0`) — Copyright (c) GraphQL Contributors — Verified SPDX: `MIT`
- **UI runtime**: `react` & `react-dom` (`MIT`)
- See [LICENSE](LICENSE) for full upstream license texts.
