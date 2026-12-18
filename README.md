<div align="center">

<img src="assets/banner.svg" alt="hardened-node-server: a pure Node.js HTTP server that stops bad requests before they reach your code. A request log shows a GET served with 200 after six layers, a burst refused with 429 and a slow client cut off with 408." width="100%">

<br>

[![License](https://img.shields.io/github/license/ADSLustosa/hardened-node-server?style=for-the-badge)](LICENSE)
[![Version](https://img.shields.io/github/package-json/v/ADSLustosa/hardened-node-server?style=for-the-badge)](package.json)
![Node](https://img.shields.io/badge/node-%3E%3D26%20%3C27-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7%20native-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Runtime dependencies](https://img.shields.io/badge/runtime%20deps-0-3fb950?style=for-the-badge)
![Signed commits](https://img.shields.io/badge/commits-signed-6f42c1?style=for-the-badge&logo=git&logoColor=white)
[![CI](https://img.shields.io/github/actions/workflow/status/ADSLustosa/hardened-node-server/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI)](https://github.com/ADSLustosa/hardened-node-server/actions/workflows/ci.yml)
![Status](https://img.shields.io/badge/status-stable-3fb950?style=for-the-badge)

**English** · [Português](README.pt-BR.md)

[In plain language](#-in-plain-language) ·
[Overview](#-overview) ·
[Architecture](#-architecture) ·
[Security model](#-security-model) ·
[Roadmap](#-roadmap) ·
[Getting started](#-getting-started) ·
[Changelog](CHANGELOG.md)

</div>

> [!NOTE]
> **v1.0.1 is the current release.** v1.0.0 completed the ten-step roadmap, built in public: each step merged through a pull request with tests as evidence, and every ✅ below links to the change that proves it. v1.0.1 gave the README its generated visuals, checked by CI. See the [changelog](CHANGELOG.md) and the [latest release](https://github.com/ADSLustosa/hardened-node-server/releases/latest).

---

## 💡 In plain language

> For recruiters, managers and anyone without a technical background. The technical part starts at [Overview](#-overview).

### What is it?

Every website and app depends on a **server**: the program that receives requests ("show me my notes", "log me in") and sends back answers. This project builds that server **from scratch**, using only what comes with Node.js, with security as the starting point instead of an afterthought.

### An analogy

Think of a server as the **front desk of a building**. Most projects hire a ready-made security company (a *framework*) and trust that it does the right thing. This project trains the front desk team from zero, so every rule is known and written down:

| At the front desk | In the server |
|---|---|
| Sending each visitor to the right floor | **Router** |
| Refusing packages that are too big | **Body size limits** |
| Wristbands that cannot be copied | **Hardened cookies** |
| A maximum number of visits per minute | **Rate limiter** |
| Not letting someone block the door forever | **Timeouts** |
| Clear house rules posted at the entrance | **Security headers** |

### Why does it matter?

Many data leaks do not come from brilliant hackers but from **default settings nobody understood**. A developer who knows what happens *under* the framework can configure it safely, spot risky code in reviews and explain security decisions to the team.

### Before and after

| A typical tutorial server | This project | |
|---|---|:--:|
| Anyone can push code straight to production | Signed commits, protected main branch, changes only through reviewed pull requests | ✅ |
| Passwords and keys can slip into the code history | Automatic secret scanning before every commit | ✅ |
| Dozens of third-party packages to trust | Zero runtime dependencies | ✅ |
| Answers "OK" to any address and any action | `404` for unknown addresses, `405` + `Allow` for unsupported actions | ✅ |
| Gives the browser no safety instructions | Six security headers on every response, errors included | ✅ |
| Accepts uploads of any size | 16 KiB limit and clear error codes (`413`, `415`, `400`) | ✅ |
| No protection against login guessing or abuse | Token bucket per client: bursts of 60, then 10 requests per second | ✅ |
| Session cookies readable by malicious scripts | `__Host-` cookie with `HttpOnly`, `Secure` and `SameSite=Strict` | ✅ |
| Hangs when clients send data very slowly | Slow clients cut off with `408`, oversized headers refused, connections capped | ✅ |
| Errors print internal details, or nothing useful | Generic `500` with a request id; full details only in the server's JSON log | ✅ |
| Restarts cut users off mid-request | Graceful shutdown: requests in progress finish before the server stops | ✅ |
| "It works on my machine" | Every pull request is type-checked, tested and scanned for secrets by CI; merging is blocked until all checks pass | ✅ |
| Runs as an all-powerful admin inside its container | Minimal image with no shell, running as an unprivileged user that cannot change its own code | ✅ |

### What it shows about the developer

| Skill | Evidence | |
|---|---|:--:|
| Secure development workflow | Signed commits, branch protection, PR-only changes ([#2](https://github.com/ADSLustosa/hardened-node-server/pull/2)) | ✅ |
| Secret leak prevention | gitleaks and private key detection in pre-commit | ✅ |
| Supply-chain awareness | No runtime packages, tools pinned to exact commits | ✅ |
| Type-safe code | Strict `tsc` with `erasableSyntaxOnly`, run on native TypeScript ([#6](https://github.com/ADSLustosa/hardened-node-server/pull/6)) | ✅ |
| Automated testing | `node:test` suite with a red proof and a security regression test ([#6](https://github.com/ADSLustosa/hardened-node-server/pull/6)) | ✅ |
| HTTP fundamentals | Router with `404`, `405` + `Allow` and `HEAD` per RFC 9110, tests written first ([#8](https://github.com/ADSLustosa/hardened-node-server/pull/8)) | ✅ |
| Input handling | Body limits checked before and while reading, field allowlist, unguessable ids ([#10](https://github.com/ADSLustosa/hardened-node-server/pull/10)) | ✅ |
| Security headers | CSP, nosniff, no-referrer, CORP, no-store and HSTS on every response, checked by table-driven tests ([#11](https://github.com/ADSLustosa/hardened-node-server/pull/11)) | ✅ |
| Session management | Opaque 256-bit server-side sessions, id rotation, server-side logout, `__Host-` cookie ([#15](https://github.com/ADSLustosa/hardened-node-server/pull/15)) | ✅ |
| Abuse protection | Token bucket per client with bounded memory and an injectable clock ([#17](https://github.com/ADSLustosa/hardened-node-server/pull/17)) | ✅ |
| Operational robustness | Anti-Slowloris timeouts, connection cap and graceful shutdown, tested against a real server process ([#19](https://github.com/ADSLustosa/hardened-node-server/pull/19)) | ✅ |
| Observability | One-line JSON logs, request ids that link a `500` to its log entry, no query strings in logs ([#19](https://github.com/ADSLustosa/hardened-node-server/pull/19)) | ✅ |
| CI/CD security | Actions pinned by commit SHA, read-only permissions per job, secret scanning over the full history, required status checks ([#21](https://github.com/ADSLustosa/hardened-node-server/pull/21)) | ✅ |
| Container hardening | Distroless image pinned by digest, non-root user, read-only filesystem and no capabilities, checked by a smoke test in CI ([#21](https://github.com/ADSLustosa/hardened-node-server/pull/21)) | ✅ |

<details>
<summary><b>📖 Mini dictionary</b></summary>

<br>

| Term | Meaning |
|---|---|
| **Server** | Program that answers requests from browsers and apps |
| **Framework** | Ready-made toolkit that hides the details of how the server works |
| **Dependency** | Code written by third parties that a project relies on |
| **HTTP header** | Extra instructions sent with every answer, such as "do not show this page inside another site" |
| **Cookie** | Small piece of data the browser keeps to remember you are logged in |
| **Rate limiting** | Limiting how many requests one client can make in a period |
| **Slowloris** | Attack that opens connections and sends data very slowly to exhaust the server |
| **Timeout** | Maximum time the server waits before giving up on a client |
| **Structured log** | Record of what happened, written as data (JSON) so tools can search and filter it |
| **Graceful shutdown** | Stopping the server without cutting off requests that are still being answered |
| **Signed commit** | Code change digitally signed, proving who wrote it |
| **CI (continuous integration)** | Robot that checks every proposed change automatically before it can be accepted |
| **Container** | Sealed package with the program and everything it needs to run, the same on any machine |
| **Distroless** | Container with only the program's runtime: no shell and no system tools an attacker could use |

</details>

---

## 🧭 Overview

`hardened-node-server` is a production-minded HTTP server built on Node's built-in [`node:http`](https://nodejs.org/api/http.html) module, with **no frameworks** and **zero runtime dependencies**. A small Notes API serves as the domain, so the focus stays on the HTTP and security layers: routing, body parsing, security headers, cookies, rate limiting and operational robustness.

### Design principles

- **Zero runtime dependencies.** Only `node:` built-ins in production: nothing to audit in `node_modules`, smaller attack surface.
- **Secure by default.** Protections are on unless explicitly turned off.
- **Fail closed.** When a request is ambiguous or too large, reject it with the right status code.
- **Explicit over magic.** Every behavior is visible in the code, no hidden middleware.
- **Prove, then document.** A feature is listed here only after it is merged with tests or evidence.

## 🧱 Architecture

<div align="center">
<img src="assets/how-it-works.svg" alt="How it works: a request crosses timeouts, the rate limiter, the router and the body limits. The first layer that rejects it answers with the right status code: 429 for a burst, 408 for a slow client. A request that passes all six layers is served with 200 and six security headers. Every response becomes one JSON log line." width="100%">
</div>

Each request crosses the layers in order, and each layer can stop it early with the proper status code. The diagram plays the three outcomes in turn and rests on the request that is served. Every layer is shipped and covered by tests.

Both README visuals are generated by [`tools/brand/build.ts`](tools/brand/build.ts) with `npm run brand`, and CI fails if the committed SVGs differ from the generator output.

## 🔐 Security model

| Threat | Control | Step | |
|---|---|:--:|:--:|
| Secrets leaked into git history | gitleaks + private key detection on every commit | 1 | ✅ |
| Tampered history or unreviewed changes | Signed commits, protected `main`, PR-only, no force push | 1 | ✅ |
| Supply-chain attacks | Zero runtime deps, hooks pinned by commit SHA, exact versions, install scripts blocked, Dependabot with a 7-day cooldown | 1 · 2 | ✅ |
| Accidental exposure on the network | Listens on `127.0.0.1` unless `HOST` is set explicitly | 2 | ✅ |
| Server fingerprinting | No `X-Powered-By` header, guarded by a regression test | 2 | ✅ |
| Ambiguous paths and unexpected methods | Exact path match cut at `?` (no `new URL()` host parsing); unregistered methods rejected with `405` | 3 | ✅ |
| Memory exhaustion through huge bodies | 16 KiB limit on the declared `Content-Length` and while streaming → `413` + `Connection: close` | 4 | ✅ |
| Content-type confusion and malformed input | `415` unless the media type is `application/json`; `400` without parser details | 4 | ✅ |
| Mass assignment and prototype pollution | Field allowlist (`title`, `content`); unknown keys, including `__proto__`, → `400` | 4 | ✅ |
| Guessable ids (IDOR by counting) | Ids from `crypto.randomUUID()` | 4 | ✅ |
| Clickjacking, MIME sniffing, XSS impact | `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'` and `X-Content-Type-Options: nosniff` | 5 | ✅ |
| Leaking URLs to other sites | `Referrer-Policy: no-referrer` | 5 | ✅ |
| Responses embedded by other sites | `Cross-Origin-Resource-Policy: same-origin` | 5 | ✅ |
| API data kept in browser or proxy caches | `Cache-Control: no-store` | 5 | ✅ |
| Downgrade to plain HTTP | `Strict-Transport-Security` for 1 year with subdomains (ignored over plain HTTP, effective behind a TLS proxy) | 5 | ✅ |
| Session theft (XSS / CSRF) | `__Host-sid` cookie with `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/` and no `Domain` | 6 | ✅ |
| Session fixation | A new id on every `POST /session`; the previous one is destroyed | 6 | ✅ |
| Guessable session ids | 256 bits from `crypto.randomBytes`, format checked before any lookup | 6 | ✅ |
| Stolen cookie still valid after logout | `DELETE /session` invalidates on the server, not only in the browser | 6 | ✅ |
| Hostile `Cookie` headers | Headers over 4 KiB ignored, malformed pairs skipped, never a `500` | 6 | ✅ |
| Brute force and abuse | Token bucket per client (60 burst, 10/s) applied before routing → `429` + `Retry-After` | 7 | ✅ |
| Dodging the limit with a forged client identity | Client key is the socket address; `X-Forwarded-For` is not trusted | 7 | ✅ |
| Exhausting memory through the limiter itself | Idle buckets evicted first, number of tracked clients capped | 7 | ✅ |
| Slowloris (headers sent byte by byte) | `headersTimeout` of 10 s, checked every second → `408` and the connection is closed | 8 | ✅ |
| Slow-body attacks (R.U.D.Y.) | `requestTimeout` of 30 s → `408`; the aborted request is logged as info, never as an error | 8 | ✅ |
| Oversized headers | 8 KiB header limit → `431` | 8 | ✅ |
| Connection exhaustion | At most 1 000 open connections; extra ones are dropped without a response | 8 | ✅ |
| Information leakage through errors | Generic `500` with a random `requestId`; message and stack only in the server log | 8 | ✅ |
| Secrets and personal data in logs | The path is logged without its query string; log fields accept only strings, numbers and booleans | 8 | ✅ |
| Forged log lines (CWE-117) | One JSON object per line; fields cannot overwrite `time`, `level` or `msg` | 8 | ✅ |
| Requests cut off by a deploy | Graceful shutdown on `SIGTERM` / `SIGINT`: stop accepting, finish in-flight requests, force-close after 10 s | 8 | ✅ |
| Silent misconfiguration | `HOST` and `PORT` validated at startup; an invalid value stops the server with exit code 1 | 8 | ✅ |
| Unverified or broken changes reaching `main` | CI runs typecheck, tests, secret scanning and a container smoke test on every PR; all three jobs are required status checks | 9 | ✅ |
| Compromised or retagged GitHub Actions | Every action pinned by commit SHA; Dependabot proposes updates after a 7-day cooldown | 9 | ✅ |
| A CI token abused by a malicious step | `permissions: {}` by default, read-only grants per job, token not persisted by checkout, `pull_request` only (never `pull_request_target`) | 9 | ✅ |
| Tampered or silently changed base image | `gcr.io/distroless/nodejs26-debian13:nonroot` pinned by digest; Dependabot watches it | 9 | ✅ |
| Container escape impact | Distroless image without shell or package manager; runs as `65532:65532`; code owned by root and not writable by the process | 9 | ✅ |
| Secrets leaking into the image | Allowlist `.dockerignore`: only `package.json` and `src/` enter the build | 9 | ✅ |

## 🧰 Tech decisions

| Decision | Why |
|---|---|
| `node:http` instead of Express or Fastify | Learn and control what frameworks abstract away |
| TypeScript through Node's native type stripping | No build step; `tsc` only type-checks (`erasableSyntaxOnly`) |
| `node:test` as test runner | Built into Node, keeps dev dependencies minimal |
| Distroless, non-root container | Smaller image, no shell, limited blast radius |
| pre-commit + gitleaks | Problems are blocked before they reach the history |
| JSON logs on stdout | Any log platform can filter by field; where logs are stored is the platform's job, not the app's |

## 📍 Roadmap

| # | Step | Status |
|:--:|---|:--:|
| 1 | Repository setup and hygiene | ✅ [#2](https://github.com/ADSLustosa/hardened-node-server/pull/2) |
| 2 | Minimal server (TypeScript via native type stripping) | ✅ [#6](https://github.com/ADSLustosa/hardened-node-server/pull/6) |
| 3 | Router: 404/405 with `Allow` | ✅ [#8](https://github.com/ADSLustosa/hardened-node-server/pull/8) |
| 4 | Request body: limits and validation (413/415/400) | ✅ [#10](https://github.com/ADSLustosa/hardened-node-server/pull/10) |
| 5 | Security headers | ✅ [#11](https://github.com/ADSLustosa/hardened-node-server/pull/11) |
| 6 | Hardened cookies (`HttpOnly`, `Secure`, `SameSite`, `__Host-`) | ✅ [#15](https://github.com/ADSLustosa/hardened-node-server/pull/15) |
| 7 | Rate limiter: token bucket, 429 + `Retry-After` | ✅ [#17](https://github.com/ADSLustosa/hardened-node-server/pull/17) |
| 8 | Robustness: errors, JSON logs, anti-Slowloris timeouts, graceful shutdown | ✅ [#19](https://github.com/ADSLustosa/hardened-node-server/pull/19) |
| 9 | Tests, CI and rootless distroless Docker image | ✅ [#21](https://github.com/ADSLustosa/hardened-node-server/pull/21) |
| 10 | Final documentation and v1.0.0 release | ✅ [#23](https://github.com/ADSLustosa/hardened-node-server/pull/23) · [v1.0.0](https://github.com/ADSLustosa/hardened-node-server/releases/tag/v1.0.0) |

All ten steps were tracked in the [`v1.0.0` milestone](https://github.com/ADSLustosa/hardened-node-server/milestones?state=closed). Release history is in the [changelog](CHANGELOG.md).

## ✅ Repository standards

Already enforced today:

- **Line endings and encoding** set by the repository (`.gitattributes`, `.editorconfig`), not by each machine
- **Node 26 required** (`.nvmrc`, `engines`, `engine-strict`)
- **Exact dependency versions** (`save-exact`) and **install scripts blocked** (`ignore-scripts`)
- **Strict type-checking** with `tsc` (`noEmit`, `erasableSyntaxOnly`, `verbatimModuleSyntax`)
- **Automated tests** with the built-in `node:test` runner
- **Dependabot** weekly, with a 7-day cooldown and major updates in separate PRs
- **pre-commit guards:** secret scanning (gitleaks), private key detection, JSON/YAML validation, all pinned by commit SHA
- **Protected `main`:** signed commits, pull requests only, no force pushes, no deletion
- **Required CI checks:** *Typecheck and tests*, *Secret scan* and *Container smoke test* must pass before merging
- **Reproducible README visuals:** CI regenerates the SVGs and fails if they differ from the committed ones

## 🚀 Getting started

> [!IMPORTANT]
> Notes are kept in memory: they reset when the server restarts. Persistence is out of scope for this project.

Requirements: [Node.js 26](https://nodejs.org/) (via [nvm](https://github.com/nvm-sh/nvm)), [pre-commit](https://pre-commit.com/), Git with commit signing.

```bash
git clone git@github.com:ADSLustosa/hardened-node-server.git
cd hardened-node-server
nvm use            # reads .nvmrc and switches to Node 26
npm ci             # installs the exact versions from package-lock.json
pre-commit install # enables the guards on every commit

npm test           # runs the test suite
npm run typecheck  # strict type-checking with tsc
npm start          # http://127.0.0.1:3000, logs one JSON line per event
npm run brand      # regenerates the README visuals in assets/
```

```console
$ curl -i http://127.0.0.1:3000/health
HTTP/1.1 200 OK
Content-Security-Policy: default-src 'none'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Cross-Origin-Resource-Policy: same-origin
Cache-Control: no-store
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Type: application/json; charset=utf-8
Content-Length: 15

{"status":"ok"}

$ curl -s -X POST -H 'content-type: application/json' \
    -d '{"title":"First","content":"Hello"}' http://127.0.0.1:3000/notes
{"id":"504287c2-5fc4-42df-ae93-64152e29df2b","title":"First","content":"Hello"}
```

TypeScript runs directly on Node 26 (no build step): `tsc` only checks types.

### Run in a container

```bash
docker build --tag hardened-node-server .
docker run --rm --read-only --cap-drop ALL --security-opt no-new-privileges \
  --publish 127.0.0.1:3000:3000 hardened-node-server

./scripts/container-smoke.sh   # builds the image and checks how it runs
```

The image is distroless (no shell) and runs as user `65532`. Inside the container `HOST` defaults to `0.0.0.0`; `--publish 127.0.0.1:…` keeps the port reachable only from this machine. `docker stop` triggers the graceful shutdown and exits with code 0.

### Configuration

| Variable | Default | Accepted values |
|---|---|---|
| `HOST` | `127.0.0.1` | A hostname or an IP address (`0.0.0.0`, `::1`, `localhost`) |
| `PORT` | `3000` | Digits only, from `0` to `65535` (`0` picks a free port) |

Values such as `PORT=3000abc`, `PORT=1e3` or an empty `PORT=` stop the server at startup instead of being guessed:

```console
$ PORT=3000abc node src/server.ts
{"error":"Invalid PORT: expected an integer from 0 to 65535","time":"…","level":"error","msg":"invalid_config"}
```

### Logs and shutdown

Every event is one JSON line on stdout. `Ctrl+C` (`SIGINT`) or `SIGTERM` lets requests in progress finish before the process exits:

```console
{"host":"127.0.0.1","port":3000,"time":"…","level":"info","msg":"server_listening"}
{"method":"GET","path":"/health","status":200,"durationMs":1,"time":"…","level":"info","msg":"request"}
{"signal":"SIGINT","time":"…","level":"info","msg":"shutdown_started"}
{"forced":false,"time":"…","level":"info","msg":"shutdown_complete"}
```

### Endpoints

| Method | Path | Response |
|---|---|---|
| `GET` | `/health` | `200` `{"status":"ok"}` |
| `HEAD` | `/health` | `200`, same headers as `GET`, no body |
| any other | `/health` | `405` `{"error":"Method Not Allowed"}` + `Allow: GET, HEAD` |
| `GET` | `/notes` | `200` array of notes |
| `POST` | `/notes` | `201` the created note (`id`, `title`, `content`) |
| `POST` | `/notes`, wrong media type | `415` `{"error":"Unsupported Media Type"}` |
| `POST` | `/notes`, body over 16 KiB | `413` `{"error":"Payload Too Large"}` |
| `POST` | `/notes`, malformed JSON | `400` `{"error":"Invalid JSON"}` |
| `POST` | `/notes`, invalid or extra fields | `400` `{"error":"Invalid note"}` |
| any other | `/notes` | `405` + `Allow: GET, POST, HEAD` |
| `POST` | `/session` | `201` `{"active":true}` + `Set-Cookie: __Host-sid=…; Path=/; Max-Age=1800; HttpOnly; Secure; SameSite=Strict` |
| `GET` | `/session` | `200` `{"active":true}` or `{"active":false}` |
| `DELETE` | `/session` | `204`, session destroyed on the server, cookie cleared with `Max-Age=0` |
| any other | `/session` | `405` + `Allow: GET, POST, DELETE, HEAD` |
| any | unknown path | `404` `{"error":"Not Found"}` |
| any | any path, client over the limit | `429` `{"error":"Too Many Requests"}` + `Retry-After` (seconds) |
| any | any path, unexpected server error | `500` `{"error":"Internal Server Error","requestId":"…"}` |
| any | headers over 8 KiB | `431`, connection closed |
| any | headers not finished in 10 s, or request not finished in 30 s | `408`, connection closed |

A note needs a `title` (1 to 100 characters) and may have a `content` (up to 10 000 characters). No other field is accepted.

Every response, errors included, carries the six security headers shown above.

### Project structure

```text
src/app.ts      registers the routes and builds the server with its limits
src/router.ts   path -> method -> handler lookup (404, 405 + Allow, HEAD)
src/security.ts security headers applied to every response
src/cookies.ts  defensive Cookie parsing and hardened Set-Cookie
src/sessions.ts server-side session store with expiry
src/rate-limit.ts token bucket rate limiter per client
src/http.ts     sendJson, and sendError with request ids for unexpected errors
src/body.ts     readJsonBody: media type, size and JSON checks
src/errors.ts   HttpError: a status plus a message safe to show
src/notes.ts    note contracts, validation and in-memory store
src/logger.ts   one-line JSON logger with an injectable sink and clock
src/config.ts   strict HOST/PORT parsing
src/shutdown.ts graceful close with a hard deadline
src/server.ts   entry point: config, listen, SIGTERM/SIGINT handling
test/           node:test suites and the startTestServer helper
scripts/        container-smoke.sh: builds the image and checks how it runs
Dockerfile      distroless, non-root runtime image pinned by digest
.dockerignore   allowlist of what enters the image build
.github/        CI workflow and Dependabot configuration
tools/brand/    README visual generator (TypeScript) and its embedded fonts
assets/         generated README visuals: edit the generator, never the SVGs
```

## 🔁 Development workflow

1. One branch per task (`type/description`)
2. [Conventional Commits](https://www.conventionalcommits.org/), signed with SSH
3. Pull request with summary, changes and how it was tested
4. Merge commit into `main`, which closes the related issue

## 📄 License

[MIT](LICENSE) © 2026 João Pedro Lustosa
