import {
  C, F, artFile, stageDark, grain, star, sparkles, burst, rays, orbit, barcode, flower, arcText,
  eyeArt, triangleEye, circleText, text, cornerMarks, nextId, rand
} from "../art-lib.mjs";

const W = 1000, H = 1400;

function wallBase(glow = C.violet) {
  return `${stageDark(W, H, { glow, cx: 500, cy: 640, r: 820, tone: "#141313", grid: true })}
    <defs>
      <linearGradient id="wallShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="0.22" stop-color="#000" stop-opacity="0"/><stop offset="0.8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.72"/></linearGradient>
    </defs>`;
}

function posterMockup(art, opts = {}) {
  const { glow = C.violet, tape = true, rot = -1.6 } = opts;
  return artFile(`${wallBase(glow)}
    <g transform="rotate(${rot} 500 700) translate(104 122) scale(0.792)" filter="url(#shadow)">${art}</g>
    ${
      tape
        ? `<g opacity="0.86">
            <rect x="72" y="104" width="150" height="46" fill="#D9CBA9" transform="rotate(-38 147 127)"/>
            <rect x="72" y="104" width="150" height="46" fill="url(#dots-ink)" opacity="0.3" transform="rotate(-38 147 127)"/>
            <rect x="786" y="109" width="150" height="46" fill="#D9CBA9" transform="rotate(39 861 132)"/>
            <rect x="786" y="109" width="150" height="46" fill="url(#dots-ink)" opacity="0.3" transform="rotate(39 861 132)"/>
          </g>`
        : ""
    }
    <rect x="0" y="1260" width="1000" height="140" fill="url(#wallShade)"/>
    ${text(54, 1338, "STICKYNEPAL PRESS — ARCHIVAL EDITION", `font-family="${F.mono}" font-size="19" fill="${C.bone}" letter-spacing="4" opacity="0.8"`)}
    ${text(946, 1338, "PRINTED IN KATHMANDU", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="4"`)}
    <line x1="54" y1="1354" x2="946" y2="1354" stroke="${C.bone}" stroke-width="1.5" opacity="0.25"/>
  `, { w: W, h: H });
}

function posterFlat(art, opts = {}) {
  const { glow = C.violet, rot = 1.1, code = "SN-PST", label = "ARCHIVAL PRINT · 300 GSM" } = opts;
  return artFile(`<defs><radialGradient id="flatGlow" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="${glow}" stop-opacity="0.35"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${W}" height="${H}" fill="#111010"/>
    <rect width="${W}" height="${H}" fill="url(#flatGlow)"/>
    <g transform="rotate(${rot} 500 660) translate(54 36) scale(0.892)" filter="url(#shadow)">${art}</g>
    ${text(54, 1358, code, `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="4"`)}
    ${text(946, 1358, label, `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="4"`)}
    ${grain(W, H, 0.18)}
  `, { w: W, h: H });
}

function scratches(seed, count = 38, color = C.ink, opacity = 0.22) {
  const R = rand(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = R() * W, y = R() * H;
    out += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x + 30 + R() * 140).toFixed(0)}" y2="${(y + (R() - 0.5) * 40).toFixed(0)}" stroke="${color}" stroke-width="${(1 + R() * 2.5).toFixed(1)}" opacity="${(opacity * (0.4 + R())).toFixed(2)}"/>`;
  }
  return out;
}

/* ───────────────────────── 01 · TOTAL CHAOS POSTER ───────────────────────── */

export function totalChaosPosterArt() {
  const art = `<rect width="${W}" height="${H}" fill="${C.paper}"/>
    <rect width="${W}" height="${H}" fill="url(#dots-ink)" opacity="0.18"/>
    <rect x="34" y="34" width="932" height="1332" fill="none" stroke="${C.ink}" stroke-width="4"/>
    <rect x="48" y="48" width="904" height="1304" fill="none" stroke="${C.ink}" stroke-width="1.5"/>
    <rect x="48" y="48" width="904" height="62" fill="${C.ink}"/>
    ${text(72, 88, "STICKYNEPAL PRESS / POSTER SERIES 001", `font-family="${F.mono}" font-weight="700" font-size="21" fill="${C.bone}" letter-spacing="3"`)}
    ${text(928, 88, "KTM · 27.7172° N", `text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="21" fill="${C.acid}" letter-spacing="3"`)}
    <!-- purple sun + halftone -->
    <circle cx="770" cy="278" r="170" fill="${C.violet}"/>
    <circle cx="770" cy="278" r="170" fill="url(#dots-bone)" opacity="0.3"/>
    <circle cx="770" cy="278" r="118" fill="${C.ink}"/>
    ${burst(770, 278, 78, 104, 16, C.ink)}
    <circle cx="770" cy="278" r="54" fill="${C.paper}"/>
    ${eyeArt(770, 278, 102, { sclera: C.paper, shade: C.ash, iris: C.ink, irisMid: C.ink, irisDark: C.ink, pupil: C.violet, accent: C.acid, lid: C.ink, strokeScale: 2.1, lashes: false })}
    <path d="M 84 210 L 122 292 L 76 290 L 148 404 L 54 306 L 104 306 L 58 214 Z" fill="${C.acid}" stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"/>
    <g transform="rotate(-3 500 420)">
      <text x="500" y="500" text-anchor="middle" font-family="${F.display}" font-size="262" fill="${C.ink}" letter-spacing="-2">TOTAL</text>
    </g>
    <g transform="rotate(-3 500 660)">
      <rect x="30" y="556" width="940" height="252" fill="${C.ink}"/>
      <text x="500" y="768" text-anchor="middle" font-family="${F.display}" font-size="268" fill="${C.bone}" letter-spacing="3">CHAOS</text>
      <text x="500" y="768" text-anchor="middle" font-family="${F.display}" font-size="268" fill="none" stroke="${C.acid}" stroke-width="3" letter-spacing="3" opacity="0.7">CHAOS</text>
    </g>
    <rect x="66" y="866" width="868" height="3" fill="${C.ink}"/>
    <text x="70" y="922" font-family="${F.cond}" font-weight="700" font-size="40" fill="${C.ink}" letter-spacing="8">A STUDY IN BEAUTIFUL DISORDER</text>
    <rect x="694" y="892" width="240" height="44" fill="${C.acid}"/>
    ${text(814, 923, "NO GODS · NO REFUNDS", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="19" fill="${C.ink}" letter-spacing="1"`)}
    <!-- middle illustration block -->
    <rect x="70" y="964" width="520" height="292" fill="${C.ink}"/>
    <rect x="70" y="964" width="520" height="292" fill="url(#dots-bone)" opacity="0.16"/>
    ${burst(330, 1110, 106, 150, 20, C.violet)}
    <circle cx="330" cy="1110" r="106" fill="${C.ink}"/>
    ${eyeArt(330, 1110, 230, { sclera: C.bone, shade: C.ash, iris: C.violet, irisMid: C.deep, irisDark: C.ink, pupil: C.acid, accent: C.acid, lid: C.bone, strokeScale: 1.1 })}
    ${text(330, 1224, "THE EYE IS ALWAYS OPEN", `text-anchor="middle" font-family="${F.mono}" font-size="18" fill="${C.bone}" letter-spacing="4"`)}
    <!-- right block -->
    <rect x="606" y="964" width="328" height="292" fill="none" stroke="${C.ink}" stroke-width="4"/>
    <rect x="606" y="964" width="328" height="292" fill="url(#check-bone)" opacity="0.35"/>
    <text x="622" y="1034" font-family="${F.display}" font-size="64" fill="${C.ink}" letter-spacing="1">ORDER</text>
    <text x="622" y="1094" font-family="${F.display}" font-size="64" fill="${C.ink}" letter-spacing="1">FROM NOISE</text>
    <rect x="622" y="1122" width="296" height="6" fill="${C.ink}"/>
    <text x="622" y="1166" font-family="${F.serif}" font-style="italic" font-weight="700" font-size="34" fill="${C.ink}">Chaos is a discipline.</text>
    <text x="622" y="1200" font-family="${F.mono}" font-size="18" fill="${C.ink}" letter-spacing="2">PRINT NO. 001 — 2026</text>
    ${barcode(622, 1218, 196, 24, C.ink, 44)}
    <rect x="840" y="1218" width="80" height="64" fill="${C.violet}"/>
    ${star(880, 1250, 28, 7, 4, C.bone)}
    <!-- footer -->
    <rect x="48" y="1284" width="904" height="68" fill="${C.ink}"/>
    ${text(72, 1327, "STICK IT. WEAR IT. LIVE IT.", `font-family="${F.display}" font-size="36" fill="${C.bone}" letter-spacing="4"`)}
    ${text(928, 1327, "STICKYNEPAL — KATHMANDU", `text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.acid}" letter-spacing="3"`)}
    ${scratches(101, 50, C.ink, 0.16)}`;
  return {
    main: posterMockup(art, { glow: C.violet }),
    alt: posterFlat(art, { glow: C.violet, code: "SN-PST-001 / TOTAL CHAOS", label: "300 GSM UNCOATED · OFFSET MATTE" })
  };
}

/* ───────────────────────── 02 · THE THIRD EYE POSTER ───────────────────────── */

export function thirdEyePosterArt() {
  const id = nextId("tep");
  const art = `<defs>
      <radialGradient id="${id}a" cx="50%" cy="48%" r="64%"><stop offset="0" stop-color="#4A2F6E"/><stop offset="0.45" stop-color="#20132F"/><stop offset="1" stop-color="#07060A"/></radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="#07060A"/>
    <rect width="${W}" height="${H}" fill="url(#${id}a)"/>
    <rect x="38" y="38" width="924" height="1324" fill="none" stroke="${C.lilac}" stroke-width="2" opacity="0.55"/>
    <rect x="52" y="52" width="896" height="1296" fill="none" stroke="${C.lilac}" stroke-width="1" opacity="0.3"/>
    <!-- celestial frame -->
    ${orbit(500, 690, 438, 438, 0, C.lilac, 1.6, 'opacity="0.35"')}
    ${orbit(500, 690, 408, 408, 0, C.lilac, 1.2, 'opacity="0.28" stroke-dasharray="2 10"')}
    ${orbit(500, 690, 455, 170, -24, C.violet, 2.2, 'opacity="0.7"')}
    ${orbit(500, 690, 455, 170, 24, C.violet, 2.2, 'opacity="0.7"')}
    ${rays(500, 690, 170, 440, 36, C.lilac, 0, 'opacity="0.22"')}
    ${flower(500, 690, 430, 12, "none", C.violet, 2.6, 15)}
    ${flower(500, 690, 370, 12, "none", C.deep, 9, 15)}
    ${sparkles([[128, 330, 1.4], [872, 330, 1.1], [130, 1050, 1.0], [870, 1050, 1.3], [500, 1210, 1.0], [186, 706, 0.8], [814, 706, 0.8]], C.bone, 15)}
    ${star(500, 256, 22, 5, 4, C.acid)}
    <text x="500" y="184" text-anchor="middle" font-family="${F.display}" font-size="124" fill="${C.bone}" letter-spacing="8">THE THIRD EYE</text>
    <text x="500" y="226" text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="21" fill="${C.acid}" letter-spacing="8">SEE WHAT THEY CAN'T</text>
    <!-- central emblem -->
    ${triangleEye(500, 690, 520, { stroke: C.lilac, sw: 22, eyeW: 610, accent: C.acid, sclera: C.bone, iris: C.lilac, glow: true, lashes: true })}
    ${star(500, 412, 24, 6, 4, C.acid)}
    <circle cx="500" cy="896" r="10" fill="${C.acid}"/>
    <!-- glyph row -->
    <g opacity="0.8">
      ${text(110, 1198, "☉", `font-family="${F.serif}" font-size="36" fill="${C.lilac}"`)}
      ${text(180, 1198, "☽", `font-family="${F.serif}" font-size="36" fill="${C.lilac}"`)}
      ${text(250, 1198, "✦", `font-family="${F.serif}" font-size="30" fill="${C.acid}"`)}
      ${text(750, 1198, "✦", `font-family="${F.serif}" font-size="30" fill="${C.acid}"`)}
      ${text(820, 1198, "☽", `font-family="${F.serif}" font-size="36" fill="${C.lilac}"`)}
      ${text(890, 1198, "☉", `font-family="${F.serif}" font-size="36" fill="${C.lilac}"`)}
      <line x1="300" y1="1186" x2="700" y2="1186" stroke="${C.lilac}" stroke-width="1.5" opacity="0.55"/>
    </g>
    <text x="500" y="1264" text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="34" fill="${C.bone}" letter-spacing="12">STICKYNEPAL · KATHMANDU · MMXXVI</text>
    <text x="500" y="1304" text-anchor="middle" font-family="${F.mono}" font-size="18" fill="${C.lilac}" letter-spacing="5">INDEPENDENT ART &amp; EXPERIMENTAL MERCH</text>
    ${text(74, 1340, "SN-PST-002", `font-family="${F.mono}" font-size="18" fill="${C.ash}" letter-spacing="3"`)}
    ${barcode(790, 1322, 140, 22, C.lilac, 9)}
    ${grain(W, H, 0.22)}`;
  return {
    main: posterMockup(art, { glow: C.violet, tape: false }),
    alt: posterFlat(art, { glow: C.violet, code: "SN-PST-002 / THE THIRD EYE", label: "MUSEUM-GRADE GICLÉE · MATTE" })
  };
}

/* ───────────────────────── 03 · LOST CIVILIZATION POSTER ───────────────────────── */

export function lostCivilizationPosterArt() {
  const id = nextId("lcp");
  let steps = "";
  for (let i = 0; i < 6; i++) {
    const w = 420 - i * 58;
    const x = 500 - w / 2;
    const y = 900 - i * 62;
    steps += `<rect x="${x}" y="${y}" width="${w}" height="56" fill="${C.paper}" stroke="${C.ink}" stroke-width="7"/>
      <rect x="${x + 22}" y="${y + 12}" width="${w - 44}" height="32" fill="none" stroke="${C.ink}" stroke-width="3" opacity="0.7"/>
      ${Array.from({ length: Math.floor(w / 36) }).map((_, j) => `<line x1="${x + 34 + j * 36}" y1="${y + 18}" x2="${x + 34 + j * 36}" y2="${y + 38}" stroke="${C.ink}" stroke-width="3"/>`).join("")}`;
  }
  let cliff = "";
  const R = rand(71);
  for (let i = 0; i < 46; i++) {
    const x = 70 + R() * 860, y = 1040 + R() * 140;
    cliff += `<line x1="${x.toFixed(0)}" y1="${y.toFixed(0)}" x2="${(x + 20 + R() * 60).toFixed(0)}" y2="${y.toFixed(0)}" stroke="${C.ink}" stroke-width="${(2 + R() * 3).toFixed(1)}" opacity="0.55"/>`;
  }
  const art = `<defs>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#21152F"/><stop offset="0.52" stop-color="#8052A5"/><stop offset="0.9" stop-color="#D6B68C"/></linearGradient>
      <radialGradient id="${id}p" cx="38%" cy="28%" r="86%"><stop offset="0" stop-color="#EFE6D4"/><stop offset="0.55" stop-color="${C.paper}"/><stop offset="1" stop-color="#AD9F87"/></radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#${id}p)"/>
    <rect width="${W}" height="${H}" fill="url(#dots-ink)" opacity="0.16"/>
    <!-- header -->
    <rect x="38" y="38" width="924" height="1330" fill="none" stroke="${C.ink}" stroke-width="4"/>
    ${text(68, 86, "FIELD NOTES / VOL. III", `font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.ink}" letter-spacing="4"`)}
    ${text(932, 86, "27.7172° N — 85.3240° E", `text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.ink}" letter-spacing="3"`)}
    <line x1="68" y1="104" x2="932" y2="104" stroke="${C.ink}" stroke-width="3"/>
    <text x="500" y="236" text-anchor="middle" font-family="${F.display}" font-size="128" fill="${C.ink}" letter-spacing="3">LOST</text>
    <text x="500" y="354" text-anchor="middle" font-family="${F.display}" font-size="128" fill="${C.ink}" letter-spacing="3">CIVILIZATION</text>
    <text x="500" y="396" text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="21" fill="${C.deep}" letter-spacing="7">WHAT THE EARTH FORGOT</text>
    <!-- sky block -->
    <rect x="70" y="426" width="860" height="580" fill="url(#${id}s)" stroke="${C.ink}" stroke-width="5"/>
    <rect x="70" y="426" width="860" height="580" fill="url(#dots-bone)" opacity="0.14"/>
    <!-- sun / eye -->
    <circle cx="500" cy="594" r="142" fill="${C.paper}" stroke="${C.ink}" stroke-width="6"/>
    ${rays(500, 594, 152, 228, 30, C.ink, 0, 'opacity="0.85"')}
    ${eyeArt(500, 594, 236, { sclera: C.paper, shade: C.ash, iris: C.violet, irisMid: C.deep, irisDark: C.ink, pupil: C.ink, accent: C.acid, lid: C.ink, strokeScale: 1.15 })}
    <!-- orbit lines -->
    ${orbit(500, 594, 320, 112, -14, C.lilac, 3, 'opacity="0.9"')}
    ${orbit(500, 594, 320, 112, 14, C.lilac, 3, 'opacity="0.9"')}
    ${star(208, 516, 15, 4, 4, C.bone)}
    ${star(796, 512, 19, 5, 4, C.acid)}
    ${star(756, 716, 11, 3, 4, C.bone)}
    <!-- mountains -->
    <path d="M 70 800 L 190 648 L 292 780 L 384 700 L 500 810 L 618 676 L 720 792 L 824 662 L 930 800 V 1006 H 70 Z" fill="#2A1C3E" stroke="${C.ink}" stroke-width="5"/>
    <path d="M 190 648 L 164 728 L 204 712 L 222 748 L 246 716 L 292 780" fill="none" stroke="${C.lilac}" stroke-width="3" opacity="0.65"/>
    <path d="M 618 676 L 596 744 L 632 730 L 652 762 L 676 730 L 720 792" fill="none" stroke="${C.lilac}" stroke-width="3" opacity="0.65"/>
    <!-- ziggurat -->
    ${steps}
    <path d="M 500 560 L 438 590 H 562 Z" fill="${C.acid}" stroke="${C.ink}" stroke-width="6"/>
    <rect x="478" y="840" width="44" height="64" fill="${C.ink}"/>
    <path d="M 478 870 Q 500 850 522 870" fill="none" stroke="${C.acid}" stroke-width="5"/>
    <!-- side columns -->
    <g stroke="${C.ink}" stroke-width="6" fill="${C.paper}">
      <rect x="100" y="706" width="66" height="274"/><rect x="86" y="688" width="94" height="26"/><rect x="90" y="970" width="86" height="20"/>
      <rect x="834" y="706" width="66" height="274"/><rect x="820" y="688" width="94" height="26"/><rect x="824" y="970" width="86" height="20"/>
    </g>
    <g stroke="${C.ink}" stroke-width="3" opacity="0.65">
      ${[116, 130, 144, 852, 866, 880].map((x) => `<line x1="${x}" y1="722" x2="${x}" y2="958"/>`).join("")}
    </g>
    <!-- foreground sand/ruins -->
    <rect x="70" y="1006" width="860" height="130" fill="${C.ink}"/>
    <rect x="70" y="1006" width="860" height="130" fill="url(#dots-bone)" opacity="0.22"/>
    ${cliff}
    ${text(500, 1086, "EVERY EMPIRE BECOMES AN ARTIFACT.", `text-anchor="middle" font-family="${F.display}" font-size="56" fill="${C.bone}" letter-spacing="4"`)}
    ${text(500, 1122, "DIG DEEPER · QUESTION EVERYTHING · LEAVE A MARK", `text-anchor="middle" font-family="${F.mono}" font-size="18" fill="${C.acid}" letter-spacing="4"`)}
    <!-- lower copy -->
    <text x="70" y="1202" font-family="${F.serif}" font-style="italic" font-weight="700" font-size="44" fill="${C.ink}">“We built monuments to outlast us.</text>
    <text x="70" y="1252" font-family="${F.serif}" font-style="italic" font-weight="700" font-size="44" fill="${C.ink}">The sand had other plans.”</text>
    <rect x="70" y="1282" width="860" height="3" fill="${C.ink}"/>
    ${text(70, 1326, "STICKYNEPAL PRESS — POSTER SERIES 003", `font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.ink}" letter-spacing="3"`)}
    ${barcode(784, 1302, 146, 34, C.ink, 21)}
    ${scratches(303, 34, C.ink, 0.16)}`;
  return {
    main: posterMockup(art, { glow: "#9C7B54", tape: true }),
    alt: posterFlat(art, { glow: "#9C7B54", code: "SN-PST-003 / LOST CIVILIZATION", label: "300 GSM NATURAL · OFFSET MATTE" })
  };
}

/* ───────────────────────── 04 · AFTER DARK POSTER ───────────────────────── */

export function afterDarkPosterArt() {
  const id = nextId("adp");
  const R = rand(909);
  let city = "";
  for (let i = 0; i < 28; i++) {
    const bw = 18 + Math.floor(R() * 34);
    const bh = 30 + R() * 110;
    const x = 40 + i * 33 + R() * 8;
    city += `<rect x="${x.toFixed(0)}" y="${(1146 - bh).toFixed(0)}" width="${bw.toFixed(0)}" height="${bh.toFixed(0)}" fill="#09070F" stroke="${C.violet}" stroke-width="1.6"/>`;
    for (let k = 0; k < 4; k++) {
      if (R() > 0.4) city += `<rect x="${(x + 5 + (k % 2) * 10).toFixed(0)}" y="${(1146 - bh + 10 + Math.floor(k / 2) * 16).toFixed(0)}" width="5" height="7" fill="${R() > 0.7 ? C.acid : C.lilac}" opacity="0.85"/>`;
    }
  }
  const art = `<defs>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06050B"/><stop offset="0.48" stop-color="#27133D"/><stop offset="0.82" stop-color="#4D2A74"/><stop offset="1" stop-color="#120A1C"/></linearGradient>
      <radialGradient id="${id}m" cx="38%" cy="32%" r="74%"><stop offset="0" stop-color="#D8B6FF"/><stop offset="0.36" stop-color="${C.violet}"/><stop offset="1" stop-color="#1A0D2C"/></radialGradient>
      <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.violet}" stop-opacity="0"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0.5"/></linearGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#${id}s)"/>
    <rect width="${W}" height="${H}" fill="url(#dots-bone)" opacity="0.06"/>
    <rect x="36" y="36" width="928" height="1328" fill="none" stroke="${C.lilac}" stroke-width="2" opacity="0.5"/>
    <!-- stars -->
    ${sparkles([[122, 180, 1.1], [864, 226, 1.3], [146, 514, 0.8], [858, 564, 0.8], [274, 142, 0.7], [742, 142, 0.9]], C.bone, 14)}
    <!-- eclipse -->
    <circle cx="500" cy="404" r="230" fill="${C.violet}" opacity="0.35" filter="url(#glow)"/>
    <circle cx="500" cy="404" r="210" fill="url(#${id}m)"/>
    <circle cx="500" cy="404" r="186" fill="none" stroke="${C.bone}" stroke-width="2" opacity="0.55" stroke-dasharray="3 9"/>
    ${orbit(500, 404, 300, 82, -22, C.acid, 4, 'opacity="0.9"')}
    ${orbit(500, 404, 320, 96, 18, C.lilac, 2, 'opacity="0.6"')}
    <circle cx="548" cy="440" r="160" fill="#0B0713"/>
    <path d="M 396 366 A 178 178 0 0 1 592 270 A 200 200 0 0 0 396 366 Z" fill="${C.acid}" opacity="0.9"/>
    ${star(696, 310, 22, 5, 4, C.acid)}
    <!-- title -->
    <text x="500" y="640" text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="30" fill="${C.lilac}" letter-spacing="18">KATHMANDU AFTER HOURS</text>
    <text x="500" y="900" text-anchor="middle" font-family="${F.display}" font-size="330" fill="${C.bone}" letter-spacing="4">AFTER</text>
    <text x="500" y="1094" text-anchor="middle" font-family="${F.display}" font-size="232" fill="none" stroke="${C.lilac}" stroke-width="4" letter-spacing="26">DARK</text>
    <text x="500" y="1094" text-anchor="middle" font-family="${F.display}" font-size="232" fill="${C.violet}" letter-spacing="26" opacity="0.4" transform="translate(8 8)">DARK</text>
    <!-- skyline -->
    <rect x="36" y="1146" width="928" height="200" fill="${C.ink}" opacity="0.55"/>
    ${city}
    <rect x="36" y="1146" width="928" height="10" fill="${C.lilac}" opacity="0.8"/>
    <rect x="36" y="1156" width="928" height="130" fill="url(#${id}f)"/>
    <!-- footer -->
    <rect x="36" y="1222" width="928" height="142" fill="#08060D"/>
    ${text(70, 1272, "STICKYNEPAL PRESENTS / POSTER SERIES 004", `font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.acid}" letter-spacing="4"`)}
    ${text(70, 1322, "STICK IT. WEAR IT. LIVE IT.", `font-family="${F.display}" font-size="44" fill="${C.bone}" letter-spacing="4"`)}
    ${barcode(772, 1250, 158, 42, C.bone, 14)}
    ${text(851, 1322, "SN-PST-004 / KTM", `text-anchor="middle" font-family="${F.mono}" font-size="18" fill="${C.lilac}" letter-spacing="2"`)}
    ${grain(W, H, 0.24)}`;
  return {
    main: posterMockup(art, { glow: C.violet, tape: true }),
    alt: posterFlat(art, { glow: C.violet, code: "SN-PST-004 / AFTER DARK", label: "300 GSM BLACK CORE · MATTE" })
  };
}
