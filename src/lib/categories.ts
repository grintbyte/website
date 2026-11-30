/**
 * Product categories. The `label` values must stay in sync with two places:
 * the `category` enum in src/content.config.ts and the select options in
 * public/admin/config.yml. To add a category, update all three (see README).
 *
 * `label` is also the data key stored in product frontmatter, so comparisons
 * always use `label`; display text comes through catText(), which returns the
 * Indonesian set under `id` when the page language asks for it.
 */
export interface CategoryText {
  label: string;
  blurb: string;
  tagline: string; // category-page hero headline
}

export interface Category extends CategoryText {
  slug: string;
  icon: string; // key into the Icon component's glyph map
  id: CategoryText; // Indonesian display text (slug stays shared)
}

export const CATEGORIES: Category[] = [
  {
    label: "WordPress Plugins",
    slug: "wordpress-plugins",
    tagline: "Extend WordPress, keep it fast",
    blurb: "Plugins that extend WordPress sites without the bloat.",
    icon: "plug",
    id: {
      label: "Plugin WordPress",
      tagline: "Perluas WordPress, tetap ringan",
      blurb: "Plugin yang memperluas situs WordPress tanpa membuatnya berat.",
    },
  },
  {
    label: "Shopify Apps",
    slug: "shopify-apps",
    tagline: "Shopify apps that pull their weight",
    blurb: "Apps that add storefront and back-office power to Shopify.",
    icon: "bag",
    id: {
      label: "Aplikasi Shopify",
      tagline: "Aplikasi Shopify yang benar-benar bekerja",
      blurb: "Aplikasi yang menambah kemampuan storefront dan back-office Shopify.",
    },
  },
  {
    label: "AI Tools",
    slug: "ai-tools",
    tagline: "Language models, put to work",
    blurb: "Practical tools that put language models to work.",
    icon: "nodes",
    id: {
      label: "Tool AI",
      tagline: "Model bahasa yang dipekerjakan",
      blurb: "Tool praktis yang memanfaatkan model bahasa untuk pekerjaan nyata.",
    },
  },
  {
    label: "Odoo Apps",
    slug: "odoo-apps",
    tagline: "Bend Odoo to the way you operate",
    blurb: "Modules that bend Odoo ERP to the way you operate.",
    icon: "boxes",
    id: {
      label: "Aplikasi Odoo",
      tagline: "Sesuaikan Odoo dengan cara Anda beroperasi",
      blurb: "Modul yang menyesuaikan Odoo ERP dengan cara Anda beroperasi.",
    },
  },
  {
    label: "Dolibarr Modules",
    slug: "dolibarr-modules",
    tagline: "Make Dolibarr do more",
    blurb: "Extensions for the Dolibarr ERP & CRM suite.",
    icon: "layers",
    id: {
      label: "Modul Dolibarr",
      tagline: "Buat Dolibarr berbuat lebih",
      blurb: "Ekstensi untuk paket ERP dan CRM Dolibarr.",
    },
  },
  {
    label: "Chrome Extensions",
    slug: "chrome-extensions",
    tagline: "Shave minutes off every browser day",
    blurb: "Browser extensions that shave minutes off daily work.",
    icon: "window",
    id: {
      label: "Ekstensi Chrome",
      tagline: "Hemat waktu di setiap jam kerja browser",
      blurb: "Ekstensi browser yang memangkas waktu kerja harian.",
    },
  },
  {
    label: "Software Platforms",
    slug: "software-platforms",
    tagline: "Products we build and run end to end",
    blurb: "Standalone products we build and run end to end.",
    icon: "stack",
    id: {
      label: "Platform Software",
      tagline: "Produk yang kami bangun dan jalankan sendiri",
      blurb: "Produk mandiri yang kami bangun dan jalankan dari ujung ke ujung.",
    },
  },
  // The home orbit visual shows only the first 7 categories (platform
  // integrations); the ones below list everywhere else.
  {
    label: "ERPNext Apps",
    slug: "erpnext-apps",
    tagline: "Make ERPNext fit your operation",
    blurb: "Apps that extend the ERPNext open source ERP.",
    icon: "cube",
    id: {
      label: "Aplikasi ERPNext",
      tagline: "Buat ERPNext pas dengan operasional Anda",
      blurb: "Aplikasi yang memperluas ERP open source ERPNext.",
    },
  },
  {
    label: "Business Playbooks",
    slug: "business-playbooks",
    tagline: "Proven ways of working, written down",
    blurb: "Ready-to-use playbooks that document how a business runs.",
    icon: "book",
    id: {
      label: "Playbook Bisnis",
      tagline: "Cara kerja yang teruji, dituliskan",
      blurb: "Playbook siap pakai yang mendokumentasikan cara bisnis berjalan.",
    },
  },
  {
    label: "Operational SOP Kits",
    slug: "operational-sop-kits",
    tagline: "Standard operating procedures, ready to adopt",
    blurb: "SOP templates and kits that put daily operations on paper.",
    icon: "clipboard",
    id: {
      label: "Paket SOP Operasional",
      tagline: "Prosedur operasional standar, siap diadopsi",
      blurb: "Template dan paket SOP yang menuliskan operasional harian.",
    },
  },
  {
    label: "Professional Kits",
    slug: "professional-kits",
    tagline: "Tools and templates for professional work",
    blurb: "Document and template kits for professionals and teams.",
    icon: "briefcase",
    id: {
      label: "Paket Profesional",
      tagline: "Alat dan template untuk pekerjaan profesional",
      blurb: "Paket dokumen dan template untuk profesional dan tim.",
    },
  },
];

export const CATEGORY_LABELS = CATEGORIES.map((c) => c.label) as [string, ...string[]];

export function categoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function categoryByLabel(label: string): Category | undefined {
  return CATEGORIES.find((c) => c.label === label);
}

/** Display text for a category in the page's language. */
export function catText(c: Category, lang: "en" | "id"): CategoryText {
  return lang === "id" ? c.id : c;
}

/** Canonical product URL: nested under its category, matching the breadcrumb.
 * A custom `permalink` (editable in the CMS) overrides the filename. */
export function productPath(product: { id: string; data: { category: string; permalink?: string } }): string {
  return `/products/${categoryByLabel(product.data.category)!.slug}/${product.data.permalink || product.id}`;
}

/** Same, per language: Indonesian pages live under /id/ and may carry their
 * own permalink (from the products-id translation file). */
export function productPathLang(
  product: { id: string; data: { category: string; permalink?: string } },
  lang: "en" | "id",
  idPermalink?: string,
): string {
  if (lang === "en") return productPath(product);
  const slug = idPermalink || product.data.permalink || product.id;
  return `/id/products/${categoryByLabel(product.data.category)!.slug}/${slug}`;
}
