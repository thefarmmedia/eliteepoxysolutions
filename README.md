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

Calculator quote requests are sent directly to LeadConnector by the calculator-lead function. Set CALCULATOR_LEAD_WEBHOOK_URL in the Netlify site's Functions environment and redeploy. Verify a test quote unlocks the estimate and appears in the LeadConnector workflow.
