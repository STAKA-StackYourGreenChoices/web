import { describe, expect, it } from "vitest";
import { embedCode, shareNetworks, withChannel } from "./share";

describe("share links", () => {
  it("adds the channel to the link", () => {
    expect(withChannel("https://staka.app/t/abc", "qr")).toBe("https://staka.app/t/abc?ch=qr");
    expect(withChannel("https://staka.app/t/abc?ch=x", "copy")).toBe("https://staka.app/t/abc?ch=copy");
  });

  it("tags every network button with its own channel", () => {
    const networks = shareNetworks("https://staka.app/w/abc", "My wardrobe");
    const whatsapp = networks.find((n) => n.channel === "whatsapp")!;
    expect(decodeURIComponent(whatsapp.href)).toContain("https://staka.app/w/abc?ch=whatsapp");
    for (const network of networks) {
      expect(decodeURIComponent(network.href)).toContain(`ch=${network.channel}`);
    }
  });

  it("builds an iframe that can't break out of its attributes", () => {
    const html = embedCode("https://staka.app", "t", "abc", 'Asha\'s "Tee" <b>');
    expect(html).toContain('src="https://staka.app/embed/t/abc?ch=embed"');
    expect(html).toContain("title=\"Asha's Tee b\"");
  });
});
