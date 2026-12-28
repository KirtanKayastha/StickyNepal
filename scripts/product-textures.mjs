// Extract standalone artwork from the mockups without touching shop images.
// Coordinates correspond to the original 1000 x 1000 artboards in scripts/art:
// left, top, width, height, corner radius, rotation in degrees, optional pivot Y.
import { chromium } from "playwright-core";
import sharp from "sharp";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import cutouts from "../lib/cutouts.json" with { type:"json" };

const root = fileURLToPath(new URL("../public/art/",import.meta.url));
await mkdir(root+"cutouts", {recursive:true});
const browser = await chromium.launch({ channel:"chrome", executablePath:process.env.CHROME_PATH || undefined });
try {
  const page = await browser.newPage();
  for (const [slug,frame] of Object.entries(cutouts)) {
    const band = slug.startsWith("pink-floyd-");
    const file = band ? "band-stickers/"+slug+"-1.png" : "products/"+slug+"-1.svg";
    const bytes = await readFile(root+file);
    const src = "data:image/"+(band?"png":"svg+xml")+";base64," + bytes.toString("base64");
    const url = await page.evaluate(async ({frame,src})=>{
      const [x,y,w,h,r,rotation,cy=y+h/2]=frame;
      const image = new Image();
      image.src=src;
      await image.decode();
      const canvas = document.createElement("canvas");
      const scale = 896/Math.max(w,h);
      canvas.width = Math.round((w-4)*scale);
      canvas.height = Math.round((h-4)*scale);
      const c = canvas.getContext("2d");
      c.scale(scale,scale);
      c.beginPath();
      c.roundRect(0,0,w-4,h-4,r-2);
      c.clip();
      c.translate(500-x-2,cy-y-2);
      c.rotate(-rotation*Math.PI/180);
      c.translate(-500,-cy);
      c.imageSmoothingQuality="high";
      c.drawImage(image,0,0,1000,1000);
      return canvas.toDataURL();
    },{frame,src});
    const img = sharp(Buffer.from(url.split(",")[1],"base64"));
    const {size} = await img.webp({quality:93,alphaQuality:96}).toFile(root+"cutouts/"+slug+".webp");
    console.log(slug,size);
  }
} finally {
  await browser.close();
}
