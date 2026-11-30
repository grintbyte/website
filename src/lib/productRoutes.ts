import { getCollection } from "astro:content";
import type { CollectionEntry } from "astro:content";
import { CATEGORIES, categoryByLabel, type Category } from "./categories";
import type { Lang } from "./i18n";

export interface ProductsRouteProps {
  kind: "category" | "product" | "redirect";
  category: Category | null;
  product: CollectionEntry<"products"> | null;
}

/**
 * One rest-param route per language serves every products/* URL shape:
 *   <category-slug>            -> category listing page
 *   <category-slug>/<product>  -> product detail (canonical; matches the
 *                                 breadcrumb, owner-directed SEO)
 *   <product-slug>             -> redirect stub to the canonical URL
 * The Indonesian tree may override a product's slug with the permalink from
 * its products-id translation file. Product slugs must never equal a category
 * slug: the redirect stubs share the single-segment namespace with the
 * category pages, and a collision fails the build loudly.
 */
export async function productStaticPaths(lang: Lang) {
  const products = await getCollection("products");
  const trans = new Map((await getCollection("productsId")).map((t) => [t.id, t]));
  const slugOf = (p: CollectionEntry<"products">) =>
    (lang === "id" && trans.get(p.id)?.data.permalink) || p.data.permalink || p.id;

  const categorySlugs = new Set(CATEGORIES.map((c) => c.slug));
  const seen = new Set<string>();
  for (const p of products) {
    const slug = slugOf(p);
    if (categorySlugs.has(slug))
      throw new Error(`Product permalink "${slug}" (${p.id}.md, ${lang}) equals a category slug; pick another.`);
    if (seen.has(slug))
      throw new Error(`Product permalink "${slug}" (${lang}) is used by more than one product; permalinks must be unique.`);
    seen.add(slug);
  }

  const categoryPaths = CATEGORIES.map((category) => ({
    params: { slug: category.slug },
    props: { kind: "category", category, product: null } as ProductsRouteProps,
  }));
  const productPaths = products.map((product) => ({
    params: { slug: `${categoryByLabel(product.data.category)!.slug}/${slugOf(product)}` },
    props: { kind: "product", category: null, product } as ProductsRouteProps,
  }));
  // Old URLs keep working: the flat <id> shape always redirects, and when a
  // custom slug overrides the filename, the previous nested <category>/<id>
  // URL redirects too.
  const redirectPaths = products.flatMap((product) => {
    const stubs = [
      { params: { slug: product.id }, props: { kind: "redirect", category: null, product } as ProductsRouteProps },
    ];
    if (slugOf(product) !== product.id) {
      stubs.push({
        params: { slug: `${categoryByLabel(product.data.category)!.slug}/${product.id}` },
        props: { kind: "redirect", category: null, product } as ProductsRouteProps,
      });
    }
    return stubs;
  });
  return [...categoryPaths, ...productPaths, ...redirectPaths];
}
