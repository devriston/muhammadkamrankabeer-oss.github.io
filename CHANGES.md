# Devriston website restructure: Phases 1 to 3

## Phase 1: Audit (no files changed)
- 49 HTML pages, static site on GitHub Pages, Formspree contact form.
- Found: old nav (Solutions / Engineering / Academy / Resources), 9 pages missing from sitemap, missing OG tags on 5 pages, 12 pages with href="#", broken fragment links, one contact form only.

## Phase 2: Plan (approved)
- One site, two main paths: Services and Training (Professional IT + O/A Level), with free Resources.
- Nav: Home / Services / Training (dropdown) / Resources / About / Contact.
- All existing URLs kept, so no redirects and no SEO loss.
- Experience wording: "10+ years in IT education and systems administration" (teaching since 2015, 90+ systems managed).

## Phase 3a
- New pages: training.html, professional-courses.html, olevel-alevel.html, resources.html (search + filter).
- New nav on the 19 main-nav pages. New homepage hero and "What We Do" section.
- Experience wording fixed on index, courses, learn, python-notes. "Production Projects" renamed "Portfolio Projects".
- Sitemap regenerated: 52 URLs.

## Phase 3b
- Shared site bar on the 30 pages that still had old headers (assets/css/sitebar.css, assets/js/sitebar.js).
- Homepage: removed duplicate services section; project cards relabelled "Portfolio & Lab Work"; outcome figures removed; founder text corrected.
- contact.html: three enquiry types (Technology Services / Professional IT Course / O/A Level Tutoring), same Formspree endpoint, per-type fields, deep links ?type=services|training|tutoring.
- solutions.html (Services): relabelled; added "services vs portfolio vs training" explainer.
- case-studies.html: relabelled as Portfolio & Lab Work. NOTE: the outcome tiles and client-style stories are unchanged and need your review.
- about.html: rewritten for services + training; hero buttons fixed; mobile overflow fixed (assets/css/main.css).
- learn.html: now "Free Lecture Notes & Study Library"; module count corrected 69 -> 85; live-courses stat 4 -> 2 (Python & Linux).
- Responsive fixes: no sideways scrolling on any of the 53 pages at 360, 390, 768, 1024, 1366, 1920 and 2560 px (notes/ICT/C/Python pages fixed via assets/css/sitebar.css).
- Fixed: 3 devops-notes.html#note-* links, 3 blog.html#... links, "AcademyResources" breadcrumb (ai-notes, python-notes).
- Sitemap: 52 URLs.

## Still open
- Review outcome claims on case-studies.html.
- Confirm: "Flexible batches" (learn.html), "hours to seconds" (solutions.html), "4 courses" (courses.html).
- Per-course pages need durations and schedules.
