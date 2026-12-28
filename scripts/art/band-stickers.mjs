// Band stickers — the flagship line. Unofficial, fan-made tribute stickers.
// Collage stickers reuse the licensed-in-house band poster collages as the sticker face
// (embedded as data URIs so sharp can rasterise them into product mockups); the prism
// and brick-wall stickers are drawn from scratch here.

import fs from "node:fs";
import path from "node:path";
import {
  C, F, artFile, productStage, cornerMarks, sparkles, grain, nextId
} from "../art-lib.mjs";

const root = process.cwd();
const posterDir = path.join(root, "public/art/band-posters");
const dataUriCache = new Map();

function posterDataUri(file) {
  if (!dataUriCache.has(file)) {
    const buf = fs.readFileSync(path.join(posterDir, file));
    dataUriCache.set(file, `data:image/jpeg;base64,${buf.toString("base64")}`);
  }
  return dataUriCache.get(file);
}

/* ───────────────────────── shared mockup bits ───────────────────────── */

function stage(holo = false) {
  return productStage(holo ? "violet" : "dark", { glow: holo ? C.lilac : C.violet, cx: 500, cy: 470, r: 760 });
}

function caption(code, label, right, accent = C.acid) {
  return `
    ${cornerMarks(1000, 1000, 36, C.bone, 0.32)}
    <g transform="translate(54 900)">
      <rect x="0" y="-34" width="892" height="70" fill="${C.ink}" opacity="0.82" stroke="${C.line}" stroke-width="2"/>
      <rect x="0" y="-34" width="8" height="70" fill="${accent}"/>
      <text x="28" y="-8" font-family="${F.mono}" font-weight="700" font-size="17" fill="${accent}" letter-spacing="3">${code} / ${label}</text>
      <text x="28" y="18" font-family="${F.mono}" font-size="14" fill="${C.bone}" letter-spacing="2">${right}</text>
    </g>`;
}

function sheen(w, h, r, x, y) {
  const id = nextId("sheen");
  return `<defs>
      <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fff" stop-opacity="0.34"/>
        <stop offset="0.28" stop-color="#fff" stop-opacity="0.06"/>
        <stop offset="0.55" stop-color="#fff" stop-opacity="0"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0.05"/>
      </linearGradient>
      <clipPath id="${id}c"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath>
    </defs>
    <g clip-path="url(#${id}c)">
      <path d="M ${x} ${y} L ${x + w * 0.52} ${y} L ${x + w * 0.2} ${y + h} L ${x} ${y + h} Z" fill="url(#${id})"/>
      <path d="M ${x + w * 0.62} ${y} L ${x + w * 0.72} ${y} L ${x + w * 0.4} ${y + h} L ${x + w * 0.3} ${y + h} Z" fill="#fff" opacity="0.06"/>
    </g>`;
}

/* Per-glyph text on a circle. midDeg=90 puts text along the bottom (reading
   left→right, tops pointing at the centre); midDeg=270 puts it along the top. */
function arcGlyphs(str, { cx, cy, r, midDeg, advance, fontSize, family, fill, weight = "400", stroke, strokeWidth = 0 }) {
  const chars = [...str];
  const totalDeg = (chars.length * advance * 180) / (Math.PI * r);
  let out = "";
  chars.forEach((ch, i) => {
    if (ch === " ") return;
    const deg = midDeg === 90
      ? midDeg + totalDeg / 2 - (i + 0.5) * ((totalDeg / chars.length))
      : midDeg - totalDeg / 2 + (i + 0.5) * ((totalDeg / chars.length));
    const rad = (deg * Math.PI) / 180;
    const x = cx + r * Math.cos(rad);
    const y = cy + r * Math.sin(rad);
    const rot = midDeg === 90 ? deg - 90 : deg + 90;
    const paint = stroke
      ? `stroke="${stroke}" stroke-width="${strokeWidth}" stroke-linejoin="round" paint-order="stroke"`
      : "";
    out += `<text transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})" font-family="${family}" font-weight="${weight}" font-size="${fontSize}" fill="${fill}" text-anchor="middle" ${paint}>${ch}</text>`;
  });
  return out;
}

/* ───────────────────────── 01 · PRISM DISC ───────────────────────── */

function prismDisc({ holo = false } = {}) {
  const id = nextId("prism");
  const cx = 500, cy = 500, r = 292;
  const top = [448, 332], right = [672, 586], left = [224, 586];
  const spectrum = [
    { c: "#FF4B4B", a: 4.5, b: 8 },
    { c: "#FF9A3D", a: 8, b: 11.5 },
    { c: "#FFE44D", a: 11.5, b: 15 },
    { c: "#6DFF6D", a: 15, b: 18.5 },
    { c: "#4BB8FF", a: 18.5, b: 22.5 },
    { c: "#9B6BFF", a: 22.5, b: 27 }
  ];
  // fan of rays leaving the right face of the prism
  const fan = spectrum
    .map((s) => {
      const a1 = ((s.a - 22) * Math.PI) / 180;
      const a2 = ((s.b - 22) * Math.PI) / 180;
      const ox = 662, oy = 560, len = 340;
      const p1 = [ox + Math.cos(a1) * len, oy + Math.sin(a1) * len];
      const p2 = [ox + Math.cos(a2) * len, oy + Math.sin(a2) * len];
      return `<polygon points="${ox},${oy - 12} ${p1[0].toFixed(1)},${p1[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}" fill="${s.c}" opacity="0.92"/>`;
    })
    .join("");
  return `<defs>
      <radialGradient id="${id}bg" cx="42%" cy="34%" r="80%">
        <stop offset="0" stop-color="#2E2140"/><stop offset="0.55" stop-color="#100D15"/><stop offset="1" stop-color="#050506"/>
      </radialGradient>
      <linearGradient id="${id}disc" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#24222B"/><stop offset="0.5" stop-color="#0A0A0D"/><stop offset="1" stop-color="#1B1922"/>
      </linearGradient>
      <clipPath id="${id}clip"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
    </defs>
    <g filter="url(#shadow)">
      <circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="${holo ? "url(#holo)" : C.bone}"/>
      <circle cx="${cx}" cy="${cy}" r="${r + 16}" fill="none" stroke="${C.ink}" stroke-width="4"/>
      <g clip-path="url(#${id}clip)">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}bg)"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#dots-bone)" opacity="0.06"/>
        <!-- incoming white light -->
        <polygon points="150,452 150,486 378,556 410,546" fill="${C.bone}" opacity="0.5"/>
        <polygon points="150,460 150,478 378,551 398,546" fill="#fff" opacity="0.85"/>
        <!-- refracting spectrum fan -->
        ${fan}
        <!-- prism -->
        <polygon points="${top.join(",")} ${right.join(",")} ${left.join(",")}" fill="#0B0B0F" opacity="0.82" stroke="${C.bone}" stroke-width="11" stroke-linejoin="round"/>
        <polygon points="448,332 672,586 540,586" fill="#fff" opacity="0.06"/>
        <line x1="448" y1="332" x2="410" y2="546" stroke="${C.acid}" stroke-width="4" opacity="0.85"/>
        <!-- lettering (per-glyph placement along arcs so librsvg renders it reliably) -->
        ${arcGlyphs("PINK FLOYD", { cx, cy, r: 236, midDeg: 90, advance: 48, fontSize: 76, family: F.display, fill: C.bone, weight: "400", stroke: C.ink, strokeWidth: 5 })}
        ${arcGlyphs("DIE-CUT VINYL · STICKYNEPAL", { cx, cy, r: 246, midDeg: 270, advance: 16.5, fontSize: 17, family: F.mono, fill: holo ? C.acid : C.lilac, weight: "700" })}
        <circle cx="500" cy="736" r="6" fill="${C.acid}"/>
        ${holo ? `<rect x="208" y="208" width="584" height="584" fill="url(#holo)" opacity="0.2"/>` : ""}
        ${sheen(584, 584, 292, 208, 208)}
      </g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${holo ? C.acid : C.violet}" stroke-width="3" opacity="0.75"/>
    </g>`;
}

function prismStickerArt(holo = false) {
  const code = "SN-BST-001";
  if (!holo) {
    return artFile(`${stage(false)}
      <g transform="rotate(-5 500 470)">${prismDisc({ holo: false })}</g>
      ${sparkles([[140, 236, 1.2], [878, 300, 0.9], [132, 704, 0.8], [868, 680, 1.0]], C.bone, 12)}
      ${caption(code, "MATTE VINYL · Ø 7.5 CM", "PINK FLOYD PRISM STICKER — UNOFFICIAL FAN-MADE TRIBUTE", C.acid)}`);
  }
  return artFile(`${stage(true)}
    <circle cx="500" cy="470" r="360" fill="none" stroke="url(#holo)" stroke-width="3" opacity="0.4" stroke-dasharray="4 12"/>
    <g transform="rotate(-10 420 440) scale(0.82) translate(90 96)">${prismDisc({ holo: true })}</g>
    <!-- peeled-back corner of a second sticker -->
    <g transform="rotate(9 720 640)">
      <rect x="588" y="492" width="240" height="300" rx="26" fill="url(#holo)" stroke="${C.ink}" stroke-width="4"/>
      <rect x="604" y="508" width="208" height="268" rx="16" fill="#0D0A14"/>
      <text x="708" y="628" text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.acid}" letter-spacing="3">HOLO</text>
      <text x="708" y="660" text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.bone}" letter-spacing="3">EDITION</text>
      <text x="708" y="704" text-anchor="middle" font-family="${F.mono}" font-size="12" fill="${C.bone}" letter-spacing="2" opacity="0.65">SPECTRUM SHIFT</text>
    </g>
    ${sparkles([[118, 250, 1.2], [892, 226, 1.0], [864, 858, 0.8], [140, 760, 1.1]], C.bone, 14)}
    ${caption(code, "HOLOGRAPHIC LAMINATE · Ø 7.5 CM", "PINK FLOYD PRISM STICKER — UNOFFICIAL FAN-MADE TRIBUTE", C.lilac)}`);
}

/* ───────────────────────── 02–06 · COLLAGE STICKERS ───────────────────────── */

function collageSticker({
  file,
  code,
  label,
  captionRight,
  frame = { x: 214, y: 118, w: 572, h: 690, r: 30 },
  rot = -4,
  holo = false,
  fit = "slice",
  accent = C.acid
}) {
  const id = nextId("coll");
  const src = posterDataUri(file);
  const { x, y, w, h, r } = frame;
  const photo = `<image href="${src}" x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" preserveAspectRatio="xMidYMid ${fit}" clip-path="url(#${id}c)"/>`;
  return `<defs><clipPath id="${id}c"><rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" rx="${r - 10}"/></clipPath></defs>
    <g filter="url(#shadow)" transform="rotate(${rot} 500 460)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${holo ? "url(#holo)" : C.bone}" stroke="${C.ink}" stroke-width="4"/>
      ${photo}
      <rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" rx="${r - 10}" fill="none" stroke="${C.ink}" stroke-width="3" opacity="0.6"/>
      ${holo ? `<rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" rx="${r - 10}" fill="url(#holo)" opacity="0.22"/>` : ""}
      ${sheen(w - 28, h - 28, r - 10, x + 14, y + 14)}
    </g>`;
}

function makeCollageArt(cfg) {
  return (holo = false) => {
    const { file, code, label, captionRight, frame, rot = -4, accent = C.acid } = cfg;
    const mainSvg = artFile(`${stage(holo)}
      ${holo ? `<circle cx="500" cy="460" r="392" fill="none" stroke="url(#holo)" stroke-width="3" opacity="0.36" stroke-dasharray="4 12"/>` : ""}
      ${collageSticker({ ...cfg, holo, rot: holo ? rot + 4 : rot })}
      ${holo ? [`<g transform="rotate(-8 176 700)">`,
        `<rect x="64" y="620" width="196" height="126" fill="${C.ink}" stroke="${C.lilac}" stroke-width="2"/>`,
        `<text x="82" y="650" font-family="${F.mono}" font-weight="700" font-size="16" fill="${C.lilac}" letter-spacing="3">HOLOGRAPHIC</text>`,
        `<text x="82" y="678" font-family="${F.mono}" font-size="13" fill="${C.bone}" letter-spacing="2">SPECTRUM FOIL</text>`,
        `<text x="82" y="706" font-family="${F.mono}" font-size="13" fill="${C.bone}" letter-spacing="2">TILT TO SHIFT</text>`,
        `<text x="82" y="730" font-family="${F.mono}" font-size="11" fill="${C.acid}" letter-spacing="2">SN / HOLO SERIES</text>`,
        `</g>`].join("") : ""}
      ${sparkles([[124, 250, 1.2], [884, 300, 0.9], [140, 822, 0.9], [868, 806, 1.0]], C.bone, 12)}
      ${caption(code, label, captionRight, accent)}`);
    return mainSvg;
  };
}

/* ───────────────────────── 03 · THE WALL (vector) ───────────────────────── */

function wallSticker({ holo = false } = {}) {
  const id = nextId("wall");
  const x = 190, y = 148, w = 620, h = 624, r = 26;
  // staggered brick texture
  let bricks = "";
  const bh = 42, bw = 112;
  for (let row = 0; row < 18; row++) {
    const off = row % 2 === 0 ? 0 : -bw / 2;
    for (let col = -1; col < 8; col++) {
      const bx = x + 10 + off + col * bw;
      const by = y + 10 + row * bh;
      bricks += `<rect x="${bx + 3}" y="${by + 3}" width="${bw - 6}" height="${bh - 6}" fill="${row % 3 === 0 ? "#2B2A2E" : row % 3 === 1 ? "#333237" : "#262529"}" stroke="#0A0A0C" stroke-width="3"/>`;
    }
  }
  // crossed marching hammers inside the roundel
  const hammer = `
    <g>
      <rect x="-13" y="-150" width="26" height="290" rx="6" fill="${C.bone}"/>
      <rect x="-78" y="-188" width="156" height="70" rx="10" fill="${C.bone}"/>
      <rect x="-78" y="-188" width="156" height="20" rx="8" fill="${C.ink}" opacity="0.22"/>
      <rect x="-36" y="-136" width="72" height="14" fill="${C.ink}" opacity="0.3"/>
    </g>`;
  return `<defs>
      <clipPath id="${id}c"><rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="${r - 8}"/></clipPath>
    </defs>
    <g filter="url(#shadow)" transform="rotate(-4 500 460)">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${holo ? "url(#holo)" : C.bone}" stroke="${C.ink}" stroke-width="4"/>
      <g clip-path="url(#${id}c)">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1A191D"/>
        ${bricks}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#08080A" opacity="0.38"/>
        <rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" fill="url(#dots-bone)" opacity="0.07"/>
        <!-- top strip -->
        <rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="84" fill="${C.ink}" opacity="0.88"/>
        <text x="500" y="${y + 66}" text-anchor="middle" font-family="${F.display}" font-size="46" fill="${C.bone}" letter-spacing="12">PINK FLOYD</text>
        <!-- roundel -->
        <g transform="translate(500 424)">
          <circle r="188" fill="${C.bone}"/>
          <circle r="170" fill="${C.ink}"/>
          <circle r="160" fill="none" stroke="${C.bone}" stroke-width="4"/>
          <g transform="rotate(-38) scale(0.7)">${hammer}</g>
          <g transform="rotate(38) scale(0.7)">${hammer}</g>
        </g>
        <!-- bottom strip -->
        <rect x="${x + 10}" y="${y + h - 122}" width="${w - 20}" height="112" fill="${C.ink}" opacity="0.92"/>
        <rect x="${x + 10}" y="${y + h - 122}" width="${w - 20}" height="6" fill="${C.acid}"/>
        <text x="500" y="${y + h - 34}" text-anchor="middle" font-family="${F.display}" font-size="92" fill="${C.bone}" letter-spacing="6">THE WALL</text>
        ${holo ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#holo)" opacity="0.2"/>` : ""}
        ${sheen(w - 20, h - 20, r - 8, x + 10, y + 10)}
      </g>
      <rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="${r - 8}" fill="none" stroke="${C.ink}" stroke-width="3" opacity="0.55"/>
    </g>`;
}

function wallStickerArt(holo = false) {
  const code = "SN-BST-003";
  if (!holo) {
    return artFile(`${stage(false)}
      ${wallSticker({ holo: false })}
      ${sparkles([[118, 236, 1.1], [888, 288, 0.9], [126, 804, 0.8], [880, 780, 0.9]], C.bone, 12)}
      ${caption(code, "MATTE VINYL · 9 × 7 CM", "PINK FLOYD THE WALL STICKER — UNOFFICIAL FAN-MADE TRIBUTE", C.acid)}`);
  }
  return artFile(`${stage(true)}
    <circle cx="500" cy="460" r="392" fill="none" stroke="url(#holo)" stroke-width="3" opacity="0.36" stroke-dasharray="4 12"/>
    ${wallSticker({ holo: true })}
    ${sparkles([[118, 236, 1.1], [888, 288, 0.9], [126, 804, 0.8], [880, 780, 0.9]], C.bone, 12)}
    ${caption(code, "HOLOGRAPHIC LAMINATE · 9 × 7 CM", "PINK FLOYD THE WALL STICKER — UNOFFICIAL FAN-MADE TRIBUTE", C.lilac)}`);
}

/* ───────────────────────── exported builders ───────────────────────── */

const psychedelic = makeCollageArt({
  file: "pink-floyd-psychedelic.jpg",
  code: "SN-BST-002",
  label: "MATTE VINYL · 9 × 11 CM",
  captionRight: "PINK FLOYD PSYCHEDELIC COLLAGE STICKER — UNOFFICIAL FAN-MADE TRIBUTE",
  frame: { x: 208, y: 104, w: 584, h: 700, r: 30 },
  rot: -4
});

const darkCollage = makeCollageArt({
  file: "pink-floyd-dark-collage.jpg",
  code: "SN-BST-004",
  label: "MATTE VINYL · 8 × 11 CM",
  captionRight: "PINK FLOYD DARK COLLAGE STICKER — UNOFFICIAL FAN-MADE TRIBUTE",
  frame: { x: 190, y: 96, w: 620, h: 720, r: 30 },
  rot: 3
});

const zine = makeCollageArt({
  file: "pink-floyd-zine-bw.jpg",
  code: "SN-BST-005",
  label: "MATTE VINYL · 8 × 11 CM",
  captionRight: "PINK FLOYD ZINE WALL STICKER — UNOFFICIAL FAN-MADE TRIBUTE",
  frame: { x: 208, y: 104, w: 584, h: 700, r: 18 },
  rot: -3
});

const street = makeCollageArt({
  file: "pink-floyd-street.jpg",
  code: "SN-BST-006",
  label: "MATTE VINYL · 8 × 11 CM",
  captionRight: "PINK FLOYD LONDON STREET STICKER — UNOFFICIAL FAN-MADE TRIBUTE",
  frame: { x: 222, y: 96, w: 556, h: 716, r: 20 },
  rot: 3
});

function holoLabelOverlay(text1, text2, text3) {
  return `<g transform="rotate(-7 168 700)">
    <rect x="50" y="628" width="236" height="118" fill="${C.ink}" stroke="${C.lilac}" stroke-width="2"/>
    <text x="68" y="658" font-family="${F.mono}" font-weight="700" font-size="16" fill="${C.lilac}" letter-spacing="3">${text1}</text>
    <text x="68" y="686" font-family="${F.mono}" font-size="13" fill="${C.bone}" letter-spacing="2">${text2}</text>
    <text x="68" y="712" font-family="${F.mono}" font-size="13" fill="${C.bone}" letter-spacing="2">${text3}</text>
  </g>`;
}

// Wrap collage builders so holo editions mention the foil and swap the caption accent.
function withHolo(fn, baseLabel) {
  return (holo) => {
    const svg = fn(holo);
    if (!holo) return svg;
    return svg
      .replace(`MATTE VINYL`, `HOLOGRAPHIC LAMINATE`)
      .replace(`fill="${C.acid}" letter-spacing="3">SN-`, `fill="${C.lilac}" letter-spacing="3">SN-`);
  };
}

export const bandStickerArt = {
  "pink-floyd-prism-sticker": prismStickerArt,
  "pink-floyd-psychedelic-sticker": withHolo(psychedelic, "PSYCHEDELIC"),
  "pink-floyd-wall-sticker": wallStickerArt,
  "pink-floyd-dark-collage-sticker": withHolo(darkCollage, "DARK COLLAGE"),
  "pink-floyd-zine-sticker": withHolo(zine, "ZINE WALL"),
  "pink-floyd-street-sticker": withHolo(street, "LONDON STREET")
};

export const BAND_STICKER_SLUGS = Object.keys(bandStickerArt);
