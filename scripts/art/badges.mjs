import {
  C, F, artFile, productStage, grain, star, sparkles, burst, rays, orbit, barcode, flower,
  eyeArt, circleText, text, cornerMarks, nextId, rand
} from "../art-lib.mjs";

function pinBadge({ r = 330, rim = "url(#silver)", cx = 500, cy = 498, art = "" }) {
  const id = nextId("badge");
  return `<g filter="url(#shadow)">
    <circle cx="${cx}" cy="${cy}" r="${r + 12}" fill="${rim}"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${rim}"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 15}" fill="#0B0B0B"/>
    <clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r - 25}"/></clipPath>
    <g clip-path="url(#${id})">${art}</g>
    <circle cx="${cx}" cy="${cy}" r="${r - 25}" fill="none" stroke="${C.ink}" stroke-width="3" opacity="0.8"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 8}" fill="none" stroke="${C.ink}" stroke-width="2.5" opacity="0.6"/>
    <!-- rim highlight -->
    <path d="M ${cx - r * 0.88} ${cy - r * 0.2} A ${r} ${r} 0 0 1 ${cx - r * 0.1} ${cy - r * 0.92}" fill="none" stroke="#FFF7E8" stroke-width="7" opacity="0.42" stroke-linecap="round"/>
    <path d="M ${cx + r * 0.2} ${cy + r * 0.9} A ${r} ${r} 0 0 0 ${cx + r * 0.89} ${cy + r * 0.22}" fill="none" stroke="#000" stroke-width="6" opacity="0.35" stroke-linecap="round"/>
    <!-- gloss -->
    <path d="M ${cx - r * 0.72} ${cy - r * 0.64} Q ${cx - r * 0.15} ${cy - r * 0.9} ${cx + r * 0.35} ${cy - r * 0.74} Q ${cx - r * 0.15} ${cy - r * 0.68} ${cx - r * 0.6} ${cy - r * 0.34} Z" fill="#fff" opacity="0.10"/>
  </g>`;
}

function badgeBack(cx, cy, r, rim = "url(#silver)") {
  return `<g filter="url(#shadow)">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${rim}"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 12}" fill="#A9A296"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 30}" fill="none" stroke="#6F685E" stroke-width="2" stroke-dasharray="4 5"/>
    ${text(cx, cy + r * 0.62, "STICKYNEPAL · KTM · NEPAL", `text-anchor="middle" font-family="${F.mono}" font-size="${Math.round(r * 0.065)}" fill="#4A453F" letter-spacing="2"`)}
    <g transform="rotate(-32 ${cx} ${cy})">
      <rect x="${cx - r * 0.62}" y="${cy - 10}" width="${r * 1.24}" height="20" rx="10" fill="url(#silver)" stroke="#54504A" stroke-width="3"/>
      <circle cx="${cx - r * 0.62}" cy="${cy}" r="16" fill="none" stroke="#54504A" stroke-width="6"/>
      <path d="M ${cx + r * 0.5} ${cy} L ${cx + r * 0.72} ${cy - 30}" fill="none" stroke="#54504A" stroke-width="6" stroke-linecap="round"/>
      <circle cx="${cx + r * 0.5}" cy="${cy}" r="22" fill="#8D8579" stroke="#54504A" stroke-width="4"/>
    </g>
    <circle cx="${cx}" cy="${cy}" r="${r - 6}" fill="none" stroke="#fff" stroke-width="3" opacity="0.25"/>
  </g>`;
}

/* ───────────────────────── 01 · CHAOS CLUB ───────────────────────── */

export function chaosClubArt() {
  const art = `<circle cx="500" cy="498" r="310" fill="#0B0B0B"/>
    <rect x="160" y="250" width="680" height="64" fill="url(#check-acid)" transform="rotate(-7 500 498)"/>
    <rect x="160" y="686" width="680" height="64" fill="url(#check-acid)" transform="rotate(-7 500 498)"/>
    ${rays(500, 498, 110, 320, 30, C.deep, 0, 'opacity="0.45"')}
    ${burst(500, 498, 190, 236, 16, C.acid, 8)}
    <circle cx="500" cy="498" r="188" fill="#0B0B0B" stroke="${C.bone}" stroke-width="3"/>
    ${star(500, 498, 164, 36, 8, C.violet, 0, 'opacity="0.55"')}
    ${circleText(500, 498, 280, "CHAOS CLUB ✦ CHAOS CLUB ✦ CHAOS CLUB ✦", `font-family="${F.display}" font-size="36" fill="${C.bone}" letter-spacing="6"`)}
    ${circleText(500, 498, 280, "EST. WHENEVER · NO EXIT · KTM", `font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.acid}" letter-spacing="4"`, true)}
    <g transform="rotate(-7 500 498)">
      <text x="500" y="482" text-anchor="middle" font-family="${F.display}" font-size="150" fill="${C.bone}" letter-spacing="3">CHAOS</text>
      <text x="500" y="618" text-anchor="middle" font-family="${F.display}" font-size="150" fill="${C.acid}" letter-spacing="3">CLUB</text>
    </g>
    <text x="500" y="664" text-anchor="middle" font-family="${F.mono}" font-weight="700" font-size="19" fill="${C.bone}" letter-spacing="5">MEMBERSHIP: QUESTIONABLE</text>
    <rect x="160" y="360" width="680" height="270" fill="url(#dots-bone)" opacity="0.08"/>`;
  const main = artFile(`${productStage("dark", { glow: C.acid, r: 580 })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <g transform="rotate(-4 500 498)">${pinBadge({ art })}</g>
    ${sparkles([[120, 218, 1.3], [882, 250, 0.9], [874, 750, 1.2], [116, 716, 0.8]], C.acid, 12)}
    ${text(58, 948, "SN-BDG-001 / Ø 58 · 32 MM", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 948, "METAL PIN BADGE", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("dark", { glow: C.violet, r: 600 })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.3)}
    <g transform="translate(-168 26) scale(0.74) rotate(-8 500 498)">${pinBadge({ r: 360, art })}</g>
    ${badgeBack(700, 640, 158)}
    <rect x="560" y="842" width="380" height="66" fill="${C.acid}"/>
    ${text(750, 886, "SAFETY PIN + CLUTCH", `text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="33" fill="${C.ink}" letter-spacing="3"`)}
    ${text(78, 940, "WEAR IT LOUD.", `font-family="${F.display}" font-size="44" fill="${C.bone}" letter-spacing="4"`)}
  `);
  return { main, alt };
}

/* ───────────────────────── 02 · NO RULES ───────────────────────── */

export function noRulesArt() {
  const art = `<circle cx="500" cy="498" r="310" fill="${C.acid}"/>
    <rect x="150" y="180" width="700" height="640" fill="url(#dots-ink)" opacity="0.16"/>
    <g transform="rotate(-8 500 498)">
      <rect x="120" y="640" width="760" height="72" fill="url(#stripes-ink)"/>
      <rect x="120" y="286" width="760" height="22" fill="${C.ink}"/>
    </g>
    ${burst(742, 392, 76, 104, 14, C.violet, 6)}
    ${star(742, 392, 42, 10, 4, C.bone)}
    <g transform="rotate(-5 500 498)">
      <text x="484" y="492" text-anchor="middle" font-family="${F.display}" font-size="270" fill="${C.ink}" letter-spacing="2">NO</text>
      <text x="476" y="672" text-anchor="middle" font-family="${F.display}" font-size="196" fill="none" stroke="${C.ink}" stroke-width="7" letter-spacing="4">RULES</text>
      <text x="488" y="676" text-anchor="middle" font-family="${F.display}" font-size="196" fill="${C.ink}" letter-spacing="4" opacity="0.12">RULES</text>
    </g>
    ${circleText(500, 498, 278, "NO RULES ✦ NO RULES ✦ NO RULES ✦ NO RULES ✦", `font-family="${F.display}" font-size="34" fill="${C.ink}" letter-spacing="5"`)}
    ${circleText(500, 498, 284, "BREAK FIRST · APOLOGIZE NEVER · SN-002", `font-family="${F.mono}" font-weight="700" font-size="19" fill="${C.ink}" letter-spacing="3"`, true)}
    <path d="M 262 580 L 310 610 L 286 624 L 330 672" fill="none" stroke="${C.bone}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="292" cy="388" r="34" fill="${C.ink}"/>
    <path d="M 276 388 L 290 402 L 310 374" fill="none" stroke="${C.acid}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  const main = artFile(`${productStage("dark", { glow: C.acid, r: 590 })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <g transform="rotate(4 500 498)">${pinBadge({ art, rim: "url(#gunmetal)" })}</g>
    ${sparkles([[112, 232, 1.2], [882, 230, 0.9], [886, 748, 1.3], [116, 735, 0.8]], C.bone, 12)}
    ${text(58, 948, "SN-BDG-002 / Ø 58 · 32 MM", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 948, "METAL PIN BADGE", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("paper", { tone: "#C9BEA9" })}
    <rect width="1000" height="1000" fill="url(#dots-ink)" opacity="0.2"/>
    ${cornerMarks(1000, 1000, 38, C.ink, 0.4)}
    <g transform="translate(-80 -60) scale(0.8) rotate(-9 500 498)">${pinBadge({ r: 360, art, rim: "url(#gunmetal)" })}</g>
    ${badgeBack(730, 660, 150, "url(#gunmetal)")}
    ${text(928, 932, "HARD ENAMEL / 58 · 32 MM", `text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="19" fill="${C.ink}" letter-spacing="3"`)}
  `);
  return { main, alt };
}

/* ───────────────────────── 03 · ALIEN SOCIETY ───────────────────────── */

export function alienSocietyArt() {
  const id = nextId("alien");
  const art = `<defs><radialGradient id="${id}" cx="50%" cy="42%" r="65%"><stop offset="0" stop-color="#3F2B65"/><stop offset="0.55" stop-color="#171126"/><stop offset="1" stop-color="#07060D"/></radialGradient></defs>
    <circle cx="500" cy="498" r="310" fill="url(#${id})"/>
    ${sparkles([[260, 336, 1.1], [744, 330, 1.3], [270, 650, 0.8], [742, 652, 1.0], [500, 232, 0.8]], C.bone, 12)}
    ${orbit(500, 498, 282, 90, -24, C.lilac, 2.2, 'opacity="0.7"')}
    ${orbit(500, 498, 270, 270, 0, C.acid, 1.8, 'opacity="0.45" stroke-dasharray="3 10"')}
    <circle cx="760" cy="420" r="30" fill="${C.acid}"/>
    <ellipse cx="760" cy="420" rx="54" ry="12" fill="none" stroke="${C.bone}" stroke-width="2.5" transform="rotate(-22 760 420)"/>
    <circle cx="248" cy="566" r="18" fill="${C.violet}"/>
    <!-- alien head -->
    <g filter="url(#glow)">
      <path d="M 500 300 C 594 300 628 384 622 466 C 614 562 558 654 500 682 C 442 654 386 562 378 466 C 372 384 406 300 500 300 Z" fill="#0A0714" stroke="${C.acid}" stroke-width="11"/>
    </g>
    <path d="M 422 322 C 398 282 392 260 372 242" fill="none" stroke="${C.acid}" stroke-width="9" stroke-linecap="round"/>
    <path d="M 578 322 C 602 282 608 260 628 242" fill="none" stroke="${C.acid}" stroke-width="9" stroke-linecap="round"/>
    <circle cx="366" cy="236" r="14" fill="${C.bone}"/>
    <circle cx="634" cy="236" r="14" fill="${C.bone}"/>
    <path d="M 408 452 Q 444 402 494 460 Q 448 500 408 452 Z" fill="${C.acid}"/>
    <path d="M 592 452 Q 556 402 506 460 Q 552 500 592 452 Z" fill="${C.acid}"/>
    <ellipse cx="452" cy="456" rx="14" ry="24" fill="#0A0714" transform="rotate(-18 452 456)"/>
    <ellipse cx="548" cy="456" rx="14" ry="24" fill="#0A0714" transform="rotate(18 548 456)"/>
    <path d="M 476 560 Q 500 574 524 560" fill="none" stroke="${C.acid}" stroke-width="6" stroke-linecap="round"/>
    <path d="M 486 590 Q 500 598 514 590" fill="none" stroke="${C.lilac}" stroke-width="4" stroke-linecap="round"/>
    <path d="M 404 512 L 412 530 M 596 512 L 588 530 M 500 516 L 500 544" stroke="${C.violet}" stroke-width="3" opacity="0.8"/>
    ${circleText(500, 498, 282, "ALIEN SOCIETY ✦ ALIEN SOCIETY ✦ ALIEN SOCIETY ✦", `font-family="${F.display}" font-size="36" fill="${C.bone}" letter-spacing="4"`)}
    ${circleText(500, 498, 286, "MEMBERS FROM ELSEWHERE · EST. UNKNOWN", `font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.acid}" letter-spacing="4"`, true)}
    <rect x="180" y="470" width="640" height="460" fill="url(#dots-bone)" opacity="0.07"/>`;
  const main = artFile(`${productStage("dark", { glow: C.violet, r: 590 })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <g transform="rotate(-3 500 498)">${pinBadge({ art })}</g>
    ${sparkles([[118, 224, 1.3], [884, 248, 0.9], [878, 752, 1.1], [120, 720, 0.8]], C.acid, 12)}
    ${text(58, 948, "SN-BDG-003 / Ø 58 · 32 MM", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 948, "GLOW-IN-DARK ENAMEL", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("dark", { glow: C.ultra, r: 600 })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.3)}
    <g transform="translate(-164 22) scale(0.74) rotate(7 500 498)">${pinBadge({ art })}</g>
    ${badgeBack(700, 640, 158)}
    <rect x="560" y="842" width="380" height="66" fill="${C.violet}"/>
    ${text(750, 886, "GLOW ENAMEL / 58 · 32 MM", `text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="33" fill="${C.bone}" letter-spacing="3"`)}
    ${text(78, 940, "TAKE US TO YOUR LEADER.", `font-family="${F.display}" font-size="40" fill="${C.bone}" letter-spacing="3"`)}
  `);
  return { main, alt };
}

/* ───────────────────────── 04 · ANTI SOCIAL ───────────────────────── */

export function antiSocialArt() {
  const art = `<circle cx="500" cy="498" r="310" fill="${C.paper}"/>
    <circle cx="500" cy="498" r="310" fill="url(#dots-ink)" opacity="0.15"/>
    <circle cx="636" cy="414" r="150" fill="${C.violet}" opacity="0.92"/>
    <circle cx="636" cy="414" r="150" fill="url(#dots-bone)" opacity="0.22"/>
    <!-- crossed arrows -->
    <g stroke="${C.ink}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none" filter="url(#roughSm)">
      <path d="M 296 690 L 694 316"/><path d="M 650 310 L 700 312 L 690 360"/>
      <path d="M 704 690 L 306 316"/><path d="M 350 310 L 300 312 L 310 360"/>
    </g>
    <g transform="rotate(-4 500 498)" filter="url(#roughSm)">
      <text x="900" y="538" text-anchor="end" font-family="${F.serif}" font-weight="700" font-style="italic" font-size="236" fill="${C.ink}" letter-spacing="-8">ANTI</text>
      <text x="112" y="706" text-anchor="start" font-family="${F.display}" font-size="226" fill="${C.ink}" letter-spacing="2">SOCIAL</text>
    </g>
    <rect x="180" y="562" width="640" height="22" fill="${C.ink}"/>
    <rect x="196" y="570" width="240" height="46" fill="${C.acid}" transform="rotate(-4 316 593)"/>
    <text x="314" y="604" text-anchor="middle" font-family="${F.display}" font-size="32" fill="${C.ink}" letter-spacing="3" transform="rotate(-4 316 593)">BY CHOICE</text>
    ${circleText(500, 498, 278, "ANTI SOCIAL ✦ ANTI SOCIAL ✦ ANTI SOCIAL ✦", `font-family="${F.display}" font-size="36" fill="${C.bone}" letter-spacing="6"`)}
    ${circleText(500, 498, 282, "NOT HERE FOR SMALL TALK · SN-004", `font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.acid}" letter-spacing="4"`, true)}
    <rect x="180" y="170" width="640" height="620" fill="url(#dots-ink)" opacity="0.08"/>`;
  const main = artFile(`${productStage("dark", { glow: C.violet, r: 590 })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <g transform="rotate(3 500 498)">${pinBadge({ art, rim: "url(#gunmetal)" })}</g>
    ${sparkles([[114, 228, 1.2], [884, 242, 0.9], [878, 746, 1.2], [118, 722, 0.8]], C.bone, 12)}
    ${text(58, 948, "SN-BDG-004 / Ø 58 · 32 MM", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 948, "METAL PIN BADGE", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("paper", { tone: "#C6BAA5" })}
    <rect width="1000" height="1000" fill="url(#dots-ink)" opacity="0.2"/>
    ${cornerMarks(1000, 1000, 38, C.ink, 0.4)}
    <g transform="translate(-90 -55) scale(0.8) rotate(-7 500 498)">${pinBadge({ r: 360, art, rim: "url(#gunmetal)" })}</g>
    ${badgeBack(730, 660, 150, "url(#gunmetal)")}
    ${text(928, 932, "MATTE BLACK NICKEL / 58 · 32 MM", `text-anchor="end" font-family="${F.mono}" font-weight="700" font-size="19" fill="${C.ink}" letter-spacing="3"`)}
  `);
  return { main, alt };
}

/* ───────────────────────── 05 · SPACE CADET ───────────────────────── */

export function spaceCadetArt() {
  const id = nextId("cadet");
  const art = `<defs><radialGradient id="${id}" cx="50%" cy="40%" r="68%"><stop offset="0" stop-color="#2A1F55"/><stop offset="0.55" stop-color="#110D22"/><stop offset="1" stop-color="#06050C"/></radialGradient></defs>
    <circle cx="500" cy="498" r="310" fill="url(#${id})"/>
    ${sparkles([[240, 316, 1.0], [760, 298, 1.2], [248, 610, 0.8], [764, 592, 1.1], [330, 262, 0.7], [676, 684, 0.8]], C.bone, 11)}
    ${orbit(500, 520, 250, 250, 0, C.violet, 2, 'opacity="0.6"')}
    ${orbit(500, 524, 286, 82, -18, C.acid, 7, 'opacity="0.85"')}
    <!-- helmet -->
    <g filter="url(#shadow)">
      <circle cx="500" cy="498" r="158" fill="${C.bone}"/>
      <circle cx="500" cy="498" r="158" fill="none" stroke="${C.ink}" stroke-width="6"/>
      <path d="M 376 438 Q 500 384 624 438 L 632 560 Q 500 628 368 560 Z" fill="#13101F" stroke="${C.ink}" stroke-width="8"/>
      <path d="M 398 468 Q 500 420 602 468 L 602 502 Q 500 462 398 502 Z" fill="${C.lilac}" opacity="0.45"/>
      <path d="M 410 520 Q 470 552 540 548" fill="none" stroke="${C.acid}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
      <circle cx="612" cy="500" r="26" fill="${C.violet}" stroke="${C.ink}" stroke-width="6"/>
      <circle cx="612" cy="500" r="9" fill="${C.acid}"/>
      <rect x="466" y="640" width="68" height="34" fill="${C.bone}" stroke="${C.ink}" stroke-width="5"/>
      <path d="M 404 652 Q 500 692 596 652 L 618 714 Q 500 744 382 714 Z" fill="${C.bone}" stroke="${C.ink}" stroke-width="6"/>
      <circle cx="500" cy="706" r="14" fill="${C.violet}" stroke="${C.ink}" stroke-width="4"/>
    </g>
    <path d="M 500 340 L 500 288" stroke="${C.bone}" stroke-width="5"/>
    ${star(500, 276, 20, 5, 4, C.acid)}
    ${circleText(500, 498, 278, "SPACE CADET ✦ SPACE CADET ✦ SPACE CADET ✦", `font-family="${F.display}" font-size="38" fill="${C.bone}" letter-spacing="5"`)}
    ${circleText(500, 498, 284, "ORBIT 27 · LOST BUT LOOKING GOOD", `font-family="${F.mono}" font-weight="700" font-size="20" fill="${C.acid}" letter-spacing="4"`, true)}
    <circle cx="278" cy="404" r="20" fill="${C.acid}"/>
    <circle cx="742" cy="600" r="14" fill="${C.violet}"/>`;
  const main = artFile(`${productStage("dark", { glow: C.ultra, r: 590 })}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.35)}
    <g transform="rotate(-4 500 498)">${pinBadge({ art })}</g>
    ${sparkles([[118, 224, 1.3], [882, 242, 0.9], [878, 750, 1.2], [120, 718, 0.8]], C.acid, 12)}
    ${text(58, 948, "SN-BDG-005 / Ø 58 · 32 MM", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
    ${text(942, 948, "GLOW-IN-DARK ENAMEL", `text-anchor="end" font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="3"`)}
  `);
  const alt = artFile(`${productStage("violet")}
    ${cornerMarks(1000, 1000, 38, C.bone, 0.3)}
    <g transform="translate(-164 22) scale(0.74) rotate(8 500 498)">${pinBadge({ art })}</g>
    ${badgeBack(700, 640, 158)}
    <rect x="560" y="842" width="380" height="66" fill="${C.acid}"/>
    ${text(750, 886, "GLOW ENAMEL / 58 · 32 MM", `text-anchor="middle" font-family="${F.cond}" font-weight="700" font-size="33" fill="${C.ink}" letter-spacing="3"`)}
    ${text(78, 940, "ORBIT 27 · REPORTING FOR DUTY.", `font-family="${F.display}" font-size="37" fill="${C.bone}" letter-spacing="3"`)}
  `);
  return { main, alt };
}
