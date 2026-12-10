import { scentMap, type SpotKind } from "@/lib/data";
import { site } from "@/lib/site";

// Mall counter entries are the malls themselves; decant sellers and local makers are shops.
const placeType: Record<SpotKind, string> = {
  counter: "ShoppingCenter",
  decant: "Store",
  "local-maker": "Store",
};

const organizationId = `${site.url}/#organization`;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      name: site.name,
      description: site.seoDescription,
      url: site.url,
      inLanguage: site.lang,
      publisher: { "@id": organizationId },
    },
    {
      "@type": "Organization",
      "@id": organizationId,
      name: site.name,
      url: site.url,
      sameAs: [site.subredditUrl],
    },
    {
      "@type": "ItemList",
      name: "Scent Map",
      itemListElement: scentMap.spots.map((spot, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": placeType[spot.kind],
          name: spot.name,
          address: {
            "@type": "PostalAddress",
            streetAddress: spot.location,
            addressLocality: "General Santos City",
            addressRegion: "South Cotabato",
            addressCountry: "PH",
          },
          ...(spot.coords && {
            geo: { "@type": "GeoCoordinates", latitude: spot.coords[0], longitude: spot.coords[1] },
          }),
          ...(spot.link && { url: spot.link }),
        },
      })),
    },
  ],
};

export function JsonLd() {
  return (
    <script
      type="application/ld+json"
      // "<" is escaped so no string in the data can close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
    />
  );
}
