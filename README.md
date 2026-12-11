# Elite Epoxy Solutions website

Responsive static multipage website for Elite Epoxy Solutions, LLC.

## Service offering
- Flake epoxy
- Solid color epoxy
- Metallic epoxy
- Quartz flooring
- Grind / seal
- Concrete grinding / prep
- Stone Wrap coatings
- Polished concrete

## Pricing calculator
The homepage and pricing page estimate six services. Both displays and the calculator lead function use the owner’s rates from `assets/floor-pricing.js`, with $1 on either side per square foot and a $1,500 minimum applied to each endpoint. Stone Wrap and polished concrete are available through a custom quote.

## Assets
104 original project JPGs and Elite logo are included in the repository.

## Deployment
Netlify builds with `node scripts/build-seo.cjs` and publishes the root directory. Keep Netlify Forms detection enabled for lead capture.

## Domain cutover

Add the transferred domain in Netlify and set the preferred hostname as the primary production domain. Point the Squarespace DNS records to the targets Netlify shows for this project and wait for HTTPS provisioning. Then trigger a production deploy so Netlify’s `URL` variable supplies the new hostname to the canonical URLs, structured data, social cards, sitemap, `robots.txt`, and `llms.txt`.

After that deploy, confirm the homepage and `/sitemap.xml` load on the preferred hostname, the alternate hostname redirects there, and the estimate and calculator forms still submit. Submit the new sitemap in the verified Google Search Console property. The generator keeps previews marked `noindex`.

Google Business Profile reviews are linked from the site. Google excludes first-party local business ratings from organic star snippets. Use genuine, approved testimonials if adding visible review excerpts.

In the Netlify project, open **Forms**, enable form detection if needed, and deploy this revision. The homepage hero and contact page submit to `contact-lead`. The homepage and pricing page calculators submit to `calculator-lead`. Both forms record the source of each submission. Calculator records also include square footage, estimate, project type, layout and slab condition. The contact and pricing pages define the complete field lists that Netlify detects at deploy time.

To keep forwarding leads to LeadConnector, set `CALCULATOR_LEAD_WEBHOOK_URL` in the Netlify project's Functions environment and deploy. The `submission-created` function sends verified calculator submissions to that webhook. Check for the same two records in the LeadConnector workflow. Netlify Forms keeps the original submissions.
