# Rekdot storefront review and visual refinement

## Changes made
- Reworked the main landing-page hero around a clearer retail message and a more deliberate editorial layout.
- Removed the large diagonal colour slab and replaced the equal-weight category treatment with an asymmetric category grid.
- Refined typography to Inter for interface/body copy and Manrope for headings.
- Reduced decorative effects, glow, blur, oversized rounding and hover shadows.
- Made product surfaces quieter so product photography, names and prices carry the visual hierarchy.
- Updated canonical, Open Graph, sitemap and robots URLs to https://rekdot.com.ng.
- Corrected the default social image path to the existing /favicon.png asset.

## Items deliberately not changed
- The existing buxtech27@gmail.com support address remains in the storefront and transactional email templates because a replacement Rekdot mailbox has not been supplied. Do not replace it with an assumed address; update all references once the correct mailbox is confirmed.
- Existing phone/WhatsApp details, shipping fees, warranty claims, product catalogue, payment flow, admin tools and backend settings were left unchanged.

## Deployment findings
- The connected Vercel project is named buxtech-store and is linked to alexonyebuchi94-dot/Buxtech-Store on GitHub.
- Its configured Vercel domain list currently shows buxtech-store.vercel.app; rekdot.com.ng was not found as a domain attached to that project.
- The repository's current main branch contains an older BuxTech version of the homepage and SEO metadata than the refined Rekdot project.
- A local production build could not be run in this environment because dependencies were not present and the npm registry package required for installation was not cached. Run npm ci and npm run build in the frontend directory before promoting the changes to production.
