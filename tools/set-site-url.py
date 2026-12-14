"""Fills in the parts of the page's SEO that need the site's real address: the canonical link, og:url, the share image,
twitter:image, the url in the structured data, sitemap.xml and the Sitemap line of robots.txt. Run it once the site has an address:

    python3 tools/set-site-url.py https://openflask.example.com
"""
import json, pathlib, re, sys

if len(sys.argv) != 2 or not sys.argv[1].startswith('http'):
    sys.exit('usage: python3 tools/set-site-url.py https://your-address')
url = sys.argv[1].rstrip('/')
root = pathlib.Path(__file__).resolve().parent.parent
page = root / 'index.html'
html = page.read_text()
block = (f'<link rel="canonical" href="{url}/">\n<meta property="og:url" content="{url}/">\n'
         f'<meta property="og:image" content="{url}/assets/img/og-image.png">\n'
         f'<meta name="twitter:image" content="{url}/assets/img/og-image.png">')
html = re.sub(r'<!-- seo-url:start -->.*?<!-- seo-url:end -->', lambda m: f'<!-- seo-url:start -->\n{block}\n<!-- seo-url:end -->', html, flags=re.S)
def with_url(m):
    data = json.loads(m.group(1)); data['url'] = url + '/'
    return '<script type="application/ld+json">' + json.dumps(data, indent=1) + '</script>'
html = re.sub(r'<script type="application/ld\+json">(.*?)</script>', with_url, html, flags=re.S)
page.write_text(html)
(root / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                  f'  <url><loc>{url}/</loc></url>\n</urlset>\n')
(root / 'robots.txt').write_text(f'User-agent: *\nAllow: /\n\nSitemap: {url}/sitemap.xml\n')
print('done for', url)
