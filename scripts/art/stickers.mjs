import {
  C, F, artFile, productStage, grain, star, sparkles, burst, rays, orbit, barcode, flower,
  eyeArt, triangleEye, circleText, text, cornerMarks, nextId, rand
} from "../art-lib.mjs";

/* ───────────────────────── 01 · THIRD EYE ───────────────────────── */

function thirdEyeSticker({ holo = false } = {}) {
  const id = nextId("te");
  return `<g>
    <rect x="146" y="138" width="716" height="716" rx="62" fill="${holo ? "url(#holo)" : C.bone}" stroke="${C.ink}" stroke-width="5"/>
    <rect x="170" y="162" width="668" height="668" rx="46" fill="#0D0718"/>
    <clipPath id="${id}"><rect x="170" y="162" width="668" height="668" rx="46"/></clipPath>
    <g clip-path="url(#${id})">
      <radialGradient id="${id}g" cx="50%" cy="46%" r="55%">
        <stop offset="0" stop-color="${C.violet}" stop-opacity="0.65"/>
        <stop offset="0.55" stop-color="${C.deep}" stop-opacity="0.45"/>
        <stop offset="1" stop-color="#0D0718" stop-opacity="0"/>
      </radialGradient>
      <rect x="170" y="162" width="668" height="668" fill="url(#${id}g)"/>
      ${rays(506, 492, 60, 420, 28, C.lilac, 3, 'opacity="0.16"')}
      ${orbit(506, 492, 318, 118, -28, C.lilac, 2.4, 'opacity="0.65"')}
      ${orbit(506, 492, 288, 288, 0, C.bone, 1.6, 'opacity="0.32" stroke-dasharray="3 9"')}
      ${orbit(506, 492, 238, 238, 0, C.lilac, 1.4, 'opacity="0.45"')}
      ${flower(506, 480, 300, 10, "none", C.violet, 3.2, 18)}
      ${flower(506, 480, 250, 10, "none", C.deep, 8, 18)}
      ${star(506, 184, 18, 4, 4, C.acid)}
      ${star(232, 268, 14, 3, 4, C.bone, 0)}
      ${star(790, 290, 22, 5, 4, C.lilac, 0)}
      ${star(244, 722, 13, 3, 4, C.lilac, 0)}
      ${star(792, 720, 16, 4, 4, C.acid, 0)}
      <text x="506" y="242" text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="34" letter-spacing="14" fill="${C.bone}">THIRD EYE</text>
      ${triangleEye(506, 512, 340, { stroke: C.lilac, sw: 17, eyeW: 392, accent: C.acid, sclera: C.bone, iris: C.lilac, glow: true })}
      ${text(506, 792, "STICKYNEPAL  ·  KATHMANDU  ·  No. 001", `text-anchor="middle" font-family="${F.mono}" font-size="21" letter-spacing="3" fill="${C.lilac}"`)}
      ${holo ? `<rect x="170" y="162" width="668" height="668" fill="url(#holo)" opacity="0.16"/>` : ""}
      <path d="M 180 190 L 420 165 L 260 420 Z" fill="${C.bone}" opacity="0.07"/>
    </g>
    <rect x="170" y="162" width="668" height="668" rx="46" fill="none" stroke="${holo ? C.acid : C.violet}" stroke-width="2.5" opacity="0.8"/>
  </g>`;
}

export function thirdEyeArt() {
  const main = artFile(`${productStage("dark", { glow: C.violet })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <ellipse cx="500" cy="862" rx="310" ry="42" fill="#000" opacity="0.65" filter="url(#glow)"/>
    <g transform="rotate(-4 500 496)" filter="url(#shadow)">${thirdEyeSticker()}</g>
    ${sparkles([[130, 250, 1.3], [872, 612, 1.1], [846, 200, 0.8], [136, 690, 0.9]], C.bone, 12)}
    ${text(58, 948, "SN-STK-001", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 948, "Ø 8 CM / DIE-CUT", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("violet")}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.3)}
    <g transform="translate(-145 -110) scale(0.86) rotate(-8 500 500)" filter="url(#shadow)">${thirdEyeSticker({ holo: true })}</g>
    <g transform="translate(420 390) scale(0.56) rotate(9 500 500)" filter="url(#shadow)">${thirdEyeSticker()}</g>
    <g transform="translate(80 830)">
      <line x1="0" y1="0" x2="330" y2="0" stroke="${C.bone}" stroke-width="2"/>
      <line x1="0" y1="-9" x2="0" y2="9" stroke="${C.bone}" stroke-width="2"/>
      <line x1="330" y1="-9" x2="330" y2="9" stroke="${C.bone}" stroke-width="2"/>
      ${text(165, -16, "3.2 IN / 8 CM", `text-anchor="middle" font-family="${F.mono}" font-size="20" fill="${C.bone}" letter-spacing="3"`)}
    </g>
    ${text(930, 930, "HOLOGRAPHIC EDITION", `text-anchor="end" font-family="${F.mono}" font-size="20" fill="${C.acid}" letter-spacing="3"`)}
  `);
  return { main, alt };
}

/* ───────────────────────── 02 · TOTAL CHAOS ───────────────────────── */

function totalChaosSticker({ holo = false } = {}) {
  const id = nextId("tc");
  const R = rand(88);
  let scratches = "";
  for (let i = 0; i < 26; i++) {
    const x = 170 + R() * 660;
    const y = 170 + R() * 640;
    scratches += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x + 20 + R() * 70).toFixed(0)}" y2="${(y + (R() - 0.5) * 16).toFixed(0)}" stroke="${C.ink}" stroke-width="${(1 + R() * 2).toFixed(1)}" opacity="0.25"/>`;
  }
  return `<g>
    <rect x="128" y="140" width="744" height="704" rx="22" fill="${holo ? "url(#holo)" : C.bone}" stroke="${C.ink}" stroke-width="5"/>
    <rect x="152" y="164" width="696" height="656" rx="10" fill="${C.paper}"/>
    <clipPath id="${id}"><rect x="152" y="164" width="696" height="656" rx="10"/></clipPath>
    <g clip-path="url(#${id})">
      <rect x="152" y="164" width="696" height="656" fill="${C.paper}"/>
      <rect x="152" y="164" width="696" height="656" fill="url(#dots-ink)" opacity="0.22"/>
      <rect x="152" y="164" width="696" height="56" fill="${C.ink}"/>
      ${text(170, 201, "STICKYNEPAL / HEAVY DUTY VINYL / NO. 002", `font-family="${F.mono}" font-size="20" fill="${C.bone}" letter-spacing="2"`)}
      <circle cx="790" cy="300" r="122" fill="${C.violet}"/>
      <circle cx="790" cy="300" r="96" fill="${C.ink}"/>
      ${burst(790, 300, 70, 88, 18, C.ink)}
      <circle cx="790" cy="300" r="52" fill="${C.paper}"/>
      ${eyeArt(790, 300, 96, { sclera: C.paper, shade: C.ash, iris: C.ink, irisMid: C.ink, irisDark: C.ink, pupil: C.violet, accent: C.acid, lid: C.ink, strokeScale: 2.2, lashes: false })}
      <path d="M 300 232 L 332 306 L 292 304 L 346 398 L 268 314 L 314 314 L 274 238 Z" fill="${C.acid}" stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"/>
      <g transform="rotate(-2 500 480)">
        <text x="500" y="462" text-anchor="middle" font-family="${F.display}" font-size="222" fill="${C.ink}" letter-spacing="-4">TOTAL</text>
        <rect x="152" y="486" width="696" height="186" fill="${C.ink}"/>
        <rect x="152" y="476" width="696" height="174" fill="${C.ink}"/>
        <text x="500" y="624" text-anchor="middle" font-family="${F.display}" font-size="212" fill="${C.bone}" letter-spacing="2">CHAOS</text>
        <text x="500" y="624" text-anchor="middle" font-family="${F.display}" font-size="212" fill="none" stroke="${C.acid}" stroke-width="2.5" letter-spacing="2" opacity="0.7">CHAOS</text>
      </g>
      <rect x="152" y="704" width="696" height="116" fill="${C.bone}"/>
      <rect x="152" y="704" width="250" height="116" fill="${C.violet}"/>
      ${text(277, 752, "NO GODS.", `text-anchor="middle" font-family="${F.display}" font-size="34" fill="${C.bone}" letter-spacing="2"`)}
      ${text(277, 794, "NO REFUNDS.", `text-anchor="middle" font-family="${F.display}" font-size="34" fill="${C.bone}" letter-spacing="2"`)}
      ${eyeArt(500, 760, 150, { sclera: C.paper, shade: C.ash, iris: C.violet, irisMid: C.deep, irisDark: C.ink, pupil: C.ink, accent: C.acid, lid: C.ink, strokeScale: 1.4, lashes: true })}
      ${barcode(664, 726, 158, 46, C.ink, 31)}
      ${text(743, 798, "SN-002 / KTM", `text-anchor="middle" font-family="${F.mono}" font-size="18" fill="${C.ink}" letter-spacing="2"`)}
      ${scratches}
      ${holo ? `<rect x="152" y="164" width="696" height="656" fill="url(#holo)" opacity="0.14"/>` : ""}
    </g>
    <rect x="152" y="164" width="696" height="656" rx="10" fill="none" stroke="${C.ink}" stroke-width="3"/>
  </g>`;
}

export function totalChaosArt() {
  const main = artFile(`${productStage("dark", { glow: C.violet, cx: 420, cy: 400 })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <g transform="rotate(2.5 500 500)" filter="url(#shadow)">${totalChaosSticker()}</g>
    ${sparkles([[118, 210, 1.2], [886, 730, 1.3], [896, 192, 0.8]], C.acid, 12)}
    ${text(58, 948, "SN-STK-002", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 948, "10 × 9 CM / VINYL", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("paper", { tone: "#C9BEA9" })}
    <rect x="0" y="0" width="1000" height="1000" fill="url(#dots-ink)" opacity="0.2"/>
    ${cornerMarks(1000, 1000, 38, C.ink, 0.35)}
    <g transform="translate(-60 -95) scale(0.8) rotate(-7 500 500)" filter="url(#shadow)">${totalChaosSticker()}</g>
    <g transform="translate(482 530) scale(0.47) rotate(11 500 500)" filter="url(#shadow)">${totalChaosSticker({ holo: true })}</g>
    <rect x="60" y="854" width="420" height="74" fill="${C.ink}"/>
    ${text(82, 902, "STICK IT. WEAR IT. LIVE IT.", `font-family="${F.cond}" font-weight="700" font-size="34" fill="${C.bone}" letter-spacing="2"`)}
    ${text(930, 904, "MATTE + HOLO", `text-anchor="end" font-family="${F.mono}" font-size="20" fill="${C.ink}" letter-spacing="3"`)}
  `);
  return { main, alt };
}

/* ───────────────────────── 03 · LOST IN SPACE ───────────────────────── */

function lostInSpaceSticker({ holo = false } = {}) {
  const id = nextId("lis");
  const R = rand(303);
  let stars = "";
  for (let i = 0; i < 42; i++) {
    const x = 180 + R() * 640;
    const y = 190 + R() * 610;
    const r = 1 + R() * 3;
    stars += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="${R() > 0.75 ? C.acid : C.bone}" opacity="${(0.35 + R() * 0.6).toFixed(2)}"/>`;
  }
  return `<g>
    <rect x="140" y="146" width="720" height="708" rx="74" fill="${holo ? "url(#holo)" : C.bone}" stroke="${C.ink}" stroke-width="5"/>
    <rect x="164" y="170" width="672" height="660" rx="58" fill="#080B1B"/>
    <clipPath id="${id}"><rect x="164" y="170" width="672" height="660" rx="58"/></clipPath>
    <g clip-path="url(#${id})">
      <radialGradient id="${id}g" cx="50%" cy="48%" r="62%"><stop offset="0" stop-color="#2A2466"/><stop offset="0.55" stop-color="#0E1032"/><stop offset="1" stop-color="#05060F"/></radialGradient>
      <rect x="164" y="170" width="672" height="660" fill="url(#${id}g)"/>
      ${stars}
      <path d="M 164 176 Q 300 250 410 176" fill="none" stroke="${C.lilac}" stroke-width="2" opacity="0.35"/>
      <!-- ring back -->
      <g transform="rotate(-22 500 486)">
        <ellipse cx="500" cy="486" rx="292" ry="66" fill="none" stroke="${C.acid}" stroke-width="14" opacity="0.85"/>
        <ellipse cx="500" cy="486" rx="326" ry="84" fill="none" stroke="${C.violet}" stroke-width="4" opacity="0.8"/>
        <ellipse cx="500" cy="486" rx="262" ry="52" fill="none" stroke="${C.bone}" stroke-width="2" opacity="0.5"/>
      </g>
      <!-- planet -->
      <radialGradient id="${id}p" cx="35%" cy="30%" r="75%">
        <stop offset="0" stop-color="#D7B8FF"/><stop offset="0.38" stop-color="${C.violet}"/><stop offset="0.78" stop-color="${C.deep}"/><stop offset="1" stop-color="#160C24"/>
      </radialGradient>
      <circle cx="500" cy="486" r="168" fill="url(#${id}p)"/>
      <path d="M 350 420 Q 500 470 660 412" fill="none" stroke="${C.bone}" stroke-width="9" opacity="0.28"/>
      <path d="M 338 494 Q 500 538 668 480" fill="none" stroke="${C.ink}" stroke-width="14" opacity="0.32"/>
      <path d="M 356 566 Q 500 596 640 546" fill="none" stroke="${C.acid}" stroke-width="6" opacity="0.55"/>
      <path d="M 392 370 Q 460 342 560 356" fill="none" stroke="${C.bone}" stroke-width="5" opacity="0.35"/>
      <!-- ring front -->
      <g transform="rotate(-22 500 486)">
        <clipPath id="${id}r"><rect x="150" y="486" width="700" height="140"/></clipPath>
        <g clip-path="url(#${id}r)">
          <ellipse cx="500" cy="486" rx="292" ry="66" fill="none" stroke="${C.acid}" stroke-width="14"/>
          <ellipse cx="500" cy="486" rx="326" ry="84" fill="none" stroke="${C.violet}" stroke-width="4"/>
        </g>
      </g>
      <!-- tiny floating astronaut -->
      <g transform="translate(246 286) rotate(-18)">
        <path d="M 44 44 C 120 60 130 130 200 150" fill="none" stroke="${C.bone}" stroke-width="2.5" stroke-dasharray="4 6" opacity="0.7"/>
        <rect x="12" y="40" width="46" height="52" rx="16" fill="${C.bone}"/>
        <rect x="2" y="44" width="18" height="36" rx="9" fill="${C.bone}" transform="rotate(-28 2 44)"/>
        <rect x="56" y="50" width="20" height="36" rx="9" fill="${C.bone}" transform="rotate(28 76 50)"/>
        <circle cx="35" cy="26" r="33" fill="${C.bone}"/>
        <rect x="15" y="12" width="40" height="28" rx="14" fill="${C.ink}" stroke="${C.lilac}" stroke-width="3"/>
        <path d="M 24 22 Q 36 15 48 20" fill="none" stroke="${C.bone}" stroke-width="3" opacity="0.8"/>
      </g>
      <circle cx="754" cy="292" r="26" fill="${C.acid}"/>
      <ellipse cx="754" cy="292" rx="46" ry="10" fill="none" stroke="${C.bone}" stroke-width="2.5" transform="rotate(-24 754 292)"/>
      <text x="500" y="250" text-anchor="middle" font-family="${F.display}" font-size="62" fill="${C.bone}" letter-spacing="12">LOST IN SPACE</text>
      <text x="500" y="286" text-anchor="middle" font-family="${F.mono}" font-size="18" fill="${C.acid}" letter-spacing="5">DEEP FIELD SERIES — 003</text>
      <text x="500" y="796" text-anchor="middle" font-family="${F.mono}" font-size="19" fill="${C.bone}" letter-spacing="4">STICKYNEPAL · KATHMANDU · NEPAL</text>
      ${holo ? `<rect x="164" y="170" width="672" height="660" fill="url(#holo)" opacity="0.13"/>` : ""}
    </g>
    <rect x="164" y="170" width="672" height="660" rx="58" fill="none" stroke="${holo ? C.acid : C.violet}" stroke-width="2.5" opacity="0.85"/>
  </g>`;
}

export function lostInSpaceArt() {
  const main = artFile(`${productStage("dark", { glow: C.ultra })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <g transform="rotate(3 500 500)" filter="url(#shadow)">${lostInSpaceSticker()}</g>
    ${sparkles([[112, 240, 1.2], [882, 250, 0.8], [120, 728, 0.8], [866, 760, 1.2]], C.acid, 12)}
    ${text(58, 948, "SN-STK-003", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 948, "9 × 9 CM / DIE-CUT", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("violet")}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.3)}
    <g transform="translate(-160 -125) scale(0.88) rotate(-9 500 500)" filter="url(#shadow)">${lostInSpaceSticker()}</g>
    <g transform="translate(410 415) scale(0.55) rotate(8 500 500)" filter="url(#shadow)">${lostInSpaceSticker({ holo: true })}</g>
    <rect x="76" y="836" width="310" height="66" fill="${C.acid}"/>
    ${text(96, 880, "WATERPROOF VINYL", `font-family="${F.cond}" font-weight="700" font-size="34" fill="${C.ink}" letter-spacing="3"`)}
    ${text(930, 932, "OUT-OF-THIS-WORLD FINISH", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.bone}" letter-spacing="3"`)}
  `);
  return { main, alt };
}

/* ───────────────────────── 04 · MIND CONTROL ───────────────────────── */

function mindControlSticker({ foil = false } = {}) {
  const id = nextId("mc");
  let wedges = "";
  for (let i = 0; i < 24; i += 2) {
    const a0 = (Math.PI * 2 * i) / 24;
    const a1 = (Math.PI * 2 * (i + 1)) / 24;
    const r1 = 318, r2 = 232;
    wedges += `<path d="M ${(500 + Math.cos(a0) * r1).toFixed(1)} ${(492 + Math.sin(a0) * r1).toFixed(1)} A ${r1} ${r1} 0 0 1 ${(500 + Math.cos(a1) * r1).toFixed(1)} ${(492 + Math.sin(a1) * r1).toFixed(1)} L ${(500 + Math.cos(a1) * r2).toFixed(1)} ${(492 + Math.sin(a1) * r2).toFixed(1)} A ${r2} ${r2} 0 0 0 ${(500 + Math.cos(a0) * r2).toFixed(1)} ${(492 + Math.sin(a0) * r2).toFixed(1)} Z" fill="${i % 4 === 0 ? C.acid : C.violet}"/>`;
  }
  return `<g>
    <circle cx="500" cy="492" r="378" fill="${foil ? "url(#holo)" : C.bone}" stroke="${C.ink}" stroke-width="5"/>
    <circle cx="500" cy="492" r="346" fill="#0B0912"/>
    <clipPath id="${id}"><circle cx="500" cy="492" r="346"/></clipPath>
    <g clip-path="url(#${id})">
      <circle cx="500" cy="492" r="346" fill="#0B0912"/>
      ${rays(500, 492, 90, 350, 36, C.deep, 0, 'opacity="0.55"')}
      ${wedges}
      <circle cx="500" cy="492" r="232" fill="${C.ink}" stroke="${C.acid}" stroke-width="3"/>
      ${rays(500, 492, 100, 220, 28, foil ? C.lilac : C.violet, 0, 'opacity="0.85"')}
      <circle cx="500" cy="492" r="160" fill="${C.ink}" stroke="${C.bone}" stroke-width="2.5"/>
      ${eyeArt(500, 492, 286, { sclera: C.bone, shade: C.ash, iris: C.acid, irisMid: "#5E8E20", irisDark: C.deep, pupil: C.ink, accent: C.violet, lid: C.ink, strokeScale: 1.1 })}
      ${circleText(500, 492, 306, "MIND CONTROL  ✦  MIND CONTROL  ✦", `font-family="${F.display}" font-size="48" fill="${C.bone}" letter-spacing="5"`)}
      ${circleText(500, 492, 306, "DO NOT LOOK AWAY  ·  SN-004  ·  KATHMANDU", `font-family="${F.mono}" font-weight="700" font-size="25" fill="${C.acid}" letter-spacing="4"`, true)}
      ${star(500, 192, 16, 4, 4, C.acid)}
      ${star(500, 792, 16, 4, 4, C.acid)}
      <rect x="164" y="164" width="672" height="656" fill="url(#dots-bone)" opacity="0.16" transform="rotate(14 500 492)"/>
      ${foil ? `<circle cx="500" cy="492" r="346" fill="url(#holo)" opacity="0.15"/>` : ""}
      <path d="M 220 300 L 500 180 L 400 360 Z" fill="${C.bone}" opacity="0.08"/>
    </g>
    <circle cx="500" cy="492" r="346" fill="none" stroke="${foil ? C.acid : C.violet}" stroke-width="2.5" opacity="0.85"/>
  </g>`;
}

export function mindControlArt() {
  const main = artFile(`${productStage("dark", { glow: C.acid, r: 560 })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <g transform="rotate(-5 500 492) translate(0 4)" filter="url(#shadow)">${mindControlSticker()}</g>
    ${sparkles([[116, 226, 1.2], [884, 240, 0.9], [878, 748, 1.1], [118, 744, 0.8]], C.acid, 12)}
    ${text(58, 948, "SN-STK-004", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 948, "8.5 CM / CIRCLE", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("acid")}
    ${cornerMarks(1000, 1000, 38, C.ink, 0.45)}
    <g transform="translate(-170 -140) scale(0.88) rotate(7 500 492)" filter="url(#shadow)">${mindControlSticker()}</g>
    <g transform="translate(430 410) scale(0.52) rotate(-12 500 492)" filter="url(#shadow)">${mindControlSticker({ foil: true })}</g>
    <rect x="64" y="844" width="360" height="68" fill="${C.ink}"/>
    ${text(84, 889, "DON'T LOOK AWAY", `font-family="${F.display}" font-size="42" fill="${C.acid}" letter-spacing="3"`)}
    ${text(932, 934, "MATTE / HOLO FOIL", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ink}" letter-spacing="3"`)}
  `);
  return { main, alt };
}

/* ───────────────────────── 05 · NO SIGNAL ───────────────────────── */

function noSignalSticker({ foil = false } = {}) {
  const id = nextId("ns");
  const R = rand(404);
  let bars = "";
  for (let i = 0; i < 9; i++) {
    const y = 178 + i * 17 + (i > 3 ? 420 : 0);
    const x = 150 + R() * 90;
    const w = 620 + R() * 120;
    const col = [C.bone, C.violet, C.acid, C.lilac, C.deep][i % 5];
    bars += `<rect x="${(x - 30).toFixed(0)}" y="${y}" width="${w.toFixed(0)}" height="${(4 + R() * 7).toFixed(0)}" fill="${col}" opacity="${(0.35 + R() * 0.5).toFixed(2)}"/>`;
  }
  return `<g>
    <rect x="126" y="142" width="748" height="716" rx="38" fill="${foil ? "url(#holo)" : C.bone}" stroke="${C.ink}" stroke-width="5"/>
    <rect x="152" y="168" width="696" height="664" rx="24" fill="#090909"/>
    <clipPath id="${id}"><rect x="152" y="168" width="696" height="664" rx="24"/></clipPath>
    <g clip-path="url(#${id})">
      <rect x="152" y="168" width="696" height="664" fill="#090909"/>
      <rect x="152" y="168" width="696" height="150" fill="url(#dots-bone)" opacity="0.25"/>
      <rect x="152" y="168" width="696" height="46" fill="${C.violet}"/>
      ${text(500, 199, "SIGNAL LOST — CH 03 — RE-TUNE YOUR BRAIN", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="19" fill="${C.bone}" letter-spacing="2"`)}
      ${eyeArt(500, 344, 330, { sclera: C.bone, shade: C.ash, iris: C.violet, irisMid: C.deep, irisDark: C.ink, pupil: C.acid, accent: C.acid, lid: C.bone, strokeScale: 1.15 })}
      <rect x="152" y="320" width="696" height="12" fill="#090909"/>
      <rect x="152" y="354" width="696" height="6" fill="${C.acid}"/>
      <rect x="152" y="398" width="696" height="16" fill="#090909"/>
      <text x="500" y="568" text-anchor="middle" font-family="${F.display}" font-size="205" fill="${C.bone}" letter-spacing="4">NO</text>
      <text x="500" y="720" text-anchor="middle" font-family="${F.display}" font-size="176" fill="none" stroke="${C.bone}" stroke-width="4" letter-spacing="6">SIGNAL</text>
      <text x="500" y="720" text-anchor="middle" font-family="${F.display}" font-size="176" fill="${C.violet}" letter-spacing="6" opacity="0.38" transform="translate(7 6)">SIGNAL</text>
      <circle cx="222" cy="492" r="24" fill="${C.acid}"/>
      <path d="M 212 492 L 220 500 L 234 482" fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="152" y="760" width="696" height="72" fill="${C.bone}"/>
      ${barcode(176, 776, 220, 40, C.ink, 7)}
      ${text(894, 802, "OFFLINE / ON PURPOSE", `text-anchor="end" font-family="${F.cond}" font-weight="700" font-size="30" fill="${C.ink}" letter-spacing="3"`)}
      ${bars}
      ${foil ? `<rect x="152" y="168" width="696" height="664" fill="url(#holo)" opacity="0.13"/>` : ""}
      ${Array.from({ length: 6 }).map((_, i) => `<rect x="${152 + i * 116}" y="720" width="${60 + (i % 3) * 22}" height="8" fill="${i % 2 ? C.acid : C.violet}" opacity="0.8"/>`).join("")}
    </g>
    <rect x="152" y="168" width="696" height="664" rx="24" fill="none" stroke="${foil ? C.acid : C.violet}" stroke-width="2.5" opacity="0.85"/>
  </g>`;
}

export function noSignalArt() {
  const main = artFile(`${productStage("dark", { glow: C.ultra })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <g transform="rotate(1.8 500 500)" filter="url(#shadow)">${noSignalSticker()}</g>
    ${sparkles([[114, 236, 1.2], [878, 726, 1.1], [118, 704, 0.8]], C.acid, 12)}
    ${text(58, 948, "SN-STK-005", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 948, "10 × 9.5 CM / VINYL", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("paper", { tone: "#BFB5A4" })}
    <rect width="1000" height="1000" fill="url(#dots-ink)" opacity="0.22"/>
    ${cornerMarks(1000, 1000, 38, C.ink, 0.4)}
    <g transform="translate(-150 -115) scale(0.84) rotate(-7 500 500)" filter="url(#shadow)">${noSignalSticker()}</g>
    <g transform="translate(440 420) scale(0.53) rotate(8 500 500)" filter="url(#shadow)">${noSignalSticker({ foil: true })}</g>
    ${text(930, 912, "ERROR 404: BORING NOT FOUND", `text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="19" fill="${C.violet}" letter-spacing="2"`)}
  `);
  return { main, alt };
}

/* ───────────────────────── 06 · STAY WEIRD ───────────────────────── */

function stayWeirdSticker({ variant = false } = {}) {
  const id = nextId("sw");
  return `<g>
    <rect x="138" y="150" width="724" height="700" rx="48" fill="${variant ? "url(#holo)" : C.bone}" stroke="${C.ink}" stroke-width="5" filter="url(#roughSm)"/>
    <rect x="162" y="174" width="676" height="652" rx="34" fill="${variant ? "#2B1640" : C.purple || "#E4DAC6"}"/>
    <clipPath id="${id}"><rect x="162" y="174" width="676" height="652" rx="34"/></clipPath>
    <g clip-path="url(#${id})">
      <rect x="162" y="174" width="676" height="652" fill="${variant ? "#2B1640" : "#E2D8C4"}"/>
      <rect x="162" y="174" width="676" height="652" fill="url(#dots-ink)" opacity="0.2"/>
      ${rays(500, 466, 150, 360, 22, variant ? C.violet : C.deep, 0, 'opacity="0.55"')}
      <!-- linocut weird head -->
      <g filter="url(#rough)">
        <path d="M 500 250 C 654 250 716 372 694 508 C 676 618 594 692 500 692 C 406 692 324 618 306 508 C 284 372 346 250 500 250 Z" fill="${C.ink}"/>
        <path d="M 500 286 C 616 286 666 382 648 494 C 634 580 570 644 500 644 C 430 644 366 580 352 494 C 334 382 384 286 500 286 Z" fill="none" stroke="${C.bone}" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>
        <!-- antennae -->
        <path d="M 404 296 C 370 236 350 214 322 200" fill="none" stroke="${C.ink}" stroke-width="13" stroke-linecap="round"/>
        <path d="M 596 296 C 630 236 650 214 678 200" fill="none" stroke="${C.ink}" stroke-width="13" stroke-linecap="round"/>
        <circle cx="316" cy="196" r="24" fill="${C.violet}" stroke="${C.ink}" stroke-width="7"/>
        <circle cx="684" cy="196" r="24" fill="${C.acid}" stroke="${C.ink}" stroke-width="7"/>
        <!-- three eyes -->
        ${eyeArt(408, 442, 150, { sclera: C.bone, shade: C.ash, iris: variant ? C.acid : C.violet, irisMid: C.violet, irisDark: C.deep, pupil: C.ink, accent: C.acid, lid: C.ink, strokeScale: 1.2, lashes: false })}
        ${eyeArt(592, 442, 150, { sclera: C.bone, shade: C.ash, iris: variant ? C.acid : C.violet, irisMid: C.violet, irisDark: C.deep, pupil: C.ink, accent: C.acid, lid: C.ink, strokeScale: 1.2, lashes: false })}
        <circle cx="500" cy="356" r="38" fill="${C.bone}" stroke="${C.ink}" stroke-width="7"/>
        <circle cx="500" cy="356" r="19" fill="${variant ? C.acid : C.violet}"/>
        <circle cx="500" cy="356" r="8" fill="${C.ink}"/>
        <!-- crooked grin -->
        <path d="M 380 542 Q 440 586 500 556 Q 560 586 620 542" fill="none" stroke="${C.bone}" stroke-width="12" stroke-linecap="round"/>
        <path d="M 398 552 L 384 592 M 444 568 L 438 612 M 500 560 L 500 604 M 556 568 L 562 612 M 602 552 L 616 592" stroke="${C.bone}" stroke-width="7" stroke-linecap="round"/>
      </g>
      ${sparkles([[238, 276, 1.3], [764, 290, 1.1], [250, 618, 0.9], [760, 620, 0.8]], variant ? C.acid : C.violet, 15)}
      <text x="500" y="212" text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="22" fill="${C.ink}" letter-spacing="6">KEEP IT STRANGE · EST. 2026</text>
      <text x="500" y="750" text-anchor="middle" font-family="${F.display}" font-size="142" fill="${C.violet}" letter-spacing="3" transform="translate(6 6)">STAY WEIRD</text>
      <text x="500" y="750" text-anchor="middle" font-family="${F.display}" font-size="142" fill="${C.ink}" letter-spacing="3">STAY WEIRD</text>
      <text x="500" y="794" text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="26" fill="${C.ink}" letter-spacing="7">STICKYNEPAL · ODDLY YOURS</text>
      ${variant ? `<rect x="162" y="174" width="676" height="652" fill="url(#holo)" opacity="0.13"/>` : ""}
    </g>
    <rect x="162" y="174" width="676" height="652" rx="34" fill="none" stroke="${C.ink}" stroke-width="3.5"/>
  </g>`;
}

export function stayWeirdArt() {
  const main = artFile(`${productStage("violet")}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.3)}
    <g transform="rotate(-2.5 500 500)" filter="url(#shadow)">${stayWeirdSticker()}</g>
    ${sparkles([[118, 222, 1.3], [884, 280, 0.9], [872, 740, 1.2], [124, 720, 0.8]], C.acid, 12)}
    ${text(58, 948, "SN-STK-006", `font-family="${F.mono}" font-size="19" fill="${C.bone}" letter-spacing="3"`)}
    ${text(942, 948, "10 × 9.5 CM / VINYL", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.bone}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("dark", { glow: C.violet })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.3)}
    <g transform="translate(-150 -130) scale(0.84) rotate(6 500 500)" filter="url(#shadow)">${stayWeirdSticker()}</g>
    <g transform="translate(430 425) scale(0.52) rotate(-9 500 500)" filter="url(#shadow)">${stayWeirdSticker({ variant: true })}</g>
    <rect x="66" y="842" width="420" height="68" fill="${C.acid}"/>
    ${text(86, 887, "NORMAL IS OVERRATED", `font-family="${F.display}" font-size="40" fill="${C.ink}" letter-spacing="3"`)}
    ${text(934, 936, "MATTE / HOLO FOIL", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.bone}" letter-spacing="3"`)}
  `);
  return { main, alt };
}

/* ───────────── 07 ✦ 12-PIECE STICKER SHEET ───────────── */

/**
 * One A4-style sheet with twelve kiss-cut stickers: the six original designs in
 * matte and holographic/foil versions. Drop-in art for the "Sticker Sheet — 12-Piece"
 * product (the sheet's selling price is TBA; only its cost price is known).
 */
export function stickerSheetArt() {
  const designs = [
    () => thirdEyeSticker(),
    () => totalChaosSticker(),
    () => lostInSpaceSticker(),
    () => mindControlSticker(),
    () => noSignalSticker(),
    () => stayWeirdSticker(),
    () => thirdEyeSticker({ holo: true }),
    () => totalChaosSticker({ holo: true }),
    () => lostInSpaceSticker({ holo: true }),
    () => mindControlSticker({ foil: true }),
    () => noSignalSticker({ foil: true }),
    () => stayWeirdSticker({ variant: true })
  ];

  const sx = 58;
  const sy = 46;
  const sw = 884;
  const sh = 908;
  const pad = 22;
  const headerH = 74;
  const footerH = 40;
  const cols = 3;
  const rows = 4;
  const cw = (sw - pad * 2) / cols;
  const ch = (sh - headerH - footerH - pad) / rows;
  const s = 0.262;

  const cells = designs
    .map((fn, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = sx + pad + cw * (col + 0.5);
      const cy = sy + headerH + ch * (row + 0.5);
      return `<g>
        <rect x="${(cx - cw / 2 + 4).toFixed(1)}" y="${(cy - ch / 2 + 4).toFixed(1)}" width="${(cw - 8).toFixed(1)}" height="${(ch - 8).toFixed(1)}" rx="16" fill="none" stroke="${C.ash}" stroke-width="2" stroke-dasharray="9 8" opacity="0.7"/>
        <g transform="translate(${(cx - 500 * s).toFixed(1)} ${(cy - 500 * s).toFixed(1)}) scale(${s})">${fn()}</g>
      </g>`;
    })
    .join("");

  const sheet = (holo = false) => `<g filter="url(#shadow)">
    <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="20" fill="${C.bone}" stroke="${C.ink}" stroke-width="5"/>
    <rect x="${sx + 8}" y="${sy + 8}" width="${sw - 16}" height="${sh - 16}" rx="14" fill="none" stroke="${C.ink}" stroke-width="1.5" opacity="0.35"/>
    <text x="${sx + pad}" y="${sy + 50}" font-family="${F.display}" font-size="42" fill="${C.ink}" letter-spacing="2">STICKYNEPAL</text>
    <text x="${sx + sw - pad}" y="${sy + 34}" text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.violet}" letter-spacing="3">STICKER SHEET</text>
    <text x="${sx + sw - pad}" y="${sy + 58}" text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="18" fill="${C.ink}" letter-spacing="2">12 PIECES · KISS-CUT VINYL</text>
    <line x1="${sx + pad}" y1="${sy + headerH - 8}" x2="${sx + sw - pad}" y2="${sy + headerH - 8}" stroke="${C.ink}" stroke-width="2.5"/>
    ${holes(sx, sy, sw, sh, holo, headerH)}
    ${cells}
    <line x1="${sx + pad}" y1="${sy + sh - footerH + 4}" x2="${sx + sw - pad}" y2="${sy + sh - footerH + 4}" stroke="${C.ink}" stroke-width="2"/>
    <text x="${sx + pad}" y="${sy + sh - 16}" font-family="${F.mono}" font-weight="700" font-size="15" fill="${C.ink}" letter-spacing="2">WATERPROOF · HEAT-RESISTANT · WEATHERPROOF</text>
    <text x="${sx + sw - pad}" y="${sy + sh - 16}" text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="15" fill="${C.violet}" letter-spacing="2">SN-STK-007</text>
    ${holo ? `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="20" fill="url(#holo)" opacity="0.10"/>` : ""}
  </g>`;

  const main = artFile(`${productStage("paper", { tone: "#B4A895" })}
    <rect width="1000" height="1000" fill="url(#dots-ink)" opacity="0.16"/>
    ${cornerMarks(1000, 1000, 38, C.ink, 0.4)}
    <g transform="rotate(-2 500 500)">${sheet(false)}</g>
    ${text(60, 972, "12 STICKERS ON ONE SHEET", `font-family="${F.mono}" font-weight="700" font-size="18" fill="${C.ink}" letter-spacing="3"`)}
  `);

  const alt = artFile(`${productStage("dark", { glow: C.violet })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <g transform="translate(-30 -40) rotate(4 500 500) scale(0.92)">${sheet(true)}</g>
    <g transform="translate(560 640) rotate(-9 500 500) scale(0.36)" filter="url(#shadow)">${thirdEyeSticker({ holo: true })}</g>
    <g transform="translate(700 690) rotate(7 500 500) scale(0.34)" filter="url(#shadow)">${stayWeirdSticker({ variant: true })}</g>
    <rect x="52" y="846" width="452" height="68" fill="${C.acid}"/>
    ${text(72, 891, "12 ODDITIES, ONE SHEET", `font-family="${F.display}" font-size="38" fill="${C.ink}" letter-spacing="2"`)}
    ${text(938, 938, "MATTE + HOLO / FOIL", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.bone}" letter-spacing="3"`)}
  `);
  return { main, alt };
}

/** Tiny print/packaging marks on the sheet backing so it reads as a real sticker sheet. */
function holes(sx, sy, sw, sh, holo, headerH) {
  return `<g fill="none" stroke="${C.ink}" stroke-width="2" opacity="0.55">
    <circle cx="${sx + 18}" cy="${sy + 18}" r="5"/>
    <circle cx="${sx + sw - 18}" cy="${sy + 18}" r="5"/>
    <circle cx="${sx + 18}" cy="${sy + sh - 18}" r="5"/>
    <circle cx="${sx + sw - 18}" cy="${sy + sh - 18}" r="5"/>
    ${holo ? `<rect x="${sx + sw / 2 - 74}" y="${sy + headerH - 22}" width="148" height="26" rx="13" fill="${C.acid}" stroke="none"/><text x="${sx + sw / 2}" y="${sy + headerH - 4}" text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="14" fill="${C.ink}" letter-spacing="2">HOLO EDITION</text>` : ""}
  </g>`;
}
