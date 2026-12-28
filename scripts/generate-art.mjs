import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import * as Stickers from "./art/stickers.mjs";
import * as Badges from "./art/badges.mjs";
import * as Merch from "./art/merch.mjs";
import * as Posters from "./art/posters.mjs";
import { wallpaperArt, WALLPAPER_SLUGS } from "./art/wallpapers.mjs";
import { bandStickerArt, BAND_STICKER_SLUGS } from "./art/band-stickers.mjs";
import { logoMarkSvg, homeOgSvg, shopOgSvg } from "./art/brand.mjs";

const root = process.cwd();
const pub = path.join(root, "public");
const productDir = path.join(pub, "art/products");
const wallpaperDir = path.join(pub, "art/wallpapers");
const bandStickerDir = path.join(pub, "art/band-stickers");
const brandDir = path.join(pub, "art/brand");
const ogDir = path.join(pub, "og");
for (const d of [productDir, wallpaperDir, bandStickerDir, brandDir, ogDir]) fs.mkdirSync(d, { recursive: true });

const products = [
  ["third-eye", Stickers.thirdEyeArt],
  ["total-chaos", Stickers.totalChaosArt],
  ["lost-in-space", Stickers.lostInSpaceArt],
  ["mind-control", Stickers.mindControlArt],
  ["no-signal", Stickers.noSignalArt],
  ["stay-weird", Stickers.stayWeirdArt],
  ["sticker-sheet-12", Stickers.stickerSheetArt],
  ["third-eye-laptop-wrap", Merch.thirdEyeLaptopWrapArt],
  ["glitch-arcade-laptop-wrap", Merch.glitchArcadeLaptopWrapArt],
  ["chaos-club", Badges.chaosClubArt],
  ["no-rules", Badges.noRulesArt],
  ["alien-society", Badges.alienSocietyArt],
  ["anti-social", Badges.antiSocialArt],
  ["space-cadet", Badges.spaceCadetArt],
  ["stickynepal-graphic-tee", Merch.graphicTeeArt],
  ["underground-oversized-tee", Merch.oversizedTeeArt],
  ["experimental-art-hoodie", Merch.hoodieArt],
  ["stickynepal-tote-bag", Merch.toteArt],
  ["total-chaos-poster", Posters.totalChaosPosterArt],
  ["the-third-eye", Posters.thirdEyePosterArt],
  ["lost-civilization", Posters.lostCivilizationPosterArt],
  ["after-dark", Posters.afterDarkPosterArt]
];

let count = 0;
for (const [slug, fn] of products) {
  const { main, alt } = fn();
  fs.writeFileSync(path.join(productDir, `${slug}-1.svg`), main);
  fs.writeFileSync(path.join(productDir, `${slug}-2.svg`), alt);
  count += 2;
}
console.log(`✓ ${count} product artworks written`);

// Band stickers (flagship line) — rasterised PNG mockups, 1000×1000
for (const slug of BAND_STICKER_SLUGS) {
  const build = bandStickerArt[slug];
  for (const [n, holo] of [[1, false], [2, true]]) {
    const svg = build(holo);
    await sharp(Buffer.from(svg)).resize(1000, 1000).png({ compressionLevel: 9 }).toFile(path.join(bandStickerDir, `${slug}-${n}.png`));
  }
  console.log(`✓ band sticker ${slug} (matte + holographic)`);
}

for (const slug of WALLPAPER_SLUGS) {
  const { main, alt } = wallpaperArt(slug);
  const sceneSvg = path.join(wallpaperDir, `${slug}-scene.svg`);
  const panelsSvg = path.join(wallpaperDir, `${slug}-panels.svg`);
  fs.writeFileSync(sceneSvg, main);
  fs.writeFileSync(panelsSvg, alt);
  // 1000×1200 artboard → 1400×1680 PNG product images
  await sharp(Buffer.from(main)).resize(1400, 1680).png({ compressionLevel: 9 }).toFile(path.join(wallpaperDir, `${slug}-scene.png`));
  await sharp(Buffer.from(alt)).resize(1400, 1680).png({ compressionLevel: 9 }).toFile(path.join(wallpaperDir, `${slug}-panels.png`));
  console.log(`✓ wallpaper mural ${slug} (café scene + flat panels)`);
}

// Brand marks
fs.writeFileSync(path.join(brandDir, "logo-mark.svg"), logoMarkSvg(512));
await sharp(Buffer.from(logoMarkSvg(512))).resize(512, 512).png().toFile(path.join(pub, "icon.png"));
await sharp(Buffer.from(logoMarkSvg(180))).resize(180, 180).png().toFile(path.join(pub, "apple-icon.png"));
fs.writeFileSync(path.join(pub, "favicon.svg"), logoMarkSvg(64).replace('width="64" height="64"', 'width="64" height="64"'));

// Open Graph images
await sharp(Buffer.from(homeOgSvg())).resize(1200, 630).png().toFile(path.join(ogDir, "home.png"));
await sharp(Buffer.from(shopOgSvg())).resize(1200, 630).png().toFile(path.join(ogDir, "shop.png"));
console.log("✓ brand marks + OG images written");

// Hero bust: credited CC BY 2.0 photo, xerox-graded into bone/black
const bustSrc = path.join(root, "scripts/assets/david-source.jpg");
if (fs.existsSync(bustSrc)) {
  await sharp(bustSrc)
    .resize({ width: 960 })
    .grayscale()
    .linear(1.55, -105)
    .normalise()
    .tint({ r: 236, g: 229, b: 216 })
    .jpeg({ quality: 88 })
    .toFile(path.join(brandDir, "david.jpg"));
  console.log("✓ hero bust processed");
}

console.log("Art generation complete.");
