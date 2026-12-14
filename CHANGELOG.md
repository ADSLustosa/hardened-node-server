# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-12-14

Documentation release: no change to the server's behavior.

### Changed

- The README banner and diagram follow the portfolio visual identity: an
  animated banner with a request log and a "How it works" diagram that plays
  the 200, 429 and 408 outcomes, in English and Portuguese. Both are generated
  by a TypeScript tool (`npm run brand`) that replaces the Python generator,
  and CI fails if the committed SVGs drift from its output ([#29]).

### Fixed

- The skills table showed `#12` for the security headers step while linking
  to pull request #11 ([#26]).

### Security

- Base image refreshed to the latest `gcr.io/distroless/nodejs26-debian13:nonroot`
  build, still pinned by digest ([#27]).

## [1.0.0] - 2026-12-04

First stable release: a production-minded HTTP server in pure Node.js, built in
ten reviewed steps, each merged through a pull request with tests as evidence.

### Added

- HTTP server on `node:http` with zero runtime dependencies. TypeScript runs
  directly on Node 26 through type stripping and is checked by `tsc` 7 in
  strict mode ([#6]).
- Router with `404`, `405` + `Allow` and `HEAD` support ([#8]).
- Notes API (`GET` / `POST /notes`) with an allowlist of accepted fields and
  random UUIDs as ids ([#10]).
- Sessions (`GET` / `POST` / `DELETE /session`) with id rotation on login and
  server-side logout ([#15]).
- One-line JSON logs on stdout: one entry per response, plus startup,
  shutdown and error events ([#19]).
- Strict `HOST` / `PORT` validation at startup and graceful shutdown on
  `SIGTERM` / `SIGINT` ([#19]).
- GitHub Actions workflow: typecheck, tests, secret scanning and a container
  smoke test on every pull request, all required before merging ([#21]).
- Rootless distroless container image ([#21]).
- Bilingual README (English and Portuguese) with a plain-language section,
  security model and generated SVG diagrams ([#3], [#13], [#23]).

### Security

- Request body limits: `415` for non-JSON media types, `413` above 16 KiB
  (declared or streamed, including chunked bodies), `400` for invalid JSON
  without parser details ([#10]).
- Security headers on every response: CSP `default-src 'none';
  frame-ancestors 'none'`, `nosniff`, `no-referrer`, CORP `same-origin`,
  `no-store` and HSTS ([#11]).
- Session cookies with the `__Host-` prefix, `HttpOnly`, `Secure` and
  `SameSite=Strict`, 256-bit random ids and a 30-minute lifetime ([#15]).
- Per-client token-bucket rate limiting with `429` + `Retry-After`, keyed by
  the socket address (never `X-Forwarded-For`) and with bounded memory
  ([#17]).
- Anti-Slowloris and slow-body timeouts (`408`), an 8 KiB header limit
  (`431`) and a 1 000-connection cap ([#19]).
- Unexpected errors return a generic `500` with a random `requestId`; the
  details stay in the server log. Logs omit query strings and cannot be
  forged with line breaks (CWE-117) ([#19]).
- Supply chain: exact dependency versions, install scripts disabled, GitHub
  Actions pinned by commit SHA with least-privilege tokens, base image pinned
  by digest, and Dependabot with a 7-day cooldown ([#2], [#6], [#21]).
- Container: no shell or package manager, user `65532:65532`, code owned by
  root, and tested with a read-only filesystem and all capabilities dropped
  ([#21]).
- Repository: signed commits and release tag, protected `main` with required
  status checks, and pre-commit hooks with gitleaks ([#2], [#21], [#23]).

[1.0.1]: https://github.com/ADSLustosa/hardened-node-server/releases/tag/v1.0.1
[1.0.0]: https://github.com/ADSLustosa/hardened-node-server/releases/tag/v1.0.0
[#2]: https://github.com/ADSLustosa/hardened-node-server/pull/2
[#3]: https://github.com/ADSLustosa/hardened-node-server/pull/3
[#6]: https://github.com/ADSLustosa/hardened-node-server/pull/6
[#8]: https://github.com/ADSLustosa/hardened-node-server/pull/8
[#10]: https://github.com/ADSLustosa/hardened-node-server/pull/10
[#11]: https://github.com/ADSLustosa/hardened-node-server/pull/11
[#13]: https://github.com/ADSLustosa/hardened-node-server/pull/13
[#15]: https://github.com/ADSLustosa/hardened-node-server/pull/15
[#17]: https://github.com/ADSLustosa/hardened-node-server/pull/17
[#19]: https://github.com/ADSLustosa/hardened-node-server/pull/19
[#21]: https://github.com/ADSLustosa/hardened-node-server/pull/21
[#23]: https://github.com/ADSLustosa/hardened-node-server/pull/23
[#26]: https://github.com/ADSLustosa/hardened-node-server/pull/26
[#27]: https://github.com/ADSLustosa/hardened-node-server/pull/27
[#29]: https://github.com/ADSLustosa/hardened-node-server/pull/29
