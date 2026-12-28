import {
  C, F, artFile, stageDark, grain, star, sparkles, burst, rays, orbit, barcode, flower,
  eyeArt, triangleEye, text, cornerMarks, nextId, rand
} from "../art-lib.mjs";

const W = 1000, H = 1200;

function studio(glow = C.violet) {
  return `${stageDark(W, H, { glow, cx: 500, cy: 560, r: 760, tone: "#131313" })}
    <defs>
      <pattern id="weave" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M 0 0 L 7 7 M 7 0 L 0 7" stroke="#ffffff" stroke-width="0.5" opacity="0.3"/></pattern>
      <linearGradient id="fabricBlack" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2B2B2E"/><stop offset="0.42" stop-color="#161618"/><stop offset="1" stop-color="#09090A"/></linearGradient>
      <linearGradient id="fabricBone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EFE7D8"/><stop offset="0.5" stop-color="#CFC4B0"/><stop offset="1" stop-color="#9F9481"/></linearGradient>
      <linearGradient id="fabricCanvas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E7DCC5"/><stop offset="0.5" stop-color="#CDBF9F"/><stop offset="1" stop-color="#97886C"/></linearGradient>
    </defs>
    ${cornerMarks(W, H, 38, C.bone, 0.3)}`;
}

function specLabel(code, left, right) {
  return `${text(58, 1148, code, `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  ${text(942, 1148, right, `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}`;
}

/* ───────────────────────── TEE ───────────────────────── */

const TEE_PATH = "M 372 232 C 402 276 450 302 500 302 C 550 302 598 276 628 232 L 754 280 L 892 486 L 728 548 L 714 1066 Q 500 1094 286 1066 L 272 548 L 108 486 L 246 280 Z";
const TEE_PATH_BACK = "M 372 232 C 402 252 450 262 500 262 C 550 262 598 252 628 232 L 754 280 L 892 486 L 728 548 L 714 1066 Q 500 1094 286 1066 L 272 548 L 108 486 L 246 280 Z";

function teeGarment({ fabric = "url(#fabricBlack)", back = false, print = "", seam = "#3A3A3D", stitch = "#55555A" }) {
  return `<g filter="url(#shadow)">
    <path d="${back ? TEE_PATH_BACK : TEE_PATH}" fill="${fabric}" stroke="#050505" stroke-width="4"/>
    <path d="${back ? TEE_PATH_BACK : TEE_PATH}" fill="url(#weave)" opacity="0.35"/>
    <!-- folds -->
    <path d="M 290 560 Q 330 760 300 1040" fill="none" stroke="#000" stroke-width="26" opacity="0.16" stroke-linecap="round"/>
    <path d="M 710 560 Q 672 780 704 1040" fill="none" stroke="#fff" stroke-width="18" opacity="0.06" stroke-linecap="round"/>
    <path d="M 350 880 Q 500 926 660 878" fill="none" stroke="#000" stroke-width="20" opacity="0.13" stroke-linecap="round"/>
    <path d="M 384 980 Q 510 1016 640 986" fill="none" stroke="#fff" stroke-width="10" opacity="0.06" stroke-linecap="round"/>
    <!-- sleeve seams -->
    <path d="M 246 280 Q 262 420 272 548" fill="none" stroke="${seam}" stroke-width="2.5" stroke-dasharray="7 5"/>
    <path d="M 754 280 Q 738 420 728 548" fill="none" stroke="${seam}" stroke-width="2.5" stroke-dasharray="7 5"/>
    <path d="M 112 480 L 268 540" fill="none" stroke="${seam}" stroke-width="2.5" stroke-dasharray="7 5" opacity="0.8"/>
    <path d="M 888 480 L 732 540" fill="none" stroke="${seam}" stroke-width="2.5" stroke-dasharray="7 5" opacity="0.8"/>
    <!-- hem -->
    <path d="M 290 1044 Q 500 1070 710 1044" fill="none" stroke="${stitch}" stroke-width="2.5" stroke-dasharray="7 5" opacity="0.85"/>
    <path d="M 134 496 L 260 548" fill="none" stroke="${stitch}" stroke-width="2.5" stroke-dasharray="7 5" opacity="0.7"/>
    <path d="M 866 496 L 740 548" fill="none" stroke="${stitch}" stroke-width="2.5" stroke-dasharray="7 5" opacity="0.7"/>
    <!-- collar -->
    ${
      back
        ? `<path d="M 378 236 Q 500 272 622 236" fill="none" stroke="${seam}" stroke-width="20" stroke-linecap="round"/><path d="M 378 236 Q 500 272 622 236" fill="none" stroke="${stitch}" stroke-width="2" stroke-dasharray="6 5"/>`
        : `<path d="M 372 232 C 402 276 450 302 500 302 C 550 302 598 276 628 232" fill="none" stroke="#000" stroke-width="26" opacity="0.35"/><path d="M 378 238 C 408 280 454 310 500 310 C 546 310 592 280 622 238" fill="none" stroke="${seam}" stroke-width="2.5" stroke-dasharray="6 5"/>`
    }
    ${print}
  </g>`;
}

function teeFrontPrint({ bone = false, variant = "eye" } = {}) {
  const main = bone ? C.ink : C.lilac;
  const secondary = bone ? C.violet : C.bone;
  const accent = bone ? C.violet : C.acid;
  if (variant === "eye") {
    return `${text(500, 404, "★ STICKYNEPAL ★", `text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="30" fill="${secondary}" letter-spacing="9"`)}
      ${text(500, 430, "KATHMANDU · NEPAL", `text-anchor="middle" font-family="${F.mono}" font-size="15" fill="${secondary}" letter-spacing="5" opacity="0.85"`)}
      ${rays(500, 566, 96, 188, 26, main, 0, 'opacity="0.5"')}
      ${triangleEye(500, 574, 254, { stroke: main, sw: 12, eyeW: 292, accent, sclera: bone ? C.paper : C.bone, iris: bone ? C.violet : C.lilac, lashes: true })}
      ${text(500, 820, "STICK IT. WEAR IT. LIVE IT.", `text-anchor="middle" font-family="${F.display}" font-size="29" fill="${secondary}" letter-spacing="3"`)}
      ${text(500, 850, "SN / KTM / 001", `text-anchor="middle" font-family="${F.mono}" font-size="14" fill="${accent}" letter-spacing="4"`)}`;
  }
  return `${text(500, 386, "UNDERGROUND", `text-anchor="middle" font-family="${F.display}" font-size="82" fill="${secondary}" letter-spacing="6"`)}
    ${text(500, 442, "DEPARTMENT", `text-anchor="middle" font-family="${F.mono}" font-size="19" fill="${accent}" letter-spacing="10"`)}
    ${burst(500, 600, 150, 196, 20, main, 4)}
    <circle cx="500" cy="600" r="138" fill="${bone ? C.paper : "#111114"}"/>
    ${eyeArt(500, 600, 250, { sclera: bone ? C.paper : C.bone, shade: C.ash, iris: main, irisMid: C.violet, irisDark: C.deep, pupil: C.ink, accent, lid: C.ink, strokeScale: 1.1 })}
    <rect x="320" y="760" width="360" height="42" fill="${main}"/>
    ${text(500, 790, "NOT FOR EVERYONE", `text-anchor="middle" font-family="${F.display}" font-size="29" fill="${bone ? C.paper : C.ink}" letter-spacing="6"`)}
    ${text(500, 846, "SN-MRC-002 / OVERSIZED SERIES", `text-anchor="middle" font-family="${F.mono}" font-size="14" fill="${secondary}" letter-spacing="3"`)}`;
}

function teeBackPrint({ dark = true } = {}) {
  const c1 = dark ? C.bone : C.ink;
  const c2 = dark ? C.lilac : C.violet;
  const c3 = dark ? C.acid : C.deep;
  return `${text(500, 420, "STICKYNEPAL", `text-anchor="middle" font-family="${F.display}" font-size="128" fill="${c1}" letter-spacing="2"`)}
    ${text(500, 464, "INDEPENDENT ART · MADE TO STICK", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="19" fill="${c3}" letter-spacing="5"`)}
    <rect x="156" y="492" width="688" height="4" fill="${c2}"/>
    ${orbit(500, 656, 292, 110, -14, c2, 3, 'opacity="0.85"')}
    ${orbit(500, 656, 250, 250, 0, c1, 2, 'opacity="0.35" stroke-dasharray="4 10"')}
    ${triangleEye(500, 658, 292, { stroke: c2, sw: 13, eyeW: 332, accent: c3, sclera: dark ? C.bone : C.paper, iris: dark ? C.lilac : C.violet, irisMid: C.violet, irisDark: C.deep, pupil: C.ink, lashes: true, raysN: 22 })}
    ${text(500, 900, "YOUR WORLD. YOUR WALL. YOUR RULES.", `text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="30" fill="${c1}" letter-spacing="4"`)}
    ${barcode(385, 924, 230, 34, c1, 12)}`;
}

function hangTag(x, y, rot = 12, title = "STICKYNEPAL", sub = "KTM · NEPAL") {
  return `<g transform="rotate(${rot} ${x} ${y})" filter="url(#shadow)">
    <path d="M ${x} ${y} C ${x + 40} ${y - 70} ${x + 120} ${y - 80} ${x + 170} ${y - 30}" fill="none" stroke="${C.bone}" stroke-width="3"/>
    <rect x="${x - 44}" y="${y}" width="168" height="210" fill="${C.bone}"/>
    <rect x="${x - 44}" y="${y}" width="168" height="250" fill="none" stroke="${C.ink}" stroke-width="2" transform="translate(10 10)"/>
    ${star(x + 40, y + 46, 20, 5, 4, C.violet)}
    ${text(x + 40, y + 98, title, `text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="28" fill="${C.ink}" letter-spacing="3"`)}
    ${text(x + 40, y + 128, sub, `text-anchor="middle" font-family="${F.mono}" font-size="14" fill="${C.ink}" letter-spacing="2"`)}
    ${barcode(x - 22, y + 150, 124, 32, C.ink, 19)}
  </g>`;
}

/* ───────────────────────── 01 · GRAPHIC TEE ───────────────────────── */

export function graphicTeeArt() {
  const main = artFile(`${studio(C.violet)}
    ${teeGarment({ print: teeFrontPrint() })}
    ${hangTag(770, 610, 11)}
    ${sparkles([[120, 260, 1.1], [876, 322, 0.8], [140, 880, 0.7]], C.bone, 12)}
    ${specLabel("SN-MRC-001 / 240 GSM COTTON", "BOX-TEE / WASHED BLACK")}
  `, { w: W, h: H });
  const alt = artFile(`${studio(C.violet)}
    ${teeGarment({ fabric: "url(#fabricBone)", back: true, print: teeBackPrint({ dark: false }), seam: "#8D8270", stitch: "#7B705E" })}
    ${sparkles([[116, 300, 1.0], [886, 250, 0.9], [128, 920, 0.7], [866, 870, 0.8]], C.bone, 12)}
    ${specLabel("SN-MRC-001 / BACK PRINT", "BONE EDITION / SCREEN PRINT")}
  `, { w: W, h: H });
  return { main, alt };
}

/* ───────────────────────── 02 · OVERSIZED TEE ───────────────────────── */

export function oversizedTeeArt() {
  const main = artFile(`${studio(C.acid)}
    <g transform="translate(0 6)">${teeGarment({ fabric: "url(#fabricBlack)", print: teeFrontPrint({ variant: "underground" }) })}</g>
    <g transform="rotate(-8 168 650)">
      <rect x="88" y="640" width="160" height="224" fill="${C.acid}" filter="url(#shadow)"/>
      ${text(168, 700, "UNDER", `text-anchor="middle" font-family="${F.display}" font-size="46" fill="${C.ink}"`)}
      ${text(168, 744, "GROUND", `text-anchor="middle" font-family="${F.display}" font-size="46" fill="${C.ink}"`)}
      ${star(168, 796, 26, 6, 4, C.ink)}
      ${text(168, 842, "KTM / 002", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="16" fill="${C.ink}" letter-spacing="2"`)}
    </g>
    ${sparkles([[884, 250, 1.0], [870, 862, 0.9]], C.bone, 12)}
    ${specLabel("SN-MRC-002 / 260 GSM COTTON", "OVERSIZED / WASHED BLACK")}
  `, { w: W, h: H });
  const alt = artFile(`${studio(C.acid)}
    ${teeGarment({ back: true, print: teeBackPrint({ dark: true }) })}
    <g transform="rotate(7 140 330)"><rect x="76" y="268" width="128" height="128" fill="${C.violet}"/>${eyeArt(140, 332, 86, { sclera: C.bone, shade: C.ash, iris: C.bone, irisMid: C.ash, irisDark: C.iron, pupil: C.ink, accent: C.acid, lid: C.bone, strokeScale: 1.5, lashes: false })}</g>
    ${sparkles([[876, 300, 1.1], [118, 870, 0.8], [878, 840, 0.9]], C.bone, 12)}
    ${specLabel("SN-MRC-002 / BACK PRINT", "UNDERGROUND DEPT. / OVERSIZED")}
  `, { w: W, h: H });
  return { main, alt };
}

/* ───────────────────────── 03 · HOODIE ───────────────────────── */

const HOODIE_BODY = "M 374 306 L 640 306 L 700 292 L 884 478 L 874 900 L 744 926 L 724 580 L 724 1082 Q 500 1110 276 1082 L 278 580 L 258 926 L 128 900 L 118 478 L 302 292 Z";
const HOOD_FRONT = `<path d="M 374 306 C 356 192 430 136 500 136 C 570 136 644 192 626 306 C 592 350 544 370 500 370 C 456 370 408 350 374 306 Z" fill="url(#hoodShade)" stroke="#050505" stroke-width="4"/>
  <path d="M 408 300 C 394 220 446 176 500 176 C 554 176 606 220 592 300 C 566 328 532 340 500 340 C 468 340 434 328 408 300 Z" fill="#070708"/>
  <path d="M 408 300 C 394 220 446 176 500 176 C 554 176 606 220 592 300" fill="none" stroke="#3D3D41" stroke-width="3" stroke-dasharray="6 5"/>`;

function hoodieShade(dark = true) {
  return `<defs>
    <linearGradient id="hoodShade" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${dark ? "#303033" : "#EFE7D8"}"/><stop offset="1" stop-color="${dark ? "#111113" : "#A39682"}"/></linearGradient>
    <linearGradient id="hoodBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${dark ? "#2C2C2F" : "#EFE7D8"}"/><stop offset="0.5" stop-color="${dark ? "#171719" : "#CFC4B0"}"/><stop offset="1" stop-color="${dark ? "#09090A" : "#A09480"}"/></linearGradient>
  </defs>`;
}

function hoodieGarment({ dark = true, back = false, print = "" }) {
  const seam = dark ? "#3A3A3D" : "#8D8270";
  const stitch = dark ? "#59595E" : "#7C715F";
  const ink = dark ? "#000" : "#6A5D4A";
  return `<g filter="url(#shadow)">
    <path d="${HOODIE_BODY}" fill="url(#hoodBody)" stroke="#050505" stroke-width="4"/>
    <path d="${HOODIE_BODY}" fill="url(#weave)" opacity="0.35"/>
    ${back ? `<path d="M 378 306 Q 500 348 622 306 L 616 254 Q 500 288 384 254 Z" fill="url(#hoodShade)" stroke="#050505" stroke-width="4"/><path d="M 392 296 Q 500 330 608 296" fill="none" stroke="${seam}" stroke-width="3" stroke-dasharray="6 5"/>` : HOOD_FRONT}
    <!-- folds -->
    <path d="M 300 600 Q 336 800 300 1052" fill="none" stroke="${ink}" stroke-width="28" opacity="0.22" stroke-linecap="round"/>
    <path d="M 700 600 Q 664 800 700 1052" fill="none" stroke="${dark ? "#fff" : "#fff"}" stroke-width="18" opacity="0.07" stroke-linecap="round"/>
    <path d="M 180 800 L 246 910" fill="none" stroke="${ink}" stroke-width="22" opacity="0.2" stroke-linecap="round"/>
    <path d="M 820 800 L 756 910" fill="none" stroke="${ink}" stroke-width="22" opacity="0.2" stroke-linecap="round"/>
    <!-- sleeves seams -->
    <path d="M 700 292 Q 730 440 744 560" fill="none" stroke="${seam}" stroke-width="2.5" stroke-dasharray="7 5"/>
    <path d="M 302 292 Q 274 440 258 560" fill="none" stroke="${seam}" stroke-width="2.5" stroke-dasharray="7 5"/>
    <!-- cuffs -->
    <g transform="rotate(-6 193 913)"><rect x="126" y="880" width="142" height="56" rx="4" fill="${dark ? "#0E0E10" : "#B9AD98"}" stroke="#050505" stroke-width="3"/><path d="M 140 890 V 926 M 156 890 V 926 M 172 890 V 926 M 188 890 V 926 M 204 890 V 926 M 220 890 V 926 M 236 890 V 926 M 252 890 V 926" stroke="${seam}" stroke-width="2.5"/></g>
    <g transform="rotate(6 807 913)"><rect x="734" y="880" width="142" height="56" rx="4" fill="${dark ? "#0E0E10" : "#B9AD98"}" stroke="#050505" stroke-width="3"/><path d="M 748 890 V 926 M 764 890 V 926 M 780 890 V 926 M 796 890 V 926 M 812 890 V 926 M 828 890 V 926 M 844 890 V 926 M 860 890 V 926" stroke="${seam}" stroke-width="2.5"/></g>
    <!-- ribbed hem -->
    <rect x="274" y="1040" width="452" height="58" rx="4" fill="${dark ? "#0D0D0F" : "#B9AD98"}" stroke="#050505" stroke-width="3"/>
    <path d="M 296 1046 V 1090 M 320 1046 V 1090 M 344 1046 V 1090 M 368 1046 V 1090 M 392 1046 V 1090 M 416 1046 V 1090 M 440 1046 V 1090 M 464 1046 V 1090 M 488 1046 V 1090 M 512 1046 V 1090 M 536 1046 V 1090 M 560 1046 V 1090 M 584 1046 V 1090 M 608 1046 V 1090 M 632 1046 V 1090 M 656 1046 V 1090 M 680 1046 V 1090 M 704 1046 V 1090" stroke="${stitch}" stroke-width="2" opacity="0.7"/>
    ${
      back
        ? ""
        : `<!-- kangaroo pocket -->
           <path d="M 356 862 L 644 862 L 672 1004 Q 500 1024 328 1004 Z" fill="${dark ? "#141416" : "#C7BBA6"}" stroke="${seam}" stroke-width="3"/>
           <path d="M 356 862 L 382 884 M 644 862 L 618 884 M 336 988 Q 500 1008 664 988" fill="none" stroke="${stitch}" stroke-width="2.5" stroke-dasharray="7 5"/>
           <!-- drawstrings -->
           <path d="M 456 356 C 450 430 448 500 452 556" fill="none" stroke="${C.bone}" stroke-width="9" stroke-linecap="round"/>
           <path d="M 544 356 C 552 430 548 480 552 532" fill="none" stroke="${C.bone}" stroke-width="9" stroke-linecap="round"/>
           <rect x="445" y="552" width="14" height="30" rx="4" fill="${dark ? C.violet : C.ink}"/>
           <rect x="545" y="528" width="14" height="30" rx="4" fill="${dark ? C.acid : C.ink}"/>
           <circle cx="456" cy="360" r="9" fill="${C.ink}" stroke="${C.bone}" stroke-width="2.5"/>
           <circle cx="544" cy="360" r="9" fill="${C.ink}" stroke="${C.bone}" stroke-width="2.5"/>`
    }
    ${print}
  </g>`;
}

function hoodieFrontPrint(dark = true) {
  const c1 = dark ? C.bone : C.ink;
  const c2 = dark ? C.lilac : C.violet;
  const c3 = dark ? C.acid : C.deep;
  return `<g transform="translate(0 0)">
    ${text(500, 506, "EXPERIMENTAL", `text-anchor="middle" font-family="${F.display}" font-size="50" fill="${c1}" letter-spacing="5"`)}
    ${text(500, 544, "ART DEPT. / KTM", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="17" fill="${c3}" letter-spacing="6"`)}
    ${triangleEye(500, 648, 164, { stroke: c2, sw: 9, eyeW: 188, accent: c3, sclera: dark ? C.bone : C.paper, iris: dark ? C.lilac : C.violet, pupil: C.ink, lashes: false, raysN: 20 })}
    ${text(500, 778, "STICK IT. WEAR IT. LIVE IT.", `text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="22" fill="${c1}" letter-spacing="3"`)}
    <!-- sleeve prints -->
    <text x="196" y="704" text-anchor="middle" font-family="${F.display}" font-size="34" fill="${c3}" letter-spacing="3" transform="rotate(-77 196 704)">STICK IT</text>
    <text x="804" y="744" text-anchor="middle" font-family="${F.display}" font-size="34" fill="${c3}" letter-spacing="3" transform="rotate(77 804 744)">LIVE IT</text>
  </g>`;
}

function hoodieBackPrint() {
  return `${text(500, 506, "STICKYNEPAL", `text-anchor="middle" font-family="${F.display}" font-size="116" fill="${C.bone}" letter-spacing="2"`)}
    ${text(500, 546, "ART FOR THE CREATIVELY RESTLESS", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="18" fill="${C.acid}" letter-spacing="5"`)}
    <rect x="180" y="568" width="640" height="3" fill="${C.violet}"/>
    ${burst(500, 744, 160, 214, 22, C.violet, 0, 'opacity="0.9"')}
    <circle cx="500" cy="744" r="154" fill="#0B0912"/>
    ${eyeArt(500, 744, 280, { sclera: C.bone, shade: C.ash, iris: C.lilac, irisMid: C.violet, irisDark: C.deep, pupil: C.ink, accent: C.acid, lid: C.ink, strokeScale: 1.05 })}
    ${text(500, 964, "NO RULES. JUST RITUALS.", `text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="28" fill="${C.bone}" letter-spacing="5"`)}`;
}

export function hoodieArt() {
  const main = artFile(`${studio(C.violet)}
    ${hoodieShade(true)}
    ${hoodieGarment({ dark: true, print: hoodieFrontPrint(true) })}
    ${hangTag(788, 566, 12)}
    ${sparkles([[112, 252, 1.1], [878, 290, 0.8], [122, 936, 0.8]], C.bone, 12)}
    ${specLabel("SN-MRC-003 / 420 GSM FLEECE", "HEAVYWEIGHT HOODIE / WASHED BLACK")}
  `, { w: W, h: H });
  const alt = artFile(`${studio(C.violet)}
    ${hoodieShade(false)}
    ${hoodieGarment({ dark: false, back: true, print: hoodieBackPrint() })}
    ${sparkles([[114, 270, 1.0], [882, 250, 0.8], [886, 900, 0.8], [116, 910, 0.9]], C.bone, 12)}
    ${specLabel("SN-MRC-003 / BACK VIEW", "BONE EDITION / HEAVYWEIGHT FLEECE")}
  `, { w: W, h: H });
  return { main, alt };
}

/* ───────────────────────── 04 · TOTE BAG ───────────────────────── */

function totePrint() {
  return `${text(500, 574, "★ STICKYNEPAL ★", `text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="32" fill="${C.ink}" letter-spacing="8"`)}
    ${rays(500, 752, 106, 206, 24, C.violet, 0, 'opacity="0.9"')}
    ${triangleEye(500, 756, 280, { stroke: C.violet, sw: 14, eyeW: 326, accent: C.ink, sclera: C.paper, iris: C.violet, irisMid: C.violet, irisDark: C.ink, pupil: C.paper, lashes: true })}
    ${text(500, 958, "CARRY YOUR OWN KIND OF CHAOS", `text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="24" fill="${C.ink}" letter-spacing="4"`)}
    ${text(500, 988, "KATHMANDU · NEPAL · EST. 2026", `text-anchor="middle" font-family="${F.mono}" font-size="15" fill="${C.deep}" letter-spacing="4"`)}
    <g transform="rotate(-12 706 630)">
      <rect x="668" y="596" width="84" height="68" fill="${C.ink}"/>
      ${text(710, 624, "MADE", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="16" fill="${C.bone}" letter-spacing="2"`)}
      ${text(710, 646, "TO STICK", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="16" fill="${C.acid}" letter-spacing="2"`)}
    </g>`;
}

function toteBag({ transform = "", handlesBack = true } = {}) {
  const id = nextId("tote") + "t";
  return `<g ${transform}>
    <defs><clipPath id="${id}"><path d="M 288 430 L 712 430 L 758 1056 Q 500 1090 242 1056 Z"/></clipPath></defs>
    <ellipse cx="500" cy="1106" rx="310" ry="34" fill="#000" opacity="0.55" filter="url(#glow)"/>
    <!-- back handle -->
    <path d="M 392 438 C 372 188 612 172 632 438" fill="none" stroke="#8D7F66" stroke-width="30" stroke-linecap="round"/>
    <path d="M 392 438 C 372 188 612 172 632 438" fill="none" stroke="#C4B698" stroke-width="15" stroke-linecap="round" stroke-dasharray="3 5"/>
    <!-- bag body -->
    <path d="M 288 430 L 712 430 L 758 1056 Q 500 1090 242 1056 Z" fill="url(#fabricCanvas)" stroke="#3A3226" stroke-width="5" filter="url(#shadow)"/>
    <g clip-path="url(#${id})">
      <path d="M 288 430 L 712 430 L 758 1056 Q 500 1090 242 1056 Z" fill="url(#weave)" opacity="0.5"/>
      <path d="M 240 1030 Q 500 1064 760 1030 L 758 1060 Q 500 1092 242 1060 Z" fill="#8E7D60" opacity="0.6"/>
      <path d="M 318 456 Q 330 760 302 1044" fill="none" stroke="#5A4D3A" stroke-width="24" opacity="0.2"/>
      <path d="M 696 456 Q 682 760 706 1044" fill="none" stroke="#FFF7E5" stroke-width="18" opacity="0.2"/>
      <path d="M 360 894 Q 500 926 650 892" fill="none" stroke="#5A4D3A" stroke-width="14" opacity="0.15"/>
      ${totePrint()}
    </g>
    <!-- stitching -->
    <path d="M 302 446 L 698 446" fill="none" stroke="#5C4F3B" stroke-width="3" stroke-dasharray="8 5"/>
    <path d="M 274 462 L 258 1026 Q 500 1058 742 1026 L 726 462" fill="none" stroke="#6A5B45" stroke-width="3" stroke-dasharray="8 5" opacity="0.85"/>
    <!-- front handle -->
    <path d="M 368 444 C 354 214 646 214 632 444" fill="none" stroke="#A7987A" stroke-width="32" stroke-linecap="round"/>
    <path d="M 368 444 C 354 214 646 214 632 444" fill="none" stroke="#D6C8AC" stroke-width="18" stroke-linecap="round"/>
    <path d="M 368 444 C 354 214 646 214 632 444" fill="none" stroke="#8B7C62" stroke-width="2.5" stroke-dasharray="7 6"/>
    <rect x="352" y="424" width="38" height="46" rx="4" fill="#B7A88A" stroke="#5B4E3A" stroke-width="3" transform="rotate(-4 371 447)"/>
    <rect x="610" y="424" width="38" height="46" rx="4" fill="#B7A88A" stroke="#5B4E3A" stroke-width="3" transform="rotate(4 629 447)"/>
    <g transform="rotate(8 676 502)"><rect x="656" y="470" width="120" height="50" fill="${C.violet}" filter="url(#shadow)"/>${text(716, 502, "SN · 004", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="19" fill="${C.bone}" letter-spacing="2"`)}</g>
  </g>`;
}

export function toteArt() {
  const main = artFile(`${studio(C.acid)}
    ${toteBag()}
    ${sparkles([[112, 244, 1.1], [878, 244, 0.9], [882, 878, 1.0], [120, 870, 0.8]], C.bone, 12)}
    ${specLabel("SN-MRC-004 / 12 OZ COTTON CANVAS", "EVERYDAY TOTE / NATURAL")}
  `, { w: W, h: H });
  const alt = artFile(`${studio(C.violet)}
    <g transform="translate(36 96) scale(0.86) rotate(-5 500 750)">${toteBag({ handlesBack: false })}</g>
    <g transform="translate(58 210) rotate(-12 120 120)"><circle cx="120" cy="120" r="78" fill="${C.bone}" stroke="${C.ink}" stroke-width="5"/>${star(120, 120, 60, 14, 8, C.violet)}${text(120, 214, "STICK IT", `text-anchor="middle" font-family="${F.display}" font-size="26" fill="${C.bone}" letter-spacing="3"`)}</g>
    <g transform="translate(722 742) rotate(9 120 120)"><rect x="44" y="42" width="152" height="152" rx="16" fill="${C.acid}" stroke="${C.ink}" stroke-width="5"/>${eyeArt(120, 118, 116, { sclera: C.acid, shade: C.acid, iris: C.ink, irisMid: C.ink, irisDark: C.ink, pupil: C.acid, accent: C.ink, lid: C.ink, strokeScale: 1.6, lashes: false })}</g>
    ${specLabel("SN-MRC-004 / PRINT DETAIL", "SCREEN PRINTED BOTH SIDES / 38 × 42 CM")}
  `, { w: W, h: H });
  return { main, alt };
}

/* ───────────────────────── 05 · LAPTOP WRAPS ───────────────────────── */

function wrapThirdEyeArt(w = 760, h = 480) {
  const cx = w / 2, cy = 262;
  return `<defs>
      <radialGradient id="twBg" cx="50%" cy="46%" r="80%"><stop offset="0" stop-color="#4C2C76"/><stop offset="0.52" stop-color="#1E1130"/><stop offset="1" stop-color="#07050B"/></radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#twBg)"/>
    <rect width="${w}" height="${h}" fill="url(#dots-bone)" opacity="0.08"/>
    ${orbit(cx, cy, 336, 124, -20, C.lilac, 4, 'opacity="0.65"')}
    ${orbit(cx, cy, 336, 124, 20, C.violet, 4, 'opacity="0.8"')}
    ${orbit(cx, cy, 190, 190, 0, C.lilac, 2, 'opacity="0.35" stroke-dasharray="3 12"')}
    ${rays(cx, cy, 122, 250, 34, C.lilac, 0, 'opacity="0.2"')}
    ${sparkles([[84, 150, 1.1], [676, 138, 0.9], [96, 372, 0.8], [664, 360, 1.0]], C.bone, 14)}
    ${text(cx, 54, "STICKYNEPAL", `text-anchor="middle" font-family="${F.display}" font-size="64" fill="${C.bone}" letter-spacing="6"`)}
    ${text(cx, 80, "KATHMANDU · NEPAL · SN-MRC-005", `text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="15" fill="${C.acid}" letter-spacing="5"`)}
    ${triangleEye(cx, cy, 190, { stroke: C.lilac, sw: 11, eyeW: 236, accent: C.acid, sclera: C.bone, iris: C.lilac, pupil: C.ink, lashes: true, raysN: 22 })}
    ${star(cx, cy + 8, 13, 4, 4, C.acid)}
    ${text(cx, 438, "SEE WHAT THEY CAN'T.", `text-anchor="middle" font-family="${F.display}" font-size="46" fill="${C.bone}" letter-spacing="5"`)}
    ${text(cx, 462, "FULL-LID VINYL WRAP · REMOVABLE · MATTE", `text-anchor="middle" font-family="${F.mono}" font-size="13" fill="${C.bone}" letter-spacing="3" opacity="0.7"`)}
  `;
}

function wrapGlitchArcadeArt(w = 760, h = 480) {
  const cx = w / 2 + 12, cy = 256, ew = 400;
  const R = rand(4242);
  let slices = "";
  for (let i = 0; i < 14; i++) {
    const sy = cy - 96 + R() * 192;
    const sh = 3 + R() * 12;
    const dx = (R() - 0.5) * 140;
    const col = [C.acid, C.violet, C.lilac, C.bone][i % 4];
    slices += `<rect x="${(cx - ew / 2).toFixed(0)}" y="${sy.toFixed(0)}" width="${ew}" height="${sh.toFixed(0)}" fill="${col}" opacity="${(0.3 + R() * 0.45).toFixed(2)}" transform="translate(${dx.toFixed(0)} 0)"/>`;
  }
  let pixels = "";
  for (let i = 0; i < 16; i++) {
    const px = R() * w, py = R() * h, s = 8 + Math.floor(R() * 4) * 8;
    pixels += `<rect x="${(px - (px % 8)).toFixed(0)}" y="${(py - (py % 8)).toFixed(0)}" width="${s}" height="${s}" fill="${[C.acid, C.violet, C.deep, C.bone][i % 4]}" opacity="${(0.25 + R() * 0.55).toFixed(2)}"/>`;
  }
  return `<defs>
      <radialGradient id="gaBg" cx="50%" cy="48%" r="78%"><stop offset="0" stop-color="#1E1429"/><stop offset="0.56" stop-color="#0C0A10"/><stop offset="1" stop-color="#050505"/></radialGradient>
      <linearGradient id="gaAcid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.acid}"/><stop offset="1" stop-color="#4E8F00"/></linearGradient>
      <linearGradient id="gaViolet" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.lilac}"/><stop offset="1" stop-color="${C.violet}"/></linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#gaBg)"/>
    <rect width="${w}" height="${h}" fill="url(#dots-bone)" opacity="0.07"/>
    <g transform="rotate(-6 150 74)">
      <rect x="-30" y="34" width="330" height="80" fill="url(#gaAcid)"/>
      <rect x="-30" y="34" width="330" height="80" fill="url(#dots-ink)" opacity="0.22"/>
      ${text(20, 98, "GLITCH", `font-family="${F.display}" font-size="72" fill="${C.ink}" letter-spacing="4"`)}
    </g>
    <g transform="rotate(-6 630 420)">
      <rect x="480" y="378" width="300" height="84" fill="url(#gaViolet)"/>
      ${text(750, 444, "ARCADE", `text-anchor="end" font-family="${F.display}" font-size="72" fill="${C.bone}" letter-spacing="4"`)}
    </g>
    <g transform="translate(${cx} ${cy})">
      <circle cx="0" cy="0" r="${ew * 0.55}" fill="none" stroke="${C.violet}" stroke-width="2" opacity="0.6" stroke-dasharray="2 12"/>
      ${rays(0, 0, ew * 0.42, ew * 0.66, 40, C.acid, 0, 'opacity="0.26"')}
      ${eyeArt(0, 0, ew, { sclera: C.bone, shade: C.ash, iris: C.acid, irisMid: "#5F9120", irisDark: C.deep, pupil: C.ink, accent: C.violet, lid: C.ink, strokeScale: 0.85 })}
    </g>
    ${slices}
    <rect x="${cx - ew / 2 - 12}" y="${cy - 4}" width="${ew + 24}" height="8" fill="${C.ink}"/>
    <rect x="${cx - ew / 2 - 12}" y="${cy - 18}" width="${ew * 0.45}" height="4" fill="${C.acid}"/>
    <rect x="${cx + 20}" y="${cy + 22}" width="${ew * 0.48}" height="4" fill="${C.lilac}"/>
    ${pixels}
    ${text(40, 462, "GLITCH ARCADE — NO SIGNAL, ALL VIBE", `font-family="${F.mono}" font-weight="700" font-size="13" fill="${C.acid}" letter-spacing="3" opacity="0.85"`)}
  `;
}

function laptopWrapProduct(kind) {
  const isGlitch = kind === "glitch-arcade";
  const id = nextId("wrap");
  const glow = isGlitch ? C.acid : C.violet;
  const code = isGlitch ? "SN-MRC-006" : "SN-MRC-005";
  const label = isGlitch ? "GLITCH ARCADE LAPTOP WRAP" : "THIRD EYE LAPTOP WRAP";
  const art = isGlitch ? wrapGlitchArcadeArt() : wrapThirdEyeArt();
  const lx = 110, ly = 196, lw = 780, lh = 492, lr = 26;

  const main = artFile(`${studio(glow)}
    <defs>
      <clipPath id="${id}lid"><rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="${lr}"/></clipPath>
      <linearGradient id="${id}edge" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2A282E"/><stop offset="0.5" stop-color="#111014"/><stop offset="1" stop-color="#2A282E"/></linearGradient>
    </defs>
    <g transform="rotate(-2.5 500 470)" filter="url(#shadow)">
      <!-- base lip peeking out under the lid -->
      <rect x="${lx + 16}" y="${ly + lh - 8}" width="${lw - 32}" height="30" rx="13" fill="url(#gunmetal)" stroke="#050505" stroke-width="4"/>
      <rect x="${lx + lw / 2 - 70}" y="${ly + lh - 8}" width="140" height="12" rx="6" fill="#050505" opacity="0.6"/>
      <!-- lid rim -->
      <rect x="${lx - 10}" y="${ly - 10}" width="${lw + 20}" height="${lh + 20}" rx="${lr + 8}" fill="url(#${id}edge)" stroke="#050505" stroke-width="4"/>
      <g clip-path="url(#${id}lid)">
        <g transform="translate(${lx} ${ly}) scale(${(lw / 760).toFixed(4)})">${art}</g>
        <!-- glass sheen -->
        <path d="M ${lx} ${ly} L ${lx + 250} ${ly} L ${lx + 30} ${ly + lh} L ${lx} ${ly + lh} Z" fill="#fff" opacity="0.08"/>
        <rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" fill="url(#dots-bone)" opacity="0.03"/>
      </g>
      <circle cx="${lx + lw / 2}" cy="${ly + 4}" r="5" fill="#050507" stroke="#2C2A30" stroke-width="2"/>
      <rect x="${lx + 14}" y="${ly + lh - 16}" width="${lw - 28}" height="3" rx="1.5" fill="#fff" opacity="0.14"/>
    </g>
    <g transform="rotate(-3 190 830)">
      <rect x="84" y="800" width="232" height="66" fill="${C.ink}" stroke="${C.line}" stroke-width="2"/>
      ${text(104, 830, "FULL-LID COVERAGE", `font-family="${F.mono}" font-weight="700" font-size="15" fill="${C.bone}" letter-spacing="2"`)}
      ${text(104, 851, "PEEL · ALIGN · SMOOTH", `font-family="${F.mono}" font-size="12" fill="${C.acid}" letter-spacing="2"`)}
    </g>
    ${sparkles([[118, 262, 1.0], [884, 286, 0.9], [146, 894, 0.8], [872, 884, 0.9]], C.bone, 12)}
    ${specLabel(`${code} / REMOVABLE MATTE VINYL`, label)}
  `, { w: W, h: H });

  const alt = artFile(`${studio(glow)}
    <defs><clipPath id="${id}sheet"><rect x="110" y="190" width="780" height="500" rx="22"/></clipPath></defs>
    <g transform="rotate(-2 500 450)" filter="url(#shadow)">
      <rect x="94" y="174" width="812" height="532" rx="30" fill="none" stroke="${C.bone}" stroke-width="2" stroke-dasharray="10 8" opacity="0.45"/>
      <g clip-path="url(#${id}sheet)"><g transform="translate(110 190) scale(${(780 / 760).toFixed(4)})">${art}</g></g>
      <rect x="110" y="190" width="780" height="500" rx="22" fill="none" stroke="${C.bone}" stroke-width="2" opacity="0.5"/>
      <path d="M 890 600 L 890 690 L 800 690 Z" fill="#EDE6D8"/>
      <path d="M 800 690 L 890 600" fill="none" stroke="#000" stroke-width="2" opacity="0.3"/>
    </g>
    ${text(60, 104, "PEEL. ALIGN. SMOOTH.", `font-family="${F.display}" font-size="62" fill="${C.bone}" letter-spacing="4"`)}
    ${text(940, 104, "AIR-RELEASE ADHESIVE", `text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="16" fill="${C.acid}" letter-spacing="4"`)}
    <g transform="rotate(3 500 900)">
      <rect x="160" y="850" width="680" height="112" fill="${C.ink}" stroke="${C.line}" stroke-width="2"/>
      ${text(196, 894, "IN THE BOX", `font-family="${F.mono}" font-weight="700" font-size="15" fill="${C.acid}" letter-spacing="4"`)}
      ${text(196, 930, "WRAP SHEET · PREP WIPE · SMOOTHING CARD", `font-family="${F.mono}" font-size="17" fill="${C.bone}" letter-spacing="2"`)}
    </g>
    ${sparkles([[104, 250, 0.9], [902, 840, 0.9], [112, 900, 0.8]], C.bone, 12)}
    ${specLabel(`${code} / FLAT SHEET VIEW`, label)}
  `, { w: W, h: H });

  return { main, alt };
}

export function thirdEyeLaptopWrapArt() {
  return laptopWrapProduct("third-eye");
}

export function glitchArcadeLaptopWrapArt() {
  return laptopWrapProduct("glitch-arcade");
}
