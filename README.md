# Angala by Chandana — Saree Store + Admin Panel

Built by Lichi Digital (Advanced package). Node.js + Express + SQLite, server-rendered (fast, SEO-friendly).
Same platform as the Maguvas store, rebranded and re-content'd for Angala.

## Run locally
```bash
npm install
npm start            # http://localhost:3000   admin: http://localhost:3000/admin
```
Default admin login: **admin / angala@123**. Change it right away in *Admin → Change Password*.
(Or set `ADMIN_USER` / `ADMIN_PASSWORD` env vars **before the first start** to seed different credentials.)

## What's included
**Public site:**
- **Home:** video hero (montage of Chandana's reels), trust bar, shop-by-weave tiles, Chandana's picks,
  founder story, Saree Edits (reels), shop by budget, new arrivals, how to order, offers, reviews (shown once
  added), Instagram photo strip, WhatsApp CTA.
- **Shop (`/shop`):** 40 sarees (SAR001–SAR040), ₹1,999–₹7,999, in 6 categories. Filters for category, fabric,
  price band, on sale / new / in stock, plus search, sort and paging.
- **Product pages:** zoomable photos, sale price with MRP and % off, stock message, Add to bag / Buy now, and a
  "want a closer look? ask on WhatsApp" link.
- **Saree Edits (`/edits`):** Chandana's 4 showcase reels, each with a "Shop this edit" link and matching sarees.
- **Also:** Our Story, Gallery (reels + photos, filters, lightbox), Offers, Contact (enquiry form, saree code
  pre-filled from product pages), floating WhatsApp button. Fully mobile responsive.

**Customer accounts and checkout** (same as Maguvas): sign up with mobile + password, saved bag, saved addresses,
checkout with UPI or Cash on delivery, My Orders with a progress tracker, cancel while "placed".

**Admin panel (`/admin`):**
- **Dashboard:** new orders, orders to ship, this month's sales, stock alerts, latest enquiries.
- **Orders:** status, payment, courier and tracking, WhatsApp messages, printable invoice, and CSV export.
- **Inventory:** add / remove / set stock with reasons (including "Sold offline (Instagram / WhatsApp / in
  person)"), per-product stock history, CSV export.
- **Shop Products and Shop Categories:** prices, stock, fabric, colour, sizes and up to 5 photos.
- **Customers:** accounts, addresses, bag contents and password reset.
- **Enquiries:** status (new / contacted / ordered / closed), notes, WhatsApp reply, CSV export.
- **Website sections:** Saree Edits (reel video + cover + shop link), Gallery, Offers (auto-hide after expiry
  date), Reviews.
- **Website Content:**
  - UPI and COD, shipping charge and free-shipping threshold, low-stock level, delivery and returns text.
  - Business details (an address and map show only if filled in), hero text and video, about text, social links.

There is no payment gateway. UPI is paid manually to the shop's UPI ID and the admin marks it paid.
Razorpay / Cashfree can be added later; that needs the client's merchant account and API keys.

## Content notes
- **Products:** the 40 photos are from the client's Products folder.
  - The corner labels on SAR002 and SAR004–SAR014 (e.g. "SAR005 Gadwal Sarees") were removed.
  - SAR015–SAR040 were small (~270×370 px) and have been upscaled.
  - Names, colours and fabrics were written from the photos. Prices were set within ₹1,999–₹7,999 as requested.
- **Founder photos:** the 4 Instagram photos in `public/media/photos/`.
- **Logo files:** cut from the Instagram profile picture (`public/img/logo-*.png`, `favicon*.png`).
- **Reels:** `public/media/videos/` holds 540p H.264 copies of the 4 reels plus `hero.mp4`, a silent 21-second
  montage. `npm run encode-videos` rebuilds them from `../Photos`.
- **Reviews:** none are seeded. The client has no reviews on file, so the section stays hidden until reviews are
  added in Admin → Reviews.

## Before going live: confirm with the client
- **WhatsApp / phone:** set to **+91 63618 07462**, which is the number on the lead sheet (contact: Deepak).
  Confirm this is the number customers should message.
- **Address:** the lead sheet only says "India", so no address or map is shown. Add one in Website Content if
  they have a store.
- **Opening hours:** placeholder (Mon–Sat 10 AM – 7 PM, Sunday WhatsApp only).
- **Shipping:** free across India (shipping charge ₹0) and COD on. The "Free shipping" announcement and offer
  assume this.
- **UPI ID:** empty, so only COD is offered until it's set.
- **Prices, stock counts, fabrics and colours** for all 40 sarees. These are sensible defaults; real stock must
  be set before taking orders.
- **Brand story:** "angala = the courtyard where every celebration begins" (ಅಂಗಳ). Confirm the wording.
- **Delivery / returns text** on product pages (48-hour damage claims with an unboxing video).

## Deploying (VPS / Hostinger VPS / Render / Railway)
```bash
NODE_ENV=production PORT=3000 SESSION_SECRET=<long-random-string> npm start
```
- Put it behind Nginx/Caddy with HTTPS (secure cookies are on in production).
- Persist `data/` (database) and `public/uploads/` (admin uploads) across deploys.
- Use `pm2 start server.js --name angala` to keep it running. Nginx: `client_max_body_size 200m;` for video
  uploads.
- **Backups:** copy `data/angala.db` and `public/uploads/` daily. The database holds customer accounts and
  orders.

## Vercel
Deploys with the Express preset (root `./`). Env vars: `NODE_ENV=production`, `SESSION_SECRET`, `ADMIN_PASSWORD`.
On Vercel the SQLite DB and uploads live in `/tmp`, which is **not persistent**: admin edits, enquiries, orders,
customer accounts and stock are lost whenever the instance recycles, and uploads are capped at 4.5 MB.
**Don't take real orders on Vercel as-is.** Use a host with a persistent disk (VPS, Render disk, Railway
volume) or move the DB to Turso/Postgres and uploads to Vercel Blob first.
