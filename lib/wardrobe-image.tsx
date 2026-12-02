/* eslint-disable @next/next/no-img-element -- ImageResponse (Satori) renders plain <img>, not next/image */
import "server-only";
import { ImageResponse } from "next/og";
import { C, Check, imageOptions, inlineImage, SQUARE, STORY, WIDE } from "./tag-image";
import type { PublicWardrobe } from "./types";
import { pieces } from "./wardrobe";

/**
 * Up to four product photos with the owner's first name and totals:
 * "wide" for link previews, "story" (1080×1920) and "square" (1080×1080)
 * to download and post.
 */
export async function renderWardrobeImage(
  wardrobe: PublicWardrobe | null,
  format: "wide" | "story" | "square" = "wide",
) {
  const size = format === "wide" ? WIDE : format === "story" ? STORY : SQUARE;
  if (!wardrobe) {
    return new ImageResponse(
      (
        <div style={{ display: "flex", width: "100%", height: "100%", background: C.paper, alignItems: "center", justifyContent: "center", fontSize: 48, color: C.ink }}>
          This wardrobe isn&apos;t shared any more
        </div>
      ),
      await imageOptions(size),
    );
  }

  const photos = (
    await Promise.all(wardrobe.pieces.slice(0, 4).map((piece) => inlineImage(piece.product.imageUrl)))
  ).filter((src): src is string => Boolean(src));

  if (format !== "wide") {
    const tile = format === "story" ? 420 : 300;
    return new ImageResponse(
      (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", height: "100%", background: C.forest, padding: format === "story" ? 90 : 56, color: C.paper }}>
          <div style={{ display: "flex", fontSize: 40, fontFamily: "Bricolage" }}>staka</div>
          <div style={{ display: "flex", fontSize: format === "story" ? 84 : 60, fontFamily: "Bricolage", marginTop: format === "story" ? 80 : 24, textAlign: "center" }}>
            {wardrobe.ownerFirstName}&apos;s wardrobe
          </div>
          <div style={{ display: "flex", flex: 1, flexWrap: "wrap", justifyContent: "center", alignContent: "center", gap: 24, width: tile * 2 + 24 }}>
            {photos.map((src) => (
              <img key={src.slice(-32)} src={src} width={tile} height={tile} style={{ objectFit: "cover", borderRadius: 20 }} alt="" />
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: format === "story" ? 40 : 30, color: "rgba(251,250,247,0.85)" }}>
            {pieces(wardrobe.totals.pieces)}, each proven owned
          </div>
        </div>
      ),
      await imageOptions(size),
    );
  }

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: C.paper, padding: 64, gap: 48 }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", fontSize: 30, color: C.forest, fontFamily: "Bricolage" }}>STAKA</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", fontSize: 64, color: C.ink, fontFamily: "Bricolage", lineHeight: 1.05 }}>
              {wardrobe.ownerFirstName}&apos;s wardrobe
            </div>
            <div style={{ display: "flex", alignItems: "center", fontSize: 32, color: C.muted }}>
              <Check size={32} />
              {pieces(wardrobe.totals.pieces)} from {wardrobe.totals.brands}{" "}
              {wardrobe.totals.brands === 1 ? "brand" : "brands"}
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: C.muted }}>Every piece is proven owned.</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", width: 460, gap: 20, alignContent: "center" }}>
          {photos.map((src) => (
            <img key={src.slice(-32)} src={src} width={220} height={220} style={{ objectFit: "cover", borderRadius: 16, border: `2px solid ${C.line}` }} alt="" />
          ))}
        </div>
      </div>
    ),
    await imageOptions(size),
  );
}
