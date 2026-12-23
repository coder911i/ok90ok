import { JournalArticle, PageRoute, Product } from '../types/store';

export type GA4EventName =
  | 'page_view'
  | 'view_item'
  | 'add_to_cart'
  | 'begin_checkout'
  | 'purchase'
  | 'book_consultation'
  | 'newsletter_subscribe'
  | 'submit_pod_request';

export function trackAnalyticsEvent(name: GA4EventName, params: Record<string, unknown> = {}): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  };
  const payload = { event: name, ...params, timestamp: new Date().toISOString() };
  if (Array.isArray(w.dataLayer)) {
    w.dataLayer.push(payload);
  }
  if (typeof w.gtag === 'function') {
    w.gtag('event', name, params);
  }
}

export interface PageSeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: string;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applySeoHead(meta: PageSeoMeta, schemas: Record<string, unknown>[]): void {
  if (typeof document === 'undefined') return;
  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('property', 'og:type', 'website');
  upsertMeta('property', 'og:site_name', 'AstroLogical Solutions');
  upsertMeta('property', 'og:locale', 'hi_IN');
  upsertMeta('property', 'og:locale:alternate', 'en_IN');
  upsertMeta('name', 'twitter:card', meta.ogImage ? 'summary_large_image' : 'summary');
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  if (meta.ogImage) {
    upsertMeta('property', 'og:image', meta.ogImage);
    upsertMeta('name', 'twitter:image', meta.ogImage);
  }

  let linkCanonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!linkCanonical) {
    linkCanonical = document.createElement('link');
    linkCanonical.rel = 'canonical';
    document.head.appendChild(linkCanonical);
  }
  linkCanonical.href = `${window.location.origin}/#/${meta.canonicalPath.replace(/^\/+/, '')}`;

  let scriptEl = document.getElementById('astro-structured-data') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'astro-structured-data';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': schemas,
  });
}

export function buildOrganizationSchema(supportEmail: string, dispatchAddress: string) {
  return {
    '@type': 'Organization',
    name: 'AstroLogical Solutions',
    url: typeof window !== 'undefined' ? window.location.origin : 'https://astrologicalsolutions.in',
    email: supportEmail,
    address: {
      '@type': 'PostalAddress',
      streetAddress: dispatchAddress,
      addressLocality: 'Muzaffarnagar',
      addressRegion: 'Uttar Pradesh',
      postalCode: '251001',
      addressCountry: 'IN',
    },
  };
}

export function buildBreadcrumbSchema(route: PageRoute, label: string) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://astrologicalsolutions.in';
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/#/home` },
      { '@type': 'ListItem', position: 2, name: label, item: `${origin}/#/${route}` },
    ],
  };
}

export function buildProductSchema(product: Product, averageRating: number | null, reviewCount: number) {
  const schema: Record<string, unknown> = {
    '@type': 'Product',
    name: product.seoTitle || product.name,
    sku: product.sku,
    description: product.seoDescription || product.description,
    category: product.category,
    brand: { '@type': 'Brand', name: product.brand || 'AstroLogical Solutions' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price,
      availability:
        product.stockStatus === 'out_of_stock' || product.stock <= 0
          ? 'https://schema.org/OutOfStock'
          : product.stockStatus === 'pre_order'
          ? 'https://schema.org/PreOrder'
          : 'https://schema.org/InStock',
    },
  };
  if (product.imageUrl) {
    schema.image = product.imageUrl;
  }
  if (averageRating && reviewCount > 0) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: averageRating.toFixed(1),
      reviewCount,
    };
  }
  return schema;
}

export function buildArticleSchema(article: JournalArticle) {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://astrologicalsolutions.in';
  return {
    '@type': 'Article',
    headline: article.seoTitle || article.title,
    description: article.seoDescription || article.excerpt,
    author: { '@type': 'Person', name: article.author || 'AstroLogical Solutions Editorial' },
    publisher: { '@type': 'Organization', name: 'AstroLogical Solutions' },
    image: article.imageUrl || undefined,
    mainEntityOfPage: `${origin}/#/article`,
    keywords: article.tags?.join(', ') || article.categoryLabel,
  };
}
