# Farminix (`https://farminix.in/`) Clone Brief & Asset Map

## 1. Source-to-Local Route Map

| Source Route | Local App Route | File Owner | Summary |
|---|---|---|---|
| `/` | `/` | `src/app/page.tsx` | Homepage: Hero Banner, Featured Offer, Category Wheel, Popular Today, Instagram Embed, Reviews Marquee |
| `/products` | `/products` | `src/app/products/page.tsx` | Catalog with search, category filter pills, subcategory pills, dual-thumb price range slider, 16 product cards |
| `/product/:slug` | `/product/[slug]` | `src/app/product/[slug]/page.tsx` | Full product detail (`farminix-family-choice-rice`) + catalog-only detail view for coming-soon items |
| `/about` | `/about` | `src/app/about/page.tsx` | Brand story, rice bag showcase, Founder's Reflection, 4-step process, 4 philosophy pillars |
| `/queries` | `/queries` | `src/app/queries/page.tsx` | Enquiry & compliance form with topic selector and reference confirmation |
| `/reach-out` | `/reach-out` | `src/app/reach-out/page.tsx` | Manufacturing Unit, Corporate Office, and Warehouse cards with map links and Queries CTA |
| `/reach-out-to-us` | `/reach-out-to-us` | `src/app/reach-out-to-us/page.tsx` | Alias rendering Reach Out page |
| `/manufacturer` | `/manufacturer` | `src/app/manufacturer/page.tsx` | Manufactured By (`WALLABBH RICE INDUSTRIES`) and Marketed By (`FARMINIX PRIVATE LIMITED`) |
| `/careers` | `/careers` | `src/app/careers/page.tsx` | Careers hero, sticky values panel, and job application form |
| `/offers` | `/offers` | `src/app/offers/page.tsx` | Mega Savings Festival (`FARM10`), 18h countdown, discount chips, sidebar filters, sort toolbar |
| `/orders` | `/orders` | `src/app/orders/page.tsx` | Order History (unauthenticated login gate or local saved customer orders) |
| `/checkout` | `/checkout` | `src/app/checkout/page.tsx` | Multi-step delivery address, slot, payment method selection, and local order confirmation |
| `/refund-policy` | `/refund-policy` | `src/app/refund-policy/page.tsx` | Refund & Cancellation Policy with policy sidebar and share button |
| `/privacy-policy` | `/privacy-policy` | `src/app/privacy-policy/page.tsx` | Privacy Policy with policy sidebar and share button |
| `/terms-and-conditions` | `/terms-and-conditions` | `src/app/terms-and-conditions/page.tsx` | Terms and Conditions with policy sidebar and share button |

## 2. Visual System, Typography & Layout Specs

- **Fonts**:
  - Body / UI: `Poppins` (`300`, `400`, `500`, `600`, `700`) via `next/font/google`.
  - Display Headings (Featured Offer `h2`, Category Wheel `h2`, Reviews `h2`, Page Hero `h1`, Policy/About/Detail headings): `"Times New Roman", Georgia, serif`.
- **Colors**:
  - Paper background: `#fcfaf7` (`--store-paper`), Ink: `#21123e` (`--store-ink`), Muted: `#766d87` (`--store-muted`), Line: `#eae2f1` (`--store-line`).
  - Brand Violet: `#7c0bea` (`--store-purple`), Deep Violet: `#5707b5` (`--store-purple-deep`), Primary Tailwind Violet: `#7C3AED`, Header Pill Surface: `#f0e6fc` / border `#dcc8f0`.
  - Warm Cream Sections: `#fff9ee` / `#f7f0e5`, Featured Offer Gradient: `linear-gradient(118deg, #4a1c72, #261444)` with `#f7c95e` gold accent.
  - Footer Surface: `#241535` with `#c8b6d4` text and `#3b254e` social icon buttons.
- **Containers & Breakpoints**:
  - `.store-container`: `width: min(1380px, 100% - 96px); margin-inline: auto;` (`100% - 56px` at `<=1100px`, `100% - 36px` at `<=767px`).
  - Floating header: sticky top (`top: 12px`), `border-radius: 26px` (`20px` on `<=767px`), desktop nav switches to mobile menu drawer below `xl` (`1280px`).
  - Responsive adjustments at `<=1100px`, `<=900px`, `<=767px`, `<=700px`, `<=640px`, `<=600px`, `<=480px`.

## 3. Interactive Behaviors & Motion

- **Category Wheel**: Auto-advances every `4400ms` (pauses on hover/focus or for `1700ms` after user interaction); supports pointer swipe (`>42px`), wheel scrolling (`>16px`), prev/next arrows, pagination dots, and card clicks navigating to `/products?category=<Name>`.
- **Reviews Marquee**: Smooth `requestAnimationFrame` horizontal `translate3d` marquee moving at `36px/s` across duplicated review groups.
- **Cart Drawer, Wishlist, Auth, Support & Checkout**: Interactive slide-over cart drawer with quantity stepper, coupon validation (`FARM10` / `FARM`), wishlist persistence, login/register modal, support dialog with accessible `tablist` keyboard navigation, and checkout flow.

## 4. Asset Mapping (Source URL -> Local Path)

All images verified by MIME/magic bytes and stored in `public/sites/farminix/`:

| Source URL | Local Path | Format | Dimensions |
|---|---|---|---|
| `https://farminix.in/farminix_logo.png` | `/sites/farminix/farminix_logo.png` | PNG | `1141x325` |
| `https://farminix.in/hero_banner_original.jpg` | `/sites/farminix/hero_banner_original.png` | PNG | `1678x937` |
| `https://farminix.in/farminix_rice_front.png` | `/sites/farminix/farminix_rice_front.png` | PNG | `460x1024` |
| `https://farminix.in/farminix_rice_back.png` | `/sites/farminix/farminix_rice_back.png` | PNG | `460x1024` |
| `https://farminix.in/cat_masala.jpg` | `/sites/farminix/cat_masala.jpg` | JPEG | `1024x1024` |
| `https://farminix.in/cat_snacks.jpg` | `/sites/farminix/cat_snacks.jpg` | JPEG | `1024x1024` |
| `https://farminix.in/cat_dals.jpg` | `/sites/farminix/cat_dals.jpg` | JPEG | `1024x1024` |
| `https://farminix.in/cat_oils.jpg` | `/sites/farminix/cat_oils.jpg` | JPEG | `1024x1024` |
| `https://farminix.in/cat_rice.jpg` | `/sites/farminix/cat_rice.jpg` | JPEG | `1024x1024` |
| `https://farminix.in/cat_atta.jpg` | `/sites/farminix/cat_atta.jpg` | JPEG | `1024x1024` |
| `https://farminix.in/cat_household.jpg` | `/sites/farminix/cat_household.jpg` | JPEG | `1024x1024` |
| `https://farminix.in/home-farm-hero.png` | `/sites/farminix/home-farm-hero.png` | PNG | `1676x939` |
| `data:image/jpeg;base64,...` (`prod-chilly-powder`) | `/sites/farminix/chilly-powder.jpg` | JPEG | `1024x1024` |
| `https://ahbfoods.com/cdn/shop/collections/ChatGPT_Image_Mar_20_2026_03_36_43_PM.png?v=1774083584` | `/sites/farminix/spices-collection.jpg` | JPEG | `1024x1024` |
| `https://bynature.co.za/cdn/shop/files/BNBin-MixedNuts-HRS.jpg?v=1687965457` | `/sites/farminix/dry-fruits-collection.jpg` | JPEG | `2048x2048` |
| `https://organicmandya.com/cdn/shop/collections/Pulses.png?v=1779777460&width=1200` | `/sites/farminix/pulses-collection.jpg` | JPEG | `1200x1200` |
| `https://cdn.shopify.com/s/files/1/2598/1404/files/Two_Brothers_Blog_Cover_55_600x600.webp?v=1709711755` | `/sites/farminix/groundnut-oil.jpg` | JPEG | `600x600` |
| `https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=85` | `/sites/farminix/spices-fallback.jpg` | JPEG | `900x600` |
