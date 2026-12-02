# JossMoz

- Keep French and English in sync. Every addition or edit to public content, including events, metadata, accessibility labels and form messages, must be reflected in both languages in the same change.
- Preserve published URLs and add a same-language 301 for explicit migrations. Put English routes under /en/ and keep their language switch, canonical URLs, hreflang links and sitemap entries paired.
- Update the French source and the English catalogue in src/translations.en.mjs together. For Bandsintown events, add the English title and copy when publishing the French event. If English copy is pending, retain the original in its source language and keep the booking link accessible.
- Alternate charcoal and cream backgrounds on consecutive main content sections across the site. Keep both languages aligned, and treat photos and related controls as part of the surrounding layout.
- Follow SEO.md for every content addition or edit. Review both languages, unique search and sharing metadata, heading hierarchy, structured data, canonical and hreflang, sitemap coverage and internal links. Check the social preview in both languages and run npm run check:seo before publishing.
- Register new event slugs with npm run seo:events and preserve existing pairs, including for rescheduled and past events.
