# Happy Journey 4 U — Premium Travel Agency Landing Page

## Problem statement (verbatim)
Build a premium, highly interactive, organic-looking landing page for travel agency "Happy Journey 4 U" (operated by Jayesh Tour Packages & Travellers, Burhanpur, est. 2017, owner Lucky Jeswani). Lead-generation only — no e-commerce. Must use Glassmorphism + 3D card hover, sticky WhatsApp FAB, image carousel hero, contact form that opens WhatsApp with prefilled message, embedded Google Maps for office address, fully responsive Tailwind code.

## User personas
- **Domestic traveler from MP/Burhanpur** booking Goa, Manali, Kashmir trips.
- **International holiday seeker** exploring Dubai, Bali, Thailand, Europe.
- **Business / visa applicant** needing visa assistance, flight + hotel bookings.
- **Group / honeymoon couple** wanting curated tour packages with personal manager.

## Core requirements (static)
- Brand: Happy Journey 4U / Jayesh Tour Packages & Travellers / Lucky Jeswani / Burhanpur, est 2017.
- Phones: +91 9753277771 (primary) & +91 9753299991 (secondary).
- Address: 2 Sarthak Plaza Complex, Dakwadi, Burhanpur 450331.
- Frontend-only — no backend storage. All leads flow through WhatsApp.
- Glassmorphism + 3D tilt + smooth scroll + framer-motion animations.

## Architecture
- React 19 + CRA + Tailwind + framer-motion + lucide-react.
- Single page route `/` rendering modular sections.
- All copy/data centralized in `/app/frontend/src/data/site.js`.
- No backend changes from template.

## Implemented (2025-12)
- ✅ Sticky glass header with logo + 6-link nav + Contact CTA + mobile sheet.
- ✅ Hero with 5-image auto-rotating carousel (Dubai, Bali, Kashmir, Europe, Goa), glass content card, floating 3D plane/compass/sparkles, stats strip, CTA buttons scroll-to-section.
- ✅ About section with founder card, Est. 2017 chip, 3 trust pillars.
- ✅ Services grid — 8 glass cards (Domestic, International, Visa, Air Tickets, Trains, Hotels, Car Rentals, Honeymoon) with framer-motion 3D tilt + per-service "Enquire now" prefill.
- ✅ Popular Destinations — 7-card bento grid (Dubai, Bali, Kashmir, Europe, Goa, Manali, Thailand) with 3D tilt; each card opens WhatsApp.
- ✅ Why Choose Us — 4 metric cards over fixed travel background.
- ✅ Contact form (Name/Phone/Destination/Message) → opens WhatsApp with encoded prefilled message + emoji.
- ✅ Direct contact panel (both phones, email, hours) + embedded Google Maps iframe for Burhanpur address.
- ✅ Sticky floating WhatsApp FAB (bottom-right) with popup showing both numbers + call option.
- ✅ Footer with brand block, quick links, contact info, copyright.
- ✅ Tailwind theme tokens for brand orange (#F39200) + ocean blue (#1B4F8C). Playfair Display + Outfit fonts.
- ✅ All interactive elements have unique `data-testid` attributes.
- ✅ Tested via testing_agent_v3 — 97% pass, all critical flows working.

## Backlog
### P1 (next features)
- Testimonials / reviews section with traveler photos.
- Tour packages detail pages with full itinerary, day-wise plan, image gallery.
- Sticky "Quick Enquiry" floating widget (in addition to WhatsApp).
- Blog / Travel guides section.

### P2 (nice-to-have)
- Lead capture to MongoDB backend (optional addition to current WhatsApp-only flow).
- Admin dashboard to view/manage leads.
- Multi-language (Hindi) toggle.
- Real Instagram + Facebook handles in footer.
- SEO: structured data (TravelAgency schema), Open Graph image, sitemap.

## Next tasks
- Awaiting user feedback after the first preview.
