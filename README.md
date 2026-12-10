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
Netlify-compatible root directory, no build command, publish directory ".". Netlify Forms lead forms require enabling Forms/notifications and an end-to-end submission check. A GitHub merge does not automatically configure domain, DNS, or hosting.

In the Netlify project, open **Forms**, enable form detection if needed, and deploy this revision. Submit one estimate from the homepage and one from the pricing page. Confirm that the range appears after submission and both records appear under **Forms** as `calculator-home-lead` and `calculator-lead`. Each record should contain the service, square footage, estimate, project type, layout, slab condition and contact details.

To keep forwarding leads to LeadConnector, set `CALCULATOR_LEAD_WEBHOOK_URL` in the Netlify project's Functions environment and deploy. The `submission-created` function sends verified calculator submissions to that webhook. Check for the same two records in the LeadConnector workflow. Netlify Forms keeps the original submissions.
