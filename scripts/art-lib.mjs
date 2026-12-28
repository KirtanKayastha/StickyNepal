// StickyNepal — original SVG art toolkit used by scripts/generate-art.mjs
// Every illustration in the shop is generated here. No stock photos.

export const C = {
  ink: "#080808",
  coal: "#111111",
  iron: "#191919",
  bone: "#E8E1D4",
  ash: "#99938B",
  violet: "#8052A5",
  deep: "#49305F",
  acid: "#B7FF45",
  line: "#34302F",
  paper: "#DED5C3",
  lilac: "#B695DD",
  ultra: "#6B5BD6",
  indigo: "#17132A",
  rust: "#C96A4B"
};

export const F = {
  display: "Impact, 'Arial Black', 'Helvetica Neue', sans-serif",
  cond: "'Arial Narrow', 'Roboto Condensed', 'Helvetica Neue', Arial, sans-serif",
  mono: "'Courier New', Courier, monospace",
  serif: "Georgia, 'Times New Roman', serif",
  sans: "'Trebuchet MS', 'Segoe UI', Arial, sans-serif"
};

let _uid = 0;
export const nextId = (p = "id") => `${p}${++_uid}`;
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const rng = (seed) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
};
export const rand = rng;

/* ────────────────────────── document / filters ────────────────────────── */

export function svgDoc(w, h, body, opts = {}) {
  const { bg = C.ink, defs = "", extra = "", vb = `0 0 ${w} ${h}` } = opts;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" ${extra}>
<defs>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.86" numOctaves="2" seed="7" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.91  0 0 0 0 0.88  0 0 0 0 0.83  0 0 0 0.62 0"/>
  </filter>
  <filter id="rough" x="-8%" y="-8%" width="116%" height="116%">
    <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="11" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="roughSm" x="-8%" y="-8%" width="116%" height="116%">
    <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="5" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="16" stdDeviation="18" flood-color="#000000" flood-opacity="0.55"/>
  </filter>
  <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation="16" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  ${defs}
</defs>
<rect width="${w}" height="${h}" fill="${bg}"/>
${body}
</svg>`;
}

export function grain(w, h, opacity = 0.22) {
  return `<rect width="${w}" height="${h}" filter="url(#grain)" opacity="${opacity}"/>`;
}

/* ────────────────────────── basic shapes ────────────────────────── */

export function star(cx, cy, R, r = R * 0.2, n = 4, fill = C.bone, rot = 0, extra = "") {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n + (rot * Math.PI) / 180 - Math.PI / 2;
    const rad = i % 2 === 0 ? R : r;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(2)},${(cy + Math.sin(a) * rad).toFixed(2)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${fill}" ${extra}/>`;
}

export function burst(cx, cy, r1, r2, n = 24, fill = C.bone, rot = 0, extra = "") {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a0 = (Math.PI * 2 * i) / n + (rot * Math.PI) / 180;
    const a1 = (Math.PI * 2 * (i + 0.5)) / n + (rot * Math.PI) / 180;
    const a2 = (Math.PI * 2 * (i + 1)) / n + (rot * Math.PI) / 180;
    d += `M ${(cx + Math.cos(a0) * r2).toFixed(1)} ${(cy + Math.sin(a0) * r2).toFixed(1)} L ${(cx + Math.cos(a1) * r1).toFixed(1)} ${(cy + Math.sin(a1) * r1).toFixed(1)} L ${(cx + Math.cos(a2) * r2).toFixed(1)} ${(cy + Math.sin(a2) * r2).toFixed(1)} Z `;
  }
  return `<path d="${d}" fill="${fill}" ${extra}/>`;
}

export function rays(cx, cy, r1, r2, n = 32, fill = C.bone, rot = 0, extra = "") {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + (rot * Math.PI) / 180;
    const spread = Math.PI / n * 0.55;
    d += `M ${(cx + Math.cos(a - spread) * r1).toFixed(1)} ${(cy + Math.sin(a - spread) * r1).toFixed(1)} L ${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)} L ${(cx + Math.cos(a + spread) * r1).toFixed(1)} ${(cy + Math.sin(a + spread) * r1).toFixed(1)} Z `;
  }
  return `<path d="${d}" fill="${fill}" ${extra}/>`;
}

export function orbit(cx, cy, rx, ry, rot = 0, stroke = C.bone, sw = 2, extra = "") {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${stroke}" stroke-width="${sw}" transform="rotate(${rot} ${cx} ${cy})" ${extra}/>`;
}

export function barcode(x, y, w, h, fill = C.ink, seed = 42) {
  const R = rng(seed);
  let cur = x;
  let out = "";
  while (cur < x + w - 2) {
    const bw = 1.5 + Math.floor(R() * 3) * 1.4;
    const gap = 1.5 + Math.floor(R() * 2) * 1.6;
    if (cur + bw > x + w) break;
    out += `<rect x="${cur.toFixed(1)}" y="${y}" width="${bw.toFixed(1)}" height="${h}" fill="${fill}"/>`;
    cur += bw + gap;
  }
  return out;
}

export function flower(cx, cy, R, petals = 8, fill = "none", stroke = C.violet, sw = 3, rot = 0) {
  let out = "";
  for (let i = 0; i < petals; i++) {
    const a = (360 / petals) * i + rot;
    out += `<ellipse cx="${cx}" cy="${cy - R * 0.62}" rx="${R * 0.24}" ry="${R * 0.5}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" transform="rotate(${a} ${cx} ${cy})"/>`;
  }
  out += `<circle cx="${cx}" cy="${cy}" r="${R * 0.2}" fill="${C.ink}" stroke="${stroke}" stroke-width="${sw}"/>`;
  return out;
}

export function text(x, y, str, attrs = "") {
  return `<text x="${x}" y="${y}" ${attrs}>${esc(str)}</text>`;
}

export function arcText(id, cx, cy, r, d, str, attrs = "") {
  return `<defs><path id="${id}" d="${d}"/></defs><text ${attrs}><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(str)}</textPath></text>`;
}

/* Circular text helper: top arc or bottom arc around (cx, cy) */
export function circleText(cx, cy, r, str, attrs = "", bottom = false) {
  const id = nextId("arc");
  let d;
  if (!bottom) {
    d = `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy}`;
  } else {
    d = `M ${cx - r} ${cy} A ${r} ${r} 0 0 0 ${cx + r} ${cy}`;
  }
  return arcText(id, cx, cy, r, d, str, attrs);
}

export function sparkles(pts, fill = C.bone, R = 10, extra = "") {
  return pts.map(([x, y, s = 1, rot = 0]) => star(x, y, R * s, R * s * 0.22, 4, fill, rot, extra)).join("");
}

/* ────────────────────────── the eye ────────────────────────── */

export function eyeArt(cx, cy, w, opts = {}) {
  const {
    sclera = C.bone,
    shade = "#9A9080",
    iris = C.lilac,
    irisMid = C.violet,
    irisDark = C.deep,
    pupil = C.ink,
    lid = C.ink,
    accent = C.acid,
    lashes = true,
    strokeScale = 1,
    bottomOnly = false
  } = opts;
  const h = w * 0.44;
  const id = nextId("eye");
  const lidY = -h * 1.7;
  let radial = "";
  for (let i = 0; i < 28; i++) {
    const a = (Math.PI * 2 * i) / 28;
    const r1 = w * 0.165;
    const r2 = w * 0.245;
    radial += `<line x1="${(cx + Math.cos(a) * r1).toFixed(1)}" y1="${(cy + Math.sin(a) * r1).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}" stroke="${lid}" stroke-width="${(w * 0.012).toFixed(1)}" opacity="0.55"/>`;
  }
  let lashOut = "";
  if (lashes) {
    [0.16, 0.28, 0.4, 0.5, 0.6, 0.72, 0.84].forEach((t, i) => {
      const x = (1 - t) ** 2 * (cx - w / 2) + 2 * t * (1 - t) * cx + t ** 2 * (cx + w / 2);
      const y = (1 - t) ** 2 * cy + 2 * t * (1 - t) * (cy + lidY) + t ** 2 * cy;
      const len = w * (0.06 + (i % 2) * 0.025);
      const dir = (t - 0.5) * 0.8;
      lashOut += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + dir * len * 1.2).toFixed(1)}" y2="${(y - len).toFixed(1)}" stroke="${lid}" stroke-width="${(w * 0.024 * strokeScale).toFixed(1)}" stroke-linecap="round"/>`;
    });
  }
  return `<defs>
    <clipPath id="${id}c"><path d="M ${cx - w / 2} ${cy} Q ${cx} ${cy + lidY} ${cx + w / 2} ${cy} Q ${cx} ${cy - lidY} ${cx - w / 2} ${cy} Z"/></clipPath>
    <radialGradient id="${id}g" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${iris}"/><stop offset="0.55" stop-color="${irisMid}"/><stop offset="1" stop-color="${irisDark}"/>
    </radialGradient>
  </defs>
  <g clip-path="url(#${id}c)">
    <rect x="${cx - w / 2}" y="${cy - h * 1.2}" width="${w}" height="${h * 2.4}" fill="${sclera}"/>
    <path d="M ${cx - w / 2} ${cy - h * 1.2} H ${cx + w / 2} V ${cy - h * 0.15} Q ${cx} ${cy - h * 0.85} ${cx - w / 2} ${cy - h * 0.15} Z" fill="${shade}" opacity="0.65"/>
    <circle cx="${cx}" cy="${cy}" r="${w * 0.27}" fill="url(#${id}g)" stroke="${lid}" stroke-width="${(w * 0.026 * strokeScale).toFixed(1)}"/>
    ${radial}
    <circle cx="${cx}" cy="${cy}" r="${w * 0.18}" fill="none" stroke="${accent}" stroke-width="${(w * 0.014).toFixed(1)}" opacity="0.75"/>
    <circle cx="${cx}" cy="${cy}" r="${w * 0.11}" fill="${pupil}"/>
    <circle cx="${(cx + w * 0.045).toFixed(1)}" cy="${(cy - w * 0.05).toFixed(1)}" r="${(w * 0.032).toFixed(1)}" fill="${sclera}" opacity="0.92"/>
  </g>
  <path d="M ${cx - w / 2} ${cy} Q ${cx} ${cy + lidY} ${cx + w / 2} ${cy}" fill="none" stroke="${lid}" stroke-width="${(w * 0.034 * strokeScale).toFixed(1)}" stroke-linecap="round"/>
  <path d="M ${cx - w / 2} ${cy} Q ${cx} ${cy - lidY} ${cx + w / 2} ${cy}" fill="none" stroke="${lid}" stroke-width="${(w * 0.022 * strokeScale).toFixed(1)}" stroke-linecap="round" opacity="0.9"/>
  ${bottomOnly ? "" : lashOut}`;
}

/* Triangle-eye emblem, reusable across merch & posters */
export function triangleEye(cx, cy, s, opts = {}) {
  const {
    stroke = C.lilac,
    sw = 16,
    eyeW = s * 1.25,
    tri = true,
    glow = false,
    accent = C.acid,
    sclera = C.bone,
    iris = C.lilac,
    pupil = C.ink,
    raysN = 0
  } = opts;
  const top = [cx, cy - s * 0.62];
  const left = [cx - s * 0.56, cy + s * 0.38];
  const right = [cx + s * 0.56, cy + s * 0.38];
  const g = glow ? `filter="url(#glow)"` : "";
  return `<g ${g}>
    ${raysN ? rays(cx, cy - s * 0.05, s * 0.82, s * 1.25, raysN, stroke, 0, `opacity="0.5"`) : ""}
    ${eyeArt(cx, cy + s * 0.06, eyeW, { sclera, iris, irisMid: C.violet, pupil, accent, lid: C.ink, lashes: opts.lashes ?? true })}
    ${tri ? `<path d="M ${top[0]} ${top[1]} L ${right[0]} ${right[1]} L ${left[0]} ${left[1]} Z" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>
    <path d="M ${top[0]} ${top[1] + s * 0.1} L ${cx + s * 0.42} ${cy + s * 0.31}" fill="none" stroke="${accent}" stroke-width="${sw * 0.45}" opacity="0.85"/>` : ""}
  </g>`;
}

/* ────────────────────────── stages ────────────────────────── */

export function stageDark(w, h, opts = {}) {
  const { glow = C.violet, cx = w * 0.5, cy = h * 0.48, r = Math.max(w, h) * 0.62, grid = true, tone = "#101010" } = opts;
  const id = nextId("stage");
  let lines = "";
  if (grid) {
    for (let x = 0; x <= w; x += 80) lines += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${C.bone}" stroke-width="1" opacity="0.035"/>`;
    for (let y = 0; y <= h; y += 80) lines += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${C.bone}" stroke-width="1" opacity="0.035"/>`;
  }
  return `<defs>
    <radialGradient id="${id}" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="${glow}" stop-opacity="0.42"/>
      <stop offset="0.45" stop-color="${glow}" stop-opacity="0.12"/>
      <stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}v" cx="50%" cy="50%" r="72%">
      <stop offset="0" stop-color="${tone}"/><stop offset="0.7" stop-color="${tone}"/><stop offset="1" stop-color="#030303"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#${id}v)"/>
  ${lines}
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>
  ${grain(w, h, 0.2)}`;
}

export function stagePaper(w, h, tone = C.paper, opts = {}) {
  const id = nextId("paper");
  return `<defs>
    <radialGradient id="${id}" cx="38%" cy="30%" r="85%">
      <stop offset="0" stop-color="#F0E8D8"/><stop offset="0.55" stop-color="${tone}"/><stop offset="1" stop-color="#A79B87"/>
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#${id})"/>
  <rect width="${w}" height="${h}" fill="url(#dots-ink)" opacity="0.10"/>
  ${opts.plain ? "" : grain(w, h, 0.25)}`;
}

export function cornerMarks(w, h, pad = 36, color = C.bone, op = 0.45) {
  const L = 26;
  const mark = (x, y, dx, dy) => `<path d="M ${x} ${y + dy * L} V ${y} H ${x + dx * L}" fill="none" stroke="${color}" stroke-width="3" opacity="${op}"/>`;
  return mark(pad, pad, 1, 1) + mark(w - pad, pad, -1, 1) + mark(pad, h - pad, 1, -1) + mark(w - pad, h - pad, -1, -1);
}

export function dieCutShadow(w = 1000, h = 1000) {
  return `<ellipse cx="${w / 2}" cy="${h * 0.86}" rx="${w * 0.34}" ry="${h * 0.045}" fill="#000" opacity="0.55" filter="url(#glow)"/>`;
}

/* Standard 1000×1000 product stage */
export function productStage(bg = "dark", opts = {}) {
  if (bg === "paper") return stagePaper(1000, 1000, opts.tone || C.paper, opts);
  if (bg === "violet") {
    return `<defs><radialGradient id="vstage" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#5E3A82"/><stop offset="0.55" stop-color="#2A1838"/><stop offset="1" stop-color="#080808"/></radialGradient></defs><rect width="1000" height="1000" fill="url(#vstage)"/>${grain(1000, 1000, 0.22)}`;
  }
  if (bg === "acid") {
    return `<defs><radialGradient id="astage" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#C9FF6E"/><stop offset="0.55" stop-color="#7CAE30"/><stop offset="1" stop-color="#1A2409"/></radialGradient></defs><rect width="1000" height="1000" fill="url(#astage)"/>${grain(1000, 1000, 0.25)}`;
  }
  return stageDark(1000, 1000, opts);
}

/* Full SVG wrapper with shared pattern defs */
export function artFile(body, opts = {}) {
  const { w = 1000, h = 1000, bg = C.ink, extraDefs = "" } = opts;
  const baseDefs = `
    <pattern id="dots-ink" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.8" fill="${C.ink}"/></pattern>
    <pattern id="dots-bone" width="10" height="10" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.8" fill="${C.bone}"/></pattern>
    <pattern id="dots-violet" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.9" fill="${C.violet}"/></pattern>
    <pattern id="dots-acid" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.9" fill="${C.acid}"/></pattern>
    <pattern id="dots-lilac" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.9" fill="${C.lilac}"/></pattern>
    <pattern id="check-acid" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${C.ink}"/><rect width="20" height="20" fill="${C.acid}"/><rect x="20" y="20" width="20" height="20" fill="${C.acid}"/></pattern>
    <pattern id="check-bone" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${C.ink}"/><rect width="20" height="20" fill="${C.bone}"/><rect x="20" y="20" width="20" height="20" fill="${C.bone}"/></pattern>
    <pattern id="stripes-ink" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="26" height="26" fill="${C.bone}"/><rect width="12" height="26" fill="${C.ink}"/></pattern>
    <pattern id="stripes-violet" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="28" height="28" fill="${C.deep}"/><rect width="13" height="28" fill="${C.violet}"/></pattern>
    <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="${C.bone}" stroke-width="2" opacity="0.35"/></pattern>
    <linearGradient id="holo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9EE7FF"/><stop offset="0.25" stop-color="#B695DD"/><stop offset="0.5" stop-color="#F5D0E6"/><stop offset="0.75" stop-color="#B7FF45"/><stop offset="1" stop-color="#6B5BD6"/></linearGradient>
    <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2EEE6"/><stop offset="0.22" stop-color="#8F897F"/><stop offset="0.48" stop-color="#E1DACD"/><stop offset="0.72" stop-color="#5D5850"/><stop offset="1" stop-color="#CFC7B8"/></linearGradient>
    <linearGradient id="gunmetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5A5552"/><stop offset="0.25" stop-color="#191817"/><stop offset="0.5" stop-color="#4B4642"/><stop offset="0.78" stop-color="#111"/><stop offset="1" stop-color="#3B3733"/></linearGradient>
    ${extraDefs}`;
  return svgDoc(w, h, body, { bg, defs: baseDefs });
}
