// Generates the README visuals: animated SVGs, no dependencies.
// Usage: npm run brand. Node 26 runs this TypeScript directly.
//
// Portfolio visual kit rules:
// - draw at the width the README is read at (~830 px on GitHub);
// - no text below 13 units (~10 px on screen);
// - animation in CSS only (GitHub blocks scripts inside SVG);
// - prefers-reduced-motion turns motion off, and the resting state is complete.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const fontsDir = join(here, "fonts");
const outDir = join(here, "..", "..", "assets");

// ---------------------------------------------------------------------------
// Design tokens: the single source of truth for colors
// ---------------------------------------------------------------------------
const tokens = {
  bg: "#070B18",
  surface: "#0E1529",
  line: "#1E2A47",
  text: "#F1F5FF",
  muted: "#93A0BD",
  faint: "#5B6785",
  cyan: "#22D3EE",
  violet: "#8B5CF6",
  violetText: "#A78BFA",
  allow: "#34D399",
  stepUp: "#FBBF24",
  block: "#F87171",
} as const;

const monoAdvance = 0.602; // width of one DejaVu Sans Mono character, in em
const loop = 9; // length of the animation cycle, in seconds
const layerCount = 6; // timeouts, rate limiter, router, body limits, handler, headers

// allow = served, stepUp = refused with a 4xx, block = connection cut
type Outcome = "allow" | "stepUp" | "block";

interface Sample {
  title: string;
  detail: string;
  status: string;
  layers: number; // defense layers the request got through
  outcome: Outcome;
}

interface Copy {
  eyebrow: string;
  tagline: [string, string];
  chips: string[];
  panelTitle: string;
  panelScale: string;
  samples: Sample[];
  bannerDesc: string;
  flowEyebrow: string;
  flowTitle: string;
  flowDesc: string;
  request: { step: string; title: string; items: string[] };
  layers: { step: string; title: string; items: string[] };
  verdict: { step: string; title: string; label: string };
  outcomes: Record<Outcome, { label: string; text: string }>;
  log: { label: string; text: string; note: string };
}

// ---------------------------------------------------------------------------
// Copy per language
// ---------------------------------------------------------------------------
const copy: Record<"en" | "pt-BR", Copy> = {
  en: {
    eyebrow: "PROJECT 00 · SECURE HTTP SERVER",
    tagline: [
      "A pure Node.js HTTP server that stops",
      "bad requests before they reach your code.",
    ],
    chips: ["ZERO DEPS", "CSP + HSTS", "RATE LIMIT", "TIMEOUTS"],
    panelTitle: "REQUEST LOG",
    panelScale: "layers passed",
    samples: [
      {
        title: "GET /notes",
        detail: "6 layers · 3 ms",
        status: "200 OK",
        layers: 6,
        outcome: "allow",
      },
      {
        title: "61st request in 1 s",
        detail: "same IP · burst of 60",
        status: "429",
        layers: 2,
        outcome: "stepUp",
      },
      {
        title: "Headers byte by byte",
        detail: "Slowloris · cut at 10 s",
        status: "408",
        layers: 1,
        outcome: "block",
      },
    ],
    bannerDesc:
      "A production-minded HTTP server in pure Node.js with zero runtime dependencies. Every request crosses six defense layers: a normal request is served with security headers, a burst gets 429 and a slow client is cut off with 408.",
    flowEyebrow: "HOW IT WORKS",
    flowTitle: "Every request crosses six layers of defense",
    flowDesc:
      "A request goes through timeouts, the rate limiter, the router and the body limits before the handler runs. The first layer that rejects it answers with the right status code; a request that passes every layer is served with six security headers. Every response is logged as one line of JSON.",
    request: {
      step: "01 · REQUEST",
      title: "Request arrives",
      items: ["method + path", "headers", "body", "client IP"],
    },
    layers: {
      step: "02 · LAYERS",
      title: "Checked in order",
      items: ["Timeouts", "Rate limiter", "Router", "Body limits"],
    },
    verdict: {
      step: "03 · VERDICT",
      title: "Layers passed",
      label: "STATUS CODE",
    },
    outcomes: {
      allow: { label: "200 OK", text: "Served + 6 headers" },
      stepUp: { label: "429 TOO MANY", text: "Retry-After sent" },
      block: { label: "408 TIMEOUT", text: "Connection closed" },
    },
    log: {
      label: "JSON LOG",
      text: "One line per request",
      note: "every response",
    },
  },
  "pt-BR": {
    eyebrow: "PROJETO 00 · SERVIDOR HTTP SEGURO",
    tagline: [
      "Servidor HTTP em Node.js puro que barra",
      "requisições ruins antes do seu código.",
    ],
    chips: ["0 DEPENDÊNCIAS", "CSP + HSTS", "RATE LIMIT", "TIMEOUTS"],
    panelTitle: "LOG DE REQUISIÇÕES",
    panelScale: "camadas",
    samples: [
      {
        title: "GET /notes",
        detail: "6 camadas · 3 ms",
        status: "200 OK",
        layers: 6,
        outcome: "allow",
      },
      {
        title: "61ª requisição em 1 s",
        detail: "mesmo IP · rajada de 60",
        status: "429",
        layers: 2,
        outcome: "stepUp",
      },
      {
        title: "Cabeçalho byte a byte",
        detail: "Slowloris · corte em 10 s",
        status: "408",
        layers: 1,
        outcome: "block",
      },
    ],
    bannerDesc:
      "Servidor HTTP pronto para produção em Node.js puro, sem dependências em produção. Cada requisição atravessa seis camadas de defesa: uma requisição normal é atendida com cabeçalhos de segurança, uma rajada recebe 429 e um cliente lento é cortado com 408.",
    flowEyebrow: "COMO FUNCIONA",
    flowTitle: "Cada requisição atravessa seis camadas de defesa",
    flowDesc:
      "Uma requisição passa pelos timeouts, pelo rate limiter, pelo roteador e pelos limites do corpo antes de chegar ao handler. A primeira camada que a recusa responde com o código de status certo; uma requisição que passa por todas é atendida com seis cabeçalhos de segurança. Toda resposta vira uma linha de log em JSON.",
    request: {
      step: "01 · REQUISIÇÃO",
      title: "Chega o pedido",
      items: ["método + caminho", "cabeçalhos", "corpo", "IP do cliente"],
    },
    layers: {
      step: "02 · CAMADAS",
      title: "Uma por uma",
      items: ["Timeouts", "Rate limiter", "Roteador", "Limite do corpo"],
    },
    verdict: {
      step: "03 · VEREDITO",
      title: "Camadas vencidas",
      label: "CÓDIGO DE STATUS",
    },
    outcomes: {
      allow: { label: "200 OK", text: "Atendido + 6 headers" },
      stepUp: { label: "429 TOO MANY", text: "Retry-After enviado" },
      block: { label: "408 TIMEOUT", text: "Conexão encerrada" },
    },
    log: {
      label: "LOG JSON",
      text: "Uma linha por pedido",
      note: "toda resposta",
    },
  },
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const esc = (s: string): string =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const monoWidth = (text: string, size: number): number =>
  text.length * size * monoAdvance;

const font = (family: string, file: string, weight: number): string => {
  const data = readFileSync(join(fontsDir, file)).toString("base64");
  return `@font-face{font-family:"${family}";font-weight:${weight};src:url(data:font/woff;base64,${data}) format("woff");}`;
};

const fontFaces = [
  font("Brand Display", "inter-display-bold.woff", 700),
  font("Brand Sans", "inter-medium.woff", 500),
  font("Brand Sans", "inter-semibold.woff", 600),
  font("Brand Mono", "dejavu-sans-mono.woff", 400),
].join("");

const baseCss = `
${fontFaces}
.display{font-family:"Brand Display",system-ui,sans-serif;font-weight:700}
.sans{font-family:"Brand Sans",system-ui,sans-serif;font-weight:500}
.semi{font-family:"Brand Sans",system-ui,sans-serif;font-weight:600}
.mono{font-family:"Brand Mono",ui-monospace,monospace}
@media (prefers-reduced-motion: reduce){*{animation:none!important}}
`;

// pre-commit trims trailing spaces and wants a final newline. The generator
// already writes that, so the generated file matches the committed one.
const tidy = (svg: string): string =>
  `${svg
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line, i, all) => line !== "" || all[i - 1] !== "")
    .join("\n")
    .trim()}\n`;

const chip = (
  x: number,
  y: number,
  label: string,
  color: string,
): { svg: string; width: number } => {
  const size = 13;
  const width = Math.round(monoWidth(label, size) + 26);
  const svg = `
    <g transform="translate(${x} ${y})">
      <rect width="${width}" height="32" rx="16" fill="${color}" fill-opacity="0.08" stroke="${color}" stroke-opacity="0.4"/>
      <text x="${width / 2}" y="21" text-anchor="middle" class="mono" font-size="${size}" fill="${color}">${esc(label)}</text>
    </g>`;
  return { svg, width };
};

const pill = (
  right: number,
  y: number,
  label: string,
  color: string,
): string => {
  const size = 13;
  const width = Math.round(monoWidth(label, size) + 22);
  return `
    <g transform="translate(${right - width} ${y})">
      <rect width="${width}" height="28" rx="14" fill="${color}" fill-opacity="0.14" stroke="${color}" stroke-opacity="0.6"/>
      <text x="${width / 2}" y="19" text-anchor="middle" class="mono" font-size="${size}" fill="${color}">${esc(label)}</text>
    </g>`;
};

// Shield with a check mark: this project's emblem.
const shield = (cx: number, cy: number, scale: number): string => `
  <g transform="translate(${cx} ${cy}) scale(${scale})">
    <path d="M0 -46 L38 -32 V2 C38 26 21 41 0 50 C-21 41 -38 26 -38 2 V-32 Z"
      fill="${tokens.surface}" stroke="url(#accent)" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M0 -30 L24 -21 V1 C24 16 13 26 0 32 C-13 26 -24 16 -24 1 V-21 Z"
      fill="url(#accent)" fill-opacity="0.12"/>
    <path d="M-12 0 L-3 9 L13 -9" fill="none" stroke="${tokens.text}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`;

const defs = `
  <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${tokens.cyan}"/>
    <stop offset="1" stop-color="${tokens.violet}"/>
  </linearGradient>
  <linearGradient id="accentH" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${tokens.cyan}"/>
    <stop offset="1" stop-color="${tokens.violet}"/>
  </linearGradient>
  <radialGradient id="glowCyan" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="${tokens.cyan}" stop-opacity="0.28"/>
    <stop offset="1" stop-color="${tokens.cyan}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glowViolet" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="${tokens.violet}" stop-opacity="0.26"/>
    <stop offset="1" stop-color="${tokens.violet}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${tokens.cyan}" stop-opacity="0"/>
    <stop offset="1" stop-color="${tokens.cyan}" stop-opacity="0.45"/>
  </linearGradient>
  <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
    <path d="M32 0 H0 V32" fill="none" stroke="#FFFFFF" stroke-opacity="0.045"/>
  </pattern>
  <radialGradient id="gridFade" cx="0.35" cy="0.4" r="0.75">
    <stop offset="0" stop-color="#FFFFFF"/>
    <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
  </radialGradient>
  <mask id="gridMask"><rect width="100%" height="100%" fill="url(#gridFade)"/></mask>`;

const backdrop = (w: number, h: number, glows: string): string => `
  <rect width="${w}" height="${h}" rx="24" fill="${tokens.bg}"/>
  <g clip-path="url(#frame)">
    ${glows}
    <rect width="${w}" height="${h}" fill="url(#grid)" mask="url(#gridMask)"/>
  </g>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="23.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.08"/>`;

const svgOpen = (w: number, h: number, title: string, desc: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d">
  <title id="t">${esc(title)}</title>
  <desc id="d">${esc(desc)}</desc>`;

// ---------------------------------------------------------------------------
// Banner (1120 x 420)
// ---------------------------------------------------------------------------
function banner(c: Copy): string {
  const w = 1120;
  const h = 420;
  const ex = 122; // emblem center
  const ey = 210;
  const r1 = 86;
  const r2 = 60;

  let cx = 250;
  const chipSvg = c.chips
    .map((label, i) => {
      const color = i % 2 === 0 ? tokens.cyan : tokens.violetText;
      const item = chip(cx, 300, label, color);
      cx += item.width + 8;
      return item.svg;
    })
    .join("");

  // Request log panel
  const px = 772;
  const py = 46;
  const pw = 320;
  const ph = 328;
  const rows = c.samples
    .map((s, i) => {
      const y = py + 66 + i * 86;
      const x0 = px + 14;
      const cw = pw - 28;
      const tx = x0 + 38;
      const trackW = cw - 52;
      const color = tokens[s.outcome];
      return `
      <g class="r${i}">
        <rect x="${x0}" y="${y}" width="${cw}" height="76" rx="14" fill="#FFFFFF" fill-opacity="0.03" stroke="#FFFFFF" stroke-opacity="0.07"/>
        <circle cx="${x0 + 20}" cy="${y + 25}" r="6" fill="${color}"/>
        <text x="${tx}" y="${y + 31}" class="semi" font-size="16" fill="${tokens.text}">${esc(s.title)}</text>
        <text x="${tx}" y="${y + 53}" class="mono" font-size="13" fill="${tokens.muted}">${esc(s.detail)}</text>
        ${pill(x0 + cw - 14, y + 12, s.status, color)}
        <text x="${x0 + cw - 14}" y="${y + 54}" text-anchor="end" class="mono" font-size="13" fill="${color}">${s.layers}/${layerCount}</text>
        <rect x="${tx}" y="${y + 63}" width="${trackW}" height="4" rx="2" fill="#FFFFFF" fill-opacity="0.08"/>
        <rect class="b${i}" x="${tx}" y="${y + 63}" width="${(trackW * s.layers) / layerCount}" height="4" rx="2" fill="${color}"/>
      </g>`;
    })
    .join("");

  const rowCss = c.samples
    .map((_, i) => {
      const start = 6 + i * 9;
      return `
  @keyframes rowIn${i}{0%,${start}%{opacity:0;transform:translateX(14px)}${start + 7}%,88%{opacity:1;transform:none}96%,100%{opacity:0;transform:none}}
  @keyframes barIn${i}{0%,${start + 4}%{transform:scaleX(0)}${start + 16}%,100%{transform:scaleX(1)}}
  .r${i}{animation:rowIn${i} ${loop}s cubic-bezier(.2,.7,.2,1) infinite}
  .b${i}{transform-box:fill-box;transform-origin:left center;animation:barIn${i} ${loop}s cubic-bezier(.3,.8,.2,1) infinite}`;
    })
    .join("");

  const css = `${baseCss}
  .sweep{transform-box:view-box;transform-origin:${ex}px ${ey}px;animation:spin 4s linear infinite}
  @keyframes spin{to{transform:rotate(360deg)}}
  .pulse{transform-box:fill-box;transform-origin:center;animation:pulse 3s ease-out infinite}
  .pulse2{animation-delay:1.5s}
  @keyframes pulse{0%{transform:scale(.7);opacity:.7}100%{transform:scale(1.35);opacity:0}}
  .live{animation:blink 1.6s ease-in-out infinite}
  @keyframes blink{50%{opacity:.25}}
  .scan{animation:scan 6s ease-in-out infinite}
  @keyframes scan{0%{transform:translateX(-400px)}100%{transform:translateX(1300px)}}
  ${rowCss}`;

  return tidy(`${svgOpen(w, h, "hardened-node-server", c.bannerDesc)}
  <style>${css}</style>
  <defs>${defs}
    <clipPath id="frame"><rect width="${w}" height="${h}" rx="24"/></clipPath>
    <clipPath id="radar"><circle cx="${ex}" cy="${ey}" r="${r1}"/></clipPath>
    <linearGradient id="scanGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${tokens.cyan}" stop-opacity="0"/>
      <stop offset="0.5" stop-color="${tokens.cyan}" stop-opacity="0.045"/>
      <stop offset="1" stop-color="${tokens.cyan}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  ${backdrop(
    w,
    h,
    `
    <circle cx="140" cy="110" r="340" fill="url(#glowCyan)"/>
    <circle cx="1000" cy="400" r="380" fill="url(#glowViolet)"/>
    <rect class="scan" x="0" y="0" width="240" height="${h}" fill="url(#scanGrad)"/>`,
  )}
  <g clip-path="url(#frame)">
    <circle cx="${ex}" cy="${ey}" r="${r1}" fill="none" stroke="${tokens.line}"/>
    <circle cx="${ex}" cy="${ey}" r="${r2}" fill="none" stroke="${tokens.line}"/>
    <path d="M${ex - r1} ${ey} H${ex + r1} M${ex} ${ey - r1} V${ey + r1}" stroke="${tokens.line}" stroke-dasharray="2 6"/>
    <g clip-path="url(#radar)">
      <path class="sweep" d="M${ex} ${ey} L${ex + r1} ${ey} A${r1} ${r1} 0 0 0 ${ex + r1 * 0.71} ${ey - r1 * 0.71} Z" fill="url(#sweep)"/>
    </g>
    <circle class="pulse" cx="${ex}" cy="${ey}" r="64" fill="none" stroke="${tokens.cyan}" stroke-opacity="0.6"/>
    <circle class="pulse pulse2" cx="${ex}" cy="${ey}" r="64" fill="none" stroke="${tokens.violet}" stroke-opacity="0.6"/>
    ${shield(ex, ey, 0.95)}
  </g>
  <text x="250" y="124" class="mono" font-size="14" fill="${tokens.cyan}" letter-spacing="2">${esc(c.eyebrow)}</text>
  <text x="248" y="190" class="display" font-size="48" fill="${tokens.text}" letter-spacing="-1.2">hardened<tspan fill="url(#accentH)">-node-server</tspan></text>
  <text x="250" y="240" class="sans" font-size="22" fill="${tokens.muted}">${esc(c.tagline[0])}</text>
  <text x="250" y="270" class="sans" font-size="22" fill="${tokens.muted}">${esc(c.tagline[1])}</text>
  ${chipSvg}
  <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="18" fill="${tokens.surface}" fill-opacity="0.78" stroke="#FFFFFF" stroke-opacity="0.1"/>
  <circle class="live" cx="${px + 26}" cy="${py + 31}" r="5" fill="${tokens.allow}"/>
  <text x="${px + 42}" y="${py + 36}" class="mono" font-size="14" fill="${tokens.text}" letter-spacing="1.4">${esc(c.panelTitle)}</text>
  <text x="${px + pw - 20}" y="${py + 36}" text-anchor="end" class="mono" font-size="13" fill="${tokens.faint}">${esc(c.panelScale)}</text>
  <path d="M${px} ${py + 54} H${px + pw}" stroke="#FFFFFF" stroke-opacity="0.08"/>
  ${rows}
</svg>`);
}

// ---------------------------------------------------------------------------
// Flow (1120 x 530): how every request is checked
// ---------------------------------------------------------------------------
function flow(c: Copy): string {
  const w = 1120;
  const h = 530;

  const card = (
    x: number,
    y: number,
    cw: number,
    ch: number,
    step: string,
    title: string,
    body: string,
  ): string => `
    <rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="18" fill="${tokens.surface}" stroke="#FFFFFF" stroke-opacity="0.1"/>
    <text x="${x + 22}" y="${y + 34}" class="mono" font-size="13" fill="${tokens.cyan}" letter-spacing="1.6">${esc(step)}</text>
    <text x="${x + 22}" y="${y + 64}" class="semi" font-size="22" fill="${tokens.text}">${esc(title)}</text>
    <path d="M${x + 22} ${y + 84} H${x + cw - 22}" stroke="#FFFFFF" stroke-opacity="0.08"/>
    ${body}`;

  const top = 140;

  // 1. Request
  const c1x = 32;
  const c1w = 222;
  const c1 = card(
    c1x,
    top,
    c1w,
    232,
    c.request.step,
    c.request.title,
    c.request.items
      .map(
        (t, i) =>
          `<text x="${c1x + 22}" y="${top + 114 + i * 30}" class="mono" font-size="14.5" fill="${tokens.muted}">${esc(t)}</text>`,
      )
      .join("\n    "),
  );

  // 2. Defense layers, lit one after the other
  const c2x = 286;
  const c2w = 240;
  const c2 = card(
    c2x,
    top,
    c2w,
    232,
    c.layers.step,
    c.layers.title,
    c.layers.items
      .map(
        (s, i) => `
    <circle class="sig s${i}" cx="${c2x + 28}" cy="${top + 109 + i * 30}" r="5" fill="${tokens.cyan}"/>
    <text x="${c2x + 44}" y="${top + 114 + i * 30}" class="mono" font-size="14.5" fill="${tokens.muted}">${esc(s)}</text>`,
      )
      .join(""),
  );

  // The diagram plays the three outcomes in turn. The last phase is also the
  // resting state (reduced motion), so it shows the request that is served.
  const phases: Outcome[] = ["block", "stepUp", "allow"];
  const windows: [number, number, number, number][] = [
    [6, 9, 32, 35],
    [40, 44, 65, 68],
    [73, 77, 96, 99],
  ];
  const reached = (o: Outcome): number =>
    c.samples.find((s) => s.outcome === o)?.layers ?? 0;

  // 3. Verdict: six arc segments, one per layer, plus the status code
  const c3x = 558;
  const c3w = 262;
  const c3y = 118;
  const c3h = 284;
  const gx = c3x + c3w / 2;
  const gy = 318;
  const r = 72;
  const gap = 3; // degrees between segments
  const span = 180 / layerCount;
  const point = (deg: number): string => {
    const rad = (Math.PI * (180 - deg)) / 180;
    return `${(gx + r * Math.cos(rad)).toFixed(2)} ${(gy - r * Math.sin(rad)).toFixed(2)}`;
  };
  const segment = (k: number): string =>
    `M${point(k * span + gap / 2)} A${r} ${r} 0 0 1 ${point((k + 1) * span - gap / 2)}`;
  const segments = Array.from({ length: layerCount }, (_, k) => k)
    .map(
      (k) => `
    <path d="${segment(k)}" fill="none" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="13"/>
    <path class="g${k}" d="${segment(k)}" fill="none" stroke="url(#accentH)" stroke-width="13"/>`,
    )
    .join("");
  const codes = phases
    .map(
      (o, p) =>
        `<text class="mono v${p}" x="${gx}" y="${gy + 4}" text-anchor="middle" font-size="30" fill="${tokens[o]}">${esc(c.outcomes[o].label.slice(0, 3))}</text>`,
    )
    .join("\n    ");
  const c3 = card(
    c3x,
    c3y,
    c3w,
    c3h,
    c.verdict.step,
    c.verdict.title,
    `
    ${segments}
    ${codes}
    <text x="${gx}" y="${gy + 52}" text-anchor="middle" class="mono" font-size="13" fill="${tokens.faint}" letter-spacing="1.4">${esc(c.verdict.label)}</text>`,
  );

  // 4. Outcomes
  const dx = 870;
  const dw = 218;
  const dh = 76;
  const order: Outcome[] = ["allow", "stepUp", "block"];
  const dy = (i: number): number => 106 + i * 92;
  const outcomes = order
    .map((o, i) => {
      const y = dy(i);
      const color = tokens[o];
      return `
    <rect x="${dx}" y="${y}" width="${dw}" height="${dh}" rx="16" fill="${color}" fill-opacity="0.06" stroke="${color}" stroke-opacity="0.28"/>
    <rect class="h${phases.indexOf(o)}" x="${dx}" y="${y}" width="${dw}" height="${dh}" rx="16" fill="${color}" fill-opacity="0.13" stroke="${color}" stroke-width="1.8"/>
    <text x="${dx + 22}" y="${y + 32}" class="mono" font-size="14.5" fill="${color}" letter-spacing="1.2">${esc(c.outcomes[o].label)}</text>
    <text x="${dx + 22}" y="${y + 57}" class="sans" font-size="17" fill="${tokens.muted}">${esc(c.outcomes[o].text)}</text>`;
    })
    .join("");

  // Connectors
  const conn = (d: string): string => `
    <path d="${d}" fill="none" stroke="${tokens.line}" stroke-width="2"/>
    <path class="flowline" d="${d}" fill="none" stroke="url(#accentH)" stroke-width="2" stroke-dasharray="6 10"/>`;
  const midY = top + 116;
  const c3r = c3x + c3w;
  const mid = (i: number): number => dy(i) + dh / 2;
  const paths = [
    conn(`M${c1x + c1w} ${midY} H${c2x}`),
    conn(`M${c2x + c2w} ${midY} H${c3x}`),
    conn(
      `M${c3r} ${midY - 20} C${c3r + 26} ${midY - 20} ${dx - 26} ${mid(0)} ${dx} ${mid(0)}`,
    ),
    conn(`M${c3r} ${mid(1)} H${dx}`),
    conn(
      `M${c3r} ${midY + 40} C${c3r + 26} ${midY + 40} ${dx - 26} ${mid(2)} ${dx} ${mid(2)}`,
    ),
  ].join("");

  // JSON log: every response ends up as one line
  const ly = 412;
  const log = `
    <path d="M${gx} ${c3y + c3h} V${ly + dh / 2} H${dx}" fill="none" stroke="${tokens.violet}" stroke-opacity="0.6" stroke-width="2" stroke-dasharray="3 6"/>
    <text x="${gx - 12}" y="${ly + 22}" text-anchor="end" class="mono" font-size="13" fill="${tokens.faint}">${esc(c.log.note)}</text>
    <rect x="${dx}" y="${ly}" width="${dw}" height="${dh}" rx="16" fill="${tokens.violet}" fill-opacity="0.08" stroke="${tokens.violet}" stroke-opacity="0.5" stroke-dasharray="4 4"/>
    <text x="${dx + 22}" y="${ly + 32}" class="mono" font-size="14.5" fill="${tokens.violetText}" letter-spacing="1.2">${esc(c.log.label)}</text>
    <text x="${dx + 22}" y="${ly + 57}" class="sans" font-size="17" fill="${tokens.muted}">${esc(c.log.text)}</text>`;

  // Synchronized animation: three 3 s phases. A segment is lit in a phase
  // when the request of that phase got through that layer.
  const last = phases.length - 1;
  const showFrames = ([a, b, cEnd, d]: [number, number, number, number]) =>
    `${a}%{opacity:0}${b}%,${cEnd}%{opacity:1}${d}%{opacity:0}`;
  const segmentCss = Array.from({ length: layerCount }, (_, k) => k)
    .map((k) => {
      const lit = phases.map((o) => k < reached(o));
      const frames = windows
        .map((win, p) => (lit[p] ? showFrames(win) : ""))
        .join("");
      const resting = lit[last] ? 1 : 0;
      return `
  .g${k}{opacity:${resting};animation:seg${k} ${loop}s infinite}
  @keyframes seg${k}{0%{opacity:0}${frames}100%{opacity:0}}`;
    })
    .join("");
  const phaseCss = windows
    .map(
      (win, p) => `
  .v${p},.h${p}{opacity:${p === last ? 1 : 0};animation:show${p} ${loop}s infinite}
  @keyframes show${p}{0%{opacity:0}${showFrames(win)}100%{opacity:0}}`,
    )
    .join("");
  const css = `${baseCss}
  .flowline{animation:dash 1.2s linear infinite}
  @keyframes dash{to{stroke-dashoffset:-32}}
  ${segmentCss}
  ${phaseCss}
  .sig{opacity:.25;animation:sig ${loop / 3}s ease-in-out infinite}
  .s1{animation-delay:.25s}.s2{animation-delay:.5s}.s3{animation-delay:.75s}
  @keyframes sig{0%,100%{opacity:.25}30%,60%{opacity:1}}`;

  return tidy(`${svgOpen(w, h, c.flowTitle, c.flowDesc)}
  <style>${css}</style>
  <defs>${defs}
    <clipPath id="frame"><rect width="${w}" height="${h}" rx="24"/></clipPath>
  </defs>
  ${backdrop(
    w,
    h,
    `
    <circle cx="690" cy="240" r="400" fill="url(#glowViolet)"/>
    <circle cx="120" cy="60" r="300" fill="url(#glowCyan)"/>`,
  )}
  <text x="32" y="58" class="mono" font-size="14" fill="${tokens.cyan}" letter-spacing="2">${esc(c.flowEyebrow)}</text>
  <text x="32" y="94" class="display" font-size="31" fill="${tokens.text}" letter-spacing="-0.5">${esc(c.flowTitle)}</text>
  ${paths}
  ${c1}
  ${c2}
  ${c3}
  ${outcomes}
  ${log}
</svg>`);
}

// ---------------------------------------------------------------------------
// Output: one banner and one diagram per language
// ---------------------------------------------------------------------------
mkdirSync(outDir, { recursive: true });
for (const [locale, c] of Object.entries(copy)) {
  const suffix = locale === "en" ? "" : `.${locale}`;
  writeFileSync(join(outDir, `banner${suffix}.svg`), banner(c));
  writeFileSync(join(outDir, `how-it-works${suffix}.svg`), flow(c));
  console.log(`assets/banner${suffix}.svg and assets/how-it-works${suffix}.svg`);
}
