import { C, F, svgDoc, grain, star, sparkles, burst, rays, orbit, barcode, eyeArt, triangleEye, text, nextId, rand } from "../art-lib.mjs";

export function logoMarkSvg(size = 512, bg = "#080808") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}">
    <rect width="512" height="512" rx="86" fill="${bg}"/>
    <circle cx="256" cy="256" r="192" fill="none" stroke="${C.bone}" stroke-width="4"/>
    <circle cx="256" cy="256" r="180" fill="none" stroke="${C.bone}" stroke-width="1.2" opacity="0.45" stroke-dasharray="2 7"/>
    <!-- orbit -->
    <ellipse cx="256" cy="256" rx="226" ry="82" fill="none" stroke="${C.bone}" stroke-width="7" transform="rotate(-24 256 256)"/>
    <ellipse cx="256" cy="256" rx="226" ry="82" fill="none" stroke="${C.violet}" stroke-width="3" transform="rotate(-24 256 256)" opacity="0.7"/>
    <!-- monogram -->
    <text x="192" y="336" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-style="italic" font-size="264" fill="${C.bone}" letter-spacing="-16">S</text>
    <text x="326" y="336" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-style="italic" font-size="264" fill="${C.bone}" letter-spacing="-16">N</text>
    <!-- stars -->
    ${star(256, 92, 26, 6, 4, C.bone)}
    ${star(390, 120, 22, 5, 4, C.violet)}
    ${star(256, 420, 22, 5, 4, C.bone)}
    ${star(122, 372, 12, 3, 4, C.acid)}
    ${star(402, 350, 11, 3, 4, C.bone)}
  </svg>`;
}

export function logoMarkLightSvg(size = 512) {
  return logoMarkSvg(size, "#111111");
}

export function homeOgSvg() {
  const id = nextId("og");
  const w = 1200, h = 630;
  return svgDoc(w, h, `
    <defs>
      <radialGradient id="${id}" cx="76%" cy="46%" r="52%"><stop offset="0" stop-color="${C.violet}" stop-opacity="0.55"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient>
      <pattern id="ogdots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2.2" fill="${C.bone}"/></pattern>
    </defs>
    <rect width="${w}" height="${h}" fill="#080808"/>
    <rect width="${w}" height="${h}" fill="url(#${id})"/>
    <rect width="${w}" height="${h}" fill="url(#ogdots)" opacity="0.06"/>
    <rect x="34" y="34" width="1132" height="562" fill="none" stroke="${C.line}" stroke-width="2"/>
    ${text(70, 92, "INDEPENDENT ART & EXPERIMENTAL MERCH — KATHMANDU, NEPAL", `font-family="${F.mono}" font-size="19" fill="${C.ash}" letter-spacing="4"`)}
    <text x="64" y="268" font-family="${F.display}" font-size="188" fill="${C.bone}" letter-spacing="2">STICKY</text>
    <text x="64" y="438" font-family="${F.display}" font-size="188" fill="${C.violet}" letter-spacing="2">NEPAL</text>
    <text x="70" y="512" font-family="${F.display}" font-size="46" fill="${C.acid}" letter-spacing="5">STICK IT. WEAR IT. LIVE IT.</text>
    <text x="70" y="562" font-family="${F.mono}" font-size="20" fill="${C.ash}" letter-spacing="4">YOUR WORLD. YOUR WALL. YOUR RULES.</text>
    <g transform="translate(866 312)">
      ${rays(0, 0, 170, 280, 28, C.lilac, 0, 'opacity="0.35"')}
      ${orbit(0, 0, 252, 252, 0, C.lilac, 2, 'opacity="0.45"')}
      ${orbit(0, 0, 256, 92, -24, C.lilac, 3, 'opacity="0.85"')}
      ${triangleEye(0, 12, 300, { stroke: C.lilac, sw: 14, eyeW: 346, accent: C.acid, sclera: C.bone, iris: C.lilac, glow: true })}
      ${star(0, -228, 22, 5, 4, C.acid)}
      ${star(206, -140, 16, 4, 4, C.bone)}
      ${star(-208, 132, 14, 4, 4, C.bone)}
    </g>
    ${grain(w, h, 0.18)}
  `, { bg: C.ink });
}

export function shopOgSvg() {
  const id = nextId("og");
  const w = 1200, h = 630;
  return svgDoc(w, h, `
    <defs><radialGradient id="${id}" cx="20%" cy="30%" r="70%"><stop offset="0" stop-color="${C.violet}" stop-opacity="0.4"/><stop offset="1" stop-color="${C.violet}" stop-opacity="0"/></radialGradient></defs>
    <rect width="${w}" height="${h}" fill="#111111"/>
    <rect width="${w}" height="${h}" fill="url(#${id})"/>
    <rect x="0" y="0" width="360" height="${h}" fill="${C.violet}"/>
    <rect x="0" y="0" width="360" height="${h}" fill="url(#ogdots)" opacity="0.16"/>
    ${text(56, 118, "STICKYNEPAL", `font-family="${F.display}" font-size="58" fill="${C.bone}" letter-spacing="3"`)}
    ${text(56, 182, "CATALOGUE / SS-MMXXVI", `font-family="${F.mono}" font-size="20" fill="${C.acid}" letter-spacing="4"`)}
    ${star(180, 360, 120, 28, 4, C.bone)}
    ${text(180, 580, "INDEPENDENT ART. MADE TO STICK.", `text-anchor="middle" font-family="${F.mono}" font-size="16" fill="${C.bone}" letter-spacing="2"`)}
    <text x="420" y="318" font-family="${F.display}" font-size="150" fill="${C.bone}" letter-spacing="2">THE</text>
    <text x="420" y="472" font-family="${F.display}" font-size="150" fill="${C.acid}" letter-spacing="2">COLLECTION.</text>
    <text x="424" y="548" font-family="${F.mono}" font-size="25" fill="${C.ash}" letter-spacing="4">FIND SOMETHING THAT FEELS LIKE YOU.</text>
    ${barcode(1010, 496, 130, 54, C.bone, 5)}
    ${grain(w, h, 0.18)}
  `, { bg: C.ink });
}
