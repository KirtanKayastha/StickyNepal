// Physical wallpapers — large-format peel-and-stick wall murals for cafés, studios and bedrooms.
// Each product gets two SVG mockups: a café wall scene (main) and a flat two-panel set (alt).
import {
  C, F, artFile, stageDark, grain, star, sparkles, burst, rays, orbit, barcode, flower,
  eyeArt, triangleEye, text, cornerMarks, nextId, rand
} from "../art-lib.mjs";

const W = 1000, H = 1200;
const MW = 860, MH = 760; // mural artwork block (also the source for the two-panel flat view)

/* ───────────────────────── 1 · PURPLE DIMENSION ───────────────────────── */

function artPurpleDimension() {
  const id = nextId("pd");
  const w = MW, h = MH, cx = 570, cy = 300, R = 194;
  const R2 = rand(55);
  let stars = "";
  for (let i = 0; i < 95; i++) {
    const x = R2() * w, y = R2() * h, r = 1 + R2() * 2.4;
    stars += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${R2() > 0.85 ? C.acid : C.bone}" opacity="${(0.25 + R2() * 0.6).toFixed(2)}"/>`;
  }
  const horizonY = 568;
  return `<defs>
      <radialGradient id="${id}bg" cx="66%" cy="42%" r="82%">
        <stop offset="0" stop-color="#3E2060"/><stop offset="0.45" stop-color="#1A0E2A"/><stop offset="1" stop-color="#060409"/>
      </radialGradient>
      <radialGradient id="${id}orb" cx="36%" cy="30%" r="78%">
        <stop offset="0" stop-color="#E4CCFF"/><stop offset="0.2" stop-color="${C.violet}"/><stop offset="0.55" stop-color="#4B2C74"/><stop offset="0.86" stop-color="#1D0E31"/><stop offset="1" stop-color="#0A0612"/>
      </radialGradient>
      <radialGradient id="${id}halo" cx="50%" cy="50%" r="50%">
        <stop offset="0.5" stop-color="${C.violet}" stop-opacity="0"/><stop offset="0.78" stop-color="${C.violet}" stop-opacity="0.38"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#170C26"/><stop offset="1" stop-color="#050308"/></linearGradient>
      <linearGradient id="${id}ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bone}"/><stop offset="0.5" stop-color="${C.violet}"/><stop offset="1" stop-color="${C.acid}"/></linearGradient>
      <clipPath id="${id}front"><rect x="${cx - R * 2}" y="${cy}" width="${R * 4}" height="${R}"/></clipPath>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#${id}bg)"/>
    ${stars}
    <rect width="${w}" height="${h}" fill="url(#dots-bone)" opacity="0.05"/>
    <circle cx="${cx}" cy="${cy}" r="${R + 330}" fill="url(#${id}halo)"/>
    ${[1.34, 1.58, 1.9].map((m, i) => `<circle cx="${cx}" cy="${cy}" r="${(R * m).toFixed(0)}" fill="none" stroke="${i % 2 ? C.lilac : C.violet}" stroke-width="${i === 0 ? 3 : 1.6}" opacity="${0.42 - i * 0.08}" ${i === 1 ? 'stroke-dasharray="4 16"' : ""}/>`).join("")}
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}orb)"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#dots-bone)" opacity="0.14"/>
    <path d="M ${cx - R * 0.88} ${cy - R * 0.12} Q ${cx - R * 0.1} ${cy - R * 0.5} ${cx + R * 0.84} ${cy - R * 0.2}" fill="none" stroke="${C.bone}" stroke-width="2" opacity="0.35"/>
    <path d="M ${cx - R * 0.76} ${cy + R * 0.36} Q ${cx} ${cy + R * 0.2} ${cx + R * 0.82} ${cy + R * 0.3}" fill="none" stroke="${C.lilac}" stroke-width="${R * 0.045}" opacity="0.25"/>
    <path d="M ${cx - R * 0.52} ${cy - R * 0.46} Q ${cx - R * 0.2} ${cy - R * 0.68} ${cx + R * 0.18} ${cy - R * 0.62}" fill="none" stroke="${C.bone}" stroke-width="9" opacity="0.35" stroke-linecap="round"/>
    <g transform="rotate(-22 ${cx} ${cy})">
      <ellipse cx="${cx}" cy="${cy}" rx="${R * 1.62}" ry="${R * 0.42}" fill="none" stroke="url(#${id}ring)" stroke-width="6" opacity="0.86"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${R * 1.84}" ry="${R * 0.54}" fill="none" stroke="${C.lilac}" stroke-width="1.8" opacity="0.5" stroke-dasharray="3 14"/>
      <g clip-path="url(#${id}front)">
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#${id}orb)"/>
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#dots-bone)" opacity="0.14"/>
        <ellipse cx="${cx}" cy="${cy}" rx="${R * 1.62}" ry="${R * 0.42}" fill="none" stroke="url(#${id}ring)" stroke-width="6" opacity="0.9"/>
      </g>
    </g>
    <circle cx="${cx}" cy="${cy}" r="${R * 0.075}" fill="${C.acid}"/>
    ${star(170, 170, 24, 6, 4, C.acid)}${star(350, 110, 17, 4, 4, C.bone)}${star(740, 520, 15, 4, 4, C.lilac)}
    <path d="M 0 ${horizonY} Q ${w * 0.28} ${horizonY - 72} ${w * 0.55} ${horizonY + 10} T ${w} ${horizonY - 26} V ${h} H 0 Z" fill="url(#${id}land)"/>
    <path d="M 0 ${horizonY} Q ${w * 0.28} ${horizonY - 72} ${w * 0.55} ${horizonY + 10} T ${w} ${horizonY - 26}" fill="none" stroke="${C.lilac}" stroke-width="2" opacity="0.55"/>
    ${Array.from({ length: 6 }).map((_, i) => `<path d="M 0 ${horizonY + 30 + i * 24} Q ${w * 0.3} ${horizonY - 44 + i * 24} ${w * 0.56} ${horizonY + 36 + i * 24} T ${w} ${horizonY + i * 24}" fill="none" stroke="${C.violet}" stroke-width="1.5" opacity="${0.32 - i * 0.04}"/>`).join("")}
    ${text(40, 74, "PURPLE DIMENSION", `font-family="${F.display}" font-size="62" fill="${C.bone}" letter-spacing="4"`)}
    ${text(44, 104, "ANOTHER DIMENSION, INSTALLED IN AN AFTERNOON", `font-family="${F.mono}" font-weight="700" font-size="16" fill="${C.acid}" letter-spacing="4"`)}
  `;
}

/* ───────────────────────── 2 · GLITCH ARCADE ───────────────────────── */

function artGlitchArcade() {
  const id = nextId("ga");
  const R = rand(771);
  const w = MW, h = MH;
  const cx = w / 2 - 20, cy = 356, ew = 480;
  let slices = "";
  for (let i = 0; i < 16; i++) {
    const sy = cy - 118 + R() * 236;
    const sh = 3 + R() * 14;
    const dx = (R() - 0.5) * 170;
    const col = [C.acid, C.violet, C.lilac, C.bone][i % 4];
    slices += `<rect x="${(cx - ew / 2).toFixed(0)}" y="${sy.toFixed(0)}" width="${ew}" height="${sh.toFixed(0)}" fill="${col}" opacity="${(0.28 + R() * 0.5).toFixed(2)}" transform="translate(${dx.toFixed(0)} 0)"/>`;
  }
  let pixels = "";
  for (let i = 0; i < 24; i++) {
    const px = R() * w, py = R() * h, s = 10 + Math.floor(R() * 5) * 10;
    pixels += `<rect x="${(px - (px % 10)).toFixed(0)}" y="${(py - (py % 10)).toFixed(0)}" width="${s}" height="${s}" fill="${[C.acid, C.violet, C.deep, C.bone][i % 4]}" opacity="${(0.22 + R() * 0.6).toFixed(2)}"/>`;
  }
  let dots = "";
  for (let i = 0; i < 12; i++) {
    dots += `<rect x="${(R() * w).toFixed(0)}" y="${(R() * h).toFixed(0)}" width="${(40 + R() * 90).toFixed(0)}" height="${(40 + R() * 90).toFixed(0)}" fill="url(#dots-acid)" opacity="${(0.18 + R() * 0.4).toFixed(2)}"/>`;
  }
  return `<defs>
      <radialGradient id="${id}bg" cx="48%" cy="47%" r="76%"><stop offset="0" stop-color="#1D1428"/><stop offset="0.55" stop-color="#0C0A0F"/><stop offset="1" stop-color="#050505"/></radialGradient>
      <linearGradient id="${id}ac" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.acid}"/><stop offset="1" stop-color="#4E8F00"/></linearGradient>
      <linearGradient id="${id}vi" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.lilac}"/><stop offset="1" stop-color="${C.violet}"/></linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#${id}bg)"/>
    <rect width="${w}" height="${h}" fill="url(#dots-bone)" opacity="0.07"/>
    ${dots}
    <g transform="rotate(-8 170 120)">
      <rect x="-40" y="58" width="440" height="112" fill="url(#${id}ac)"/>
      <rect x="-40" y="58" width="440" height="112" fill="url(#dots-ink)" opacity="0.25"/>
      ${text(30, 146, "GLITCH", `font-family="${F.display}" font-size="96" fill="${C.ink}" letter-spacing="4"`)}
    </g>
    <g transform="rotate(-7 660 640)">
      <rect x="470" y="572" width="440" height="116" fill="url(#${id}vi)"/>
      ${text(848, 662, "ARCADE", `text-anchor="end" font-family="${F.display}" font-size="98" fill="${C.bone}" letter-spacing="5"`)}
    </g>
    <g transform="translate(${cx} ${cy})">
      <circle cx="0" cy="0" r="${ew * 0.53}" fill="none" stroke="${C.violet}" stroke-width="2" opacity="0.6" stroke-dasharray="2 12"/>
      ${rays(0, 0, ew * 0.42, ew * 0.68, 44, C.acid, 0, 'opacity="0.28"')}
      ${eyeArt(0, 0, ew, { sclera: C.bone, shade: C.ash, iris: C.acid, irisMid: "#5F9120", irisDark: C.deep, pupil: C.ink, accent: C.violet, lid: C.ink, strokeScale: 0.85 })}
    </g>
    ${slices}
    <rect x="${cx - ew / 2 - 14}" y="${cy - 5}" width="${ew + 28}" height="10" fill="${C.ink}"/>
    <rect x="${cx - ew / 2 - 14}" y="${cy - 22}" width="${ew * 0.46}" height="5" fill="${C.acid}"/>
    <rect x="${cx + 26}" y="${cy + 28}" width="${ew * 0.5}" height="5" fill="${C.lilac}"/>
    <g transform="translate(62 588) rotate(-6)">
      <rect width="122" height="122" fill="url(#check-acid)" stroke="${C.ink}" stroke-width="4"/>
    </g>
    ${pixels}
    <g transform="translate(820 62) rotate(90)">${barcode(0, 0, 180, 38, C.bone, 17)}</g>
    ${text(46, 502, "GLITCH ARCADE — NO SIGNAL, ALL VIBE", `font-family="${F.mono}" font-weight="700" font-size="16" fill="${C.acid}" letter-spacing="4" opacity="0.85"`)}
    ${star(760, 250, 22, 5, 4, C.bone)}${star(210, 540, 16, 4, 4, C.acid)}
  `;
}

/* ───────────────────────── 3 · THIRD EYE TEMPLE ───────────────────────── */

function artThirdEyeTemple() {
  const id = nextId("te");
  const w = MW, h = MH, cx = 430, cy = 452, s = 268;
  const R = rand(333);
  let stars = "";
  for (let i = 0; i < 80; i++) {
    const x = R() * w, y = R() * h, r = 1 + R() * 2.4;
    stars += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${R() > 0.8 ? C.acid : C.bone}" opacity="${(0.2 + R() * 0.6).toFixed(2)}"/>`;
  }
  return `<defs>
      <radialGradient id="${id}bg" cx="50%" cy="58%" r="74%">
        <stop offset="0" stop-color="#522F80"/><stop offset="0.45" stop-color="#1C102E"/><stop offset="1" stop-color="#07050B"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#${id}bg)"/>
    ${stars}
    ${orbit(cx, cy, s * 1.92, s * 1.92, 0, C.lilac, 1.6, 'opacity="0.32"')}
    ${orbit(cx, cy, s * 1.7, s * 1.7, 0, C.lilac, 1.4, 'opacity="0.42" stroke-dasharray="2 12"')}
    ${orbit(cx, cy, s * 2, s * 0.66, -24, C.violet, 3.2, 'opacity="0.8"')}
    ${orbit(cx, cy, s * 2, s * 0.66, 24, C.violet, 3.2, 'opacity="0.8"')}
    ${rays(cx, cy, s * 0.96, s * 2, 44, C.lilac, 0, 'opacity="0.17"')}
    ${flower(cx, cy, s * 1.66, 12, "none", C.violet, 3, 15)}
    ${flower(cx, cy, s * 1.4, 12, "none", C.deep, 12, 15)}
    ${sparkles([[90, 260, 1.4], [790, 256, 1.1], [120, 620, 1.0], [760, 640, 1.3]], C.bone, 16)}
    ${triangleEye(cx, cy, s, { stroke: C.lilac, sw: 20, eyeW: s * 1.2, accent: C.acid, sclera: C.bone, iris: C.lilac, glow: true, lashes: true })}
    ${burst(cx, cy, s * 0.14, s * 0.2, 16, C.acid, 0, 'opacity="0.9"')}
    <rect x="${cx - 26}" y="${cy}" width="52" height="52" fill="${C.ink}" transform="rotate(45 ${cx} ${cy})"/>
    ${star(cx, cy, 24, 6, 4, C.acid)}
    <rect x="236" y="42" width="388" height="70" fill="${C.ink}" opacity="0.82"/>
    ${text(cx, 94, "THE THIRD EYE", `text-anchor="middle" font-family="${F.display}" font-size="60" fill="${C.bone}" letter-spacing="6"`)}
    ${text(cx, 156, "SEE WHAT THEY CAN'T", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="19" fill="${C.acid}" letter-spacing="8"`)}
    ${text(40, 726, "STICKYNEPAL — TEMPLE SERIES / SN-WP-003", `font-family="${F.mono}" font-size="16" fill="${C.lilac}" letter-spacing="4" opacity="0.75"`)}
  `;
}

/* ───────────────────────── 4 · MIDNIGHT GEOMETRY ───────────────────────── */

function artMidnightGeometry() {
  const id = nextId("mg");
  const R = rand(818);
  const w = MW, h = MH;
  let dots = "";
  for (let i = 0; i < 8; i++) {
    dots += `<circle cx="${(90 + R() * (w - 180)).toFixed(0)}" cy="${(70 + R() * (h - 140)).toFixed(0)}" r="${(2 + R() * 4).toFixed(1)}" fill="${R() > 0.5 ? C.lilac : C.acid}" opacity="0.8"/>`;
  }
  return `<defs>
      <linearGradient id="${id}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#090A1A"/><stop offset="0.5" stop-color="#0D0B1C"/><stop offset="1" stop-color="#05050A"/></linearGradient>
      <radialGradient id="${id}glow" cx="62%" cy="46%" r="58%"><stop offset="0" stop-color="#49305F" stop-opacity="0.7"/><stop offset="1" stop-color="#49305F" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#${id}bg)"/>
    <rect width="${w}" height="${h}" fill="url(#${id}glow)"/>
    <rect width="${w}" height="${h}" fill="url(#dots-bone)" opacity="0.06"/>
    <rect x="36" y="36" width="${w - 72}" height="${h - 72}" fill="none" stroke="${C.lilac}" stroke-width="1.6" opacity="0.35"/>
    <circle cx="560" cy="330" r="228" fill="none" stroke="${C.violet}" stroke-width="2.6" opacity="0.85"/>
    <circle cx="560" cy="330" r="176" fill="none" stroke="${C.lilac}" stroke-width="1.6" opacity="0.6"/>
    <path d="M 332 330 A 228 228 0 0 1 560 102 V 330 Z" fill="${C.violet}" opacity="0.3"/>
    <path d="M 560 102 A 228 228 0 0 1 788 330 H 560 Z" fill="url(#dots-bone)" opacity="0.55"/>
    <path d="M 350 560 A 250 250 0 0 0 760 570" fill="none" stroke="${C.acid}" stroke-width="3.2" opacity="0.9"/>
    <rect x="92" y="120" width="190" height="486" fill="none" stroke="${C.lilac}" stroke-width="1.6" opacity="0.6"/>
    <rect x="92" y="120" width="190" height="486" fill="url(#dots-bone)" opacity="0.09"/>
    <path d="M 282 120 L 92 606" stroke="${C.lilac}" stroke-width="1.4" opacity="0.5"/>
    <path d="M 92 120 L 282 606" stroke="${C.lilac}" stroke-width="1.4" opacity="0.5"/>
    <circle cx="188" cy="332" r="80" fill="${C.acid}"/>
    <circle cx="216" cy="306" r="68" fill="#08070D"/>
    <circle cx="760" cy="150" r="34" fill="none" stroke="${C.bone}" stroke-width="2.5"/>
    <circle cx="800" cy="150" r="34" fill="${C.bone}" opacity="0.9"/>
    <circle cx="716" cy="596" r="62" fill="${C.violet}" opacity="0.88"/>
    <circle cx="716" cy="596" r="88" fill="none" stroke="${C.lilac}" stroke-width="1.6" opacity="0.55" stroke-dasharray="2 10"/>
    <path d="M 96 668 H 764 M 96 640 H 764 M 96 696 H 764" stroke="${C.lilac}" stroke-width="1.2" opacity="0.28"/>
    ${dots}
    ${sparkles([[330, 92, 1.2], [782, 430, 0.9], [430, 640, 0.8], [836, 690, 1.0], [60, 84, 0.8]], C.bone, 14)}
    ${text(44, 728, "MIDNIGHT GEOMETRY", `font-family="${F.display}" font-size="50" fill="${C.bone}" letter-spacing="4"`)}
    ${text(816, 728, "SN-WP-004 / QUIET, BUT LOUD", `text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="15" fill="${C.lilac}" letter-spacing="3" opacity="0.8"`)}
  `;
}

/* ───────────────────────── scenes ───────────────────────── */

const WALL = { x: 70, y: 112, w: MW, h: MH };

function muralFlat(art, { glow = C.violet, code = "SN-WP-001", label = "2 × 4 FT PEEL & STICK PANELS" } = {}) {
  const a = nextId("pa"), b = nextId("pb");
  return artFile(`${stageDark(W, H, { glow, cx: 500, cy: 560, r: 780, tone: "#131214" })}
    <defs>
      <clipPath id="${a}"><rect x="90" y="200" width="380" height="760"/></clipPath>
      <clipPath id="${b}"><rect x="530" y="200" width="380" height="760"/></clipPath>
      <linearGradient id="${code.replace(/[^a-z0-9]/gi, "")}peel" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#F2ECDF"/><stop offset="0.5" stop-color="#B8B0A0"/><stop offset="1" stop-color="#6E695F"/></linearGradient>
    </defs>
    ${cornerMarks(W, H, 36, C.bone, 0.28)}
    <g transform="rotate(-2.2 500 580)" filter="url(#shadow)">
      <g clip-path="url(#${a})"><g transform="translate(90 200)">${art}</g></g>
      <g clip-path="url(#${b})"><g transform="translate(50 200)">${art}</g></g>
      <rect x="90" y="200" width="380" height="760" fill="none" stroke="${C.bone}" stroke-width="2" opacity="0.4"/>
      <rect x="530" y="200" width="380" height="760" fill="none" stroke="${C.bone}" stroke-width="2" opacity="0.4"/>
      <path d="M 910 892 L 910 960 L 842 960 Z" fill="url(#${code.replace(/[^a-z0-9]/gi, "")}peel)"/>
      <path d="M 842 960 L 910 892" fill="none" stroke="#000" stroke-width="2" opacity="0.3"/>
    </g>
    ${text(58, 92, "PEEL. STICK. SMOOTH.", `font-family="${F.display}" font-size="58" fill="${C.bone}" letter-spacing="4"`)}
    ${text(942, 92, "TOOLS NEEDED: NONE", `text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="17" fill="${C.acid}" letter-spacing="4"`)}
    ${text(58, 1136, code, `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 1136, label, `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${grain(W, H, 0.16)}
  `, { w: W, h: H });
}

/** A café / studio wall with the mural installed, pendant lamps, a table with coffee and a plant. */
function cafeScene(art, { glow = C.violet, code = "SN-WP-001", label = "PEEL & STICK · 2 × 4 FT PANELS" } = {}) {
  const id = nextId("scn");
  let floorLines = "";
  for (let i = -5; i <= 5; i++) {
    floorLines += `<line x1="${500 + i * 62}" y1="918" x2="${500 + i * 190}" y2="${H}" stroke="${C.bone}" stroke-width="1.2" opacity="0.07"/>`;
  }
  return artFile(`${stageDark(W, H, { glow, cx: 500, cy: 520, r: 780, tone: "#111013" })}
    <defs>
      <linearGradient id="${id}wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#242126"/><stop offset="0.5" stop-color="#18161B"/><stop offset="1" stop-color="#0F0E11"/></linearGradient>
      <linearGradient id="${id}floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1B1510"/><stop offset="1" stop-color="#070606"/></linearGradient>
      <radialGradient id="${id}lamp" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFEDBE" stop-opacity="0.55"/><stop offset="0.4" stop-color="${C.acid}" stop-opacity="0.12"/><stop offset="1" stop-color="${C.acid}" stop-opacity="0"/></radialGradient>
      <clipPath id="${id}mural"><rect x="${WALL.x}" y="${WALL.y}" width="${WALL.w}" height="${WALL.h}"/></clipPath>
      <linearGradient id="${id}shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="0.16" stop-color="#000" stop-opacity="0"/><stop offset="0.86" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.4"/></linearGradient>
    </defs>
    <!-- ceiling + wall -->
    <rect x="0" y="0" width="${W}" height="110" fill="#0A090B"/>
    <rect x="0" y="110" width="${W}" height="790" fill="url(#${id}wall)"/>
    ${[150, 300, 700, 850].map((x) => `<line x1="${x}" y1="110" x2="${x}" y2="900" stroke="#000" stroke-width="2" opacity="0.22"/>`).join("")}
    <line x1="0" y1="110" x2="${W}" y2="110" stroke="#000" stroke-width="3" opacity="0.45"/>
    <!-- the mural, installed -->
    <g clip-path="url(#${id}mural)">
      <g transform="translate(${WALL.x} ${WALL.y})">${art}</g>
    </g>
    <rect x="${WALL.x - 2}" y="${WALL.y - 2}" width="${WALL.w + 4}" height="${WALL.h + 4}" fill="none" stroke="#000" stroke-width="4" opacity="0.55"/>
    <rect x="${WALL.x}" y="${WALL.y}" width="${WALL.w}" height="${WALL.h}" fill="none" stroke="${C.bone}" stroke-width="1.5" opacity="0.18"/>
    <!-- lamps -->
    <circle cx="168" cy="330" r="250" fill="url(#${id}lamp)" opacity="0.65"/>
    <circle cx="842" cy="330" r="250" fill="url(#${id}lamp)" opacity="0.5"/>
    ${[
      [168, 150, 210, 26],
      [842, 150, 210, 26]
    ]
      .map(
        ([x, y0, y1, w]) => `<line x1="${x}" y1="0" x2="${x}" y2="${y0}" stroke="#0A090B" stroke-width="5"/>
          <path d="M ${x - 62} ${y1} L ${x + 62} ${y1} L ${x + 96} ${y1 + 60} L ${x - 96} ${y1 + 60} Z" fill="#1D1A19" stroke="#000" stroke-width="4"/>
          <path d="M ${x - 62} ${y1} L ${x + 62} ${y1} L ${x + 70} ${y1 + 14} L ${x - 70} ${y1 + 14} Z" fill="${C.acid}" opacity="0.55"/>
          <ellipse cx="${x}" cy="${y1 + 62}" rx="56" ry="10" fill="${C.acid}" opacity="0.85"/>
          <circle cx="${x}" cy="${y1 + 72}" r="26" fill="${C.acid}" opacity="0.16"/>`
      )
      .join("")}
    <!-- skirting + floor -->
    <rect x="0" y="900" width="${W}" height="24" fill="#1E1A18"/>
    <line x1="0" y1="900" x2="${W}" y2="900" stroke="#3A332E" stroke-width="2"/>
    <rect x="0" y="924" width="${W}" height="276" fill="url(#${id}floor)"/>
    ${floorLines}
    <!-- café table + cups -->
    <ellipse cx="236" cy="1048" rx="160" ry="26" fill="#000" opacity="0.5"/>
    <ellipse cx="236" cy="1034" rx="176" ry="32" fill="#2C241E" stroke="#4A3D32" stroke-width="3"/>
    <ellipse cx="236" cy="1028" rx="176" ry="32" fill="#3A2F26"/>
    <ellipse cx="236" cy="1028" rx="140" ry="23" fill="none" stroke="${C.bone}" stroke-width="1.2" opacity="0.18"/>
    <rect x="228" y="1056" width="16" height="102" fill="#1B1714"/>
    <ellipse cx="236" cy="1162" rx="82" ry="16" fill="#141110"/>
    <ellipse cx="176" cy="1014" rx="34" ry="9" fill="#0D0B0A"/>
    <path d="M 152 984 H 200 L 194 1010 H 158 Z" fill="${C.bone}"/>
    <path d="M 200 990 Q 218 992 214 1004 Q 210 1010 197 1007" fill="none" stroke="${C.bone}" stroke-width="5"/>
    <ellipse cx="176" cy="985" rx="24" ry="6" fill="#3B2A1E"/>
    <path d="M 166 972 Q 158 960 168 948 M 182 970 Q 176 958 186 946" fill="none" stroke="${C.bone}" stroke-width="2.4" opacity="0.45" stroke-linecap="round"/>
    <ellipse cx="302" cy="1020" rx="30" ry="8" fill="#0D0B0A"/>
    <path d="M 282 994 H 322 L 317 1016 H 287 Z" fill="${C.violet}"/>
    <path d="M 322 999 Q 338 1001 334 1011 Q 330 1016 319 1014" fill="none" stroke="${C.violet}" stroke-width="4.5"/>
    <ellipse cx="302" cy="995" rx="20" ry="5" fill="#1A1020"/>
    <!-- plant -->
    <g>
      <path d="M 800 1096 Q 770 1030 742 1004" fill="none" stroke="${C.deep}" stroke-width="5"/>
      <path d="M 812 1094 Q 828 1010 852 982" fill="none" stroke="${C.deep}" stroke-width="5"/>
      <path d="M 790 1096 Q 766 1062 730 1052" fill="none" stroke="${C.deep}" stroke-width="5"/>
      <ellipse cx="736" cy="996" rx="24" ry="64" fill="${C.violet}" transform="rotate(-30 736 996)"/>
      <ellipse cx="858" cy="974" rx="24" ry="66" fill="${C.violet}" transform="rotate(24 858 974)"/>
      <ellipse cx="724" cy="1046" rx="20" ry="52" fill="${C.deep}" transform="rotate(-58 724 1046)"/>
      <ellipse cx="866" cy="1024" rx="20" ry="56" fill="${C.lilac}" transform="rotate(40 866 1024)" opacity="0.85"/>
      <ellipse cx="806" cy="1034" rx="20" ry="62" fill="${C.violet}" transform="rotate(-6 806 1034)"/>
      <path d="M 744 1100 H 884 L 862 1170 H 766 Z" fill="#26201C" stroke="#3E342C" stroke-width="3"/>
      <rect x="736" y="1090" width="156" height="20" fill="#332A23"/>
    </g>
    <!-- labels -->
    <rect x="0" y="0" width="${W}" height="112" fill="url(#${id}shade)"/>
    ${text(48, 58, "STICKYNEPAL — WALLPAPERS", `font-family="${F.mono}" font-weight="700" font-size="18" fill="${C.acid}" letter-spacing="4"`)}
    ${text(952, 58, "CAFÉ / STUDIO / BEDROOM", `text-anchor="end" font-family="${F.mono}" font-size="17" fill="${C.bone}" letter-spacing="4" opacity="0.72"`)}
    ${text(48, 1170, code, `font-family="${F.mono}" font-size="18" fill="${C.bone}" letter-spacing="3" opacity="0.75"`)}
    ${text(952, 1170, label, `text-anchor="end" font-family="${F.mono}" font-size="18" fill="${C.bone}" letter-spacing="3" opacity="0.75"`)}
    ${grain(W, H, 0.16)}
  `, { w: W, h: H });
}

/* ───────────────────────── exports ───────────────────────── */

const DESIGNS = {
  "purple-dimension": {
    art: artPurpleDimension,
    code: "SN-WP-001",
    glow: "#7C4FB8",
    flat: "2 × 4 FT PEEL & STICK PANELS",
    scene: "PEEL & STICK · 2 × 4 FT PANELS"
  },
  "glitch-arcade": {
    art: artGlitchArcade,
    code: "SN-WP-002",
    glow: C.acid,
    flat: "2 × 4 FT PEEL & STICK PANELS",
    scene: "PEEL & STICK · 2 × 4 FT PANELS"
  },
  "third-eye-temple": {
    art: artThirdEyeTemple,
    code: "SN-WP-003",
    glow: C.violet,
    flat: "2 × 4 FT PEEL & STICK PANELS",
    scene: "PEEL & STICK · 2 × 4 FT PANELS"
  },
  "midnight-geometry": {
    art: artMidnightGeometry,
    code: "SN-WP-004",
    glow: "#6B5BD6",
    flat: "2 × 4 FT PEEL & STICK PANELS",
    scene: "PEEL & STICK · 2 × 4 FT PANELS"
  }
};

export const WALLPAPER_SLUGS = Object.keys(DESIGNS);

export function wallpaperArt(slug) {
  const d = DESIGNS[slug];
  if (!d) throw new Error(`Unknown wallpaper ${slug}`);
  const art = d.art();
  return {
    main: cafeScene(art, { glow: d.glow, code: d.code, label: d.scene }),
    alt: muralFlat(art, { glow: d.glow, code: d.code, label: d.flat })
  };
}
