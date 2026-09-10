// @ts-check
const { test, expect } = require('@playwright/test');

// ────────────────────────────────────────────────────────────────────────
// Landing page
// ────────────────────────────────────────────────────────────────────────

test.describe('Landing (/)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('renders the Introduction heading, no hero splash', async ({ page }) => {
    await expect(page.locator('h1').first()).toContainText('Introduction');
    await expect(page.locator('.VPHero')).toHaveCount(0);
  });

  test('At-a-glance block states license, PostgreSQL 18 and the latest release', async ({ page }) => {
    const block = page.locator('.custom-block.info', { hasText: 'At a glance' });
    await expect(block).toBeVisible();
    await expect(block.getByText('MIT', { exact: true })).toBeVisible();
    await expect(block.getByText('18', { exact: true })).toBeVisible();
    await expect(block.getByText('v0.6.34')).toBeVisible();
  });

  test('logo sits beside the At-a-glance block at desktop width', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    const grid = page.locator('.glance-grid');
    await expect(grid.locator('img[alt="pgRDF logo"]')).toBeVisible();
    const textBox = await grid.locator('.glance-text').boundingBox();
    const logoBox = await grid.locator('.glance-logo').boundingBox();
    expect(logoBox.x).toBeGreaterThan(textBox.x + textBox.width * 0.5);
  });

  test('try-it recipe uses the PostgreSQL 18 release archive', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Try it in two minutes' })).toBeVisible();
    await expect(page.locator('.vp-doc pre code').filter({ hasText: 'pg18-glibc' }).first()).toBeVisible();
  });

  test('"What\'s inside" links to every major section', async ({ page }) => {
    const body = page.locator('.vp-doc');
    for (const href of ['/v0.6/storage/', '/v0.6/query/', '/v0.6/inference/', '/v0.6/validation/',
                        '/v0.6/graphs/', '/v0.6/identity/', '/v0.6/operations/errors']) {
      await expect(body.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
  });

  test('audience list uses icon bullets', async ({ page }) => {
    const group = page.locator('.icon-bullets').first();
    await expect(group).toBeVisible();
    const style = await group.locator('ul').first().evaluate(el => getComputedStyle(el).listStyleType);
    expect(style).toBe('none');
    expect(await page.locator('.vp-doc .material-symbols-outlined').count()).toBeGreaterThanOrEqual(5);
  });

  test('next-step CTA points at the tour', async ({ page }) => {
    const cta = page.locator('a:has-text("the ten-minute tour")').last();
    await expect(cta).toHaveAttribute('href', /\/v0\.6\/tour/);
  });
});

// ────────────────────────────────────────────────────────────────────────
// Navigation
// ────────────────────────────────────────────────────────────────────────

test.describe('Navigation', () => {
  test('sidebar exposes the main groups', async ({ page }) => {
    await page.goto('/');
    const sidebar = page.locator('.VPSidebar');
    for (const group of ['Getting started', 'Load and store', 'Query (SPARQL 1.1)',
                         'Reason (OWL 2 RL / RDFS)', 'Validate (SHACL)', 'Graphs and identity',
                         'Operate', 'Clients', 'Reference']) {
      await expect(sidebar.getByText(group, { exact: true })).toBeVisible();
    }
  });

  test('section overview links carry their sidebar icon', async ({ page }) => {
    await page.goto('/v0.6/storage/');
    const storageLink = page.locator('.VPSidebarItem a.link[href$="/v0.6/storage/"]').first();
    await expect(storageLink).toBeVisible();
    const before = await storageLink.locator('.text').evaluate(el =>
      window.getComputedStyle(el, '::before').content);
    expect(before).toMatch(/storage/);
  });

  test('top nav exposes Releases with the latest version', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.VPNav').getByText('Releases').first()).toBeVisible();
  });
});

// ────────────────────────────────────────────────────────────────────────
// Key pages
// ────────────────────────────────────────────────────────────────────────

const keyPages = [
  { url: '/v0.6/operations/install',   h1: 'Install',              text: 'shared_preload_libraries' },
  { url: '/v0.6/tour',                 h1: 'A ten-minute tour',    text: 'graph_inventory' },
  { url: '/v0.6/graphs/',              h1: 'Managing graphs',      text: 'lock_graph' },
  { url: '/v0.6/identity/',            h1: 'Identity and export',  text: 'graph_manifest' },
  { url: '/v0.6/operations/errors',    h1: 'Errors and diagnostics', text: '55P03' },
  { url: '/v0.6/reference/functions',  h1: 'Function reference',   text: 'structural_digest' },
  { url: '/v0.6/clients/python',       h1: 'Python',               text: 'psycopg' },
  { url: '/v0.6/clients/typescript',   h1: 'Node.js / TypeScript', text: 'node-postgres' },
  { url: '/v0.6/clients/go',           h1: 'Go',                   text: 'pgx' },
  { url: '/v0.6/clients/rust',         h1: 'Rust',                 text: 'tokio-postgres' },
];

test.describe('Key pages', () => {
  for (const p of keyPages) {
    test(`${p.url} renders "${p.h1}"`, async ({ page }) => {
      await page.goto(p.url);
      await expect(page.locator('.vp-doc h1').first()).toContainText(p.h1);
      await expect(page.locator('.vp-doc').getByText(p.text).first()).toBeVisible();
    });
  }

  test('section overviews render', async ({ page }) => {
    for (const url of ['/v0.6/pillars', '/v0.6/storage/', '/v0.6/query/', '/v0.6/inference/',
                       '/v0.6/validation/', '/v0.6/operations/', '/v0.6/process/', '/v0.6/scale/',
                       '/v0.6/roadmap/', '/v0.6/internals/']) {
      await page.goto(url);
      await expect(page.locator('.vp-doc h1').first()).toBeVisible();
      await expect(page.locator('.vp-doc')).not.toContainText('PAGE NOT FOUND');
    }
  });

  test('query overview lists what is not supported', async ({ page }) => {
    await page.goto('/v0.6/query/');
    await expect(page.locator('.vp-doc h2#not-supported')).toBeVisible();
  });

  test('inference overview explains materialization freshness', async ({ page }) => {
    await page.goto('/v0.6/inference/');
    await expect(page.locator('.vp-doc h2#is-the-materialization-current')).toBeVisible();
  });

  test('install recipe targets postgres:18', async ({ page }) => {
    await page.goto('/v0.6/operations/install');
    await expect(page.locator('.vp-doc pre code').filter({ hasText: 'postgres:18' }).first()).toBeVisible();
  });
});

// ────────────────────────────────────────────────────────────────────────
// Content hygiene — every page in the sitemap
// (requires a built site: run against `npm run docs:preview` or live)
// ────────────────────────────────────────────────────────────────────────

test.describe('Content hygiene', () => {
  test('no page cites specs, the v0.5 archive, or unsupported PostgreSQL majors', async ({ request }) => {
    const sm = await request.get('/sitemap.xml');
    test.skip(sm.status() !== 200, 'sitemap only exists on a built site');
    const urls = [...(await sm.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
    expect(urls.length).toBeGreaterThan(40);
    const forbidden = [/SPEC\.pgRDF/, /ERRATA/, /href="[^"]*\/v0\.5\//, /PostgreSQL 1[4-7]\b/, /postgres:17/,
                       /14 · 15 · 16 · 17/, /crates\.io\/crates\/pgrdf/, /\bpgCK\b/];
    const problems = [];
    for (const path of urls) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      const html = await res.text();
      const main = html.split('<main')[1] || html;
      for (const re of forbidden) {
        if (re.test(main)) problems.push(`${path}: ${re}`);
      }
    }
    expect(problems).toEqual([]);
  });
});

// ────────────────────────────────────────────────────────────────────────
// SEO / Open Graph / structured data
// ────────────────────────────────────────────────────────────────────────

test.describe('SEO + Open Graph', () => {
  test('has a descriptive title + meta description', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/pgRDF/);
    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    expect(desc).toMatch(/PostgreSQL/i);
    expect(desc).toMatch(/SPARQL/i);
  });

  test('has Open Graph and Twitter tags', async ({ page }) => {
    await page.goto('/');
    expect(await page.locator('meta[property="og:type"]').getAttribute('content')).toBe('website');
    expect(await page.locator('meta[property="og:url"]').getAttribute('content')).toBe('https://pgrdf.styk.tv');
    expect(await page.locator('meta[property="og:image"]').getAttribute('content')).toMatch(/og-image\.svg$/);
    expect(await page.locator('meta[name="twitter:card"]').getAttribute('content')).toBe('summary_large_image');
  });

  test('canonical URL is per page, not the homepage', async ({ page }) => {
    for (const [path, canonical] of [['/', 'https://pgrdf.styk.tv/'],
                                     ['/v0.6/tour', 'https://pgrdf.styk.tv/v0.6/tour'],
                                     ['/v0.6/storage/', 'https://pgrdf.styk.tv/v0.6/storage/']]) {
      await page.goto(path);
      await expect(page.locator('link[rel="canonical"]'), path).toHaveCount(1);
      expect(await page.locator('link[rel="canonical"]').getAttribute('href'), path).toBe(canonical);
    }
  });

  test('JSON-LD describes the current software', async ({ page }) => {
    await page.goto('/');
    const parsed = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
    const sw = (parsed['@graph'] || [parsed]).find(x => x['@type'] === 'SoftwareApplication');
    expect(sw.name).toBe('pgRDF');
    expect(sw.codeRepository).toBe('https://github.com/styk-tv/pgRDF');
    expect(sw.softwareRequirements).toBe('PostgreSQL 18');
  });

  test('static assets are reachable', async ({ request }) => {
    for (const [path, type] of [['/og-image.svg', /svg/], ['/logo.svg', /svg/],
                                ['/pgRDF-logo.v0.5.960.png', /png/], ['/robots.txt', /text/]]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()['content-type'], path).toMatch(type);
    }
  });

  test('Material Symbols stylesheet is loaded with a subsetted icon list', async ({ page }) => {
    await page.goto('/');
    const href = await page.locator('link[href*="fonts.googleapis.com/css2"][href*="Material+Symbols"]').getAttribute('href');
    expect(href).toMatch(/icon_names=/);
    for (const glyph of ['groups', 'rocket_launch', 'storage', 'account_tree', 'verified', 'fact_check']) {
      expect(href).toContain(glyph);
    }
  });
});
