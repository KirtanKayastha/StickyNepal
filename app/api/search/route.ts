import { NextRequest, NextResponse } from "next/server";
import { getAllActiveProducts, toSearchDTO } from "@/lib/products";
import type { SearchProductDTO } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim().toLowerCase().slice(0, 80);
  const category = (req.nextUrl.searchParams.get("category") || "").trim().toLowerCase();
  try {
    const products = await getAllActiveProducts();
    if (!q) {
      const featured = products
        .filter((p) => (!category || p.category.slug === category) && (p.isFeatured || p.isBestSeller || p.isNew))
        .slice(0, 6)
        .map(toSearchDTO);
      return NextResponse.json({ results: featured, query: "", total: featured.length });
    }

    const scored: { score: number; product: SearchProductDTO; index: number }[] = [];
    products.forEach((p, index) => {
      if (category && p.category.slug !== category) return;
      const name = p.name.toLowerCase();
      const cat = p.category.name.toLowerCase();
      const slug = p.category.slug.toLowerCase();
      const sku = p.sku.toLowerCase();
      const short = p.shortDescription.toLowerCase();
      const tags = [p.isNew ? "new" : "", p.isBestSeller ? "best seller bestseller" : "", p.category.name].join(" ").toLowerCase();
      let score = 0;
      if (name === q) score += 100;
      if (name.startsWith(q)) score += 60;
      if (name.includes(q)) score += 40;
      if (sku.includes(q)) score += 35;
      if (cat === q || slug === q) score += 30;
      if (cat.includes(q)) score += 18;
      if (tags.includes(q)) score += 14;
      if (short.includes(q)) score += 8;
      if (p.description.toLowerCase().includes(q)) score += 4;
      if (score > 0) scored.push({ score: score + (p.isFeatured ? 2 : 0), product: toSearchDTO(p), index });
    });
    scored.sort((a, b) => b.score - a.score || a.index - b.index);
    const results = scored.slice(0, 10).map((s) => s.product);
    return NextResponse.json({ results, query: q, total: scored.length });
  } catch (err) {
    console.error("GET /api/search", err);
    return NextResponse.json({ error: "Search is temporarily unavailable." }, { status: 500 });
  }
}
