import { defineCollection } from "astro:content";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";
import { CATEGORY_LABELS } from "./lib/categories";


/**
 * Decap CMS stores single-file ("files" collection) content as one plain JSON
 * object, while Astro's file() loader expects an array of entries with ids.
 * This parser bridges the two.
 */
const singleton = (id: string) => (text: string) => [{ id, ...JSON.parse(text) }];

/**
 * Optional long-form landing page for a product (owner-directed, first used
 * on Doughos): an SEO hero with an example costing card, then a list of
 * generic sections. When set, it replaces the default product layout. Inline
 * text fields accept **bold** and [link](url).
 */
const cta = z.object({ text: z.string(), url: z.string() });
const landingSchema = z.object({
  seo_title: z.string().optional(),
  headline: z.string(),
  lead: z.string(),
  ctas: z.array(cta).max(2).default([]),
  note: z.string().optional(),
  card: z
    .object({
      title: z.string(),
      note: z.string().optional(),
      rows: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
      total_label: z.string(),
      total_value: z.string(),
      price: z.string().optional(),
      margin: z.string().optional(),
      warning: z.string().optional(),
      // Screen-reader summary of the whole card.
      alt: z.string(),
    })
    .optional(),
  sections: z
    .array(
      z.object({
        anchor: z.string().optional(),
        // Label in the sticky section nav; empty = not listed there.
        nav: z.string().optional(),
        style: z.enum(["plain", "alt", "dark"]).default("plain"),
        title: z.string(),
        intro: z.string().optional(),
        cols: z
          .array(z.object({ title: z.string(), text: z.string().optional(), items: z.array(z.string()).default([]) }))
          .default([]),
        note: z.string().optional(),
        shots: z.array(z.object({ image: z.string(), alt: z.string() })).default([]),
        // Renders the product's free_vs_pro table with these column labels.
        compare: z.object({ free_label: z.string(), pro_label: z.string() }).optional(),
        price: z.string().optional(),
        price_text: z.string().optional(),
        faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
        ctas: z.array(cta).max(2).default([]),
      }),
    )
    .default([]),
});

const products = defineCollection({
  loader: glob({ base: "./src/content/products", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    category: z.enum(CATEGORY_LABELS),
    short_description: z.string(),
    icon: z.string().optional(),
    // Per-product Open Graph image; empty = the site-wide default card.
    og_image: z.string().optional(),
    screenshots: z.array(z.string()).default([]),
    pricing_type: z.enum(["Free", "Freemium", "Paid"]),
    price: z.string().optional(),
    features: z.array(z.string()).default([]),
    // Free vs Pro comparison rows. "yes"/"no" render as check/dash icons,
    // any other string renders as literal text (e.g. "2 presets").
    free_vs_pro: z
      .array(z.object({ feature: z.string(), free: z.string(), pro: z.string() }))
      .default([]),
    // Custom permalink (owner-directed, for SEO/Ads keywords): overrides the
    // filename as the URL slug; the old id-based URLs become redirect stubs.
    // Named "permalink", NOT "slug": Astro's glob loader hijacks a frontmatter
    // `slug` field as the entry id, which would erase the original filename.
    permalink: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).optional(),
    version: z.string().optional(),
    compatibility: z.string().optional(),
    links: z
      .object({
        store_url: z.string().optional(),
        demo_url: z.string().optional(),
        docs_url: z.string().optional(),
        buy_url: z.string().optional(),
        video_url: z.string().optional(),
        // wa.me link; renders an "Ask on WhatsApp" button (mobile apps).
        whatsapp_url: z.string().optional(),
      })
      .default({}),
    featured: z.boolean().default(false),
    status: z.enum(["Available", "Coming Soon"]).default("Available"),
    landing: landingSchema.optional(),
  }),
});

/**
 * Indonesian product translations: one file per product, SAME FILENAME as the
 * English file in src/content/products (the filename is the join key). Only
 * translated fields live here; everything else (links, screenshots, price,
 * version, category) is read from the English entry. Empty lists fall back to
 * the English content.
 */
const productsId = defineCollection({
  loader: glob({ base: "./src/content/products-id", pattern: "**/*.md" }),
  schema: z.object({
    // Display-only in the CMS; the English file owns the real title.
    title: z.string().optional(),
    short_description: z.string(),
    features: z.array(z.string()).default([]),
    free_vs_pro: z
      .array(z.object({ feature: z.string(), free: z.string(), pro: z.string() }))
      .default([]),
    // Optional Indonesian SEO permalink; empty = same slug as the English page.
    permalink: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).optional(),
    // Indonesian price/compatibility display (e.g. "Rp99.000 sekali bayar");
    // empty = the English strings. Structured-data pricing stays English.
    price: z.string().optional(),
    compatibility: z.string().optional(),
    // Indonesian share image (e.g. a capture of the Indonesian hero);
    // empty = the English og_image.
    og_image: z.string().optional(),
    // Indonesian landing page; replaces the English one as a whole (the card
    // figures are in Rupiah, so nothing is merged per field).
    landing: landingSchema.optional(),
  }),
});

const solutions = defineCollection({
  loader: glob({ base: "./src/content/solutions", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    icon: z.string().optional(),
    short_description: z.string(),
    benefits: z.array(z.string()).default([]),
    process_steps: z
      .array(z.object({ title: z.string(), description: z.string() }))
      .default([]),
    cta_text: z.string().default("Talk to us about this"),
    order: z.number().default(99),
  }),
});

const projects = defineCollection({
  loader: glob({ base: "./src/content/projects", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    solution: z.string(), // solution slug this project appears under
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    thumbnail: z.string().optional(),
    platform: z.string().optional(),
    year: z.string().optional(),
    order: z.number().default(99),
  }),
});

const testimonials = defineCollection({
  loader: glob({ base: "./src/content/testimonials", pattern: "**/*.md" }),
  schema: z.object({
    name: z.string(),
    company: z.string(),
    quote: z.string(),
    avatar: z.string().optional(),
    rating: z.number().min(1).max(5).default(5),
  }),
});

const home = defineCollection({
  loader: file("./src/content/pages/home.json", { parser: singleton("home") }),
  schema: z.object({
    hero_title: z.string(),
    hero_subtitle: z.string(),
    hero_primary_cta: z.object({ text: z.string(), url: z.string() }),
    hero_secondary_cta: z.object({ text: z.string(), url: z.string() }),
    stats: z
      .array(z.object({ value: z.string(), label: z.string() }))
      .default([]),
    show_stats: z.boolean().default(false),
    show_testimonials: z.boolean().default(false),
    show_featured: z.boolean().default(true),
    show_solutions: z.boolean().default(true),
  }),
});

// Indonesian home hero copy; flags and URLs stay in home.json.
const homeId = defineCollection({
  loader: file("./src/content/pages/home-id.json", { parser: singleton("home-id") }),
  schema: z.object({
    hero_subtitle: z.string(),
    hero_cta_text: z.string(),
  }),
});

const about = defineCollection({
  loader: file("./src/content/pages/about.json", { parser: singleton("about") }),
  schema: z.object({
    intro: z.string(),
    story: z.string(),
    mission: z.string(),
    values: z.array(z.object({ title: z.string(), description: z.string() })),
    team: z
      .array(z.object({ name: z.string(), role: z.string(), photo: z.string().optional() }))
      .default([]),
  }),
});

const aboutId = defineCollection({
  loader: file("./src/content/pages/about-id.json", { parser: singleton("about-id") }),
  schema: z.object({
    intro: z.string(),
    story: z.string(),
    mission: z.string(),
    values: z.array(z.object({ title: z.string(), description: z.string() })),
  }),
});

const contact = defineCollection({
  loader: file("./src/content/pages/contact.json", { parser: singleton("contact") }),
  schema: z.object({
    email: z.string(),
    enquiry_email: z.string().optional(),
    whatsapp: z.string().optional(),
    address: z.string().optional(),
    working_hours: z.string().optional(),
    form_action_url: z.string().optional(),
    turnstile_site_key: z.string().optional(),
    emailjs: z
      .object({
        public_key: z.string().default(""),
        service_id: z.string().default(""),
        template_notify: z.string().default(""),
        template_autoreply: z.string().default(""),
      })
      .optional(),
  }),
});

const settings = defineCollection({
  loader: file("./src/content/settings/site.json", { parser: singleton("site") }),
  schema: z.object({
    site_title: z.string(),
    tagline: z.string(),
    logo: z.string(),
    social_links: z
      .array(z.object({ label: z.string(), url: z.string() }))
      .default([]),
    footer_text: z.string(),
    // Indonesian footer blurb; empty = the English footer_text is shown.
    footer_text_id: z.string().default(""),
    seo: z.object({
      meta_description: z.string(),
      og_image: z.string(),
    }),
    // Cloudflare Web Analytics site token; empty = no beacon rendered.
    cloudflare_analytics_token: z.string().default(""),
    // Third-party integration IDs. All public by design (they ship in the
    // HTML of every site using them); each renders only when non-empty.
    google_site_verification: z.string().default(""),
    gtm_id: z.string().default(""),
    ga4_id: z.string().default(""),
    meta_pixel_id: z.string().default(""),
  }),
});

const posts = defineCollection({
  loader: glob({ base: "./src/content/posts", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    // Posts are per-language: "en" lists on /blog, "id" on /id/blog.
    lang: z.enum(["en", "id"]).default("en"),
  }),
});

const docs = defineCollection({
  loader: glob({ base: "./src/content/docs", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    // Product title the doc belongs to; empty groups it under "General".
    product: z.string().optional(),
    description: z.string().optional(),
    order: z.number().default(99),
    // Docs are per-language: "en" lists on /docs, "id" on /id/docs.
    lang: z.enum(["en", "id"]).default("en"),
  }),
});

export const collections = {
  products,
  productsId,
  posts,
  docs,
  solutions,
  projects,
  testimonials,
  home,
  homeId,
  about,
  aboutId,
  contact,
  settings,
};
