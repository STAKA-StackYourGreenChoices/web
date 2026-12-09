import "server-only";
import QRCode from "qrcode";
import { withChannel } from "./share";

/** A PNG QR code of a public link, tagged ?ch=qr, ready to download. */
export async function qrResponse(url: string, fileName: string): Promise<Response> {
  const png = await QRCode.toBuffer(withChannel(url, "qr"), {
    type: "png",
    width: 720,
    margin: 2,
    errorCorrectionLevel: "M",
    color: { dark: "#1F3D2B", light: "#FFFFFF" },
  });
  return new Response(new Uint8Array(png), {
    headers: {
      "content-type": "image/png",
      "content-disposition": `inline; filename="${fileName}"`,
      "cache-control": "public, max-age=300",
    },
  });
}
