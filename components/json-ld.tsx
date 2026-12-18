import { FEATURES } from "@/components/pricing";
import { MIN_SEATS, PLANS, TRIAL_DAYS, type Cycle } from "@/lib/billing";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";

type Node = Record<string, unknown>;

const ORG_ID = `${SITE_URL}/#organization`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const SOFTWARE_ID = `${SITE_URL}/#software`;

/** Renders schema.org JSON-LD. An array becomes one `@graph`. `<` is escaped to prevent script injection. */
export function JsonLd({ data }: { data: Node | Node[] }) {
  const doc = Array.isArray(data)
    ? { "@context": "https://schema.org", "@graph": data }
    : { "@context": "https://schema.org", ...data };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(doc).replace(/</g, "\\u003c") }} />;
}

export function organizationLd(): Node {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description: SITE_DESCRIPTION,
    areaServed: { "@type": "Country", name: "Indonesia" },
  };
}

export function webSiteLd(): Node {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description: SITE_DESCRIPTION,
    inLanguage: "id-ID",
    publisher: { "@id": ORG_ID },
  };
}

function offerLd(cycle: Cycle): Node {
  const plan = PLANS[cycle];
  return {
    "@type": "Offer",
    name: `Paket ${plan.label}`,
    price: plan.pricePerSeatMonth,
    priceCurrency: "IDR",
    availability: "https://schema.org/InStock",
    url: absoluteUrl("/harga"),
    eligibleQuantity: { "@type": "QuantitativeValue", minValue: MIN_SEATS, unitText: "karyawan" },
    priceSpecification: {
      "@type": "UnitPriceSpecification",
      price: plan.pricePerSeatMonth,
      priceCurrency: "IDR",
      unitText: cycle === "yearly" ? "per karyawan per bulan, ditagih tahunan" : "per karyawan per bulan",
      referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "MON" },
      billingDuration: { "@type": "QuantitativeValue", value: plan.months, unitCode: "MON" },
    },
  };
}

const offers = () => (Object.keys(PLANS) as Cycle[]).map(offerLd);

export function softwareApplicationLd(): Node {
  return {
    "@type": "SoftwareApplication",
    "@id": SOFTWARE_ID,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description: SITE_DESCRIPTION,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "Aplikasi cuti karyawan (HRIS)",
    operatingSystem: "Web",
    inLanguage: "id-ID",
    featureList: FEATURES,
    publisher: { "@id": ORG_ID },
    offers: offers(),
    potentialAction: { "@type": "RegisterAction", target: absoluteUrl("/daftar"), name: `Coba gratis ${TRIAL_DAYS} hari` },
  };
}

export function productLd(): Node {
  const prices = Object.values(PLANS).map((p) => p.pricePerSeatMonth);
  return {
    "@type": "Product",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/harga"),
    brand: { "@type": "Brand", name: SITE_NAME },
    category: "Software HRIS",
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "IDR",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
      offers: offers(),
    },
  };
}

export function faqLd(items: readonly { q: string; a: string }[]): Node {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]): Node {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function webPageLd({ name, description, path }: { name: string; description: string; path: string }): Node {
  return {
    "@type": "WebPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    name,
    description,
    url: absoluteUrl(path),
    inLanguage: "id-ID",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": SOFTWARE_ID },
  };
}

/** Organization + WebSite. Mount once in app/(marketing)/layout.tsx. */
export function MarketingSiteJsonLd() {
  return <JsonLd data={[organizationLd(), webSiteLd()]} />;
}
