import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.description}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

// Satori can't read CSS variables or next/font, so the brand ink (--ink in globals.css)
// is repeated here and Jost is read from TTF copies in src/app/fonts (SIL Open Font License),
// so the build works offline.
const brandInk = "#231a2e";

function loadJost(weight: number) {
  return readFile(join(process.cwd(), `src/app/fonts/Jost-${weight}.ttf`));
}

export default async function Image() {
  const [medium, regular] = await Promise.all([loadJost(500), loadJost(400)]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 96,
          background: brandInk,
          color: "#ffffff",
          fontFamily: "Jost",
        }}
      >
        <div style={{ width: 96, height: 8, borderRadius: 4, background: "#f2a93b", marginBottom: 40 }} />
        <div style={{ fontSize: 108, fontWeight: 500, lineHeight: 1.1 }}>{site.name}</div>
        <div style={{ fontSize: 44, fontWeight: 400, lineHeight: 1.4, marginTop: 32 }}>
          {site.description}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Jost", data: medium, weight: 500, style: "normal" },
        { name: "Jost", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
