#!/usr/bin/env python3
"""Run in the repo root:  python3 make-sitemap.py   -> writes sitemap.xml
lastmod comes from git history, so dates are real."""
import glob, subprocess, datetime
BASE = "https://www.devriston.com.pk/"
rows = []
for f in sorted(glob.glob("*.html")):
    if f == "404.html":
        continue
    url = BASE if f == "index.html" else BASE + f
    d = subprocess.run(["git", "log", "-1", "--format=%cs", "--", f],
                       capture_output=True, text=True).stdout.strip() or datetime.date.today().isoformat()
    rows.append(f"  <url><loc>{url}</loc><lastmod>{d}</lastmod></url>")
open("sitemap.xml", "w", encoding="utf-8").write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "\n".join(rows) + "\n</urlset>\n")
print(len(rows), "URLs written")
