# Headless Shopify Coffee Experience — Product, UX & Technical Implementation Plan

> **Draft v1 — September 2026**  
> A conversion-first, premium editorial coffee storefront built with Next.js and Shopify, centered on subscriptions and personalized coffee discovery.

---

## 1. Executive Summary

This project will replace the existing Shopify theme with a **fully custom headless storefront** built in **Next.js**, while preserving Shopify as the authoritative commerce backend.

The frontend should feel less like a conventional ecommerce template and more like a premium brand experience: editorial, cinematic, spacious, tactile, and interactive. The visual foundation combines:

- **Siwa Capital** — spatial composition, pacing, typography, restraint, motion
- **Onyx Coffee Lab** — coffee storytelling and product merchandising
- **MAME** — premium restraint and European editorial sensibility
- **Ex Animo** — personalized product discovery
- **Verve / Blue Bottle** — conversion mechanics and subscription UX

> **Superseded by §89.** The full benchmark set and the primary/supporting split live there. §89 is the build reference.

The commercial objective is explicit:

> **Subscriptions are the primary conversion goal.**

The homepage hero should lead with emotional brand storytelling, but the primary action should move visitors toward a subscription journey. Users can still shop individual products normally, but subscription discovery, personalization, and recurring-purchase benefits should be woven throughout the entire site.

The proposed experience will include:

- Custom Shopify-powered product catalog
- Existing Shopify subscription plans
- Personalized coffee quiz
- Tailored subscription recommendations
- Custom cart
- Shopify Checkout redirect
- Customer account portal
- Subscription management
- Order history
- Saved addresses/profile management
- Search and predictive search
- One physical café location
- Journal / educational content
- Conversion analytics and experimentation
- Responsive premium motion system
- Accessibility and performance budgets
- AI-assisted implementation using the **frontend design skill**
- Optional accelerated implementation using **Codex's web-app building capability**

---

# 2. Core Product Principles

## 2.1 Shopify owns commerce truth

Shopify remains the system of record for:

- Products
- Variants
- Prices
- Compare-at prices
- Inventory
- Availability
- Product images
- Product descriptions
- Selling plans
- Selling-plan price adjustments
- Subscription frequency
- Discounts
- Cart
- Checkout
- Orders
- Customer identity
- Addresses
- Subscription contracts
- Payment/billing operations supported through Shopify customer APIs

The frontend must **never hardcode authoritative commerce pricing**.

Any UI calculation such as:

- "Save 15%"
- "$18 per delivery"
- "$0.74 per cup"
- "You save $42/year"

must ultimately derive its pricing basis from Shopify data.

## 2.2 Next.js owns experience

Next.js owns:

- Site composition
- Page layouts
- Design system
- Brand storytelling
- Navigation
- Product discovery
- Coffee quiz
- Subscription recommendation logic
- UI state
- Motion
- Content layout
- Search experience
- Cart drawer presentation
- Analytics instrumentation
- A/B test presentation
- SEO output
- Performance strategy

## 2.3 Shopify Checkout owns payment completion

The custom storefront handles:

```text
Discovery
   ↓
Recommendation
   ↓
Product / Subscription configuration
   ↓
Custom cart
   ↓
Shopify cart
   ↓
checkoutUrl
   ↓
Shopify Checkout
   ↓
Order confirmation
```

Payment data should not be handled by the Next.js application.

## 2.4 Subscription-first without becoming aggressive

The site should not resemble a SaaS landing page or discount-heavy DTC storefront.

Subscription should be framed around:

- convenience
- freshness
- personalization
- ritual
- discovery
- consistency

rather than primarily around price reduction.

The brand proposition should feel like:

> **Better coffee, matched to how you actually drink it.**

The economic benefit can reinforce the value proposition without becoming the brand identity.

---

# 3. Confirmed Technology Baseline

The application should begin on the latest supported stable stack at implementation time.

As of this draft:

| Layer | Target |
|---|---|
| Framework | Next.js 16.3.3+ Active LTS |
| React | React 19.2 |
| Language | TypeScript, strict mode |
| Styling | Tailwind CSS 4.3+ |
| Component foundation | shadcn/ui, current release |
| shadcn primitive layer | Base UI unless a Radix-specific primitive is required |
| Forms | React Hook Form |
| Validation | Zod |
| Tables | TanStack Table |
| Async client state | TanStack Query where server-first patterns are insufficient |
| Icons | Font Awesome React |
| Commerce | Shopify Storefront API 2026-07+ |
| Customer accounts | Shopify Customer Account API 2026-07+ |
| Deployment | Vercel |
| Package manager | pnpm |
| Testing | Vitest + React Testing Library + Playwright |
| Error monitoring | Sentry or equivalent |
| Product analytics | PostHog |
| Web analytics | GA4 |
| Commerce analytics | Shopify analytics |
| Motion | CSS/View Transitions first; GSAP where choreography warrants it |
| Image optimization | Next.js Image + Shopify CDN |
| Content | Repository-managed content + Shopify object data |

### Version policy

Do not pin the specification permanently to the versions above.

At project initialization:

1. install current stable/LTS releases;
2. avoid canary/beta dependencies in production;
3. lock package versions through `pnpm-lock.yaml`;
4. use Dependabot or Renovate;
5. group dependency upgrades;
6. run visual and E2E regression tests before framework upgrades.

---

# 4. Recommended Architecture

## 4.1 High-level system architecture

```text
                        ┌───────────────────────────┐
                        │         Visitor           │
                        └─────────────┬─────────────┘
                                      │
                                      ▼
                        ┌───────────────────────────┐
                        │        Vercel CDN         │
                        └─────────────┬─────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────┐
│                         Next.js 16 App                           │
│                                                                 │
│  Server Components  │  Client Islands  │  Route Handlers        │
│  Cache Components   │  Quiz            │  Cart Actions          │
│  SEO                │  Search UI       │  Webhooks              │
│  Product pages      │  Account UI      │  Analytics endpoints   │
│                     │  Motion          │                        │
└───────────┬──────────────────┬───────────────────┬──────────────┘
            │                  │                   │
            ▼                  ▼                   ▼
┌─────────────────┐ ┌────────────────────┐ ┌─────────────────────┐
│ Shopify         │ │ Shopify Customer   │ │ Analytics / Ops      │
│ Storefront API  │ │ Account API        │ │ GA4 / PostHog /      │
│                 │ │                    │ │ Sentry / Meta        │
└────────┬────────┘ └─────────┬──────────┘ └─────────────────────┘
         │                    │
         ▼                    ▼
┌─────────────────┐  ┌─────────────────────┐
│ Products        │  │ Orders              │
│ Variants        │  │ Profile             │
│ Prices          │  │ Addresses           │
│ Selling plans   │  │ Subscription        │
│ Cart            │  │ contracts           │
│ Search          │  │                     │
└────────┬────────┘  └─────────────────────┘
         │
         ▼
┌─────────────────┐
│ Shopify Checkout│
└─────────────────┘
```

---

# 5. Content Ownership Strategy

The simplest model for this project is **content-as-code for brand/editorial pages** plus Shopify for commerce data.

## 5.1 Shopify-managed data

Use Shopify for object data that naturally belongs to commerce:

- Product title
- Product handle
- Product description
- Product media
- Product variants
- Price
- Compare-at price
- Inventory
- Selling plans
- SKU
- Product tags/type/vendor
- Coffee-specific product metafields

Recommended coffee metafields:

```text
coffee.origin
coffee.country
coffee.region
coffee.producer
coffee.variety
coffee.process
coffee.altitude
coffee.roast_profile
coffee.flavor_notes
coffee.brew_methods
coffee.body
coffee.acidity
coffee.sweetness
coffee.intensity
coffee.decaf
coffee.featured
coffee.quiz_profile
coffee.story_short
coffee.story_long
coffee.harvest
coffee.score
```

Use structured references where practical rather than freeform strings.

## 5.2 Repository-managed content

Keep non-commerce brand content in the frontend repository.

Suggested structure:

```text
src/content/
  home.ts
  brand.ts
  cafe.ts
  subscription.ts
  navigation.ts
  footer.ts
  faq.ts
  legal/
  journal/
```

This supports:

- version-controlled content
- easy developer/client editing
- no additional CMS
- preview through Git branches
- typed content
- reusable visual sections

Where editorial volume becomes significant later, this architecture can migrate to a CMS without changing Shopify commerce boundaries.

## 5.3 MDX for journal content

Recommended:

```text
content/
  journal/
    dialing-in-espresso.mdx
    pourover-basics.mdx
    coffee-processing-guide.mdx
```

Frontmatter:

```yaml
title:
slug:
excerpt:
publishedAt:
updatedAt:
author:
heroImage:
category:
tags:
seoTitle:
seoDescription:
```

Keep journal implementation compatible with migration to a CMS later.

---

# 6. Information Architecture

## Primary navigation

```text
Shop
Subscriptions
Find Your Coffee
Our Story
Café
Journal
Search
Account
Cart
```

Desktop navigation should remain visually restrained.

Mobile navigation should use a full-screen or large-sheet navigation experience.

## Recommended route map

```text
/
├── /shop
│   ├── /coffee
│   ├── /equipment
│   ├── /merch
│   └── /collections/[handle]
│
├── /products/[handle]
│
├── /subscriptions
│   ├── /build
│   ├── /how-it-works
│   └── /faq
│
├── /quiz
│   ├── /[step]                optional URL-state approach
│   └── /results
│
├── /search
│
├── /cafe
│
├── /about
│   ├── /story
│   ├── /sourcing
│   └── /roasting
│
├── /journal
│   └── /[slug]
│
├── /account
│   ├── /orders
│   ├── /orders/[id]
│   ├── /subscriptions
│   ├── /subscriptions/[id]
│   ├── /addresses
│   └── /profile
│
├── /policies
│   ├── /shipping
│   ├── /returns
│   ├── /privacy
│   └── /terms
│
└── /api
    ├── /search
    ├── /analytics
    └── /webhooks
```

---

# 7. Homepage Conversion Architecture

The homepage should work as a narrative funnel rather than an ecommerce grid.

> **Copy in §7 and §8 is superseded by §90.** These two sections remain authoritative for *structure* — objectives, data requirements, responsive behavior, component boundaries. Every headline, CTA label, and body string in them is placeholder text written before Yego's brand facts were confirmed. Build the copy from §90; build the structure from here.

## Section 1 — Hero

### Objective

Create emotional desire first, then direct it toward subscription.

### Recommended message

```text
Coffee worth looking forward to.

Matched to your taste.
Roasted fresh.
Delivered on your schedule.
```

Primary CTA:

```text
Find My Coffee
```

Secondary CTA:

```text
Shop Coffee
```

Supporting microcopy:

```text
Personalized subscriptions from $X per delivery.
Pause or change anytime.
```

The actual price must come from Shopify where displayed.

### Visual behavior

Desktop:

- full viewport
- cinematic image/video placeholder
- oversized typography
- subtle foreground/background parallax
- navigation initially transparent
- scroll cue
- restrained CTA motion
- subscription benefit visible without overpowering branding

Mobile:

- image crop specifically art-directed
- no autoplay-heavy video if bandwidth/power conditions make it inappropriate
- hero copy must remain readable without relying on animation
- CTA above the fold

---

# 8. Homepage Section Plan

## 8.1 Hero — Subscription emotional proposition

Primary CTA enters quiz.

Secondary CTA enters shop.

## 8.2 "How do you take your coffee?"

A highly interactive flavor/discovery teaser.

Four editorial cards:

```text
Bright & Fruity
Rich & Chocolatey
Clean & Floral
Surprise Me
```

Hover/focus behavior changes:

- image
- descriptor
- tasting-note typography
- subtle background treatment

Selecting one may launch the quiz with that preference prefilled.

This turns a visual section into a conversion input.

## 8.3 Featured coffees

Show only 3–4 products.

Avoid generic Shopify cards.

Each item should contain:

- large art-directed product visual
- product name
- flavor notes
- origin
- price
- subscription price or savings when applicable
- "Subscribe" primary action where relevant
- "Explore" secondary action

Presentation can alternate image/text placement to preserve editorial pacing.

## 8.4 Subscription manifesto

Large text:

```text
Your coffee should fit your ritual.
Not the other way around.
```

Three concise benefits:

```text
01  Matched to your taste
02  Roasted fresh
03  Delivered when you need it
```

CTA:

```text
Build My Subscription
```

## 8.5 Coffee quiz invitation

Full-width conversion module.

```text
Not sure what to choose?

Tell us how you brew,
what you like,
and how much you drink.

We'll do the rest.
```

CTA:

```text
Take the 30-second quiz
```

## 8.6 Product story / origin moment

Highlight one hero coffee or producer.

Large photography placeholder.

Editorial copy.

This prevents the site from feeling purely transactional.

## 8.7 Subscription plan preview

Show available plan archetypes based on actual Shopify selling plans.

Example presentation:

```text
Every 2 weeks
Best for daily drinkers

Every 4 weeks
Best for occasional drinkers

Custom match
Based on your quiz
```

Do not hardcode plan availability.

## 8.8 Café section

```text
Come have one with us.
```

Include:

- café image
- city/neighborhood
- address
- opening hours
- "Get directions"
- ~~"View café menu"~~ — deferred, no menu content exists (§91)

Optional:

- today's opening state
- transit/parking notes
- event card

## 8.9 Social proof

Potential sources:

- Google reviews
- press mentions
- customer testimonials
- subscriber count
- UGC

Keep it visually sparse.

Avoid generic testimonial carousels unless content quality warrants one.

## 8.10 Education / Journal

3 editorial stories.

Examples:

- How to choose coffee by flavor
- Espresso vs filter roast
- How much coffee should I order?
- Meet a producer
- How freshness changes flavor

## 8.11 Final subscription CTA

Large final screen:

```text
The right coffee.
Right when you need it.
```

Primary:

```text
Find My Coffee
```

Secondary:

```text
See Subscription Options
```

## 8.12 Footer

Include:

- shop
- subscriptions
- café
- journal
- support
- policies
- newsletter
- Instagram / social
- accessibility
- country = United States

---

# 9. Coffee Quiz Specification

The coffee quiz is a major product feature, not a marketing popup.

> **Right-sized by §93.** The eight-step quiz below was specified against a hypothetical large catalog. Yego currently sells four coffees. §93 cuts this to the questions that actually discriminate between real SKUs and removes the ones the catalog cannot answer. Keep §9.3 (UX), §9.4 (engine shape), §9.5 (quantity math) and §9.6 (result page) — replace §9.2's question list with §93.2.

## 9.1 Goal

Recommend:

1. coffee/product
2. variant
3. subscription frequency
4. quantity
5. selling plan
6. optional alternative recommendation

## 9.2 Proposed questions

### Step 1 — Brew method

```text
How do you usually make coffee?
```

Options:

- Espresso machine
- Pour over
- Drip machine
- French press
- AeroPress
- Moka pot
- Cold brew
- I switch it up

Multi-select allowed.

### Step 2 — Flavor preference

```text
Which sounds best?
```

Options should be sensory rather than technical.

```text
Chocolate & caramel
Sweet & nutty
Bright & fruity
Floral & tea-like
Bold & roasty
Surprise me
```

### Step 3 — Adventure level

```text
How adventurous do you want your coffee?
```

Range:

```text
Classic ───────────────── Experimental
```

### Step 4 — Roast preference

```text
What roast profile do you usually enjoy?
```

- Light
- Medium
- Dark
- I don't know

"I don't know" must be treated as a valid answer.

### Step 5 — Consumption

```text
How many cups do you make on a typical day?
```

Use stepper.

### Step 6 — Number of drinkers

```text
How many people are drinking from the bag?
```

### Step 7 — Delivery preference

Could be inferred rather than forcing user input.

Show calculated recommendation:

```text
Based on ~2 cups/day,
we recommend 2 bags every 4 weeks.
```

Allow modification.

### Step 8 — Decaf

- Regular
- Decaf
- Mix of both

## 9.3 Quiz UX

Requirements:

- progress indicator
- keyboard accessible
- back navigation
- state persisted during session
- no mandatory email gate before results
- no full reload between steps
- motion respects `prefers-reduced-motion`
- answers encoded in a typed schema
- analytics event per step
- abandonment measurable
- URL/session restoration where useful

## 9.4 Recommendation engine

Do not use opaque AI for v1.

Use deterministic weighted matching.

Example normalized product profile:

```ts
type CoffeeProfile = {
  productId: string
  roast: "light" | "medium" | "dark"
  flavorFamilies: Array<
    "chocolate" |
    "nutty" |
    "fruit" |
    "floral" |
    "roasty"
  >
  brewMethods: string[]
  adventure: number
  decaf: boolean
  intensity: number
}
```

Example score:

```text
Total Score =
  Flavor Match       × 0.35
+ Brew Compatibility × 0.20
+ Roast Match        × 0.15
+ Adventure Match    × 0.15
+ Availability       × 0.10
+ Merchandising Bias × 0.05
```

Weights should be configurable.

## 9.5 Quantity calculation

Keep consumption logic transparent.

Example assumptions:

```text
coffeePerCupGrams = 18
cupsPerDay = answer
daysPerCycle = selling plan interval
```

Estimate:

```text
gramsNeeded =
coffeePerCupGrams × cupsPerDay × daysPerCycle × drinkerFactor
```

Then map to available variants.

Do not promise exact consumption.

Use copy such as:

```text
Based on your routine, this should keep you stocked without
leaving coffee sitting around too long.
```

## 9.6 Quiz result page

Structure:

```text
Your match

[large coffee image]

COFFEE NAME
Chocolate · Cherry · Caramel

Why we picked it
- works beautifully for espresso
- balanced sweetness
- matches your preference for familiar flavors

Your recommended plan
2 × 12 oz bags
Every 4 weeks
$XX / delivery
Save XX%

[Start my subscription]

Adjust:
Quantity
Frequency
Grind / whole bean

Alternative:
Want something brighter?
[View second match]
```

Every displayed price should come from the relevant Shopify variant / selling-plan allocation.

---

# 10. Subscription Architecture

## 10.1 Shopify subscriptions

Use native Shopify-compatible selling plans.

Required Storefront access:

```text
unauthenticated_read_selling_plans
```

A subscription cart line should include the selected variant and selling plan.

Conceptually:

```ts
{
  merchandiseId: variantId,
  quantity: 2,
  sellingPlanId: sellingPlanId
}
```

## 10.2 Subscription pricing

Read:

- selling plan
- allocation
- allocation price adjustments
- compare-at
- per-delivery price
- effective price

Never calculate the authoritative subscription price from a hardcoded percentage.

A Shopify plan may use:

- percentage adjustment
- fixed amount adjustment
- fixed price

The frontend abstraction must support all three.

## 10.3 Product purchase modes

PDP should support:

```text
( ) One-time purchase      $24
(●) Subscribe & save       $20.40
```

Then frequency:

```text
Every 2 weeks
Every 3 weeks
Every 4 weeks
```

Only options available for the selected variant should appear.

## 10.4 Subscription CTA hierarchy

For subscription-compatible coffee:

Primary:

```text
Subscribe
```

Secondary:

```text
Buy once
```

This can be tested.

Do not make one-time purchase difficult or deceptive.

## 10.5 Subscription messaging

Reusable benefit component:

```text
Why subscribe?

✓ Freshly roasted coffee on your schedule
✓ Save on every delivery
✓ Skip or adjust when needed
✓ Cancel according to subscription terms
```

Wording must reflect actual Shopify subscription capabilities and store policies.

---

# 11. Customer Account Experience

Use Shopify Customer Account API.

## 11.1 Authentication

Implement Shopify-supported customer authentication.

Avoid implementing a separate password system.

Account routes should be protected server-side.

## 11.2 Account overview

Dashboard:

```text
Welcome back, First Name.

Next coffee delivery
[date]

[Manage subscription]

Recent order
#1234
[View]

Saved address
[Edit]
```

## 11.3 Orders

Desktop:

Use **TanStack Table** where a table improves scanability.

Columns:

```text
Order
Date
Status
Total
Items
Action
```

Mobile:

Convert rows into stacked cards.

Do not force desktop tables horizontally on narrow screens.

## 11.4 Order detail

Include:

- order number
- date
- fulfillment status
- line items
- quantities
- pricing
- discounts
- shipping
- address
- tracking link where available

## 11.5 Subscription list

```text
Active
Paused
Cancelled
```

Each card:

```text
COFFEE
2 × 12 oz
Every 4 weeks

Next billing:
Oct 14

[Manage]
```

## 11.6 Subscription detail

Where Shopify APIs allow, support:

- cancel
- pause
- resume
- change frequency
- change quantity
- change product/variant where supported
- update delivery address
- skip next order
- view upcoming billing
- review previous orders
- payment-method management handoff

Any operation unavailable in the current Customer Account API should link into Shopify's supported customer-account flow rather than being reimplemented insecurely.

## 11.7 Subscription mutation safety

All subscription modifications require:

- authenticated customer
- server-side authorization
- validated ownership
- confirmation UI for destructive actions
- optimistic UI only when rollback is safe
- clear success/error states

---

# 12. Product Catalog

## 12.1 Shop page

Initial emphasis should be product discovery rather than showing dozens of filters.

Recommended top controls:

```text
All
Coffee
Equipment
Merch
```

Coffee filters:

- roast
- flavor
- brew method
- origin
- process
- decaf
- availability
- subscription-compatible

> **Right-sized by §93.3.** Most of these filters resolve to one bucket or zero results against Yego's real catalog (single-origin Rwanda, no decaf SKU). Ship the reduced set in §93.3 and reintroduce filters as the catalog earns them.

## 12.2 Filter UX

Desktop:

- horizontal controls for top filters
- sheet/popover for advanced filters

Mobile:

- bottom sheet

State should sync to query string.

Example:

```text
/shop/coffee?roast=light&flavor=fruit&brew=filter
```

Benefits:

- shareable
- back-button friendly
- crawlable where appropriate
- persistent after navigation

## 12.3 Product card

Card data:

```text
image
title
origin
flavor notes
price
subscription price / savings
availability
badges
```

Avoid excessive badges.

Use tags such as:

```text
New
Limited
Decaf
Subscriber Favorite
```

only when meaningful.

---

# 13. Product Detail Page

## Above the fold

Desktop split layout:

```text
┌──────────────────────────┬─────────────────────────┐
│                          │ Product name            │
│ Large product media      │ Origin / notes          │
│                          │                         │
│                          │ Purchase mode           │
│                          │ Frequency               │
│                          │ Variant / grind         │
│                          │ Quantity                │
│                          │ Price                   │
│                          │                         │
│                          │ [Subscribe]             │
│                          │ [Buy once]              │
└──────────────────────────┴─────────────────────────┘
```

Mobile:

- swipeable media
- sticky purchase CTA after initial product context
- bottom-sheet configuration where appropriate

## Product storytelling

Sections:

```text
Flavor profile
Origin
Producer
Process
Variety
Altitude
Roasting intent
Brew guidance
Subscription options
Related coffees
```

## Flavor visualization

Avoid radar charts unless genuinely useful.

A tactile scale can communicate:

```text
Body       Light ───────── Full
Acidity    Soft  ───────── Bright
Sweetness  Dry   ───────── Sweet
```

This is more understandable than analytics-style charts.

---

# 14. Search

Use Shopify Storefront API search.

## 14.1 Predictive search

Open via:

- search icon
- `/`
- `Cmd/Ctrl + K`

Search panel:

```text
Search coffee, gear, stories...

Suggested:
espresso
chocolate
Ethiopia

Products
[3 quick results]

Collections
[results]

Journal
[results]

[See all results]
```

Shopify predictive search can return:

- products
- collections
- pages
- articles
- query suggestions

## 14.2 Full search

Route:

```text
/search?q=...
```

Support:

- relevance
- product filters
- result count
- pagination / load more
- empty state

## 14.3 Search analytics

Track:

- search_opened
- search_query_submitted
- predictive_result_clicked
- search_no_results
- search_filter_applied

Use no-results data to improve merchandising and content.

---

# 15. Cart Experience

## 15.1 Cart UI

Use an animated side drawer on desktop and sheet/full-height drawer on mobile.

Each line:

```text
Product image
Name
Variant
Subscription frequency if applicable
Quantity
Price
Remove
```

For subscriptions:

```text
Delivers every 4 weeks
```

## 15.2 Cart summary

```text
Subtotal
Subscription savings
Estimated total
```

Do not present tax/shipping as final until Shopify confirms them.

CTA:

```text
Checkout
```

uses Shopify cart `checkoutUrl`.

## 15.3 Cart persistence

Store Shopify cart ID in a secure cookie or appropriate first-party persistence.

Rules:

- validate expired carts
- recover gracefully
- do not duplicate carts unnecessarily
- merge authenticated state where supported
- cart UI must use server-confirmed Shopify totals

## 15.4 Optimistic updates

Allow optimistic UI for:

- quantity change
- remove line
- add item

But reconcile with Shopify response immediately.

On mismatch:

- Shopify response wins
- UI visibly corrects
- error message explains unavailable inventory/pricing where relevant

---

# 16. One-Café Experience

Route:

```text
/cafe
```

Include:

- hero photography placeholder
- location
- address
- phone
- operating hours
- directions
- ~~café menu~~ — deferred (§91); omit the section entirely rather than stubbing it
- accessibility details
- Wi-Fi/policy if relevant
- parking/transit
- events
- selected photos
- FAQ

Optional homepage "Open now" status should be calculated from structured hours and user-local/café-local time.

Do not make Google Maps a blocking dependency for primary information.

---

# 17. Design System

## 17.1 Visual principles

```text
Quiet confidence
Large typography
Strong photography
Editorial rhythm
Asymmetric composition
High whitespace
Minimal chrome
Tactile microinteraction
Controlled motion
Conversion clarity
```

## 17.2 Layout grid

Desktop:

```text
max-width: 1440–1600px depending on section
12-column grid
responsive gutters
```

Editorial full-bleed sections may intentionally break the grid.

Tablet:

8 columns.

Mobile:

4 columns.

## 17.3 Spacing

Use semantic spacing tokens rather than arbitrary values.

Examples:

```css
--space-section-sm
--space-section-md
--space-section-lg
--space-page-x
--space-stack-xs
--space-stack-sm
--space-stack-md
--space-stack-lg
```

Tailwind theme variables should map to the design tokens.

## 17.4 Typography

Use one expressive display family + one utilitarian text family unless brand assets dictate otherwise.

Recommended roles:

```text
Display XL
Display L
Heading 1
Heading 2
Heading 3
Body L
Body M
Body S
Caption
Label
Price
```

Use `next/font` for locally hosted or supported fonts.

Avoid layout shift.

## 17.5 Color

Define tokens semantically:

```css
--background
--foreground
--surface
--surface-elevated
--muted
--muted-foreground
--border
--accent
--accent-foreground
--success
--warning
--destructive
```

Do not encode brand colors directly throughout JSX.

## 17.6 shadcn/ui strategy

Use shadcn as a primitive source, not as the visible brand.

Likely components:

- Button
- Dialog
- Sheet
- Drawer
- Popover
- Tooltip
- Accordion
- Select
- Radio Group
- Checkbox
- Input
- Textarea
- Form
- Tabs
- Command
- Skeleton
- Alert Dialog
- Breadcrumb
- Pagination
- Sonner
- Carousel only if needed

Every imported component should be visually adapted to the brand system.

## 17.7 Base UI vs Radix

Current shadcn defaults to Base UI.

Use Base UI for new components unless:

- a specific Radix primitive has required behavior
- existing implementation constraints justify it
- accessibility regression appears

Do not mix primitive ecosystems unnecessarily.

---

# 18. Icons

Use **Font Awesome** consistently.

Packages:

```text
@fortawesome/fontawesome-svg-core
@fortawesome/react-fontawesome
@fortawesome/free-solid-svg-icons
@fortawesome/free-regular-svg-icons
@fortawesome/free-brands-svg-icons
```

Import individual icons to preserve tree-shaking.

Do not import full packs.

Examples:

```ts
import { faBagShopping } from "@fortawesome/free-solid-svg-icons"
import { faUser } from "@fortawesome/free-regular-svg-icons"
```

If shadcn-generated components include another icon library, replace the icons with Font Awesome during component integration.

Use icon-only controls only with accessible names.

---

# 19. Motion System

## 19.1 Principle

Motion should communicate hierarchy and physicality.

It should not become decoration.

## 19.2 Motion hierarchy

### Level 1 — CSS

Use for:

- hover
- focus
- button feedback
- simple reveal
- opacity
- scale
- menu transitions

### Level 2 — React / View Transition

Use for:

- product transitions
- route continuity
- filter updates
- image transitions
- quiz steps

### Level 3 — GSAP

Use selectively for:

- homepage editorial choreography
- pinned storytelling
- sophisticated scrubbed sequences
- hero-to-content transitions

Do not use GSAP globally by default.

## 19.3 Reduced motion

For:

```css
@media (prefers-reduced-motion: reduce)
```

remove:

- parallax
- scrub effects
- large transforms
- animated page choreography

Retain immediate state communication.

---

# 20. Server vs Client Component Strategy

Default:

> **Server Component unless interaction requires the client.**

## Server Components

Use for:

- layouts
- navigation shell
- homepage content
- collection initial render
- product initial render
- journal
- SEO
- café page
- account page server shell
- static/semistatic content

## Client Components

Use only for interactive islands:

- cart drawer
- quantity controls
- product configurator
- subscription selector
- quiz
- predictive search
- mobile navigation
- carousel
- complex motion
- account mutations
- filter controls
- analytics hooks where needed

## Benefits

- lower JavaScript
- faster hydration
- better Core Web Vitals
- simpler data ownership
- stronger caching

---

# 21. Data Fetching

## 21.1 Shopify client

Create one strongly typed Storefront client abstraction.

```text
src/lib/shopify/
  client.ts
  storefront.ts
  customer.ts
  types.ts
  errors.ts
  queries/
  mutations/
  fragments/
  mappers/
```

Do not scatter raw `fetch()` calls through components.

## 21.2 GraphQL fragments

Recommended fragments:

```text
MoneyFragment
ImageFragment
ProductCardFragment
ProductVariantFragment
SellingPlanFragment
SellingPlanAllocationFragment
ProductDetailFragment
CartLineFragment
CartFragment
SearchResultFragment
OrderFragment
SubscriptionContractFragment
```

## 21.3 Generated types

Use GraphQL code generation where the workflow remains reliable with Shopify schemas.

Benefits:

- fragment safety
- mutation safety
- less manual casting
- schema changes caught earlier

Never represent GraphQL API responses as `any`.

---

# 22. Caching Strategy

Catalog data and editorial content can be aggressively cached.

Cart/account data cannot.

## Suggested caching matrix

| Data | Strategy |
|---|---|
| Homepage content | long cache |
| Product catalog | cached + tag revalidation |
| Product detail | cached + tag revalidation |
| Collections | cached + tag revalidation |
| Search | dynamic / short-lived |
| Predictive search | short-lived |
| Cart | no shared cache |
| Customer | private, no shared cache |
| Orders | private |
| Subscription contracts | private |
| Journal | static/cache |
| Café content | static/cache |

Use Next.js cache tags.

Example concepts:

```text
shopify:product:{handle}
shopify:product:{id}
shopify:collection:{handle}
shopify:products
content:home
content:journal
```

Shopify webhook events may trigger revalidation.

---

# 23. Shopify Webhooks

Use secure webhook route handlers.

Potential events:

- products/create
- products/update
- products/delete
- inventory changes where relevant
- collections update
- app/uninstalled if custom app infrastructure applies

Webhook handler responsibilities:

1. verify HMAC/signature
2. parse minimal payload
3. revalidate appropriate tags
4. log failures
5. respond quickly
6. avoid expensive synchronous work

---

# 24. Forms

Use:

- React Hook Form
- Zod
- shadcn form primitives

Applicable forms:

- newsletter
- contact/support
- account profile
- addresses
- quiz
- café inquiry/event form if added

Form principles:

- validation on server too
- inline errors
- summary where appropriate
- no placeholder-only labels
- preserve user input after validation error
- loading state
- success state
- duplicate-submit protection

---

# 25. TanStack Usage

TanStack should be used where it adds actual value rather than as a blanket requirement.

## TanStack Table

Recommended for:

- account order history
- potentially subscription history
- internal/debug tooling if created

Do not use tables for normal product cards.

## TanStack Query

Use for client-side interactive data that benefits from:

- mutation state
- cache invalidation
- optimistic updates
- background refetch

Likely candidates:

- customer account mutations
- subscription mutations
- complex account panels

Do **not** replace Next.js server fetching with TanStack Query for ordinary catalog pages.

## Charts

No customer-facing analytics chart is currently required.

Avoid adding charts simply because a chart library exists.

If a future account feature such as "coffee usage over time" is introduced, select a chart solution then.

---

# 26. Proposed Source Structure

```text
src/
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx
│   │   ├── about/
│   │   ├── cafe/
│   │   └── journal/
│   │
│   ├── (commerce)/
│   │   ├── shop/
│   │   ├── products/
│   │   │   └── [handle]/
│   │   ├── search/
│   │   ├── subscriptions/
│   │   └── quiz/
│   │
│   ├── account/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── orders/
│   │   ├── subscriptions/
│   │   ├── addresses/
│   │   └── profile/
│   │
│   ├── api/
│   │   ├── webhooks/
│   │   └── analytics/
│   │
│   ├── layout.tsx
│   ├── globals.css
│   ├── not-found.tsx
│   └── error.tsx
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── navigation/
│   ├── commerce/
│   ├── product/
│   ├── subscription/
│   ├── quiz/
│   ├── search/
│   ├── account/
│   ├── cafe/
│   ├── editorial/
│   ├── motion/
│   └── analytics/
│
├── content/
│   ├── home.ts
│   ├── brand.ts
│   ├── cafe.ts
│   ├── subscription.ts
│   ├── faq.ts
│   └── journal/
│
├── lib/
│   ├── shopify/
│   ├── analytics/
│   ├── quiz/
│   ├── validation/
│   ├── seo/
│   ├── formatting/
│   ├── motion/
│   └── env/
│
├── hooks/
├── types/
├── styles/
└── test/
```

---

# 27. Component Architecture

## Commerce

```text
ProductCard
ProductGrid
ProductPrice
Money
ProductMedia
VariantSelector
QuantitySelector
PurchaseModeSelector
SellingPlanSelector
SubscriptionPrice
SubscriptionBenefits
AddToCartButton
CartDrawer
CartLine
CartSummary
CheckoutButton
```

## Quiz

```text
QuizShell
QuizProgress
QuizQuestion
ChoiceCard
ChoiceGrid
ScaleInput
ConsumptionStepper
QuizNavigation
QuizResult
RecommendationCard
PlanRecommendation
```

## Editorial

```text
Hero
EditorialSplit
StatementSection
FullBleedMedia
Marquee
Quote
SectionHeading
StoryCard
JournalCard
```

## Café

```text
CafeHero
CafeHours
CafeLocation
CafeMenu
CafeGallery
DirectionsLink
```

## Account

```text
AccountSidebar
AccountMobileNav
AccountOverview
OrderTable
OrderCard
SubscriptionCard
SubscriptionManager
AddressCard
ProfileForm
```

---

# 28. Component API Example

## ProductCard

```ts
type ProductCardProps = {
  product: ProductCardModel
  priority?: boolean
  variant?: "editorial" | "grid" | "compact"
  showSubscription?: boolean
}
```

## ProductPrice

```ts
type ProductPriceProps = {
  oneTime?: Money
  subscription?: Money
  compareAt?: Money
  displayMode?: "one-time" | "subscription" | "both"
}
```

## SellingPlanSelector

```ts
type SellingPlanSelectorProps = {
  allocations: SellingPlanAllocationModel[]
  value?: string
  onChange: (sellingPlanId: string) => void
}
```

Components should consume normalized view models, not raw GraphQL objects.

---

# 29. Shopify View Models

Create mapping functions:

```text
mapShopifyProductToProductCard()
mapShopifyProductToProductDetail()
mapSellingPlans()
mapCart()
mapOrder()
mapSubscriptionContract()
```

This isolates UI code from API schema churn.

Example:

```ts
type Money = {
  amount: string
  currencyCode: "USD"
}

type SubscriptionOption = {
  sellingPlanId: string
  label: string
  description?: string
  frequencyLabel: string
  price: Money
  compareAtPrice?: Money
  perDeliveryPrice: Money
  savingsPercentage?: number
}
```

---

# 30. Environment Variables

Example:

```text
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN=
NEXT_PUBLIC_SHOPIFY_STOREFRONT_API_VERSION=2026-07

SHOPIFY_STOREFRONT_ACCESS_TOKEN=
SHOPIFY_WEBHOOK_SECRET=

SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID=
SHOPIFY_CUSTOMER_ACCOUNT_URL=

NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_POSTHOG_KEY=
NEXT_PUBLIC_POSTHOG_HOST=

SENTRY_AUTH_TOKEN=
SENTRY_DSN=

NEXT_PUBLIC_META_PIXEL_ID=
```

Rules:

- secrets must not use `NEXT_PUBLIC_`
- validate environment variables at boot with Zod
- fail fast on missing production configuration
- use Vercel project environments
- never commit production secrets

---

# 31. Analytics Architecture

## 31.1 Event taxonomy

### Navigation

```text
navigation_clicked
search_opened
account_opened
cart_opened
```

### Product

```text
product_viewed
product_variant_changed
product_gallery_interacted
product_recommendation_clicked
```

### Subscription

```text
subscription_cta_clicked
purchase_mode_selected
selling_plan_selected
subscription_benefits_viewed
subscription_added_to_cart
```

### Quiz

```text
quiz_started
quiz_step_viewed
quiz_answered
quiz_back_clicked
quiz_completed
quiz_result_viewed
quiz_recommendation_changed
quiz_subscription_started
```

### Cart

```text
cart_item_added
cart_item_removed
cart_quantity_changed
checkout_started
```

### Café

```text
cafe_directions_clicked
cafe_menu_viewed
```

## 31.2 Core funnel

Primary funnel:

```text
Homepage visit
   ↓
Subscription CTA
   ↓
Quiz start
   ↓
Quiz complete
   ↓
Recommendation
   ↓
Subscription configured
   ↓
Added to cart
   ↓
Checkout started
   ↓
Purchase
```

Secondary funnel:

```text
PDP
   ↓
Subscribe selected
   ↓
Plan selected
   ↓
Add to cart
   ↓
Checkout
```

## 31.3 KPIs

Track:

- subscription CTA click-through rate
- quiz start rate
- quiz completion rate
- recommendation acceptance rate
- subscription add-to-cart rate
- subscription checkout rate
- one-time vs subscription mix
- subscription AOV
- checkout conversion
- search conversion
- returning subscriber account usage
- subscription cancellation actions
- Core Web Vitals by page type

---

# 32. A/B Testing

Start with clear hypotheses.

## Potential experiments

### Hero CTA

A:

```text
Find My Coffee
```

B:

```text
Build My Subscription
```

### Hero benefit line

A: taste-led

B: convenience-led

### PDP purchase mode

A: subscription selected by default

B: last user preference / one-time default

Carefully review compliance and UX expectations before defaulting recurring purchases.

### Quiz location

A: hero CTA to quiz

B: hero CTA to subscription landing page

### Subscription savings

A: percentage

```text
Save 15%
```

B: concrete per-delivery comparison

```text
$4.20 less per delivery
```

Avoid simultaneous multi-variable testing in early traffic unless volume supports it.

---

# 33. Consent & Privacy

US-only launch simplifies localization but not privacy obligations.

Implement:

- cookie/analytics consent where legally applicable
- opt-out signals where required
- privacy policy
- analytics categorization
- Meta/advertising controls
- Global Privacy Control consideration
- least-data collection

Do not place sensitive customer data into analytics events.

Never send:

- full address
- payment data
- auth tokens
- protected customer identifiers unnecessarily

---

# 34. SEO

## Technical SEO

Implement:

- canonical URLs
- metadata
- Open Graph
- Twitter cards
- robots
- sitemap
- JSON-LD
- breadcrumb schema
- product structured data
- article structured data
- local business structured data for café

## Product SEO

Use Shopify content as source for:

- title
- description
- availability
- price

Add custom SEO fields if needed.

## Café SEO

Include LocalBusiness/CafeOrCoffeeShop schema with:

- address
- coordinates
- opening hours
- telephone
- URL

## Journal SEO

Build internal linking between:

```text
article → coffee
coffee → brew guide
brew guide → subscription quiz
```

---

# 35. Accessibility

Target **WCAG 2.2 AA**.

## Requirements

- semantic landmarks
- logical heading hierarchy
- visible focus
- keyboard navigation
- accessible dialogs/sheets
- screen-reader labels
- alt text strategy
- minimum contrast
- motion reduction
- touch target sizing
- no color-only state communication
- accessible errors
- skip-to-content
- focus restoration
- focus trapping where appropriate
- meaningful link text

## Quiz accessibility

- each step gets a heading
- progress announced appropriately
- focus moves predictably after navigation
- choice cards remain semantic radio/checkbox inputs
- keyboard operation
- errors announced
- no animation required to understand state

---

# 36. Performance Budgets

Performance is a conversion feature.

## Initial budgets

Target mobile p75:

```text
LCP < 2.5 s
INP < 200 ms
CLS < 0.1
```

Prefer stronger internal targets where practical.

## JavaScript

Minimize client bundle.

Do not hydrate:

- static editorial content
- static product information
- layout copy

Lazy-load:

- complex motion
- below-fold galleries
- maps
- third-party widgets
- analytics where appropriate

## Images

Use:

- `next/image`
- Shopify CDN transforms
- `sizes`
- responsive source sizes
- priority only for actual LCP image
- AVIF/WebP where pipeline supports
- meaningful placeholders

Do not ship desktop-sized imagery to mobile.

## Video

Hero video rules:

- muted
- inline
- short
- compressed
- poster image
- no blocking autoplay dependency
- disable/reduce when appropriate
- provide static fallback

---

# 37. Error Handling

## Product errors

Examples:

```text
Product unavailable
Variant sold out
Selling plan unavailable
Price changed
```

Do not silently fail.

## Cart errors

If inventory changes:

```text
That quantity is no longer available.
We've updated your cart.
```

If subscription plan disappears:

```text
That delivery plan is no longer available.
Choose another frequency to continue.
```

## Shopify outage

Provide graceful states:

```text
We're having trouble loading the shop right now.
Please try again.
```

Brand/editorial pages can remain available from cache where possible.

---

# 38. Loading States

Use skeletons selectively.

Do not skeleton static content already available to the server.

Examples:

- predictive search results
- cart mutation
- account data
- subscription mutation
- search filters

Buttons should show explicit pending state.

---

# 39. Security

## Principles

- no Admin API token exposed client-side
- no Customer Account token leaked client-side beyond required supported flows
- sanitize user-generated content
- validate all inputs
- server-side authorization for account actions
- HMAC verify Shopify webhooks
- strict CSP
- secure headers
- rate limit abuse-prone endpoints
- CSRF protections where applicable
- dependency scanning
- secret scanning
- protected preview deployments

## Headers

Consider:

```text
Content-Security-Policy
Strict-Transport-Security
Referrer-Policy
Permissions-Policy
X-Content-Type-Options
```

Frame policies must account for Shopify/customer flows actually used.

---

# 40. Testing Strategy

## Unit tests

Test:

- money formatting
- selling-plan normalization
- savings calculations
- quiz scoring
- consumption estimate
- URL filter serialization
- cart mappers
- validation schemas

## Component tests

Test:

- variant selector
- selling plan selector
- quiz question
- product card
- cart line
- account forms

## Integration

Mock Shopify GraphQL responses.

Test:

```text
product → variant → plan → cart
quiz → recommendation → cart
```

## E2E — Playwright

Critical flows:

### Flow A

```text
Home
→ Find My Coffee
→ Complete quiz
→ Accept recommendation
→ Add subscription to cart
→ Checkout redirect
```

### Flow B

```text
Shop
→ Product
→ Buy once
→ Cart
→ Checkout
```

### Flow C

```text
Search
→ Product
→ Subscribe
→ Cart
```

### Flow D

```text
Login
→ Orders
→ Subscription
→ Update supported subscription property
```

### Flow E

Mobile navigation and cart.

## Visual regression

Critical pages:

- homepage
- shop
- PDP
- quiz
- quiz result
- cart
- account
- café

Test representative breakpoints.

---

# 41. Browser Support

At minimum, align with the supported browsers of the selected Next.js version and business requirements.

Test:

- current Chrome
- current Safari
- current Firefox
- current Edge
- iOS Safari
- Android Chrome

Pay special attention to:

- sticky positioning
- View Transitions
- scroll choreography
- dialogs
- mobile viewport units
- autofill
- form controls

---

# 42. Responsive Strategy

Do not treat mobile as compressed desktop.

## Mobile priorities

1. subscription CTA
2. product clarity
3. fast cart
4. easy quiz
5. accessible account management
6. café information

## Desktop priorities

1. editorial immersion
2. visual storytelling
3. progressive product discovery
4. cinematic motion
5. efficient scanning

---

# 43. Migration From Existing Shopify Theme

This is a storefront replacement, not a commerce replatform.

## Phase 1 — Inventory

Document:

- current theme URLs
- top landing pages
- current navigation
- collections
- products
- subscriptions
- metafields
- redirects
- SEO metadata
- analytics tags
- customer account setup
- policies
- apps
- scripts
- existing subscription configuration

## Phase 2 — URL mapping

Preserve URLs where reasonable.

Create redirect sheet:

```text
Old URL
New URL
Status
Reason
```

## Phase 3 — Shopify cleanup

Before frontend implementation:

- normalize product handles
- normalize metafields
- identify inactive products
- validate selling plans
- validate product imagery
- validate subscription eligibility

## Phase 4 — Parallel build

Existing theme remains production storefront while headless app is built.

Use preview/staging domain.

## Phase 5 — Data parity testing

For representative products, verify:

```text
title
price
variant
inventory
selling plans
subscription pricing
images
cart total
checkout total
```

## Phase 6 — SEO migration

- sitemap parity
- canonicals
- redirects
- metadata
- structured data
- Search Console
- analytics

## Phase 7 — cutover

Switch storefront domain only after:

- E2E pass
- performance pass
- checkout validation
- analytics validation
- subscription purchase validation
- account validation
- rollback procedure defined

---

# 44. Deployment

## Vercel environments

```text
Development
Preview
Production
```

## Branch workflow

```text
main          → production
pull request  → preview
local         → development Shopify store/token
```

## Vercel features

Use:

- preview deployments
- environment variables
- Web Analytics if desired
- Speed Insights if desired
- CDN / edge delivery
- logs
- observability integrations

Avoid platform-specific complexity unless it materially improves the app.

---

# 45. CI/CD

On pull request:

```text
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

Optional/selected PRs:

```text
pnpm test:e2e
```

Before production:

- critical E2E
- visual regression
- Lighthouse/Pagespeed threshold check

Protect `main`.

Require review for:

- Shopify query changes
- auth changes
- analytics changes
- subscription mutations
- checkout/cart changes

---

# 46. Observability

Track:

- frontend exceptions
- server exceptions
- Shopify GraphQL errors
- checkout redirect failures
- subscription mutation failures
- customer auth failures
- Core Web Vitals
- webhook failures

Add correlation/request IDs where practical.

Do not log secrets or protected customer data.

---

# 47. Logging

Structured log example:

```json
{
  "event": "shopify_request_failed",
  "operation": "ProductDetail",
  "status": 500,
  "requestId": "...",
  "route": "/products/example"
}
```

Do not log full GraphQL payloads if they contain customer data.

---

# 48. Empty States

Design these intentionally.

## Search

```text
Nothing matched "..."
Try a flavor, origin, or brew method.
```

## Orders

```text
No orders yet.
Your first great coffee is a few clicks away.
```

## Subscriptions

```text
No active subscription.

Take the quiz and we'll match you with one.
[Find My Coffee]
```

## Cart

```text
Your cart is empty.

Not sure where to start?
[Find My Coffee]
```

Empty states should guide conversion without being aggressive.

---

# 49. Email / CRM Integration

Not required for initial architecture, but reserve event hooks for:

- quiz completion
- quiz recommendation
- abandoned checkout
- first purchase
- subscriber onboarding
- renewal education
- churn win-back

Do not block launch on a complex CRM layer.

Shopify should continue to own core order transactional email unless intentionally replaced by supported tooling.

---

# 50. Newsletter

Keep lightweight.

Homepage/footer:

```text
Join our newsletter.
```

React Hook Form + Zod.

Track:

```text
newsletter_subscribed
```

Use a proper email provider/CRM endpoint rather than storing addresses in frontend infrastructure.

---

# 51. Recommended Commerce Data Queries

## Homepage

Fetch:

```text
featured collection
selected product fields
selling-plan preview fields
```

Avoid fetching complete PDP payloads.

## Product Card

Fetch only:

```text
id
handle
title
featuredImage
priceRange
selected coffee metafields
subscription availability
```

## Product Detail

Fetch:

```text
product
media
options
variants
selling plan groups
selling plan allocations
metafields
SEO
recommendations
```

## Cart

Fetch:

```text
cart id
lines
merchandise
selling plan allocation
cost
discounts
checkoutUrl
```

---

# 52. GraphQL Operation Conventions

Every operation gets a name:

```graphql
query ProductByHandle
mutation CartCreate
mutation CartLinesAdd
mutation CartLinesUpdate
mutation CartLinesRemove
```

Keep queries close to Shopify data layer, not page components.

Do not concatenate GraphQL strings dynamically.

---

# 53. Cart Actions

Prefer server-side action boundaries for cart mutations.

Conceptual API:

```ts
createCart()
getCart()
addCartLines()
updateCartLines()
removeCartLines()
applyDiscountCode()
```

UI should not need to know Shopify request details.

---

# 54. Pricing Formatting

Use `Intl.NumberFormat`.

US launch:

```text
locale: en-US
currency: USD
```

Still preserve currency from Shopify response.

Do not:

```ts
`$${price}`
```

---

# 55. Local Time / Café Hours

Store café schedule as structured content.

Example:

```ts
type CafeHours = {
  monday: TimeRange[]
  tuesday: TimeRange[]
  ...
}
```

Account for timezone explicitly.

Do not compute "Open now" using server timezone accidentally.

---

# 56. Product Recommendations

Three recommendation sources:

## A. Quiz recommendation

Primary personalized mechanism.

## B. Shopify related products

Use Shopify recommendations for:

```text
You may also like
```

## C. Editorial merchandising

Explicit curated groups:

```text
Staff Favorites
For Espresso
Bright & Fruity
Subscriber Favorites
```

Keep these layers separate in code.

---

# 57. Homepage Data Contract

A typed content object can define homepage sequence.

Example:

```ts
export const homePage = {
  hero: {...},
  discovery: {...},
  subscriptionManifesto: {...},
  quiz: {...},
  cafe: {...},
  journal: {...},
}
```

Product IDs/handles referenced in content should resolve through Shopify.

Do not duplicate product price/image/title into local content.

---

# 58. Design Tokens

Suggested Tailwind CSS token model:

```css
@theme {
  --font-display: ...;
  --font-sans: ...;

  --color-background: ...;
  --color-foreground: ...;
  --color-surface: ...;
  --color-muted: ...;
  --color-accent: ...;

  --radius-sm: ...;
  --radius-md: ...;
  --radius-lg: ...;

  --ease-brand: cubic-bezier(...);
}
```

Create component tokens only when the semantic design system requires them.

---

# 59. CSS Rules

Avoid:

- arbitrary `z-index` escalation
- inline styles for ordinary layout
- hardcoded one-off colors
- excessive arbitrary Tailwind values
- deeply nested selectors
- broad global component styling

Allow:

- CSS variables
- Tailwind utilities
- component-level CSS for complex motion
- `data-*` state styling

---

# 60. State Management

Do not add Redux by default.

State categories:

## URL state

Use URL params for:

- catalog filters
- sort
- search query

## Server state

Shopify data.

Use:

- Server Components
- Next caching
- TanStack Query only for suitable client state

## Local UI state

React:

- open/closed
- selection before mutation
- carousel state
- quiz step

## Persistent state

- Shopify cart ID
- quiz state if restoration desired
- non-sensitive user preferences

Use cookies/local storage intentionally, not indiscriminately.

---

# 61. Quiz State Schema

Example:

```ts
const QuizAnswersSchema = z.object({
  brewMethods: z.array(z.string()).min(1),
  flavors: z.array(z.string()).min(1),
  adventure: z.number().min(0).max(100),
  roast: z.enum(["light", "medium", "dark", "unknown"]),
  cupsPerDay: z.number().min(1).max(20),
  drinkers: z.number().min(1).max(10),
  caffeine: z.enum(["regular", "decaf", "mixed"]),
})
```

Result model:

```ts
type QuizResult = {
  primaryProductId: string
  alternateProductIds: string[]
  recommendedVariantId: string
  recommendedSellingPlanId: string
  recommendedQuantity: number
  explanation: string[]
}
```

---

# 62. Quiz Recommendation Availability

Before showing final recommendation:

1. score products;
2. remove unavailable products;
3. confirm requested variant availability;
4. confirm selling-plan allocation;
5. choose best valid plan;
6. calculate presentation data from Shopify;
7. generate result.

If top match is unavailable, transparently use the next eligible match.

---

# 63. Account Auth Boundary

Account pages must not be statically cached with customer data.

Use:

```text
private request
authenticated Customer Account API
no shared cache
```

Logout must clear local application auth state appropriately.

---

# 64. Customer Account Mobile UX

Avoid desktop-dashboard conventions on mobile.

Use:

```text
Account
Orders
Subscriptions
Addresses
Profile
Sign out
```

as cards or a compact navigation sheet.

Subscription management should prioritize the next delivery.

---

# 65. Subscription Retention UX

Account page can improve retention ethically.

Show:

```text
Next delivery
Product
Quantity
Frequency
Address
```

Primary management actions:

```text
Change frequency
Change quantity
Skip
```

Cancellation remains easy to find.

Do not use dark patterns to conceal cancellation.

---

# 66. Café Menu

If the café menu changes infrequently, keep it in repository content.

If frequent staff editing becomes necessary later:

- use Shopify metaobjects
- or introduce CMS

Do not overengineer v1.

---

# 67. Placeholder Asset Strategy

Existing photography will be added later.

During implementation use explicit aspect-ratio placeholders.

Examples:

```text
[HERO 16:9 / desktop]
[HERO 4:5 / mobile]

[PRODUCT PACKSHOT 1:1]
[ORIGIN STORY 3:2]
[CAFÉ LANDSCAPE 16:10]
[JOURNAL COVER 4:3]
```

Each placeholder should specify:

- intended crop
- minimum resolution
- focal point expectation
- video/image
- desktop/mobile variant requirement

This prevents the implementation from becoming dependent on temporary stock imagery.

---

# 68. Visual QA

Every major page must be reviewed at:

```text
375
390
430
768
1024
1280
1440
1728
```

Check:

- line breaks
- image crops
- menu
- sticky content
- horizontal overflow
- typography scale
- touch targets
- motion
- reduced motion

---

# 69. Frontend Design Skill Usage

The implementation should explicitly use the **frontend design skill** during major UI construction.

## Use it for

- translating the design direction into production layout
- generating initial visual compositions
- avoiding generic SaaS/ecommerce patterns
- typography hierarchy
- asymmetric sections
- product storytelling modules
- responsive behavior
- visual refinement
- interaction polish

## Workflow

For each key page:

```text
1. Establish UX goal
2. Establish data contract
3. Use frontend design skill for composition
4. Implement production component
5. Connect Shopify data
6. Test responsive behavior
7. Run visual review
8. Refine motion
9. Run accessibility review
10. Measure performance
```

## Pages requiring design-skill review

- homepage
- PDP
- subscription landing page
- quiz
- quiz result
- shop
- cart
- café
- account overview

Avoid using the skill merely to produce decorative mocks. It should inform the actual production implementation.

---

# 70. Codex Web-App Building Workflow

The project can use **Codex's web-app building capability** as an implementation accelerator.

This should operate within clear architectural constraints.

## Codex should be given

- this implementation plan
- project conventions
- Shopify data contracts
- design token definitions
- component architecture
- testing expectations
- screenshots/references where permitted
- acceptance criteria

## Good Codex tasks

```text
Build the responsive ProductCard using the existing design tokens.
Do not hardcode Shopify data.
Use the ProductCardModel interface.
Use Font Awesome icons.
Add tests.
```

```text
Implement the subscription selling-plan selector.
Use the normalized SubscriptionOption model.
Preserve keyboard accessibility.
Add Playwright coverage for plan switching.
```

```text
Build the quiz step shell from the design spec.
Use React Hook Form and Zod.
Respect reduced motion.
Do not add dependencies.
```

## Avoid prompts like

```text
Build the entire ecommerce site.
```

Large unbounded generation increases:

- design inconsistency
- architecture drift
- duplicated abstractions
- accessibility regressions
- unnecessary dependencies

## Recommended agent loop

```text
Plan
→ Implement one bounded feature
→ Run typecheck
→ Run tests
→ Inspect browser
→ Compare against design
→ Fix
→ Commit
```

Next.js agent tooling/DevTools should be used where useful for runtime inspection.

---

# 71. AI Implementation Guardrails

AI-generated code must follow the same bar as manually written code.

Required review:

- no invented Shopify fields
- no hardcoded prices
- no leaked secrets
- no unnecessary client components
- no `any`
- no unexplained dependencies
- no duplicated design primitives
- no inaccessible custom controls
- no generated fake testimonials
- no fabricated product content

---

# 72. AGENTS.md

Create repository-level `AGENTS.md`.

Recommended content:

```text
Project purpose
Architecture
Data ownership rules
Shopify boundaries
Code style
Component rules
Server/client rules
Design rules
Icon policy
Form policy
Testing requirements
Commands
Forbidden patterns
```

Example non-negotiables:

```text
- Shopify is authoritative for prices.
- Never hardcode a selling-plan discount.
- Use Server Components by default.
- Use Font Awesome, not Lucide.
- Use shadcn primitives but visually adapt them.
- Use React Hook Form + Zod for non-trivial forms.
- Do not introduce Redux.
- Use TanStack Table for account tabular data.
- Run typecheck and tests before completion.
```

---

# 73. Definition of Done — Component

A component is done when:

- typed
- responsive
- keyboard accessible
- design tokens used
- states implemented
- loading state considered
- error state considered
- reduced motion considered
- tests added where logic exists
- no hardcoded commerce truth
- no console errors
- no unnecessary dependency

---

# 74. Definition of Done — Page

A page is done when:

- desktop composition approved
- mobile composition approved
- actual Shopify data connected
- loading/error/empty states implemented
- metadata implemented
- analytics implemented
- accessibility reviewed
- performance reviewed
- visual regression baseline created
- key E2E path passes

---

# 75. Implementation Phases

## Phase 0 — Discovery & audit

Deliverables:

- current Shopify theme audit
- URL inventory
- product/metafield audit
- selling-plan audit
- app/script audit
- analytics audit
- customer-account audit
- SEO baseline
- performance baseline

## Phase 1 — Foundation

Build:

- Next.js project
- TypeScript strict config
- Tailwind
- shadcn
- Font Awesome
- design tokens
- fonts
- lint/typecheck/test
- Vercel environments
- Shopify clients
- typed GraphQL structure
- error monitoring

Exit criteria:

- product query succeeds
- preview deployment works
- design primitives render
- environment validation works

## Phase 2 — Commerce primitives

Build:

- Money
- ProductCard
- ProductPrice
- ProductMedia
- VariantSelector
- SellingPlanSelector
- QuantitySelector
- cart
- checkout redirect

Exit criteria:

- one-time product can checkout
- subscription product can checkout
- Shopify cart totals match checkout

## Phase 3 — Core shop

Build:

- shop page
- collection
- filtering
- PDP
- recommendations
- predictive search
- full search

Exit criteria:

- complete catalog journey works

## Phase 4 — Homepage

Build:

- cinematic hero
- discovery interaction
- featured products
- subscription manifesto
- quiz CTA
- origin story
- café
- journal
- final CTA

Exit criteria:

- subscription path visually dominant
- Core Web Vitals within budget

## Phase 5 — Quiz

Build:

- schema
- quiz UI
- scoring engine
- quantity estimator
- selling-plan matcher
- result page
- analytics

Exit criteria:

- recommendation only returns purchasable Shopify configuration
- full quiz → subscription checkout E2E passes

## Phase 6 — Customer account

Build:

- authentication
- overview
- orders
- order detail
- subscriptions
- subscription detail
- address management
- profile
- supported subscription mutations

Exit criteria:

- customer can securely access only own data
- all supported mutations tested

## Phase 7 — Café + editorial

Build:

- café
- menu
- hours
- journal
- article pages
- about/story
- subscription FAQ

## Phase 8 — Analytics / SEO / experimentation

Build:

- event schema
- GA4
- PostHog
- Shopify analytics validation
- Meta Pixel if required
- consent
- structured data
- sitemap
- redirects
- experiment framework

## Phase 9 — Optimization

- performance
- accessibility
- device QA
- visual regression
- image art direction
- motion refinement
- conversion copy refinement

## Phase 10 — Migration

- final URL redirects
- final product parity
- purchase tests
- subscription tests
- account tests
- analytics tests
- domain cutover
- rollback readiness

---

# 76. Suggested Milestone Acceptance Criteria

## Milestone 1 — Architecture ready

- production-grade repository
- Shopify communication
- design system
- preview deployments

## Milestone 2 — Commerce ready

- browse
- PDP
- subscription
- cart
- checkout

## Milestone 3 — Conversion experience ready

- homepage
- quiz
- subscription funnel
- analytics

## Milestone 4 — Retention ready

- account
- orders
- subscription management

## Milestone 5 — launch ready

- migration
- performance
- SEO
- QA
- monitoring

---

# 77. Primary Conversion Funnel Acceptance Criteria

A new visitor must be able to:

```text
Open homepage
→ understand the subscription value proposition
→ start quiz
→ complete quiz without giving an email
→ see a clear recommended coffee
→ understand why it was recommended
→ see recommended quantity/frequency
→ see Shopify-derived subscription price
→ adjust configuration
→ add it to Shopify cart
→ see subscription information in cart
→ proceed using Shopify checkoutUrl
```

This is the most important E2E test in the system.

---

# 78. Secondary Conversion Funnel Acceptance Criteria

A visitor must also be able to:

```text
Shop
→ select coffee
→ choose one-time purchase
→ choose variant
→ add to cart
→ checkout
```

The subscription-first strategy must never break ordinary commerce.

---

# 79. Suggested Initial Backlog

## P0

- repository
- design tokens
- Shopify Storefront client
- GraphQL fragments
- product model
- subscription model
- cart
- checkout
- homepage
- PDP
- shop
- quiz
- account auth
- subscription account management
- search
- analytics
- SEO
- migration redirects

## P1

- journal
- product recommendations
- café page
- advanced motion
- richer account dashboard
- experiment tooling
- content refinement

## P2

- loyalty
- referrals
- gifting
- subscription gifts
- advanced personalization
- AI-assisted recommendations
- reviews platform
- café ordering
- advanced CRM personalization

---

# 80. Explicit Non-Goals for V1

Unless scope changes, do not build:

- custom payment checkout
- custom payment vault
- custom subscription billing engine
- custom inventory system
- custom customer password database
- custom CMS
- native mobile app
- complex loyalty platform
- AI-based quiz model
- custom search engine
- dashboard charts without a defined customer need
- excessive WebGL experience

This protects launch quality.

---

# 81. Future-Proofing

The architecture should allow future addition of:

- multiple cafés
- international Shopify Markets
- multi-currency
- loyalty
- gift subscriptions
- corporate subscriptions
- wholesale portal
- richer editorial CMS
- personalized landing pages
- member-only drops

But no v1 code should become complicated solely to anticipate them.

---

# 82. Key Architectural Decisions Summary

| Decision | Choice |
|---|---|
| Storefront | Headless |
| Framework | Next.js |
| Commerce backend | Shopify |
| Subscription backend | Shopify |
| Checkout | Shopify Checkout |
| Subscription discovery | Custom quiz |
| Customer account | Custom headless UI + Shopify Customer Account API |
| Product data | Shopify |
| Editorial content | Repository |
| CMS | None initially |
| Search | Shopify Storefront search/predictive search |
| Country | United States |
| Currency | USD |
| Café count | One |
| Hosting | Vercel |
| UI primitives | shadcn/ui |
| Styling | Tailwind CSS |
| Icons | Font Awesome |
| Forms | React Hook Form + Zod |
| Tables | TanStack Table |
| Primary conversion | Subscription |
| Motion | Premium / restrained |
| AI build support | Frontend design skill + Codex web-app building |
| Migration model | Replace existing Shopify theme |

---

# 83. Recommended First Build Sequence

The most efficient implementation sequence is:

```text
1. Bootstrap Next.js + design system
2. Connect Shopify
3. Build normalized commerce models
4. Build ProductCard / PDP
5. Build selling-plan selector
6. Build Shopify cart
7. Validate subscription checkout
8. Build homepage shell
9. Build quiz engine
10. Connect quiz → subscription configuration
11. Build search
12. Build customer authentication
13. Build account + subscriptions
14. Build café/editorial pages
15. Complete analytics
16. Complete SEO/migration
17. Performance + accessibility + visual QA
18. Production cutover
```

The critical architectural checkpoint occurs at step 7.

**Do not continue into elaborate visual implementation until a real Shopify subscription can travel correctly from a custom product UI through the custom cart and into Shopify Checkout.**

This validates the hardest commerce boundary before design complexity accumulates.

---

# 84. Recommended Design/Engineering Workflow Per Page

For every major page:

```text
Business objective
      ↓
User intent
      ↓
Conversion action
      ↓
Data requirements
      ↓
Server/client boundary
      ↓
Wire composition
      ↓
Frontend design skill
      ↓
Production implementation
      ↓
Shopify integration
      ↓
Responsive refinement
      ↓
Accessibility
      ↓
Motion
      ↓
Analytics
      ↓
Performance
      ↓
E2E + visual QA
```

This order prevents the common failure mode where a visually impressive headless site has weak commerce mechanics.

---

# 85. Final Product Position

The finished experience should not communicate:

> "This is a Shopify store with a custom theme."

It should communicate:

> "This is a premium coffee brand with a deeply considered digital experience."

Shopify should largely disappear from the customer's perception until checkout and account infrastructure need to surface its capabilities.

The strongest overall direction remains:

```text
Siwa
    ↓
editorial pacing + typography + restraint

Onyx
    ↓
coffee storytelling + product expression

MAME
    ↓
luxury restraint

Ex Animo
    ↓
guided discovery

Verve / Blue Bottle
    ↓
conversion mechanics

Custom Next.js layer
    ↓
personalization + motion + customer experience

Shopify
    ↓
commerce truth + subscriptions + checkout + customer data
```

The defining experience should be the subscription journey:

> **Emotional brand introduction → guided taste discovery → personalized coffee → recommended cadence → Shopify-backed subscription → frictionless recurring relationship.**

---

# 86. Reference Notes / Current Platform Facts

This implementation plan is based on current platform capabilities as of September 2026:

- Next.js 16.3 is the current Active LTS line; 16.3.3 is the August 2026 security-patched release.
- React documentation currently identifies React 19.2 as the latest major/minor line.
- Tailwind CSS 4.3 is the current documented release line.
- shadcn/ui supports Tailwind 4 and React 19; current new projects default to Base UI while Radix remains supported.
- Shopify Storefront API `2026-07` is the current documented latest version.
- Shopify selling plans expose billing/delivery policies and price adjustments.
- Selling-plan allocations expose effective subscription pricing including price, compare-at price and per-delivery price.
- Shopify cart exposes `checkoutUrl` for redirecting to Shopify Checkout.
- Shopify Storefront predictive search supports products, collections, pages, articles and query suggestions.
- Shopify Customer Account API `2026-07` supports authenticated customer experiences.
- Shopify Customer Account API exposes subscription contracts through customer-authorized subscription scopes.

Official documentation:

- https://nextjs.org/blog
- https://nextjs.org/docs
- https://react.dev/versions
- https://tailwindcss.com/blog
- https://ui.shadcn.com/docs
- https://shopify.dev/docs/api/storefront/latest
- https://shopify.dev/docs/api/customer/latest

---

# 87. Next Recommended Artifact

After this plan is accepted, the next useful implementation artifact should be a **Technical Foundation Specification** containing:

1. exact `package.json` dependency set;
2. initialization commands;
3. complete folder tree;
4. environment schema;
5. Shopify Storefront client;
6. Shopify Customer Account client;
7. GraphQL fragments;
8. normalized TypeScript models;
9. cart architecture;
10. selling-plan architecture;
11. quiz schema;
12. analytics event types;
13. initial Tailwind tokens;
14. shadcn setup;
15. Font Awesome setup;
16. `AGENTS.md`;
17. first implementation tickets.

That artifact can then be handed directly to Codex as the practical implementation contract.

---

# 88. Confirmed Brand Facts (Yego Coffee)

Sourced directly from the live site (`yegocoffee.com`) on 2026-09-01. These replace placeholder brand assumptions used earlier in this document.

| Fact | Value |
|---|---|
| Brand | Yego Coffee |
| Ownership | Family-owned — Fatuma and Francois Tuyishime |
| Name meaning | "Yego" is Kinyarwanda for "Yes" — a symbol of positivity and affirmation |
| Heritage | Tuyishime family has been in the coffee business for 40+ years, rooted in Rwandan coffee farming; the brand explicitly connects sourcing to family history and post-1994 community rebuilding |
| HQ / roastery | Somerville, Massachusetts |
| Physical shop | 1212 Broadway, Somerville, MA 02144 |
| Contact | francois@yegocoffee.com |
| Market | United States only — consistent with §33 and §82 |
| Current storefront | Shopify (default/OS 2.0-style theme, non-headless) |

This story — Rwanda-to-Somerville, family affirmation, community rebuilding — is the actual emotional core the "editorial/premium" direction in §1 and §85 should be built around. It is stronger and more specific than generic "slow down for coffee" copy, and should replace placeholder hero/brand copy wherever this plan currently uses generic examples.

## 88.1 Current site structure (as-is, for Phase 0 audit)

```text
/                              home
/collections/all
/collections/roasted-coffee
/collections/merch
/collections/subscriptions
/pages/about-us                founder story (usable source for "Our Story")
/pages/contact                 address + email + form
/products/medium-roast
/products/dark-roast
/products/light-roast
/products/5-lb-bag
/products/[gatare-anaerobic-handle]   "Gatare Anaerobic Process."
/products/bi-monthly-drop
/products/monthly-drop
/products/5-lb-bag-monthly-subscription
/products/dark-roast-monthly-subscription
/products/5-lb-bag-bi-monthly-subscription
/products/medium-roast-bi-monthly-subscription
/products/dark-roast-bi-monthly-subscription
```

Gap identified for Phase 0 (§43 Phase 1 — Inventory): café hours and phone are not published on the live site. §91 stubs both with **placeholder values** so `/cafe` is unblocked for development — real values are still outstanding and must land before cutover. Café **menu remains deliberately out of scope** — ship §16/§91 without it.

---

# 89. Design Reference Benchmark — Final Set

Expands §1 and §85 with the full comparative benchmark, including sites not previously catalogued in this document.

| Site | Siwa-like aesthetic | Conversion | Interactivity | What to steal |
|---|---:|---:|---:|---|
| Onyx Coffee Lab | ★★★★★ | ★★★★★ | ★★★★★ | Overall benchmark — storytelling + subscription UX + Webby-winning commerce architecture |
| Ex Animo Coffee | ★★★★★ | ★★★★★ | ★★★★★ | Full-screen coffee quiz as the primary discovery/conversion mechanism |
| Verve Coffee Roasters | ★★★★½ | ★★★★★ | ★★★★★ | Guided selling, consumption-based personalization ("Consumptionator") |
| MAME Coffee | ★★★★★ | ★★★★ | ★★★★ | Premium editorial restraint — closest visual match to Siwa's negative space |
| Coffee Collective | ★★★★★ | ★★★★½ | ★★★★ | Minimal hierarchy: story → coffee → product → purchase |
| Dayglow Coffee | ★★★★½ | ★★★★½ | ★★★★ | Sensory product taxonomy (e.g. "Vibrant") over technical jargon, notes shown first |
| DAK Coffee Roasters | ★★★★½ | ★★★★ | ★★★½ | Product card composition, photography direction, minimal category friction |
| Blue Bottle Coffee | ★★★★ | ★★★★★ | ★★★★ | Commercial/ecommerce architecture study only — not the aesthetic target |
| Proud Mary Coffee | ★★★½ | ★★★★★ | ★★★★ | Subscription persona naming (identity-based picks vs. spec-based picks) |
| Dark Matter Coffee | ★★★★ | ★★★★ | ★★★★ | Brand-world lesson only — Yego's direction is the opposite (restraint, not maximalism); included for contrast |

## 89.1 Decision

Primary system (drives visual and interaction direction):

```text
Siwa Capital        → editorial composition, pacing, restraint, motion
Onyx Coffee Lab      → coffee storytelling + subscription commerce benchmark
Ex Animo Coffee      → quiz-first guided discovery
Verve Coffee         → personalization / consumption-based recommendation
MAME Coffee          → European restraint, negative space discipline
```

Supporting references (borrow specific mechanics only, not overall identity):

```text
Coffee Collective    → keep the story→coffee→product→purchase hierarchy honest and short
Dayglow Coffee       → sensory-first product naming pattern for Yego's roast lineup
DAK Coffee Roasters  → product card / photography art direction reference
Blue Bottle          → subscription proposition clarity, account/commerce architecture
Proud Mary           → subscription plan naming pattern (used in §90.7)
Dark Matter          → explicitly not followed — noted so it isn't accidentally reintroduced later
```

This supersedes the shorter reference list in §1 and confirms the synthesis already stated in §85.

---

# 90. Final Homepage Script (Decisive Version)

This section is the actual build target for the homepage. §7 and §8 remain the fuller structural spec (data requirements, responsive behavior, component notes); this section finalizes the copy and sequencing using real Yego content so there is no ambiguity left for implementation.

## 01 — Cinematic hero

```text
Coffee worth slowing down for.

From Rwandan farms to Somerville roasting —
a family's coffee, matched to how you drink it.
```

Primary CTA: `Find My Coffee` → quiz (§9)
Secondary CTA: `Shop Coffee` → `/shop`

Visual: roasting/pour footage or portrait imagery of Fatuma and Francois (existing gallery assets on current site) rather than generic stock coffee footage.

## 02 — Interactive discovery

```text
How do you take your coffee?
```

Cards map directly to existing/expandable roast line:

```text
Bright & Complex     → Gatare Anaerobic Process (limited)
Rich & Chocolatey    → Dark Roast
Smooth & Balanced    → Medium Roast
Surprise Me          → quiz entry
```

Selecting a card can prefill the quiz's flavor-preference step (§9.2).

## 03 — Signature coffees

Show the current core lineup, art-directed (not a grid):

```text
Medium Roast     — everyday, balanced
Dark Roast       — bold, roasty
Light Roast      — bright, delicate
Gatare Anaerobic Process — limited, single-origin story coffee
```

Each: large product image, roast descriptor, price (from Shopify), `Subscribe` primary / `Explore` secondary.

## 04 — Brand statement

```text
YEGO MEANS YES.

A word of affirmation.
A family's answer to rebuilding after loss.
Now, a promise in every bag.
```

Four principles:

```text
01  Grown with purpose, in Rwanda
02  Roasted with care, in Somerville
03  Family-owned, four decades in coffee
04  Community before commodity
```

This replaces generic "sourced/roasted/brewed/served" placeholder copy from §8.4 with Yego's actual founding story.

## 05 — Coffee finder

```text
Not sure where to start?

A few questions. About 30 seconds.
We'll match you to a roast — and a rhythm.
```

Do not state a question count until §93.2 is final and §92.2 #2/#4 are answered — the count moves between three and five depending on those answers, and a wrong number on the homepage is an immediately visible broken promise.

CTA: `Start the quiz →`

## 06 — Café experience

```text
Come have one with us.
```

```text
1212 Broadway, Somerville, MA 02144
+1 816 352 9842               [placeholder — §91]
Open daily, 8:00 AM – 6:00 PM  [placeholder — §91]
```

CTA: `Get Directions` only — omit "View Café Menu" until menu content exists (§91).

## 07 — Subscription

```text
Never run out of good coffee.
```

Mechanics, visualized:

```text
1. Choose your roast
2. Tell us how often you brew
3. We roast, pack, and send it
```

Plan naming borrows Proud Mary's identity-based pattern (§89.1) mapped to Yego's real subscription products:

```text
Monthly Drop        — one bag, once a month        $17/mo (from Shopify)
Bi-Monthly Drop      — one bag, every [cadence TBD]  $17/delivery
5 lb Monthly         — for the heavy drinker         $85/mo
5 lb Bi-Monthly       — for the household             $85/delivery
```

Prices above are the current live Shopify prices, shown for reference only — the storefront must always read them live per §2.1/§10.2, not hardcode them.

"Bi-Monthly" cadence is **unresolved** — see §92.2 #1. Do not write customer-facing frequency copy until it is confirmed; describe cadence with the Shopify selling plan's own delivery interval rather than a hand-written label.

CTA: `Build My Subscription →`

## 08 — Social proof

Keep sparse per §8.9. Use verifiable sources only — Google reviews, press, real customer quotes. Do not fabricate testimonials (§71).

## 09 — Journal

Three editorial entries, prioritizing Yego's real story over generic education content:

```text
The Tuyishime family's coffee story
Why "Yego" means yes — and what it means to us
How to brew Gatare Anaerobic at home
```

## 10 — Final CTA

```text
Your next coffee is waiting.
```

Primary: `Find My Coffee`
Secondary: `See Subscription Options`

---

# 91. Café Page — Confirmed Content

Updates §16 with real data. Route remains `/cafe`.

Confirmed (from the live site):

```text
Address: 1212 Broadway, Somerville, MA 02144
Contact: francois@yegocoffee.com
```

**Provisional — placeholder values, replace before launch:**

```text
Phone: +1 816 352 9842        ← carried-over number, not the café line
Hours: 8:00 AM – 6:00 PM      ← assumed standard hours, not verified
```

These two are safe to build against and safe to render in development. They are **not** safe to publish. Both feed outward-facing surfaces that are costly to correct after the fact:

- `LocalBusiness` / `CafeOrCoffeeShop` structured data (§34) — search engines cache and redistribute this
- the "Open now" indicator (§16, §55) — a wrong schedule turns people away at the door
- `tel:` links on mobile (§91) — a wrong number routes real customers to a stranger

Treat replacing them as a launch checklist item in §43 Phase 7 (cutover), alongside the other outward-facing verifications. Keep them in one place in content (`src/content/cafe.ts`) so the swap is a single edit, and consider a build-time assertion that fails production builds while the placeholder values are still present.

Structured hours for §55 (`CafeHours` type):

```ts
const cafeHours: CafeHours = {
  monday:    [{ open: "08:00", close: "18:00" }],
  tuesday:   [{ open: "08:00", close: "18:00" }],
  wednesday: [{ open: "08:00", close: "18:00" }],
  thursday:  [{ open: "08:00", close: "18:00" }],
  friday:    [{ open: "08:00", close: "18:00" }],
  saturday:  [{ open: "08:00", close: "18:00" }],
  sunday:    [{ open: "08:00", close: "18:00" }],
}
```

This schedule is a **placeholder**, not verified café hours. Confirm the real schedule with the owners before launch, including any day that deviates (weekend hours, Sunday closure, holidays). The structure above is correct — the values are not yet.

Deferred, not a blocker:

```text
Café menu — explicitly out of scope for now; ship /cafe without a "View Café Menu" CTA/section until content exists
```

Still missing, lower priority (nice-to-have, not required to ship):

```text
Parking / transit notes
Wi-Fi or seating policy, if any
Photography (current site has limited gallery assets — audit before relying on them for hero-quality imagery)
```

`/cafe` can now ship with hours/phone/address — the "Open now" feature in §16/§55 is unblocked. Omit the menu section/CTA entirely rather than stubbing it.

---

# 92. Current Shopify Catalog Snapshot & Migration Mapping

Concrete starting point for §43 (Migration From Existing Shopify Theme), Phase 1–3.

| Current handle | Price | New IA target | Notes |
|---|---|---|---|
| `medium-roast` | $19.00 | `/products/medium-roast` | core lineup |
| `dark-roast` | $19.00 | `/products/dark-roast` | core lineup |
| `light-roast` | unconfirmed | `/products/light-roast` | confirm price/availability in Phase 0 |
| `5-lb-bag` | $95.00 | `/products/5-lb-bag` | bulk format |
| Gatare Anaerobic Process | $25.00 | `/products/[handle]` | featured/limited — candidate for §90 §03 story slot |
| `bi-monthly-drop` | $17.00 | selling-plan on relevant coffee product | currently a standalone product |
| `monthly-drop` | $17.00 | selling-plan on relevant coffee product | currently a standalone product |
| `5-lb-bag-monthly-subscription` | $85.00 | selling-plan on `5-lb-bag` | currently a standalone product |
| `5-lb-bag-bi-monthly-subscription` | $85.00 | selling-plan on `5-lb-bag` | currently a standalone product |
| `dark-roast-monthly-subscription` | $17.00 | selling-plan on `dark-roast` | currently a standalone product |
| `dark-roast-bi-monthly-subscription` | $17.00 | selling-plan on `dark-roast` | currently a standalone product |
| `medium-roast-bi-monthly-subscription` | $17.00 | selling-plan on `medium-roast` | currently a standalone product |

## 92.1 Critical Phase 3 finding

The current store models subscriptions as **duplicate standalone products** rather than Shopify native selling plans attached to a single product. This directly conflicts with the architecture in §10 (one product, `Subscribe` vs `Buy once` toggle, §10.3) and must be resolved during §43 Phase 3 (Shopify cleanup) **before** frontend PDP work begins:

1. Consolidate each roast into one product with variants (grind, size).
2. Create Shopify selling plans (monthly, bi-monthly) on each subscribable product per §10.1.
3. Retire the duplicate `*-subscription` and `*-drop` products, redirecting their URLs (§43 Phase 2) to the consolidated product with the matching selling plan preselected via query param, e.g. `/products/dark-roast?plan=monthly`.
4. Re-validate pricing parity (§43 Phase 5) after consolidation — the $17/$19/$85/$95 price points above are the values to reconcile against post-migration selling-plan allocations.

Collections to preserve or remap: `roasted-coffee` → `/shop/coffee`, `merch` → `/shop/merch`, `subscriptions` → superseded by native selling plans on coffee products (§10), `all` → `/shop`.

## 92.2 Open questions blocking Phase 3

These cannot be resolved from the live site and must be answered by the owners:

| # | Question | Blocks |
|---|---|---|
| 1 | Does "Bi-Monthly" mean **every two weeks** or **every two months**? The term is ambiguous and both readings are in common use. §90.07 currently assumes every two weeks — unverified. | §10.1 selling-plan delivery policy, §90.07 copy, quantity math in §9.5 |
| 2 | Are grind options offered at all (whole bean / drip / espresso / French press)? No grind variants exist in the current catalog. | §13 variant selector, §9.6 result page, §93.2 |
| 3 | Is Light Roast currently active, and at what price? It links from the homepage but did not surface a price in the catalog scrape. | §90.03, §92 table |
| 4 | Is a decaf product planned within the launch window? | §93.2 (quiz), §93.3 (filters) |
| 5 | Is the 5 lb Bag aimed at wholesale/office buyers or heavy household drinkers? This changes how §9.5's consumption math routes to it. | §93.2, §12.1 merchandising |

Assumption #1 is the highest-risk item on this list: it sets a real billing cadence, and getting it wrong means customers are charged four times more often than they expect. Confirm before any selling plan is created in Shopify.

---

# 93. Catalog Reality Check — Right-Sizing the Spec

The single largest risk in this plan is a mismatch of scale. Sections 9, 12 and 13 were written against a hypothetical roaster with dozens of rotating single-origin lots. Yego sells **four coffees**:

```text
Light Roast
Medium Roast
Dark Roast
Gatare Anaerobic Process   (limited)
```

Plus one format variant (5 lb Bag). Building an eight-step weighted-scoring recommendation engine over four products produces a quiz that is visibly theatre — customers answer questions about brew method and adventure level, and the engine returns Medium Roast because it was always going to return Medium Roast. That erodes exactly the trust the quiz exists to build.

The fix is not to delete the quiz. The quiz remains the primary conversion mechanism (§77). The fix is to make it ask fewer, better questions and be honest about what it is doing.

## 93.1 Principle

> **Ask only what changes the answer.**

A question earns its place in the quiz if at least two real SKUs score differently on it. Everything else is either a consumption input (which drives quantity and cadence, not product choice) or should be cut.

Against the current catalog:

| §9.2 question | Discriminates? | Verdict |
|---|---|---|
| Step 1 — Brew method (8 options) | No — no SKU is brew-specific today | Cut as a *product* input; keep one simplified version as a **grind** input if #2 in §92.2 resolves yes |
| Step 2 — Flavor preference | Yes — maps cleanly onto light/medium/dark/anaerobic | **Keep** — this is the core question |
| Step 3 — Adventure level | Yes — but only isolates Gatare vs. everything else | **Merge** into Step 2 as a single "Surprise me / something unusual" option |
| Step 4 — Roast preference | Yes, but redundant with Step 2 | **Keep as a fallback only** — shown when flavor answer is ambiguous, or offered as "I already know my roast" skip-ahead |
| Step 5 — Cups per day | No (not a product input) | **Keep** — drives quantity (§9.5) |
| Step 6 — Number of drinkers | No (not a product input) | **Keep** — drives quantity and routes to 5 lb Bag |
| Step 7 — Delivery preference | No | **Keep as a confirmation**, inferred not asked (§9.2 already says this) |
| Step 8 — Decaf | No — **no decaf SKU exists** | **Cut.** Asking a question the catalog cannot fulfil is worse than not asking |

## 93.2 The quiz, as it should ship

Four questions. This also makes §90.05's promise ("Six questions. About 30 seconds.") wrong — **update that copy to match**, or the site over-promises its own quiz.

```text
01  What sounds good to you?
    Rich & chocolatey        → Dark Roast
    Smooth & balanced        → Medium Roast
    Bright & delicate        → Light Roast
    Something unusual        → Gatare Anaerobic Process
    I'm not sure             → falls through to Q1b

01b (conditional) How do you usually take it?
    Black                    → bias light/medium
    With milk                → bias medium/dark
    Iced or cold brew        → bias dark
    Shown only when "I'm not sure" is chosen; keeps the quiz honest
    instead of guessing silently.

02  How many cups a day, across everyone drinking it?
    Stepper, 1–12. Drives quantity + routes ≥6 toward the 5 lb Bag.

03  How often should we send it?
    We recommend [computed] based on your answer above.
    [Monthly]  [Bi-Monthly]  — labels per §92.2 #1
    Pre-selected, adjustable. Never a blind choice.

04  (conditional, only if grind variants exist — §92.2 #2)
    Whole bean or ground?
```

Result page stays exactly as §9.6 specifies. The "Why we picked it" block matters *more* at this catalog size, not less — it is what distinguishes a real recommendation from a coin flip. Draw its reasons from the actual answers given.

## 93.3 Shop filters, right-sized

Replace §12.1's filter list with:

```text
Roast:          Light · Medium · Dark
Format:         12 oz · 5 lb
Type:           Single-origin · Limited release
Subscription:   Available
```

Cut for now — reintroduce when the catalog supports them:

```text
Origin      — every coffee is Rwandan; a filter with one option is noise
Process     — only Gatare differs; surface it as a badge, not a filter
Brew method — no SKU is brew-specific
Decaf       — no SKU exists
```

With four products, the shop page should lead with **presentation over filtering**. Four coffees fit on one screen as full editorial cards (§89.1, DAK reference). Filters that return "4 of 4 results" make a small catalog feel emptier, not larger.

## 93.4 What this changes elsewhere

| Section | Change |
|---|---|
| §9.2 | Question list replaced by §93.2 |
| §9.4 | Scoring engine architecture stays — weights still configurable, so it scales when the catalog grows. Flavor weight rises; brew and decaf weights drop to zero |
| §12.1 | Filter list replaced by §93.3 |
| §13 | Grind selector conditional on §92.2 #2 |
| §90.05 | "Six questions" → "A few questions" until the count is final |
| §67 | Placeholder strategy still applies, but audit the real site's existing assets first (founder portrait, Rwanda farm photography) — some are usable and are more authentic than any stock substitute |

## 93.5 The trap to avoid

Do not pad the catalog to justify the architecture. The temptation with a four-SKU roaster is to invent product differentiation — fictional flavor notes, invented processing detail, a decaf that doesn't exist — so the quiz has more to work with. §71 already forbids fabricated product content; this is the specific form that violation would take on this project.

Yego's advantage is not catalog breadth. It is a single-family, single-origin story with four decades behind it. The site should feel like a **small, deliberate lineup presented beautifully**, not a large catalog presented thinly. Four coffees, each given a full screen, reads as confidence. Four coffees behind six filters reads as an empty store.


---

# 94. Phase 1 Build Record — Foundation

Implemented 2026-09-01. Records what was decided at the keyboard, where
reality diverged from the spec, and what Phase 1 deliberately left open.

## 94.1 Versions actually installed

§3's predicted versions were close. Installed current stable per the
version policy:

| Layer | §3 predicted | Installed |
|---|---|---|
| Next.js | 16.3.3+ | 16.3.4 |
| React | 19.2 | 19.2.8 |
| Tailwind | 4.3+ | 4.3.3 |
| TypeScript | strict | 5.9.3 |
| pnpm | — | 11.25.0 (via corepack) |
| Zod | — | 4.5.4 |
| Vitest | — | 4.1.11 |
| Font Awesome | — | 7.3.1 |

Node 26.5.1. Turbopack is the default builder in this Next line.

## 94.2 Decisions that extend or amend the plan

**Environment validation is split, not monolithic (amends §30).**
A single strict schema parsed at boot would have made Phase 1
impossible to finish before Storefront credentials existed. The schema
is now two: `core` (parsed at module load, fails fast) and `shopify`
(parsed lazily on first API use). The app boots, renders and tests
without credentials; the moment anything touches Shopify it throws with
an actionable message. It never falls back to mock data — a green build
against stubbed responses would defeat the §75 exit criterion.

**`Money.currencyCode` widened from the literal `"USD"` (amends §29).**
Pinning the type to one currency member would make the multi-currency
path in §81 a type-level rewrite rather than a config change. Formatting
always uses whatever Shopify returned (§54).

**Raw API types live in `types.api.ts`, not a namespace (amends §29).**
`@typescript-eslint/no-namespace` rejects the namespace form. Same
boundary, plain module.

**Dark is a surface context, not a document mode (amends §17.5).**
Semantic tokens reassign on `[data-surface="soil"]` rather than a global
`prefers-color-scheme` swap. This storefront needs full-bleed dark
*sections* inside a light page (§90.01 hero, §90.04 brand statement) far
more than it needs a user-facing theme toggle, and a global dark mode
would double the §68 visual-QA matrix for no stated requirement.

**shadcn CLI was not run.** Its `init` overwrites `globals.css` with a
neutral palette, which would have destroyed the token layer. Primitives
are hand-written to shadcn's conventions (cva + `cn`), which §17.6
requires anyway — "shadcn as a primitive source, not the visible brand."
`components.json` can be added later if CLI-added components are wanted.

## 94.3 Design direction (implements §17, §89)

Recorded so it is not re-litigated each session.

**Palette — "Highland."** Specialty coffee brands design from the
roasted bean: cream grounds, brown type, terracotta accent. Yego's story
starts at the other end of the chain, on a Rwandan hillside. The palette
comes from there instead — volcanic soil, highland mist, terraced green,
and the gold of the sun on the flag. This is the deliberate risk: a cool,
green-led palette for a product universally marketed warm. It is
defensible because Yego's differentiator is origin and family, not
roast craft, and because it will not be mistaken for any competitor.

```text
soil     #131C17   near-black, green cast    ground, body text
terrace  #2C5A43   hillside green            accent on light
sage     #5A6B5F   muted                     secondary text
mist     #E8EBE4   highland fog              page ground
sun      #E0A32E   flag gold                 accent on dark, rare
cherry   #B23A26   coffee cherry             destructive, limited
```

**Type.** Fraunces for the editorial voice, wonk axis on — the display
face should read made by hand, not machined, for a business four decades
into one family. Archivo for everything structural; its width axis gives
the label register its condensed, tracked-out form.

**Signature — the contour rule.** Section boundaries are drawn as
topographic contours rather than a single hairline, because Rwanda is
the land of a thousand hills and Yego's coffee grows on terraces where
altitude is a real quality signal. The label slot carries something
true: a section name, or a real altitude on product pages. It is
explicitly not a slot for invented sequence numbers (§93.5).

**Contrast, measured in-browser, all AA or better:**

```text
soil on mist            14.45:1
terrace on mist          6.58:1
sage on mist             4.71:1
cherry on mist           4.94:1
primary button (light)   7.15:1
primary button (soil)     8.4:1
sun on mist              1.85:1   ← fails by design; see rule below
```

`sun-500` never carries text on a light ground. Fill, rule and focus
ring only. On soil it reaches 7.83:1 and becomes the accent.

## 94.4 A bug worth remembering

tailwind-merge silently dropped `text-accent-foreground` from every
sized button, because it classified the custom font size `text-body-m`
and the custom colour `text-accent-foreground` into the same `text-*`
group and kept only the last. The result rendered dark green text on a
dark green fill at 2.2:1 — effectively unreadable, and invisible in code
review since both classes were present in the source.

Fixed by teaching tailwind-merge the token names in `src/lib/utils.ts`.
**Any new `--text-*` or semantic colour token must be added there.**
`src/lib/utils.test.ts` guards the pairing.

This generalises: custom Tailwind tokens and tailwind-merge do not
discover each other. Assume the same trap for any future custom scale.

## 94.5 Phase 1 exit criteria — status

| §75 criterion | Status |
|---|---|
| Environment validation works | Done — fails fast, 8 tests |
| Design primitives render | Done — `/foundations` |
| `pnpm build` passes | Done — typecheck, lint, 21 tests, build all green |
| Product query succeeds | **Blocked** — no Storefront credentials yet |
| Preview deployment works | **Not started** — needs Vercel account access |

The client and query layer are written and typed against the Storefront
schema, but **no request has ever been executed**. Treat
`getProducts()` / `getShopIdentity()` as unverified until a real token
exists. The first task of Phase 2 is to run them and fix whatever the
real schema disagrees with.

## 94.6 Still open

None of §92.2's five questions were resolved by this pass — all five
need the owners, not the code. The bi-monthly cadence (§92.2 #1) remains
the highest-risk item and still blocks any selling-plan work.

Café phone and hours in §91 remain placeholders and must not ship.

---

# 95. Phase 2 Build Record — Commerce Primitives

Implemented 2026-09-01, immediately after §94.

## 95.1 Blocked at step one

The pass was ordered to verify `getShopIdentity()` and `getProducts()`
against the real store before any UI work. **Storefront credentials are
still absent**, so that verification did not happen and none of §94.5's
open items closed.

Everything below is therefore written against the documented Storefront
schema and **has never executed a request**. Treat the entire data layer
as unverified until a token exists.

## 95.2 Delivered

**Fixes**

- Pointer cursor restored. Tailwind v4's Preflight leaves buttons at the
  browser default, which made every control read as non-interactive.
  Fixed with one base rule in `globals.css` covering `button`,
  `[role="button"]`, `a[href]`, `label[for]`, `select`, `summary` and the
  input button types. Disabled controls deliberately keep the default
  cursor.
- Primary buttons take white text, and `--primary` is now its own
  semantic role rather than following `--accent`. This was required:
  on `data-surface="soil"` the accent is gold, and white on gold is
  1.85:1. Primary is now green on every surface, stepped one shade
  lighter on dark so the fill still clears 3:1 against the ground
  (WCAG 1.4.11). Measured in-browser after the change:

```text
primary on mist   white on terrace-600   7.92:1
primary on soil   white on terrace-500   5.54:1
soil fill vs ground                      3.14:1
```

  **`sun-500` is now a non-button accent** — rules, focus rings, small
  marks. It is never a CTA fill.

**Data layer** — product detail and cart models, fragments, the
`ProductByHandle` query, cart query and four cart mutations, mappers,
and pure variant-resolution logic in `src/lib/shopify/variants.ts`.

**Cart** — server actions per §53, Shopify cart id in an httpOnly
cookie (§15.3), optimistic quantity via `useOptimistic` that reconciles
against Shopify's confirmed response and corrects visibly when they
disagree (§15.4).

**Components** — `ProductPrice`, `PriceRange`, `ProductMedia`,
`ProductCard`, `VariantSelector`, `QuantitySelector`,
`ProductPurchaseForm`, `CartLine`, `StoreUnavailable`.

**Routes** — `/shop`, `/products/[handle]`, `/cart`.

40 tests across 7 files. Typecheck, lint and build all pass.

## 95.3 Decisions

**`ProductDetailModel` extends `ProductCardModel`.** It was declared as
a standalone shape while the mapper spread the card model into it, so
`featuredImage` existed at runtime but not in the type. Now one derives
from the other.

**Prop-to-state syncing replaced with `useOptimistic`.** The first cart
line implementation synced the server quantity into local state via an
effect, which `react-hooks/set-state-in-effect` correctly rejected.
`useOptimistic` reverts to the server value when the transition settles,
so there is no window where the UI disagrees with Shopify.

**A missing-credentials state that reads as broken, not empty.**
`StoreUnavailable` says the store failed to load. An "empty store" page
would be indistinguishable from a working store with no products, which
is exactly how a misconfigured deploy survives to production. It is not
mock data and shows no fabricated products.

**RTL cleanup registered manually.** Testing Library only auto-registers
`cleanup` when Vitest globals are enabled. Without it rendered trees
accumulated across tests and queries matched elements from earlier
cases — three tests failed for that reason before it was fixed in
`src/test/setup.ts`.

## 95.4 Deliberately not built

- **Anything subscription.** No `SellingPlanSelector`, no plan UI.
  `CartLineInput.sellingPlanId` exists and is never set. Blocked on
  §92.2 #1 — building a plan selector against a guessed cadence would
  bake a billing error into the foundation.
- **The cart drawer** (§15.1). `/cart` is a full page instead. The
  drawer is presentation; the page is the testable artifact for "totals
  match checkout", and it keeps the unverified surface smaller.
- **Filters and search** — Phase 3.

## 95.5 Phase 2 exit criteria — status

| §75 criterion | Status |
|---|---|
| One-time product can checkout | **Unverified** — code path complete, never executed |
| Subscription product can checkout | **Not built** — blocked on §92.2 #1 |
| Cart totals match checkout | **Unverified** — needs a live cart |

Phase 2 cannot honestly be closed. When credentials arrive, the
sequence is:

1. Run `getShopIdentity()` — confirms domain, version and token.
2. Run `getProducts()` — confirms the card fragment against real data.
3. Open `/products/<handle>` — confirms the detail fragment, options and
   variants. Yego's current products may have only Shopify's synthetic
   `Title / Default Title` variant, in which case `VariantSelector`
   correctly renders nothing and grind options remain §92.2 #2.
4. Add to cart, reload, confirm the cookie survives.
5. Compare `/cart` totals against Shopify Checkout.
6. Record every schema disagreement here.

## 95.6 A deployment trap to watch

`/shop` prerenders statically. With credentials absent at build time it
bakes the `StoreUnavailable` page into the static output. Adding env
vars without triggering a rebuild would leave the error page serving
indefinitely. Vercel redeploys on env change by default, but confirm it
rather than assuming.

## 95.7 Verification harness (added after the blocked pass)

Credentials did not arrive during the Phase 2 pass, so the live step in
§95.5 still has not run. Two things were built to shrink what remains,
and to make the eventual run one command.

**GraphQL documents are now validated without credentials.**
`src/lib/shopify/documents.test.ts` parses every operation and asserts
it is syntactically valid, declares exactly one operation, is named to
match its export, defines every fragment it spreads, defines none twice,
and spreads none it does not use. These documents are assembled by
interpolating fragment strings, which makes all six mistakes easy to
introduce and invisible on reading — Shopify would reject them at
request time. 48 assertions, all passing. This removes fragment
composition from the list of things the live run has to discover.

**Live verification is a skipped integration test, not a script.**
`src/lib/shopify/live.integration.test.ts` runs the §95.5 sequence:
Shop, Products, ProductByHandle, then a cart create → add → re-read
round-trip ending in a checkout URL. It skips cleanly with no
credentials and reports why, so it costs nothing now and runs
automatically in CI the moment a token exists.

```bash
pnpm verify:shopify
```

It deliberately does not import the app's Storefront client, which is
`server-only` and cannot load in a test process. It reuses the same
query documents and mappers, so what it proves about those holds for
the app — but note the transport itself (`client.ts`) is still only
exercised through the app.

The run also prints whether a grind option exists on the first product,
which answers §92.2 #2 as a side effect.

**A first attempt at this as a standalone `node scripts/*.ts` failed:**
Node's native TypeScript runner requires explicit file extensions in
import specifiers, and the app's own modules import each other without
them. Converting to a Vitest test avoided both that and a new
dependency.

## 95.8 What still requires a person

Unchanged and not solvable in code:

1. **A Storefront API token.** Everything in §95.5 waits on it.
2. **§92.2 #1 — the bi-monthly cadence.** Still blocks all
   subscription work.
3. **Vercel access** for the Phase 1 preview-deployment criterion.

## 95.9 Integration coverage (§40) — the chain, minus the schema

Credentials still had not arrived, so §95.5 remains unrun. The gap was
closed as far as it can be closed without them, using the mocked-GraphQL
integration testing §40 already specifies.

**`cart.integration.test.ts`** drives the real stack — `cart.ts` →
`client.ts` → `fetch` → mappers — replacing only the network and Next's
cookie store. It covers:

```text
first add creates a cart and stores the id in a cookie
a later add reuses that cart instead of starting a new one
a fresh module load reads the cart back from the cookie
an expired cart resolves to null rather than throwing
adding to an unrecognised cart starts a fresh one
the cookie holds an opaque handle and nothing else
checkoutUrl passes through untouched
totals come from Shopify, never computed locally
a quantity Shopify caps reconciles to Shopify's number
Shopify userErrors raise CartUserError
```

The third of those is the "**cart state survives a reload**" guarantee
with the browser removed: state lives entirely in the cookie plus
Shopify, so a fresh module load is the same situation as a page reload.

**`product-purchase-form.test.tsx`** covers the PDP end: the form hands
the action the variant the customer actually selected, at the quantity
they chose, confirms success, surfaces failure rather than silently
doing nothing, and cannot be submitted for a sold-out product.

### What this does and does not establish

Established: the wiring is correct. Variant selection, quantity,
optimistic reconciliation, cookie persistence, error handling and the
checkout handoff all behave as specified.

**Not established: that Shopify's real schema matches these documents.**
Every fixture here was written from the same reading of the API that
produced the queries, so the two agree by construction. If that reading
is wrong, these tests pass and the store still fails.

That single residual unknown is exactly what §95.5 exists to close, and
it is now the *only* thing standing between this and a closed Phase 2.

Test totals: 105 passing, 4 skipped pending credentials, across 11 files.

## 95.10 Documents validated against Shopify's real schema

The residual risk named in §95.9 — "these fixtures agree with these
queries by construction, so neither proves the schema is right" — is now
closed, without credentials.

`@shopify/hydrogen-react` publishes the Storefront API schema as an
introspection document. `src/lib/shopify/schema.test.ts` builds it and
runs `graphql.validate()` over all eight operations.

**All eight validate with zero errors.**

```text
Shop              ok
Products          ok
ProductByHandle   ok
Cart              ok
CartCreate        ok
CartLinesAdd      ok
CartLinesUpdate   ok
CartLinesRemove   ok
```

This is an independent source of truth — Shopify's own schema, not
another artefact of the same reading of the docs. It confirms every
field exists, every argument name and type is right, every variable type
matches, and every fragment sits on a valid type condition. Those are
the failures that would otherwise have surfaced one at a time on the
first live request.

**Two caveats, both real:**

1. **Version skew.** The published schema ships with hydrogen-react
   2026.4.3 (API 2026-04); the app targets 2026-07. Every type used here
   — `Product`, `ProductVariant`, `Cart`, `CartLine`, `SellingPlan`,
   `MoneyV2` — is long-stable, and `Cart.checkoutUrl` and
   `CartLine.cost` were both confirmed present. Re-check when a 2026-07
   schema is published.
2. **A schema is not a store.** This says nothing about whether the
   credentials work, what Yego's catalogue actually contains, whether
   variants carry grind options (§92.2 #2), or whether checkout totals
   match. §95.5 remains the only way to answer those.

**Incidental finding:** graphql 17 refuses to validate against Shopify's
published schema at all — it rejects the schema itself under a stricter
rule (`MediaPresentation.id` is deprecated while the `Node.id` interface
field it implements is not), and `validate()` asserts schema validity
before checking documents. Pinned to graphql ^16. Anyone upgrading
should expect this to resurface.

## 95.11 Where Phase 2 actually stands

| Concern | Status |
|---|---|
| Documents are valid GraphQL, well-composed | Verified — `documents.test.ts` |
| Documents match Shopify's real schema | **Verified** — `schema.test.ts` |
| PDP hands the action the right variant and quantity | Verified — `product-purchase-form.test.tsx` |
| Cart create / add / reconcile / expire-recover | Verified — `cart.integration.test.ts` |
| Cart survives a reload (cookie + Shopify only) | Verified — `cart.integration.test.ts` |
| checkoutUrl passes through untouched | Verified — `cart.integration.test.ts` |
| Credentials are valid | **Unverified — needs a token** |
| Yego's real catalogue and variant structure | **Unverified — needs a token** |
| Checkout totals match the cart | **Unverified — needs a token** |

113 tests passing, 4 skipped, across 12 files. Typecheck, lint and build
green.

Phase 2 still cannot be signed off: the last three rows are the §75 exit
criteria and only a real token can turn them green. But the gap has gone
from "the entire data layer is unverified" to "we have not yet pointed
it at this specific shop."

## 95.12 The journey, driven in a real browser

The mocked module tests in §95.9 stop at the module boundary: they
replace `next/headers` and `fetch`, so Next's actual server-action
plumbing, real `Set-Cookie` headers and real rendering were never
exercised. "Cart state survives a reload" is a browser behaviour, and
nothing had reloaded a browser.

`test/shopify-mock.mjs` closes that. It patches global `fetch` before
Next boots, via `--import`, and serves a small Storefront stand-in for
one mock domain. No application code knows it exists and nothing ships
with it:

```bash
NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN=yego-mock.myshopify.com \
NEXT_PUBLIC_SHOPIFY_STOREFRONT_API_VERSION=2026-07 \
SHOPIFY_STOREFRONT_ACCESS_TOKEN=mock_token \
NODE_OPTIONS='--import ./test/shopify-mock.mjs' pnpm dev -p 3100
```

The full journey was then driven through the rendered UI:

```text
/shop                    3 products, prices from the data layer
/products/medium-roast   PDP renders, Grind options, quantity, description
  select "Ground"        radio selection
  quantity → 2
  Add to cart            → CartCreate, "Added. View cart"
  document.cookie        empty — the cart cookie is genuinely httpOnly
/cart                    fresh request: 2 items, Ground, $38, subtotal $38
  browser reload         cart intact — 2 items, $38
  quantity → 3           → CartLinesUpdate, $57, subtotal $57
  Checkout               plain <a> to the Shopify-supplied checkoutUrl
```

Operation trace observed server-side: `Products`, `ProductByHandle`,
`CartCreate`, `Cart`, `CartLinesUpdate`, `Cart`.

**What this adds over §95.9:** Next's server actions actually invoke the
cart layer; the cookie is genuinely set by an HTTP response and is
genuinely `httpOnly` (unreadable from `document.cookie`); a real
browser reload preserves the cart; totals shown in the UI are the ones
the data layer returned; and the checkout control is a plain external
anchor, not a client-routed `Link` — it has to leave the app.

**What it still is not:** the stand-in is my own fixture server. It
proves the application behaves correctly given well-formed Storefront
responses. It cannot prove Shopify sends those responses — only §95.5
can, and only with a token.

### Remaining gap, stated precisely

Three things are now independently verified: the documents are valid
against Shopify's real schema (§95.10), the wiring is correct (§95.9),
and the rendered application behaves correctly end to end (§95.12).

What is left is a single question: **do real credentials against Yego's
real store return what this schema says they will?** That is one
command — `pnpm verify:shopify` — and it is the only thing between here
and a closed Phase 2.

## 95.13 Documents executed against a real Shopify Storefront API

Shopify operates `mock.shop`, a public Storefront API endpoint that
requires no access token. `src/lib/shopify/mockshop.integration.test.ts`
runs this project's real query documents against it.

**All five pass.** These are genuine HTTP round-trips to a
Shopify-operated service running the real Storefront resolver:

```text
Products          executes; cards map; prices parse
ProductByHandle   executes; variants and options map
CartCreate        executes; returns a real https checkoutUrl
CartLinesAdd      executes; quantity increments
Cart              re-reads by id; subtotal == unit × quantity
```

The last one matters most: the subtotal is checked against Shopify's own
arithmetic, not ours. That is the "totals matching" property, verified
against a Shopify service rather than a fixture.

Notably `sellingPlanGroups`, `quantityAvailable`, `compareAtPrice` and
`seo` were all accepted — the optional fields most likely to be wrong.

### How this differs from the earlier checks

| Check | Source of truth | What it can prove |
|---|---|---|
| §95.10 schema | Shopify's published SDL, a static file | Documents are structurally valid |
| §95.9 / §95.12 mocks | My own fixtures | The app behaves correctly given good responses |
| §95.13 mock.shop | **A running Shopify Storefront API** | Shopify itself accepts and executes these documents, and the mappers handle what it returns |

**What it still cannot prove:** it is not Yego's store. It says nothing
about whether the credentials work, what Yego's catalogue contains,
whether their products carry grind options or selling plans, or what
their checkout page shows. §95.5 remains the only answer to those, and
still needs a token.

mock.shop implements a subset of the API, so a future failure here may
mean "unsupported by mock.shop" rather than "wrong".

This is the only network-dependent test in the suite. `SKIP_NETWORK_TESTS=1`
skips it where CI should not depend on a third party being reachable.

## 95.14 Final state of Phase 2 verification

```text
Documents are valid GraphQL, well-composed        verified  (documents.test.ts)
Documents match Shopify's published schema        verified  (schema.test.ts)
Shopify itself executes these documents           verified  (mockshop.integration.test.ts)
Mappers handle real Shopify response shapes       verified  (mockshop.integration.test.ts)
Subtotal matches Shopify's own arithmetic         verified  (mockshop.integration.test.ts)
Wiring: PDP → action → cart → cookie → mappers    verified  (cart.integration.test.ts)
Rendered app: add, reload, update, checkout link  verified  (browser, §95.12)
Cookie is genuinely httpOnly                      verified  (browser, §95.12)

Yego's credentials are valid                      NEEDS A TOKEN
Yego's catalogue, variants, selling plans         NEEDS A TOKEN
Yego's checkout page totals                       NEEDS A TOKEN
```

118 tests passing, 4 skipped, across 13 files.

Everything verifiable without access to Yego's Shopify account has been
verified. The three remaining rows are the §75 exit criteria and require
credentials that only the store owner can issue.

---

# 96. Phase 2 Closure — the store, as it actually is

Credentials arrived 2026-09-05. Every row that §95.14 marked
"NEEDS A TOKEN" is now answered, and four of §92.2's five questions are
resolved from the store's own structured data rather than from anybody's
reading of a product title.

## 96.1 The harness would have skipped forever

`pnpm verify:shopify` reported green with the credentials in place and
ran nothing. Vitest does not load `.env.local` into `process.env` — Vite
exposes prefixed variables through `import.meta.env` only — so the
harness §95.7 built to run "automatically the moment a token exists"
read three empty strings and skipped itself, exactly as designed to when
unconfigured. A skipped suite and a passing suite are the same colour in
the summary line.

Fixed in `vitest.config.ts` with `loadEnv(mode, cwd, "")` assigned into
`process.env`. `loadEnv` comes from `vite`, which is now a direct
devDependency; `vitest/config` does not re-export it.

The general form of this: **a test that skips itself when
misconfigured must be checked for whether it can see the
configuration.** §95.7 chose a skipping test over a script so it would
cost nothing until a token existed. That was right, but the skip
condition and the environment loading were never verified together.

## 96.2 Credentials, and the shop they reach

```text
shop            Yego Coffee 2.0
primary domain  https://yegocoffee.com
endpoint        yego-coffee-2-0.myshopify.com/api/2026-07/graphql.json
```

API version 2026-07 is accepted. **No schema disagreements.** All eight
operations executed against the real Storefront API exactly as written —
§95.10's validation against the published SDL held, including the
version-skew caveat it flagged.

## 96.3 §92.2, answered

**#1 — cadence. RESOLVED.** Read from each plan's own
`SellingPlanRecurringDeliveryPolicy`:

```text
"Monthly subscription"     MONTH / 1    every month
"Bi-Monthly subscription"  WEEK  / 2    every two weeks
"Weekly membership"        DAY   / 60   every 60 days
```

§90.07's assumption — bi-monthly means every two weeks — was correct.
The plan's own option value reads "Deliver: Twice Monthly" and its
description "Twice Monthly Subscription", both consistent with WEEK/2.

**This unblocks selling-plan work.** It also proves why the block was
right: the third row is a plan named "Weekly membership" that bills
every 60 days. Its name is wrong by a factor of eight. Had anything
derived cadence copy from plan names, that error would have shipped.
**Cadence copy must be generated from `deliveryPolicy`, never from
`sellingPlan.name`** — see §96.6.

**#2 — grind. RESOLVED: yes, it exists.** Not as an option named
"grind", which is why §95.7's probe reported a false negative. Yego
calls it **`Type`**:

```text
light-roast    Type: Whole Beans | Ground     Size: 12 oz | 5 lbs
medium-roast   Type: Whole Bean  | Ground     Size: 12 oz
dark-roast     Type: Whole bean  | Ground     Size: 12 oz
5-lb-bag       Roast: Light | Medium | Dark   (no Type option)
```

Note the casing: "Whole Beans", "Whole Bean", "Whole bean" — three
spellings of one concept across three products. Anything that groups or
filters on grind must normalise; anything that displays it should show
Shopify's own string. §93.2's conditional grind question (Q04) is
therefore live, and §13's grind selector is unconditional after all.

**#3 — Light Roast. RESOLVED, and it is not what the plan assumed.**
The handle `light-roast` **is** the Gatare coffee:

```text
handle  light-roast
title   "Gatare Anaerobic Process."
price   $25 (12 oz)   $150 (5 lbs)
tags    coffee, light, roast
```

They are one product, not two. **Yego sells three coffees**, not four:
Gatare (light), Medium Roast, Dark Roast — plus the 5 lb Bag, which is a
format product carrying a `Roast` option, and one mug.

This contradicts §90.02, §90.03 and §93, all of which treat "Light
Roast" and "Gatare Anaerobic Process" as separate items and build a
four-card discovery section and a four-answer quiz on that basis. See
§96.7 — this needs an owner's answer before the homepage is built.

**#4 — decaf. RESOLVED: none.** No decaf product, variant or tag exists
anywhere in the catalogue. §93.1's instruction to cut the decaf question
stands, and §93.3's removal of the decaf filter stands.

**#5 — the 5 lb Bag's audience.** Still open. Still needs the owners.

## 96.4 The catalogue, as returned

Thirteen published products. §92's table was close but not current:

```text
light-roast                            $25 / $150   "Gatare Anaerobic Process."
medium-roast                           $19
dark-roast                             $19
5-lb-bag                               $95          option Roast: Light|Medium|Dark
yego-12-oz-mugs                        $28          NOT IN §92 — merch
monthly-drop                           $17          duplicate subscription product
bi-monthly-drop                        $17          duplicate subscription product
dark-roast-monthly-subscription        $17          duplicate
medium-roast-monthly-subscription      $17          duplicate — NOT IN §92
dark-roast-bi-monthly-subscription     $17          duplicate
medium-roast-bi-monthly-subscription   $17          duplicate
5-lb-bag-monthly-subscription          $85          duplicate
5-lb-bag-bi-monthly-subscription       $85          duplicate

collections: frontpage, roasted-coffee, merch, subscriptions
```

There is no `all` collection; §92's `all → /shop` mapping should target
`frontpage` or a Storefront-level product query instead.

Note the price asymmetry: `5-lb-bag` is $95 for Medium or Dark, while
Gatare at 5 lbs is $150 on its own product. A "5 lb" filter facet
(§93.3) spans two products at two price points.

**Other findings from the live data:**

- **No metafields.** Every identifier in §5.1's recommended
  `coffee.*` namespace returns null, as does `custom.*`. There is no
  structured origin, process, altitude, flavour-note or roast data in
  Shopify at all. Everything §13's storytelling sections and §9.4's
  scoring engine want to read **does not exist yet**. What does exist:
  product descriptions (49–364 characters, real and specific), tags
  (`coffee`, `light`/`medium`/`dark`, `roast`), option values, and
  images. §96.7 covers what this means for the quiz.
- **Descriptions carry pasted-editor HTML** — `<meta charset="utf-8">`
  fragments and `data-mce-fragment` attributes inline in
  `descriptionHtml`. Rendering must sanitise rather than trust it.
- **Inventory is negative** (`totalInventory` −455 on medium-roast)
  while `availableForSale` is true — continue-selling-when-out-of-stock.
  `quantityAvailable` must never be surfaced as a stock count, and
  low-stock badges (§12.3) would be nonsense against this data.
- **`seo` is empty on every product.** §34's product SEO has to
  synthesise titles and descriptions from real fields.

## 96.5 Subscriptions: the discount does not exist

Every selling-plan allocation in the store returns a price adjustment of
**0%**. Read directly from `sellingPlanAllocations.priceAdjustments`:

```text
light-roast 5 lbs / Whole Beans   "Weekly membership"       $150 -> $150
dark-roast-monthly-subscription   "Monthly subscription"     $17 -> $17
5-lb-bag-monthly-subscription     "Monthly subscription"     $85 -> $85
...  (21 allocations, no discount on any of them)
```

The apparent subscriber saving — $17 against $19, $85 against $95 — is
not a selling-plan adjustment. It is a **separate, cheaper product**.
That has three consequences:

1. §10.3's PDP purchase-mode toggle ("One-time $24 / Subscribe & save
   $20.40") **cannot be built from this store's data**. On
   `medium-roast` and `dark-roast` there are no selling plans at all;
   on `light-roast` the only plan covers the 5 lb variant and saves
   nothing.
2. Any "Save X%" copy would have to compare across two different
   products, which is a merchandising claim, not a Shopify-derived
   price. §2.1 forbids inventing it and §10.2 forbids computing it from
   a fixed percentage. So it is not displayed until §92.1's
   consolidation happens store-side.
3. §92.1 is confirmed as still-pending Admin work, and it is now the
   single largest blocker to the subscription-first architecture the
   whole plan is built around.

## 96.6 Two gaps in our own data layer, found by real data

Neither is a schema error; both are shape errors that only real
catalogue variety exposes.

**`ProductCardFragment` overstates subscription availability.** It reads
`sellingPlanGroups(first: 1) { appName }` and maps it to a
product-level `subscriptionAvailable` boolean. But plans are allocated
**per variant**: Gatare's plan applies only to its 5 lb variant, so
`/shop` currently marks the product as subscribable when three of its
four variants are not. The first attempt at the subscription test made
the same mistake in reverse and Shopify answered plainly:

```text
Cannot apply selling plan to variant
```

`sellingPlanAllocations` on the variant is the only per-variant truth,
and it carries the price. The card model's boolean needs to become
"some variant has a plan", and the PDP needs the allocation itself.

**`ProductDetailFragment` has no allocations at all**, so no subscription
price can reach the UI today. That is the Phase 5 data gap, recorded
here so it is not rediscovered.

## 96.7 The four-coffee problem

§93 right-sized the quiz for four coffees and named them: Light Roast,
Medium Roast, Dark Roast, Gatare. There are three, because Light Roast
*is* Gatare. §93.2's answer set maps two of its four options —
"Bright & delicate → Light Roast" and "Something unusual → Gatare
Anaerobic Process" — onto the same SKU.

§93's own logic decides this: *ask only what changes the answer*. Two
answers that return one product are theatre, and §93.5 forbids padding
the catalogue to fix it. So either the quiz drops to three flavour
answers, or the owners confirm that a distinct Light Roast is coming.
This is question **§92.2 #6** and it blocks §90.02, §90.03 and §93.2.

Compounding it: with no metafields, the only real per-product signal is
the roast tag, the description text and the option values. A weighted
engine over three products and one real dimension is a lookup table
wearing a costume. §9.4's engine still gets built — the weights are
configurable and the catalogue will grow — but its honesty at this size
comes from §9.6's "Why we picked it" reasons being drawn from what the
customer actually said, not from the number of inputs.

## 96.8 Phase 2 exit criteria — closed

| §75 criterion | Status |
|---|---|
| One-time product can checkout | **Verified** — driven in a browser, §96.9 |
| Subscription product can checkout | **Verified** — selling-plan line, §96.9 |
| Cart totals match checkout | **Verified** — $175.00 both sides |

## 96.9 What was driven, against the real store

Dev server against Yego's live Storefront, real browser:

```text
/shop                       13 products, real prices, real titles
/products/light-roast       "Gatare Anaerobic Process.", $25
  Size -> 5 lbs             price updates to $150 from the variant
  Type -> Ground            selection resolves to a real variant
  Add to cart               CartCreate against the live store
/cart  (fresh request)      2 lines, subtotal $175
  document.cookie           empty — cart id is genuinely httpOnly
Shopify Checkout            "Subtotal · 2 items  $175.00"
                            5 lbs / Ground $150 + 12 oz / Whole Beans $25
```

Line for line, the app's cart and Shopify's checkout agree.

Separately, a cart line carrying `sellingPlanId` was created against the
live API and opened:

```text
light-roast 5 lbs / Whole Beans on "Weekly membership"  $150
Shopify Checkout: "you agree to the future charges listed on this page
                   and the cancellation policy"
```

Shopify renders it as a recurring purchase. The subscription path works
end to end at the API and checkout level — what does not exist is a
*sellable* subscription on the coffees anyone would want to subscribe
to, which is §92.1's store-side work.

The harness now covers both paths: `live.integration.test.ts` runs the
one-time round-trip, prints every selling-plan allocation with its real
cadence and price adjustment, asserts every plan states a delivery
policy, and creates a subscription line. 122 tests passing, 1 skipped.

## 96.10 What still requires a person

1. **§92.1 consolidation** — Admin work. Until real coffees carry
   selling plans, §10.3's purchase-mode toggle has nothing to bind to.
2. **§92.2 #6 (new)** — is Light Roast a separate coffee from Gatare, or
   is the lineup three? Blocks §90.02, §90.03, §93.2.
3. **The "Weekly membership" plan** — named weekly, bills every 60 days,
   attached to Gatare 5 lbs and the 5 lb monthly subscription. Rename or
   retire it in Shopify. A customer reading that name is misled about
   their own billing.
4. **§92.2 #5** — the 5 lb Bag's audience.
5. **Café phone and hours** (§91) — still placeholders, still must not
   ship.
6. **Vercel access** — Phase 1's preview-deployment criterion is still
   the only Phase 1 row open.

---

# 97. Phase 3 Build Record — Core Shop

Implemented 2026-09-05, immediately after §96. First phase built with
the real catalogue visible, which changed several decisions.

## 97.1 Delivered

**Data layer** — collection and search queries, their mappers, and the
per-variant subscription model §96.6 said was missing. `getCollection`,
`getCollections`, `getPredictiveSearch`, `getSearchResults`, all with
cache tags and a 15-minute revalidation ceiling (§22).

**Routes** — `/shop`, `/shop/coffee`, `/shop/merch`,
`/collections/[handle]`, `/search`, `/api/search`.

**Components** — `SiteHeader`, `SiteFooter`, `SearchTrigger`,
`SearchPanel`, `RoastFilter`, `ProductGrid`, `ProductFacts`,
`SubscriptionOptions`, `RelatedProducts`.

**Fixes found by pointing the UI at real data** — three, below.

163 tests passing across 17 files. Typecheck, lint and build green.

## 97.2 The shop is scoped by Shopify's collections

`/shop` read every published product and rendered "13 COFFEES" — the
three coffees, the 5 lb Bag, a mug, and eight duplicate subscription
products (§92.1). The same three coffees appeared four times each.

The fix is to scope listings to the store's own collections:
`roasted-coffee` holds exactly the real coffees, `merch` the mug, and
`subscriptions` the duplicates. Nothing is hardcoded to a handle, so
adding a coffee in Shopify makes it appear here, and when §92.1's
consolidation empties the `subscriptions` collection this code needs no
change.

Search needed the same treatment for a different reason: a customer
searching "dark" got eight results, four of them variations on "Dark
Roast - Monthly Subscription". The exclusion rule is deliberately
narrow — hide a product only when it is in `subscriptions` **and** in
neither canonical collection — so that a consolidated coffee carrying
selling plans stays visible, and a product in no collection at all is
never hidden by accident. `duplicates.test.ts` pins both cases.

Shopify's own `totalCount` is replaced with the post-filter count.
Reporting "8 results" above a list of three reads as a bug.

## 97.3 Three bugs the real catalogue exposed

**The stepper's maximum was negative.** `max` was
`variant.quantityAvailable ?? 99`. Yego sells past zero, so Shopify
returns −391 for Medium Roast while `availableForSale` is true (§96.4).
`Math.min(-391, …)` clamps every quantity below the minimum. The mock
fixtures all used positive counts or null, so nothing caught it.

`purchasableQuantity()` now treats a non-positive count on a sellable
variant as "not usefully tracked" rather than "none left" — availability
is `availableForSale`'s question and is asked separately. Five tests.

**The roast filter hid a product that matched it.** `?roast=light`
returned Gatare alone. The 5 lb Bag sells a Light roast, but holds its
roasts as *option values* rather than tags, and the card fragment did
not fetch options — so the listing could not see them. Options moved up
to `ProductCardFragment`, and `ProductDetailModel` now inherits them
from the card model rather than declaring its own. `?roast=light`
returns two of four, correctly.

The general shape of this: **a facet is only as good as the fields the
listing query fetches.** Deriving roast from tags looked complete when
tested against three coffees that happen to carry tags.

**`ProductByHandle` spread a fragment it did not define.** Adding
`SellingPlanAllocationFragment` to the variant fragment broke the
query, because the operation interpolates fragment strings by hand.
`documents.test.ts` (§95.7) caught it before a request was made — the
first time that test has earned its keep, and exactly the failure it
was written for.

## 97.4 What was deliberately not built, and why

**§13's product storytelling sections.** Origin, producer, process,
variety, altitude, roasting intent, brew guidance — and §17's tactile
Body / Acidity / Sweetness scales. **None of this data exists** (§96.4:
no metafields at all). §71 and §93.5 are explicit that the answer to
missing product data is to omit it, not to write it. A sweetness scale
rendered at a plausible three-fifths is a fabricated tasting note with a
graphic around it, and a customer cannot tell it from a measurement.

`ProductFacts` renders only what has a source: roast, sizes, grinds.
The §13 sections arrive when §5.1's metafields are populated in the
admin. That is now the single highest-value thing an owner could do for
this storefront.

**§10.3's Subscribe / Buy once toggle.** The real coffees carry no
selling plans, and the one plan that exists adjusts price by 0%
(§96.5). A "Subscribe & save" control that saves nothing is a false
claim. The PDP states the subscriptions that exist, at Shopify's price,
with cadence from the delivery policy — and says plainly that the price
is the same as a one-time order. The toggle is Phase 5 work, after
§92.1.

**A format filter** (12 oz / 5 lb). §93.3 asks for it, but the 5 lb Bag
has no Size option at all, so a third of the catalogue could only be
placed by parsing its title. A filter that silently misfiles a product
is worse than no filter.

**A cart count in the header.** Reading the cart cookie in the header
would make every page dynamic, including the cached catalogue, to
render one number. It belongs with the cart drawer (§15.1).

**Pagination on search.** `hasNextPage` and `endCursor` are mapped and
returned; nothing pages yet, because the whole catalogue is thirteen
products and a "Load more" that never appears is untested code.

## 97.5 A decision worth recording

**Navigation links only to destinations that exist.** §6's IA lists
Subscriptions, Find Your Coffee, Our Story, Café and Journal. Those
routes arrive in Phases 4–7. `src/content/navigation.ts` holds the
links that resolve today and gains each item as its phase lands — a
menu that 404s costs more trust than a short menu.

## 97.6 Phase 3 exit criteria — §75

| Criterion | Status |
|---|---|
| Complete catalogue journey works | **Verified** — below |

Driven in a browser against Yego's live store:

```text
/shop                      4 coffees + merch, not 13 products
  filter Light             -> /shop?roast=light, 2 of 4 (Gatare + 5 lb Bag)
/shop/coffee, /shop/merch  200; /shop/nonsense 404
/collections/roasted-coffee 200; /collections/nope 404
"/" opens predictive search, debounced, live Shopify results
  "gatare"                 -> Gatare $25.00 + two query suggestions
/search?q=dark             3 results, duplicates excluded (was 8)
/search?q=zzzzz            empty state that says what to do next
/products/light-roast      breadcrumb, media, variants, description,
                           specification, subscription, related coffees
  subscription block       "Every 60 days — $150.00"
```

That last line is the §96.3 lesson holding in the UI: the plan is named
"Weekly membership" in Shopify, and the page describes it by the
interval it actually bills on.

## 97.7 Still open

Unchanged from §96.10, plus:

- **§92.2 #6** — Light Roast and Gatare are one product. §90.02 and
  §90.03 both assume four coffees and name them separately. **This
  blocks Phase 4's homepage**, which is the next phase.
- Product metafields (§5.1) remain empty, which caps how much of §13
  and §9.4 can ever be honest.

---

# 98. Phase 4 Build Record — Homepage

Implemented 2026-09-05. §90's script, in order, against the real
catalogue.

## 98.1 Delivered

Eight of §90's ten sections, plus the content layer §57 asks for:
`src/content/home.ts` (copy and merchandising choices),
`src/content/cafe.ts`, `src/content/brand.ts`, `src/content/navigation.ts`.

No price, title, image or availability is duplicated into content.
Products are referenced by handle and resolved through Shopify at
render time.

170 tests. Typecheck, lint and build green. The homepage prerenders
statically and revalidates on the 15-minute catalogue window (§22).

## 98.2 Two of §90's sections are absent

**§90.08 social proof.** §90.08 itself requires verifiable sources —
Google reviews, press, real customer quotes — and §71 forbids
fabricating testimonials. None have been supplied. The section is
omitted rather than stubbed: an empty testimonial rail states that the
brand has no customers, which is both false and worse than silence.

**§90.09 journal.** Its three entries are unwritten and the journal
itself is Phase 7. A "Read more" leading nowhere is worse than a
shorter page.

Both return the moment their content exists. Neither is a technical
blocker.

## 98.3 Where §90 and the store disagreed

**§90.03 lists four coffees; three exist.** "Light Roast" and "Gatare
Anaerobic Process" are one product (§96.3). The signature section is
driven by the `roasted-coffee` collection and carries §90.03's
descriptors keyed by handle, so it renders the three that exist. The
5 lb Bag is deliberately excluded from this section — it is a format of
the same three roasts, and listing it as a fourth coffee is precisely
the catalogue-padding §93.5 forbids.

**§90.03 asks for a `Subscribe` primary action per coffee.** There is
nothing to subscribe to: the real coffees carry no selling plans, and
the only plan in the store discounts nothing (§96.5). A Subscribe
button that led to a one-time purchase at the same price would be the
deceptive framing §10.4 explicitly forbids. The action is `Explore`
until §92.1 lands.

**§90.07 names four plans; the store publishes eight.** The extra four
are per-roast duplicates for Medium and Dark (§92.1) — eight
near-identical rows is a configuration artefact, not merchandising.
`featuredHandles` in content pins §90.07's four in its order, drops a
handle that stops existing, and falls back to everything if none match.
The full set stays one click away at the subscriptions collection.

**§90.06's café phone and hours are not rendered.** Both are unverified
placeholders (§91). They sit behind a `provisional` flag in
`src/content/cafe.ts` and nothing renders a provisional value, so the
homepage shows the confirmed address and a working directions link. The
flag flips in one edit when the owners confirm. No menu CTA, per §91.

## 98.4 The hero is typographic, and that is a decision

§7 asks for full-viewport cinematic footage. Yego's usable imagery is
packshots and a small gallery (§93.4), and §67 forbids leaning on
temporary stock — precisely so the implementation does not end up
depending on an asset that has to be torn out later.

So the hero is set in type, full-bleed on the soil surface, with the
upper third left open for footage when it exists. This is the restraint
the primary references were chosen for (§89.1 — MAME, Siwa, Coffee
Collective), not a compromise dressed as one, and the copy is strong
enough to carry it. `MediaPlaceholder` exists for the slots where an
image is genuinely required and states its crop, resolution and focal
point per §67.

## 98.5 Verified in a browser

Against Yego's live store, at 375 and at desktop width:

```text
hero              CTA above the fold on mobile, readable without motion
discovery         four cards; three to a real coffee, one to the quiz
signature         Medium $19, Dark $19, Gatare $25–$150 — Shopify's prices
brand statement   soil surface, gold ordinals (7.83:1, §94.3)
finder            "A few questions" — no question count (§93.4)
café              address and Get Directions; no phone, no hours, no menu
subscription      Monthly Drop / Bi-Monthly Drop / 5 lb Monthly / 5 lb
                  Bi-Monthly, cadences read from each plan's own policy:
                  "Every month", "Every 2 weeks", and — on the 5 lb
                  monthly, which carries both groups — "Every month ·
                  Every 60 days"
final CTA         Find My Coffee / See Subscription Options
```

The subscription cadences are §96.3's rule holding on the highest-
traffic page in the site: not one of those labels comes from a plan
name.

## 98.6 Phase 4 exit criteria — §75

| Criterion | Status |
|---|---|
| Subscription path visually dominant | **Met** — hero primary CTA, finder, a full soil-surface subscription section and the closing CTA all lead to the quiz or to plans; `Shop Coffee` is secondary throughout |
| Core Web Vitals within budget | **Not measured** — no Lighthouse run yet; the page is statically prerendered with one client island (the discovery cards) and no third-party script, which is the right starting point. Phase 9 owns the measurement |

## 98.7 A note on ordering

Three CTAs point at `/quiz`, which does not exist until Phase 5 — the
next phase, built immediately after this one. §75 places the quiz CTA
in Phase 4 and the quiz in Phase 5, so this gap is the plan's own
sequencing rather than an oversight, but it is real between these two
commits and worth naming.

---

# 99. Phase 5 Build Record — Quiz

Implemented 2026-09-05. §93.2's quiz, not §9.2's.

## 99.1 Delivered

`src/lib/quiz/` — `schema.ts` (Zod, §61), `engine.ts` (§9.4's weighted
matching), `quantity.ts` (§9.5), `reasons.ts` (§9.6's "why"),
`recommendation.ts` (§62's ordered checks). All pure, all tested: 55
tests against fixtures modelled on the real catalogue, including its
awkward parts — negative inventory, a coffee whose roasts live in an
option, three spellings of "whole bean".

`/quiz`, `QuizShell`, `QuizResult`. `addToCartAction` now accepts a
selling plan. `Find Your Coffee` joins the navigation.

228 tests. Typecheck, lint, build green.

## 99.2 Three questions, not four

§93.2 specifies four flavour answers, two of which — "Bright &
delicate → Light Roast" and "Something unusual → Gatare" — return the
same product (§96.3). Two answers with one outcome is exactly the
theatre §93 exists to remove, and §96.7 named collapsing them as the
resolution. `bright` covers both, worded "Bright & out of the
ordinary".

So a typical run is three questions: flavour, cups per day, grind.
"I'm not sure" adds §93.2's Q01b and makes it four. The progress
indicator counts the steps *this run* will ask rather than a fixed
number, because a customer who chooses "I'm not sure" at question one
should not watch "1 of 3" become "2 of 4".

Grind is asked only when Shopify actually sells one — §93.2's Q04 was
conditional on §92.2 #2, which §96.3 answered yes.

## 99.3 The flavour question starts unanswered

The first build defaulted `flavour` to `"smooth"`, which rendered as a
pre-selected chip on question one. That tells a customer they have
already answered a question they have not read, and it biases the one
answer the entire recommendation turns on.

State is now a `QuizDraft` whose flavour is null until answered; an
unanswered flavour resolves to "I'm not sure", which is a real answer
with its own follow-up rather than a silent guess. The cups default of
2 stays: it is a visible starting point on a stepper the customer is
looking at, which is what §93.2 asks for.

## 99.4 What the quiz does when it cannot offer a subscription

Gatare has no monthly or bi-monthly subscription product — only the
60-day plan on its 5 lb variant (§96.5). A customer who answers
"bright" is matched to Gatare and told plainly:

```text
Gatare Anaerobic Process. isn't available as a subscription yet —
this is a one-time order.
```

The alternative would be to quietly recommend a coffee that happens to
have a plan. That is not the question they were asked, and it would
make the quiz's answer a function of the store's configuration rather
than of their taste.

`src/content/subscription.ts` maps each coffee to its subscription
duplicates. It is written out rather than inferred from handle
prefixes, because this is a billing relationship and a pattern rule
would silently mis-map the first product that broke the pattern. Both
ends are verified at runtime: a mapping whose product has vanished or
sold out degrades to a one-time purchase rather than a broken
checkout. §92.1 deletes the file.

## 99.5 Two bugs the live funnel exposed

**The subscription ignored the grind.** A customer who chose Ground
got whole beans. The duplicate subscription products carry two
variants differing only by grind, both "12 oz", and the matcher
accepted any shared option value — so "12 oz" matched first and won.
Grind is now scored separately and compared as a concept rather than a
string, because this store spells it "Whole Beans", "Whole Bean" and
"Whole bean" across three products. If no candidate offers the grind,
the subscription still goes ahead rather than vanishing.

**The cart described the plan by its name.** The line read
"BI-MONTHLY SUBSCRIPTION" — a phrase that means every two weeks to some
readers and every two months to others, which is §92.2 #1, the
highest-risk item in this plan, rendered on the page where the customer
commits to a recurring charge. The cart fragment now fetches the
delivery policy and the line reads **"EVERY 2 WEEKS"**. Shopify's plan
name is kept only as a fallback.

That completes the rule §96.3 established: no cadence anywhere in this
storefront — PDP, homepage, quiz result or cart — comes from a selling
plan's name.

## 99.6 §77's funnel, driven end to end

The plan calls this the most important test in the system. Against
Yego's live store:

```text
homepage card "Rich & Chocolatey"  -> /quiz?flavour=rich, opens at Q2
cups: 2 (pre-selected, adjustable)
grind: Ground
result:  Dark Roast, 12 oz / Ground
         "You said rich and chocolatey"
         "At 2 cups a day, 2 bags every 2 weeks keeps you stocked
          without leaving coffee sitting around"
         2 × 12 oz / Ground, Every 2 weeks, $17.00 per delivery per bag
         alternate: 5 lb Bag
Start my subscription -> cart line "12 oz / Ground · EVERY 2 WEEKS  $34"
Checkout -> Shopify: "$68.00", "you agree to the future charges"
```

No email was asked for at any point (§9.3). Every price and every
frequency came from Shopify.

## 99.7 Phase 5 exit criteria — §75

| Criterion | Status |
|---|---|
| Recommendation only returns a purchasable Shopify configuration | **Met** — §62's order is enforced in `recommendation.ts` and pinned by tests: sold-out products, products with no sellable variant, vanished subscription mappings and empty catalogues all have explicit cases |
| Full quiz → subscription checkout E2E passes | **Met in a browser** — §99.6. Not yet as an automated Playwright flow; §40's harness is Phase 9 |

## 99.8 Deliberately not built

**Session persistence and URL step restoration** (§9.3, "where
useful"). With three questions and no reloads, a customer who leaves
has lost about twenty seconds. Storing partial answers would outlive
its usefulness. The flavour prefill *is* in the URL, because that link
is shared from the homepage.

**Per-step analytics** (§9.3, §31.1's quiz events). Phase 8 owns the
event layer; instrumenting the quiz before it exists would scatter
half a taxonomy through this component.

**Configurable weights as data.** `DEFAULT_WEIGHTS` is exported and the
engine takes an override, but nothing surfaces it. With three coffees
there is nothing to tune; the seam exists for when there is.

---

# 100. Phase 7 Build Record — Café, Story, Journal, Policies

Implemented 2026-09-05. Built **out of §75's order**: Phase 6 needs
Customer Account API credentials that do not exist (§100.5).

## 100.1 The store already held the content

The plan assumed this phase would be written. It mostly did not need
to be. Yego's Shopify admin already contains:

```text
page  who-are-we    Francois's own account of the family business
page  contact       short
page  about-us      empty
policy  Shipping Policy                       real, 95 characters
policy  Purchase Options Cancellation Policy  real, 1,892 characters
blog  news          one published article
```

So `/about` renders the founder's words rather than a rewrite of them,
`/policies/*` serves Shopify's own documents, and `/subscriptions`
states the real shipping and cancellation terms. §71 forbids inventing
brand content; the owners' account of their own family is also simply
better than anything written for them.

## 100.2 The journal reads Shopify, not MDX

§5.3 recommends repository-managed MDX. There is one real article and
it lives in Shopify's blog. An MDX pipeline with nothing in it would be
untested code standing in front of real content, and §5.3's actual
requirement — that the journal stay portable — is met by the mapper
boundary: moving to MDX or a CMS later changes `getArticles()`, not the
pages.

§90.09's three named entries do not exist and were not written. They
are the owners' to write.

**A trap worth naming:** the Storefront API has no `article(handle:)`
field, so `getArticle` searches and then matches the handle exactly. A
search hit on a *different* article must never be served as the one
that was asked for.

## 100.3 The café ships without its placeholders

`/cafe` renders the confirmed address, a working directions link and
the real email. It does **not** render the phone or the hours (§91),
which means no "open now" indicator either — §55 computes that from a
schedule nobody has verified.

Instead of hours it says: *"Opening hours are best confirmed by email
before you travel."* That is true, useful, and cannot mislead anyone
into a closed shop.

The `CafeOrCoffeeShop` structured data carries only confirmed fields.
§34 would normally want `telephone` and `openingHoursSpecification`,
but search engines cache and redistribute structured data — publishing
an unverified schedule there is the most expensive form of the §91
mistake, not the cheapest.

No menu section, no "coming soon", per §91.

**§91's launch assertion is built** (`assertCafeDetailsAreReal`, five
tests). It fires on a real production *deploy* — `VERCEL_ENV=production`,
or `YEGO_ASSERT_LAUNCH_READY=1` to test it — rather than on every local
`pnpm build`. The risk §91 names is publishing, not compiling, and a
check that blocks local development teaches the next person to delete
it. Verified failing:

```text
Error: plan.md §91: café phone and hours are still a carried-over
placeholder and cannot be published.
```

## 100.4 §10.5's benefit list is one line shorter

§10.5's reusable benefit block lists "Save on every delivery". It is
not shown, because every selling plan in this store adjusts price by 0%
(§96.5) — and §10.5 itself requires the wording to reflect actual
Shopify capabilities and store policies. The remaining benefits are
true, and the cancellation terms are Shopify's own text rather than a
paraphrase: a paraphrased cancellation policy is a second,
unmaintained version of a document customers rely on.

## 100.5 Why Phase 6 was skipped, not attempted

The Customer Account API needs `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID` and
`SHOPIFY_CUSTOMER_ACCOUNT_URL`, issued from a Customer Account API app
configured in Shopify Admin with callback URLs. Neither exists in
`.env.local`, and neither can be created from here.

Phase 6's §75 exit criteria are "customer can securely access only own
data" and "all supported mutations tested". Both are unverifiable
without credentials. Building the whole account surface anyway would
reproduce precisely the situation §95 spent four sub-sections
documenting — a complete, typed, plausible data layer that had never
made a single request — and §96.1 then found the one bug that made even
the verification harness a no-op. Authentication and subscription
mutations are the worst possible place to repeat that.

Account is therefore absent from the navigation too (§97.5: no link
that 404s).

**What is needed to unblock it**, precisely:

```text
Shopify Admin → Settings → Customer accounts → choose "Customer
Accounts" (new), then Headless / Customer Account API:
  - Client ID
  - the shop's Customer Account API URL
  - callback URL:  http://localhost:3000/account/callback  (dev)
                   https://<domain>/account/callback       (prod)
  - logout URI, and JavaScript origin
```

## 100.6 Verified in a browser

```text
/about       "YEGO MEANS YES", then Francois's own words, then the
             confirmed facts of §88
/cafe        address, directions, email; no phone, no hours, no menu;
             structured data carries only confirmed fields
/policies    two real policies listed; /policies/nope 404s
/subscriptions  four plans with real cadences, real shipping terms,
                Shopify's cancellation policy verbatim
/journal     the one published article; /journal/nope 404s
```

233 tests. Typecheck, lint and build green. Navigation now carries
Coffee, Subscriptions, Find Your Coffee and Café; the footer carries
Shop, Merch, Our Story, Journal, Policies and Search.

## 100.7 Still open

- **Phase 6** — blocked on the credentials in §100.5.
- Everything in §96.10 that needs an owner: §92.1's consolidation,
  §92.2 #5 and #6, the "Weekly membership" plan's name, the café phone
  and hours, and Vercel access.
- Product metafields (§5.1) — still the highest-value thing an owner
  could add, and still what caps §13 and §9.4.

---

# 101. Phase 8 Build Record — Analytics, SEO, Consent

Implemented 2026-09-05. Built with **no analytics keys in existence**,
which shaped the architecture rather than blocking it.

## 101.1 Delivered

```text
src/lib/analytics/   events.ts (§31.1 taxonomy), consent.ts,
                     analytics.ts (the façade), use-consent.ts
src/lib/seo/         structured-data.ts, redirects.ts (§43's sheet)
src/app/             sitemap.ts, robots.ts
components/analytics AnalyticsRoot, ConsentBanner, AnalyticsProvider
next.config.ts       §39 security headers, §43 Phase 2 redirects
```

Env contract extended with optional analytics keys, the Customer
Account variables Phase 6 will need, and the webhook secret (§23).

264 tests. Typecheck, lint, build green.

## 101.2 The event layer ships before the keys do

Components call `track({ name: "quiz_completed", questions: 3 })` and
know nothing about GA4 or PostHog. The façade holds the consent gate,
strips §33's forbidden fields once, and no-ops when nothing is
registered — so the taxonomy is written, typed and tested now, and
adding a provider later is registering a sink.

This is §94.2's split-validation principle applied to measurement: a
missing analytics key must never stop a storefront serving coffee, so
`getAnalyticsEnv()` never throws on absence. It does throw on a
*malformed* key, which is a typo worth surfacing.

The event union is deliberately narrow. §33 forbids sending addresses,
payment data, auth tokens or unnecessary customer identifiers, and the
cheapest way to honour that is for the payload types to have nowhere
to put them. `stripSensitive` is the runtime backstop for the day
someone widens one anyway.

**Instrumented so far:** search (opened, submitted, no-results,
predictive click), filters, add-to-cart, and the whole quiz
(started with prefill flag, answered, back, completed, recommendation
changed, subscription started).

## 101.3 Consent is a gate, not a banner

The distinction matters and is where most implementations quietly
fail: `strategy="afterInteractive"` still *loads* the vendor script.
Here the `<Script>` tags are not rendered at all until consent is
granted, so a visitor who declines never downloads a Google SDK.
Verified in the browser:

```text
no key configured        no banner at all — asking to collect nothing
                         is theatre
key configured, no answer banner shown, googletagmanager script ABSENT
"Allow" clicked          banner gone, script present, decision stored
```

**Global Privacy Control is honoured as an answer, in one direction.**
A browser sending GPC is treated as having declined, and is never
shown the banner — asking again would be asking someone to repeat
themselves until they say yes. GPC can deny; it can never grant.

Both buttons carry equal visual weight. A faint "Decline" beside a
prominent "Accept" is a dark pattern, and §33's "least-data
collection" is not served by making refusal harder than agreement.

**A React lesson, again.** Reading consent in an effect and calling
`setState` tripped `react-hooks/set-state-in-effect` — the third time
this rule has caught something in this project (§95.3, §97.3). It was
right again: consent genuinely is external state, living in
`localStorage` and in a browser signal, shared across components and
tabs. `useSyncExternalStore` is the primitive for exactly that, and it
gives correct SSR behaviour for free — the server cannot know the
answer and must assume "unset".

## 101.4 SEO

`metadataBase` is set, without which Next emits relative Open Graph
URLs that crawlers discard silently. Canonicals and OG on the product
and article routes; `Product`, `BreadcrumbList` and `Article` JSON-LD
built entirely from Shopify's values.

The sitemap is generated from the store, not from a list: 29 URLs
today, and a coffee added in Shopify appears without a code change.
The duplicate subscription products **are** included — they are real,
purchasable URLs, and hiding them from search would hide pages
customers can buy from.

`robots.ts` disallows everything on a non-production deployment. A
staging copy of a storefront competing with the real one in search is
a migration hazard §43 would otherwise inherit.

## 101.5 The redirect sheet, and what is deliberately not in it

§43 Phase 2 asks for a sheet of old URL → new URL → status → reason.
It is code (`src/lib/seo/redirects.ts`), so it is reviewable, testable
and actually executed. Verified live: `/collections/all` → `/shop`,
`/pages/who-are-we` → `/about`, `/blogs/news/:slug` → `/journal/:slug`,
all 308.

**The `*-subscription` and `*-drop` products are not redirected**,
though §92.1 proposes exactly that. They remain separately purchasable
products with their own prices; redirecting a live product URL to a
different product loses both the sale and the customer's place. That
redirect belongs *with* §92.1's consolidation — at which point
§92.1's own query-param form (`/products/dark-roast?plan=monthly`)
becomes meaningful. A test pins this, so it is not "added for
completeness" by someone later.

## 101.6 Security headers, and the one that is missing

`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`,
`Permissions-Policy` and HSTS are set and verified on the wire.

**No Content-Security-Policy.** This app inlines JSON-LD and the GA4
bootstrap, so a real CSP needs nonces threaded through both, and a
policy loose enough to allow `unsafe-inline` would announce protection
it does not provide. §39 gets its CSP in Phase 9, with nonces.

## 101.7 Deliberately not built

- **PostHog.** Its SDK is a dependency this project does not have and
  no key exists to test against. The sink interface is the seam; §31's
  product analytics is a follow-up, not a rewrite.
- **Meta Pixel** (§31, "if required"). Not required, and §33 asks for
  advertising controls before advertising trackers.
- **A/B testing** (§32). Every experiment there needs a measurement
  baseline that does not exist yet; running experiments before the
  events are flowing produces confident nonsense.
- **Shopify webhooks** (§23). The secret is in the env contract, but
  the handler needs a webhook registered against a public URL — which
  needs the Vercel access that is still outstanding (§96.10).

---

# 102. Phase 9 Build Record — Optimisation

Implemented 2026-09-05. §40's E2E harness, §35's accessibility floor,
§39's CSP, §37/§48's error states, and an honest §36 measurement.

## 102.1 Delivered

```text
playwright.config.ts   desktop (Chromium) + mobile (WebKit, iPhone 13)
e2e/flow-a  §77's funnel: home -> quiz -> subscription -> checkout
e2e/flow-b  §78's ordinary purchase, plus the oversell regression
e2e/flow-c  predictive and full search, including the duplicate filter
e2e/flow-e  mobile: CTA above the fold, 44px targets, add to cart
e2e/accessibility  landmarks, one h1, named controls, focus, keyboard
src/app/    error.tsx, not-found.tsx, loading.tsx
next.config.ts  Content-Security-Policy
```

**45 E2E tests passing across two engines. 268 unit tests.** Typecheck,
lint and build green.

## 102.2 The harness skipped itself. Again.

The first full E2E run reported 24 skipped and exited 0. Playwright
does not load `.env.local` either, so `requireCredentials()` saw empty
strings — **exactly §96.1**, in a different tool, four phases later.

The lesson has now cost two debugging sessions, so state it as a rule:
**a suite that skips itself when unconfigured must be run once in a
configured state before it is trusted.** A skipped suite and a passing
suite are the same colour in a summary line, and both exit 0.

## 102.3 Two bugs that only WebKit could find

Running the same suite on Safari's engine found two failures that every
Chromium test had passed straight through. Both are the same shape: a
localhost exemption Chrome makes and WebKit does not.

**The cart cookie was `Secure` on plain HTTP.** `secure` was derived
from `NODE_ENV`, so a production build served over http — `next start`,
the E2E harness, any environment terminating TLS wrongly — set a
Secure cookie on an insecure origin. Chrome stores it anyway for
localhost; WebKit drops it silently. The cart worked in Chrome and was
empty in Safari.

It now follows the request's actual protocol (`x-forwarded-proto`),
which resolves to `secure: true` on any real HTTPS deployment — the
only case that matters — and to false where the browser would discard
it. Four tests pin it, including the proxy-chain form.

**`upgrade-insecure-requests` broke every stylesheet.** WebKit applies
the directive to localhost; Chrome exempts it. On the HTTP production
build, Safari upgraded every CSS and font request to https, they
failed, and the page rendered completely unstyled — which surfaced as
eight *layout* failures ("the hero CTA is above the fold" measuring
767px in a 664px viewport), not as anything mentioning CSP. The
directive is now emitted only on a real production deploy, where there
is something to upgrade.

Neither bug is exotic. Both were invisible to a single-engine test run,
which is precisely what §41 asks for and why the mobile project uses
WebKit rather than a Chromium phone profile.

## 102.4 The CSP that was built, measured, and taken out

§39 asks for a strict CSP. A nonce-based one was built first. It does
not work with this app, and it fails in the worst way — clean at build
time, catastrophic in the browser:

> A nonce is per-request. Statically prerendered HTML is written once,
> at build time. So every script on `/`, `/about`, `/cafe`, `/journal`,
> `/policies` and `/subscriptions` carried no matching nonce, and the
> browser blocked all of them. The homepage was blank, with 26 CSP
> violations in the console.

Having both requires rendering every page per request, which trades
§22's explicit "homepage: long cache" and §36's "performance is a
conversion feature" for script protection on a storefront that handles
no payment data itself (§2.3) and renders HTML only from its own
Shopify admin.

What ships is strict in every dimension that does not need a nonce —
`connect-src` (where data may be sent), `form-action` (where forms may
post), `frame-ancestors`/`frame-src`, `object-src`, `base-uri` — and
permits inline scripts, which Next's own bootstrap requires. **It does
not claim to stop script injection**, and the comment in
`next.config.ts` says so rather than leaving a reviewer to assume
otherwise. The lever to go strict is documented there: middleware
nonce *plus* `force-dynamic` on the static routes. Either half alone
reproduces the blank page.

This is a deliberate deviation from §39, recorded rather than quietly
taken.

## 102.5 Accessibility

The floor is now pinned by tests on six pages: one `h1`, a `main`,
`banner` and `contentinfo` landmark, every control with an accessible
name, alt text on every image, a visible focus ring, and the quiz
operable by keyboard alone.

**It found something real.** The homepage's signature-coffee images
were links to the same product as the text link beside them, hidden
from assistive technology with `aria-hidden` — focusable content
inside an `aria-hidden` subtree, and a card a screen-reader user hears
with no obvious way into it. Replaced with one stretched link per
card, which is both simpler markup and the correct pattern.

## 102.6 §36, measured — and what could not be

Measured, on the production build:

```text
TTFB                    1–8 ms          (statically prerendered)
HTML                    58 KB raw, 8.7 KB gzipped
CLS                     0               budget < 0.1
LCP element             the hero H1     — text, not an image
JavaScript              ~600 KB decoded, 10 requests
```

CLS of zero is the meaningful one: the typographic hero and
fixed-ratio media boxes mean nothing moves after paint.

**LCP is not honestly measurable here.** Repeated samples in an
embedded browser ranged from 1.8s to 4.2s while TTFB stayed under
20ms — that spread is the measurement environment, not the app.
§36's budgets are p75 field numbers and need a real deployment and a
real Lighthouse run, which needs the Vercel access still outstanding
since Phase 1 (§94.5). Claiming to have met them from these numbers
would be exactly the kind of green-that-proves-nothing §95 is about.

**One reduction made:** the homepage discovery cards were a client
island whose entire state was "which card is hovered". §36 says not to
hydrate static editorial content, and `:hover` / `:focus-within` say
the same thing with no JavaScript. It is now a Server Component.

The remaining ~600 KB is React and the Next runtime rather than
application code, and reducing it further is a framework-level
question, not a cleanup.

## 102.7 Error and empty states

§26 proposed `error.tsx` and `not-found.tsx` in Phase 1; neither was
ever built. Both exist now, along with `loading.tsx`.

The error boundary follows §95.3's reasoning about `StoreUnavailable`:
a failure to reach Shopify must not read as an empty store, because a
store that looks empty is how a misconfigured deploy survives to
production. It says the failure is ours, offers a retry, and shows the
digest but never Shopify's message, which can carry query internals
(§39).

`loading.tsx` is deliberately a held frame rather than a skeleton: a
skeleton that does not match the content it replaces produces a second
layout shift when the real thing arrives, at the cost of the CLS
budget that is currently zero.

## 102.8 Not built in this phase

- **Visual regression** (§40). It needs a baseline everyone agrees on,
  and the café hours, the metafields and §92.1's consolidation will all
  change these pages. Baselines captured now would be re-baselined
  before they ever caught anything.
- **Flow D** (§40) — login, orders, subscription mutation. That is
  Phase 6, still blocked on credentials (§100.5).
- **Rate limiting and dependency/secret scanning** (§39). Both are
  deployment-platform concerns and need the Vercel access.

---

# 103. Owner Decisions — 2026-09-06

Two of the open questions in §96.10 are now settled by the owners.

## 103.1 §92.2 #6 — the lineup is three coffees

**Settled: Light Roast and Gatare are one product.** Yego sells three
coffees — Medium Roast, Dark Roast, and Gatare Anaerobic Process (the
light roast) — plus the 5 lb Bag as a format and one mug.

This confirms what the storefront was already built against (§96.7,
§98.3, §99.2), so nothing changes in the code:

- §93.2's quiz keeps three flavour answers, not four. "Bright & out of
  the ordinary" covers what §93.2 split across "Bright & delicate" and
  "Something unusual".
- §90.03's signature section renders the `roasted-coffee` collection,
  which returns three coffees and the bulk bag.
- §90.02's four discovery cards remain correct: three lead to a real
  coffee, the fourth opens the quiz.

**§92.2 #6 is closed.** Anyone later reading §90.03's four-item list
should read it as three; the decision is here, not there.

## 103.2 Phase 6 — build without credentials

The owners have directed that Phase 6 be built against Shopify's
documented Customer Account API without credentials, having been told
what that costs (§100.5): no request will have been made, and §75's
exit criteria — "customer can securely access only own data" and "all
supported mutations tested" — cannot be met by construction.

That decision is recorded here so §104's status is not mistaken for an
oversight. §104 sets out exactly what was verified, what was not, and
what the first hour with real credentials must check.

## 103.3 Still open

Unchanged: §92.1's consolidation, §92.2 #5 (the 5 lb Bag's audience),
the "Weekly membership" plan's misleading name, the café phone and
hours, product metafields, and Vercel access.

---

# 104. Phase 6 Build Record — Customer Accounts

Implemented 2026-09-06, **without credentials**, per §103.2.

Read §104.7 before trusting anything here against a real store.

## 104.1 Delivered

```text
src/lib/customer/
  env.ts          lazy config, same split as §94.2's Shopify env
  pkce.ts         PKCE, state, nonce, constant-time compare
  return-to.ts    open-redirect guard
  session.ts      httpOnly token cookies
  auth.ts         authorize URL, code exchange, refresh, logout
  client.ts       authenticated GraphQL transport, no-store
  queries.ts      9 operations
  mappers.ts      defensive raw → view model
  validation.ts   Zod schemas shared by forms and actions
  guard.ts        the per-page session check
  account.ts      typed reads

src/middleware.ts        the HTTP-level account boundary
src/app/account/         login, callback, logout, signin-failed,
                         (signed-in)/{overview, orders, orders/[id],
                         subscriptions, addresses, profile}
src/components/account/  nav, order history, address book, forms
```

426 unit tests, 71 E2E across Chromium and WebKit. Typecheck, lint,
build green.

## 104.2 What is genuinely verified, and what is not

**Verified, independently of Shopify:**

| Thing | How |
|---|---|
| PKCE S256 derivation | Against **RFC 7636's own worked example**, so the algorithm is checked against the specification rather than against itself |
| Verifier entropy and length | 200-sample uniqueness, RFC bounds |
| Constant-time state compare | Prefix, length and equality cases |
| Open-redirect refusal | Absolute, protocol-relative, backslash and `javascript:` forms |
| Every GraphQL document | Parses, one operation, named to match, fragments defined and used (§95.7's checks, now 150 assertions) |
| Mapper behaviour on unexpected shapes | Null nestings, absent fields, empty connections — 24 cases, all "render a gap, never throw" |
| Input validation | ZIP, state code, trimming, length caps, gid shape |
| The auth boundary | Live: 307 before render, forged state refused, GET logout inert |
| Nothing indexed or cached | `force-dynamic` + `robots: noindex` on every account route |

**Not verified, and unverifiable here:**

- That any of the nine documents match the real Customer Account API
  schema. There is no published schema to validate against — §95.10's
  independent check has no counterpart for this API, so these have one
  fewer layer of proof than every Storefront document.
- That the OAuth endpoints are at the paths assumed
  (`/oauth/authorize`, `/oauth/token`, `/logout`).
- That the token response carries the fields assumed.
- That `subscriptionContracts` returns anything at all for this store.
- Any mutation. None has been executed.

## 104.3 The boundary is at the HTTP level, not in the render

`requireCustomerSession()` runs during rendering, and by the time it
calls `redirect()` the account layout has already streamed — so the
response was **200 with a client-side redirect**, not an HTTP one. No
data leaked, because the page body never rendered, but an auth
boundary should not depend on the order in which a tree streams.

`src/middleware.ts` now decides before anything renders: 307 to
`/account/login`, destination preserved. It is a *presence* check on
the session cookie and deliberately nothing more — middleware cannot
validate a token without a network call, and pretending otherwise
would put a security decision where it cannot be made. Authorisation
stays with Shopify, which scopes every response to the token, and with
the page guard and Server Actions, which re-check the session (§11.7).

The middleware stands down entirely when customer accounts are
unconfigured: otherwise clicking "Account" in the nav sent a visitor to
a login route answering `503 {"error": "not configured"}`. The page
explains it in English instead.

## 104.4 Ownership, and why no code enforces it

§75's Phase 6 criterion is "customer can securely access only own
data". **No function in this phase takes a customer id.** The Customer
Account API scopes every response to the token's own customer, so the
way to keep that guarantee true is never to accept an identifier from
the client and never to ask for one.

The single id accepted anywhere — an order id in a URL, an address id
in a form — is shape-checked and handed to an API that will not return
another customer's record. The order page 404s rather than reporting
that an order exists but belongs to someone else.

This is a real guarantee, but it is Shopify's, not ours. It is the one
part of §75's criterion that cannot be demonstrated without a token
and a second customer to try it against.

## 104.5 A bug the accessibility tests caught

`/account/signin-failed` sat inside the account layout, so it rendered
**nested `<main>` elements** and showed the account navigation —
Overview, Orders, Addresses, Sign out — to someone who had just failed
to sign in.

The signed-in area now lives in an `(signed-in)` route group with its
own shell, and `/account/layout.tsx` carries only the caching and
indexing rules. The a11y sweep gained `/account/signin-failed`,
`/subscriptions` and `/policies`, since this class of bug is
invisible until something counts landmarks.

## 104.6 §11.6's subscription operations are not built

§11.6 asks for cancel, pause, resume, change frequency, change
quantity and skip. None are offered, and this is the same reasoning as
§99.4 rather than a shortfall:

Yego's subscriptions are run by Seal Subscriptions and sold as
duplicate products, not native Shopify selling plans (§92.1, §96.5).
Shopify's native `subscriptionContracts` has nothing to manage. §11.6
is explicit that anything this API does not support must link into
Shopify's supported flow "rather than being reimplemented insecurely".

A pause button that silently did nothing is the worst available
outcome: the customer believes the next charge is stopped, and it is
not. §11.7's confirmation and rollback requirements cannot be met
against an API that does not own the contract.

The query is written and the page renders contracts when they exist,
so when §92.1's consolidation lands this grows controls rather than
needing a rebuild.

## 104.7 The first hour with real credentials

In this order — each step's failure explains the next one's:

1. `/account/login` — does Shopify accept the authorize URL, or is the
   path wrong? (`auth.ts`)
2. Sign in, land on `/account/callback` — does the token exchange
   return the assumed fields? (`auth.ts`, `requestTokens`)
3. `/account` — does `CustomerOverview` validate, and does
   `mapProfile` find a name where it expects one?
4. `/account/orders` — the connection shape and `fulfillments` nesting
   are the least certain part of `mappers.ts`.
5. `/account/orders/[id]` — `statusPageUrl` and `trackingInformation`
   are assumptions.
6. `/account/subscriptions` — expect empty. If it is *not* empty, the
   §92.1 picture is wrong and §11.6 should be revisited.
7. `/account/addresses` — create, edit, set default, delete. The
   mutation argument names are the most likely thing to be wrong.
8. Then, and only then, mark §75's Phase 6 exit criteria.

Fix disagreements in `queries.ts` and `mappers.ts`. The UI reads view
models and should not need to change — that boundary exists for
precisely this.

## 104.8 Phase 6 exit criteria — §75

| Criterion | Status |
|---|---|
| Customer can securely access only own data | **Unverified.** The boundary is verified (§104.3); the scoping is Shopify's and needs a token and a second customer to demonstrate |
| All supported mutations tested | **Not met.** No mutation has been executed. Their inputs are validated and their error handling is written; that is not the same thing |

Phase 6 cannot be signed off, and §103.2 records that this was known
when the work was commissioned.

---

# 105. Design direction — Roastery (supersedes §89, §94.3 and the band structure of §90)

Implemented 2026-09-14. Recorded so it is not re-litigated each session.

## 105.1 What was wrong

The storefront read as generated. A warm-cream ground (`#f1ede4`), five
brand colours, a homepage that changed surface seven times (soil → paper
→ soil → paper → wash → soil → ochre → paper → soil), uppercase tracked
micro-labels on every section, 8.5rem fluid headlines, zero-padded
`01/02/03` numerals, two components each described as "the signature
device", and the same two CTAs repeated three times on one page. Inner
routes drifted: `h1` was styled four ways, containers ran from
`max-w-3xl` to `6xl`, borders were hand-mixed (`border-foreground/25`,
`/30`, `/40`), chips were square while buttons were rounded.

## 105.2 Owner decisions

| Question | Answer |
|---|---|
| Accent | Roast brown, from the bean photography. Forest, ochre, sage and the gold ramp are gone. |
| Dark surfaces | Footer only. The film hero keeps light type over dark footage because it is a photograph, not a coloured band. |
| Homepage order | Story first: Hero → About → coffees → finder → subscriptions → café. |
| Devices kept | Contour rule, Yego line, full-screen video hero. The uppercase label register is cut. |
| Type | DM Sans only, weight 600 headings, capped scale. |
| Header nav | The five items stay. |
| Announcement bar | Kept, restyled. |
| Scope | Every route. |

## 105.3 Palette — "Roastery"

Six values. Every semantic token resolves to one of them.

```text
paper   #FBFAF8   page ground
white   #FFFFFF   cards, panels, inputs, image backdrops
linen   #F3F0EB   the one tint: announcement bar, quiet fills
ink     #1F1B17   text; the footer ground
roast   #6B4A2E   the accent: primary fill, links, "Yego.", active states, focus ring
cherry  #9D3B2E   destructive only — never brand
```

Measured in-browser, 2026-09-14:

```text
ink on paper             16.40:1
roast on paper            7.61:1
white on roast            7.94:1
muted-foreground/paper    5.06:1
paper on ink (footer)    16.40:1
muted on ink (footer)     8.99:1
rule on paper             1.83:1   non-text hairline; the contour strokes
```

Three surfaces: `mist` (paper, the page), `wash` (linen — the
announcement bar and image backdrops, never a page section), `soil`
(ink — the footer and the film hero, nowhere else). `ochre` is deleted.
`src/content/screens.test.ts` asserts the allowlist.

## 105.4 Type, shape, motion

DM Sans throughout. Headings at weight 600; `display-xl` caps at 5rem
and is the hero only; `display-l` is every page title and homepage
section heading; `h1` is a detail title (product, order, policy). The
`.label` register is 0.8125rem, weight 500, **sentence case** — no
uppercase, no tracking anywhere. `.type-display` and `.type-utility` are
gone. Manual `font-variation-settings` are gone; the browser handles
optical size.

One radius, 6px. Borders are `border-border`; hover and active are
`border-foreground`. The choice-chip recipe lives in
`src/components/ui/control.ts` and every picker uses it.

The hero's rise-in is two stages (words, then actions). `link-sweep` is
reserved for the primary nav, the account nav and the footer; inline
links are a plain underline.

## 105.5 Structure

`Section` (`src/components/ui/section.tsx`) is the one container: `page`
(6xl) or `prose`. `PageHeader` is the one title recipe, with the
breadcrumb markup the product page had. Contour rule at most twice per
page; one Yego line per customer question answered (shipping beside the
prices, cancellation beside the plans).

Homepage: six sections on one ground. `SignatureCoffees` is removed — it
showed the same three coffees the discovery cards had just shown, at
the same prices — and `FinalCta` is removed because it repeated the
hero's buttons a third time. The shipping Yego line moved from the
closing CTA to sit under the prices; the cancellation Yego line sits
beside the plans. The plan rows are links that look like links
(`PlanList`): arrow, linen hover fill, roast title.

Footer columns are Shop / About / Help. The cart is not listed; it is a
header icon on every page.

## 105.6 Copy

§90's copy is unchanged except one casing fix: the about page's
statement headline is now "Yego means yes." rather than all caps — the
words are the same, and an all-caps display heading was the one loud
element left. A copy review against the quieter page is a follow-up
for the owners; the headline fragments ("Come have one with us.",
"Talk to a human.", "Never run out of good coffee.") are §90's and were
left alone.

## 105.7 Scrolling and moving between pages

In-page anchors glide (`scroll-behavior: smooth` on `<html>`, with
`scroll-padding-top` for the sticky header); `data-scroll-behavior`
asks Next to suspend that on route changes so a new page opens at its
top rather than gliding up from wherever the last one was scrolled.

Moving between pages is the hero's gesture, once: `src/app/template.tsx`
wraps every route in a React `ViewTransition` whose exit fades the old
page in 120ms and whose enter rises the new one the same half-line the
headline rises on load (`::view-transition-*` rules in globals.css).
No slides and no direction — the navigation is flat, so left and right
would encode nothing true. The browser's whole-document crossfade is
switched off so the chrome holds still. Reduced motion zeroes it.


# 106. Relaxed Roastery (supersedes §105.2 accent, §105.3 primary, §105.4 weight and radius)

Implemented 2026-10-09. The owners asked for a calmer, more grown-up
site, with queencitycollectivecoffee.com as the reference for colour,
boldness, corners and restraint. Recorded so it is not re-litigated.

## 106.1 What the reference actually differs on

Read from QCC's live theme: page `#FBFAF9` (Yego's paper is already
`#FBFAF8`), headings at weight 500, black buttons, 5px button corners
and 2px everywhere else, and near-black bands in the page body. Yego
already had one sans and no uppercase. So this is four moves, not a
redesign. QCC's uppercase section headings are **not** adopted.

## 106.2 Owner decisions

| Question | Answer |
|---|---|
| Primary | Ink. Buttons and active states are ink on paper; roast stays the single accent for links, "Yego." and the focus ring. |
| Type | DM Sans stays. Headings 600 → 500; `display-xl` caps at 4.5rem, `display-l` at 2.75rem. |
| Radius | Two, by role: `--radius-control` 4px (buttons, chips, squares, rows), `--radius-sm` 2px (images, cards, panels, inputs, the quiz answer card). `rounded-md/lg/xl` are banned. |
| Dark bands | None. Paper everywhere; soil stays footer and film hero only. The full-height video hero stays; the owners are sourcing a new video. |
| Bag photos | Editorial only, never a product image. Visible bag names are acceptable; alt text never names a coffee the store does not sell. |
| Stock images | `cup.jpg` and `roast.jpg` were not Yego's own and are gone. |

## 106.3 Photography

Source: the owners' `Docs/Images` folder. Each chosen photo was
processed once to a 2400px long edge, JPEG q80, with all metadata
stripped. They're catalogued in `src/content/images.ts` and guarded by
`images.test.ts`, which checks that each file exists, that its alt is
non-empty, and that no alt names an unsold coffee.

The bags in these photos are labelled Isuku, Malayika, Ukuri, Zuba,
Hobe and Heritage. The store sells Medium, Dark and Gatare (§103.1),
and none of those bag names is a SKU.

| Slot | Image |
|---|---|
| Home about, /about lead | `founders.jpg` |
| /about roastery set (new) | `roaster-loring.jpg`, `roaster-beans.jpg`, `agaseke-basket.jpg` |
| Home finder | `bags-on-burlap.jpg` |
| Home subscriptions (new) | `bags-trio.jpg` |
| Home café, /cafe | `cafe-counter.jpg` |
| Quiz | `bag-filling.jpg` |
| Contact | `roaster-portrait.jpg` |
| Shop header (new), OG image | `bags-lineup.jpg` |

The café shot with the menu board was dropped. It is the same frame as
the founders photograph, so /cafe would have repeated /about.

Held in reserve and not committed: the second roaster-pour shot, the
two near-duplicate burlap flat-lays, and the single-bag studio shots.


# 107. Minimal pass — cutting what repeats

Implemented 2026-10-09, after §106. The aim was a more minimal site,
with less that reads as generated. The test for every element was
whether it says something the reader has not just been told. Each cut
below failed that test.

| Cut | Why |
|---|---|
| Hero trust row ("Family owned", "Roasted in Somerville", "Ships across the US") and the "Our story" scroll cue | The about section says all three one scroll later. The hero is now a headline, one sentence and two actions. |
| Home about fact rail (Origin / Roastery / Ownership) and its contour | It restated the paragraphs beside it as labels. /about keeps the facts list. The home page now uses the contour once, on the café. |
| The fourth discovery card ("Surprise Me", an outlined box with a search icon) | The finder section directly below opens the quiz with a photograph. The lineup is three cards for three coffees. |
| Roast label under a product whose name already says it | "Dark Roast" over "Dark". `roastNote()` in `facets.ts` prints the roast only when the title does not carry it, so "5 lb Bag" still shows "Dark, Medium, Light". |
| "Choose options" button on every product card | The whole card already links to the product. A grid of identical outlined buttons was template chrome. "Sold out" moves into the meta line. |
| Middle-dot meta strings (`A · B · C`) | Customer-facing joins are commas. |
| /subscriptions benefits label row, "What you get" list and the pasted cancellation policy | Shipping and cancellation are each answered once with a Yego line beside the plans, and each links to the full policy. The benefits became one plain lede sentence. |
| Footer contour sign-off ("Somerville, Massachusetts") | It repeated the address printed directly beneath it. |

Kept deliberately: the plan-row arrows (§105.5), the Yego lines (one per
customer question), the full-height film hero, and both hero actions.


# 108. Starbucks direction and client feedback (supersedes §106 shape and weight, §105/§107 on the hero, and "wash is never a section")

Implemented 2026-10-23. The owners asked for the site to move like
shop.starbucks.com, keeping the palette exactly as it was, with one
departure: the homepage opens on a full-screen carousel of their own
photographs. The same pass worked through the client's feedback list
("Ze comments", 2026-10-19).

## 108.1 Owner decisions

| Topic | Decision |
|---|---|
| Shape | Buttons and chips are pills (`rounded-pill`). Photographs, cards and the gallery use 16px (`rounded-card`). Text fields use 8px (`rounded-field`). `rounded-sm` and `rounded-control` are retired. |
| Type | DM Sans stays. Headings are 700 with −0.02em tracking. The lede is a bold grey second voice. Body text is tracked −0.01em. |
| Ground | The page is white. Paper stays in the palette as a tint. |
| Bands | Linen runs full-bleed in two places: the product page's opening band and the homepage subscriptions banner. Soil stays on the hero and the footer. |
| Width | `max-w-page` (76rem), with a 16–40px gutter. |
| Nav | Bold and sentence case: Shop, Subscriptions, Our story, Café. Uppercase stays banned. |
| Hero | Three slides from the owners' photographs (`IMAGES.hero*`). Each slide has one headline, one sentence and one action. They autoplay every 6.5s with a crossfade and a slow settle. Autoplay pauses on hover, focus or a hidden tab, there is a visible pause control, and it holds still under reduced motion. The video is deleted. |

## 108.2 Client feedback

| Feedback | What changed |
|---|---|
| Subscriptions: once a month, twice a month | `formatCadence()` labels MONTH×1 as "Once a month" and WEEK×2 as "Twice a month, every 2 weeks", keeping the true interval visible. The owners set the plans themselves in Shopify. |
| Landing page video to be changed | Replaced by the carousel. |
| Find your coffee page to be removed | `/quiz`, `src/components/quiz` and `src/lib/quiz` are deleted. `/quiz` redirects 308 to `/shop`. |
| Café page to be improved | Rebuilt as a centred header, a wide photograph and feature rows. Hours and the "What we pour" menu render from `CAFE.hours` and `CAFE.menu` once the owners supply them. |
| "How do you take your coffee", "Not sure where to start", "Never run out of good coffee" | All three home sections are removed. `/subscriptions` is retitled "Coffee subscriptions". |
| Shipping $7 | Nothing is hardcoded. The owners change the Shopify rate and the shipping policy text, and the Yego line asks "Do you offer free shipping?" (§109: "Yego." answers it, so the question must be yes/no). |
| Subscription policy | A draft is in `docs/subscription-policy.md` for the owners to publish in Shopify. The PDP links it from the delivery line. |

## 108.3 Homepage order

Hero → statement → coffee lineup → about row → café row → subscriptions banner.

## 108.4 Linen retired (2026-10-23, owner feedback)

The owners judged the linen band on the product page, and linen
generally, to read as generated. Linen has been removed from the
palette, which now has five values: paper, white, ink, roast and
cherry. The `wash` surface is deleted too. Every page, the
announcement bar and every panel now sit on paper (#fbfaf8). Product
image tiles are white. `muted` is a 4% ink tint on white, used only for
loading fills and hover rows. This supersedes the two bands described
in §108.1.

## 108.5 Starbucks parity pass (2026-10-23)

Built from the measurements in `docs/starbucks-parity.md`, which holds every number.

- **Type:**
  - Listing titles 48px, PDP title 40px, feature rows 32px.
  - Section headings over a grid 24px; card titles 20px at weight 600.
  - Ledes 18px (16px on a phone) at regular weight.
  - Card prices 14px bold; PDP price 18px bold. Buttons and nav 15px at weight 600.
  - Body line height 1.5. Running text is ink at 84%; headings are solid ink.
- **Layout:**
  - Content is 1360px wide with a 20–40px gutter. The header is 96px plus a 2px rule.
  - Listing pages open 76px below the header, with 16px between the title and the lede.
  - Section heading to grid is 60px. The grid is 1, 2 or 4 columns with 32px gaps.
- **Card:** a 316×373 tile with 8px corners (`rounded-tile`). On hover the photo zooms to 1.2 over 500ms and the title takes the accent.
- **PDP:**
  - A 780px media column with a 664px frame, an 88px gap and a 436px decision column.
  - Quantity (100×48) and Add to cart (48px) sit on one row.
- **Motion:**
  - The route View Transition is removed (`template.tsx` and the canary types are deleted).
  - New scroll reveal: `data-reveal` elements play a 20px rise and fade over 600ms on `cubic-bezier(0,0,.3,1)`, staggered 75ms per `--reveal-order`, once their top reaches 92% of the viewport. Elements scrolled past are revealed too.
  - It uses the Web Animations API, because adding an attribute broke hydration on streamed segments.
  - A boot script hides elements only once JavaScript is present, with a 2s fallback. Reduced motion skips the reveal entirely.
- **Checked at 1440:** card 316×373, section heading y437 against Starbucks' 432, cards y525 against 521, card title y914 against 910. PDP gallery 664×699 against 664×700, title at x908. At 375, a single 335px column with a 20px gutter.

## 108.6 Smoothness pass (2026-10-23, owner feedback)

- **PDP gallery fits one screen.** The photo and its thumbnails never run past the viewport. `.pdp-gallery` sizes the 19:20 photo from the height left after the chrome and a fixed 72px thumbnail strip, capped at 664px with a 15rem floor. Checked:
  - 1440×900: 202→870px
  - 1280×680: 195→643px
  - 768×1024: 160→943px
  - 375×812: 181→618px
- **Momentum scrolling.** `lenis@1.3.11` drives wheel and trackpad input (1.1s, ease-out cubic). The page keeps its native scroll, so sticky positioning, ChromeScroll and the reveal are unchanged.
  - Touch keeps the device's own scrolling.
  - Off under reduced motion.
  - Wheel input is ignored while a dialog sets `body { overflow: hidden }`.
  - In-page anchors glide to 96px below the top.
- **Transitions:**
  - Page changes crossfade (160ms out, 280ms in), opacity only, so the scroll reveal still provides the movement. This reverses the removal in §108.5 at the owners' request.
  - The cart drawer slides in from the right; the search panel and mobile menu drop in 8px; backdrops and the image viewer fade.
  - Every link, button and field eases colour, fill and border changes over 200ms by default.

## 108.7 Faster motion (2026-10-23, owner feedback)

The owners found scrolling slow and the site heavy, so every timing was shortened:

| What | Before | Now |
|---|---|---|
| Lenis scroll | fixed 1.1s glide | `lerp: 0.18`, `wheelMultiplier: 1.1`. Answers immediately and settles in about 0.3s. |
| Scroll reveal | 600ms, 75ms stagger, 20px rise | 420ms, 50ms stagger, 12px rise |
| Page crossfade | 160ms out, 280ms in | 90ms out, 160ms in, no delay |
| Panels | fade 220ms, slide 380ms, drop 260ms | fade 140ms, slide 240ms, drop 160ms |
| Control states | 200ms | 140–150ms. The nav underline is 200ms. |
| Card photo zoom | 500ms | 350ms |

The Starbucks-measured *sizes* in §108.5 are unchanged. Only motion now departs from their timings.

## 108.8 85% column, and a tighter product page (2026-10-23, owner feedback)

- **Width.** `--container-page` is `min(85vw, 85rem)`, so every column is 85% of the screen and never wider than 1360px. The header and footer now sit inside it too, so the logo lines up with the headings and the grid below it. Checked:
  - 1224px at 1440, logo at x108
  - 870px at 1024
  - 319px at 375, no horizontal scroll

  The mobile menu panel stays full width, and its links follow the column.
- **PDP gap.** The photo column was a fixed 780px holding a narrower photo, plus an 88px gutter, which left about 200px of empty space. Now:
  - The photo column is `auto` and takes the gallery's own definite width: `min(664px, 46vw, fit-to-height)`.
  - The details column is capped at 32rem.
  - The pair is centred with a single 64px gap.
  - Checked at 1440: photo 555px, 64px gap, details 512px. At 1024 the pair fills the 870px column exactly.

---

# 109. Website review fixes (2026-10-23, review feedback)

A review of the live site found Shopify changes only partly reflected. Decisions:

- **Shipping is $7 a delivery, free on orders over $40.** This supersedes §108's "flat $7, no free tier". The figure lives only in Shopify's shipping policy, which `getReassurances` quotes word for word. The $8 the review saw was the old policy text, not code.
- **The subscription list is the `subscriptions` collection, as published.** `HOME.subscription.featuredHandles` and `SUBSCRIPTION_PRODUCT_FOR_COFFEE` are gone. Archiving a product in Shopify removes it from the site. Plans sort by bag count when every plan states one.
- **Roaster's Choice is subscription only.** `requiresSellingPlan` hides "One time" on the product page, and the monthly plan is preselected. Plans are ordered by interval (`byLongestInterval`), never by name.
- **The fortnightly plan is "Every 2 weeks"**, not "twice a month". It bills every 2 weeks: 26 deliveries a year, not 24.
- **Bags per delivery come from the `custom.bags_per_delivery` metafield**, the first metafield this storefront reads. The per-bag price and "Save $X each delivery" are arithmetic on Shopify's prices. The saving is measured against the one-bag plan, never a fixed percentage. With no metafield, neither is shown.
- **Plans are shop tiles** (`SubscriptionTile`), on the same geometry as the coffee shelf. The face is the bags in a delivery, drawn as line bags at one size. Cadences are stated once under the grid.
- **Production must name its domain.** `parseCore` fails a Vercel production build whose `NEXT_PUBLIC_SITE_URL` is localhost.
- **Link previews and Product JSON-LD use a JPEG rendition** of the featured image (`shareImage`), because store photographs uploaded as HEIC do not render for crawlers.


---

# 110. Two subscription types (2026-10-26, owner content update)

The owners added a "Subscription type:" paragraph to each subscription product's description in Shopify. There are two types: **Regular** (the customer chooses one coffee) and **Roaster's Choice** (the roasters choose). The review note `yego-nextjs-ui-content-update.md` asked for Starbucks-style structure to show the difference. This section supersedes §109 on the subscription list being one grid.

- **Presentation only.** No handle, variant, selling plan, price or cart payload changed. The type is derived by `getSubscriptionType` (`src/lib/catalog/subscription-type.ts`). It reads the owners' paragraph first, then falls back to the handle.
- **The Drops are Roaster's Choice** (owner decision). Monthly Drop and Bi-Monthly Drop have no type paragraph, and their curated, rotating selection is the roasters' choice. No copy is written for them.
- **/subscriptions** opens with `SubscriptionChooser`: two cards, each with the owners' sentence, the cadences Shopify offers, the lowest price, and a link to the matching shelf. The faces are photographs of the coffees for Regular and the line-drawn bags for Roaster's Choice. Each shelf then sits under a contour naming it. The homepage closes on the same chooser. Hero slide 2 and the announcement bar link to `/subscriptions#choose`.
- **Regular coffees are one tile each.** Every Regular coffee is two Shopify products, monthly and bi-monthly, and `groupPlans` folds them together. The product page lists the other product's schedule as a row that links across (`SiblingSchedule`). Nothing is added to the cart from that row.
- **The product page:**
  - The breadcrumb names the type.
  - The owners' sentence sits under the price and is removed from Details (`splitSubscriptionType`).
  - Roaster's Choice shows no roast line: its `medium` tag was wrong for a coffee the roasters pick.
  - The delivery line reads "Renews automatically: delivered and charged {cadence} until you cancel. Skip, change or cancel from your account before your next order." The owners need to confirm it against the published policy.
- **Bags per delivery** fall back to the handle (`bagCountFromHandle`) while the `custom.bags_per_delivery` metafield is unreadable through the Storefront API. The metafield returned null on every product on 2026-10-26, so its definition needs Storefront access.
- **Revalidation.** `POST /api/shopify/webhook` verifies Shopify's HMAC with `SHOPIFY_WEBHOOK_SECRET` and calls `revalidateTag(…, "max")` for product and collection topics. The new paragraphs had been held back by stale-while-revalidate entries. The webhook still has to be registered in Shopify admin.
- **Deliberately not matched from the note:**
  - Uppercase or tracked nav.
  - A cream surface (linen stays retired, §108.4).
  - Accent-filled buttons (ink stays, §106).
  - "Curated for you / Your favorites" eyebrows.
  - A hardcoded "Free shipping over $40" badge. Shipping is quoted from policy (§109).
- **Open with the owners:**
  - The Shopify copy says "twice a month", but the plans bill every 2 weeks (§109).
  - Roaster's Choice One Bag costs $22 against a $17 Regular bag, while its description promises "a better price per bag".
  - The 5 lb Bag photograph is HEIC and does not render in its tile.

---

# 111. Product photography and customer self-service (2026-11-10, owner request)

Supersedes §104.6 on subscriptions, and §106.4 / `images.ts` on the bag photographs being editorial only.

## 111.1 Owner decisions

- **The bag labels are the store's coffees.** Ukuri = Medium Roast, Heritage = Dark Roast, Hobe = Gatare Anaerobic Process (`light-roast`), and the large kraft bag = the 5 lb Bag. The owners confirmed this from the studio set in `Docs/Yego`, 104 frames.
- **The studio photos lead.** They come first on tiles and galleries, and Shopify's photos follow them. Shopify's set was the same three HEIC phone shots on almost every product, so Medium and Dark looked identical.
- **All subscription controls, with cancel confirmed first.**
- **Customer Account URL:** `https://shopify.com/55913808064/account`. The owners will add the client id.

## 111.2 Photography

- **Files:** 23 frames in `public/brand/products/`, re-encoded from the originals (2400px long edge, q82, metadata stripped, 8.4 MB in total).
- **Coffee photos:** `src/content/product-photos.ts` holds the per-coffee sets. Alt text names the product, never the label. The 5 lb Bag is shown in its Medium-labelled kraft bag, since that bag is sold in Medium and Dark.
- **Lineup photos:** the lineup frames are in `IMAGES` (`bagsThreeRoasts`, `bagsThreeRoastsClose`, `bagsThreeRoastsPlant`, `bagsWhiteAndKraft`).
- **Where they are applied:** `withBrandPhotos` (`src/lib/catalog/product-photos.ts`) runs once in `storefront.ts`, on products, collections and search, and `withCartLinePhoto` runs in `cart.ts`. Each one does three things:
  - sets the featured image to the coffee's lead photo
  - puts the studio set first in the gallery
  - drops the HEIC duplicates; any non-HEIC Shopify photo still follows the studio set
- **No price, title or cart payload changes.**
- **Covered surfaces:** Medium, Dark, Gatare, the 5 lb Bag, and their Regular subscription siblings.
- **Not covered:** Roaster's Choice and the Drops keep §110's photos, because the roasters choose that coffee.
- **Editorial uses:**
  - The default Open Graph image is the three-coffee lineup.
  - The empty states for account orders and subscriptions use the lineup frames.
  - The Regular chooser card now shows each coffee's own bag, by way of the plans.

## 111.3 §104.6 was wrong about subscriptions

The Storefront API reports every subscription plan group with `appName: "Seal Subscriptions"`. That makes them native selling plans, and so native subscription contracts. The Customer Account API reads them and can change them. Built:

- **`/account/subscriptions`:** each contract shows its status, cadence, next delivery, a failed-payment notice and the coffee's photo, and links to its own page.
- **`/account/subscriptions/[id]`:**
  - The id is checked as a `SubscriptionContract` gid, then read through `customer`, which is token-scoped. A missing or foreign id returns 404.
  - The page shows lines, shipping, the upcoming deliveries and controls.
- **Controls** (`SubscriptionControls` with server actions in `app/account/actions.ts`): pause (`subscriptionContractPause`), resume (`subscriptionContractActivate`), skip and restore each upcoming delivery (`subscriptionBillingCycleSkip/Unskip`, selector `{ index }`), and cancel (`subscriptionContractCancel`, inline confirmation).
  - The controls follow §11.7: no optimistic UI, and success is reported only when Shopify returns the changed record.
  - The mapper derives which controls appear from the contract's status: ACTIVE → pause, skip, cancel; PAUSED or FAILED → resume, cancel; anything else → none.
- **What the API cannot change** — the coffee, the frequency, the address — links to Shopify's hosted account, where Seal's own screens are (§11.6).
- **The overview** now leads with the next delivery that has not been skipped.

## 111.4 Two bugs found before any live request

1. **Wrong base for the API.** `client.ts` built the GraphQL endpoint on the authentication base. The two live on different paths: `/authentication/{id}/oauth/*` for sign-in and `/{id}/account/customer/api/{v}/graphql` for the API. `env.ts` now derives both, plus the hosted account URL, from the shop id, and accepts either URL form. Covered by `env.test.ts`.
2. **`intervalCount` is a `Count` object** (`{ count }`) in this API, not an Int. The old subscriptions query would have failed validation. The query now selects `count`, and the mapper accepts either shape.

## 111.5 Orders

- The detail page shows cancellation (date and reason, humanised), a Refunded row, returns with Shopify's status, a status line and a help email.
- The list is cursor-paginated, 20 at a time, with "Older orders".
- Status wording moved to `src/lib/customer/format.ts`:
  - no fulfilment shows "Unfulfilled"
  - a SUCCESS fulfilment shows "Fulfilled"
  - a cancelled order shows "Cancelled"
  - everything else is humanised, never renamed
- **Not built:**
  - `orderRequestReturn`. It exists, but its payload and the owners' return policy were not checked.
  - Reorder. The API has no reorder field, and order lines carry no product handle.

## 111.6 First hour with credentials

Every field and mutation follows shopify.dev (API 2026-07/10). None has been executed yet. After §104.7's steps 1–5:

1. In Admin → Headless → Customer Account API, enable subscription contracts read and write. Set `SHOPIFY_CUSTOMER_ACCOUNT_CLIENT_ID`.
2. `/account/subscriptions`: confirm contracts appear for a known subscriber. If the list is empty, Seal may own contracts this API cannot see. Fall back to the portal link and record it here.
3. On a test contract: skip → restore → pause → resume → cancel. Check each in Seal's admin.
4. Confirm that `upcomingBillingCycles` returns future cycles (the skip list depends on it).

# 112. Seal is the source of truth for subscriptions (2026-11-26, owner request)

Supersedes §111.3's "controls call Shopify's contract mutations directly".

- **Why:** a subscription open in Seal showed as Cancelled on the site. Seal runs the subscriptions and keeps its own record; Shopify's contract status can disagree with it, and changes written straight to Shopify were not reliably picked up by Seal.
- **Reads:** `src/lib/customer/subscriptions.ts` → `src/lib/seal/subscriptions.ts`. Seal's list is searched by the signed-in email, each candidate is read in full, and only records whose `customer_id` equals the session's Shopify customer id are kept. Records map into the same `SubscriptionContract` view model, keyed by the Shopify contract gid, so page URLs did not change.
- **Writes:** pause/resume/cancel via `PUT /subscription`, skip/restore via `PUT /subscription-billing-attempt` with Seal's attempt id. Each is confirmed by re-reading Seal. No Shopify fallback for writes.
- **Live facts (2026-11-26):** contract and customer ids only on `GET /subscription?id=`, as numeric strings; prices as strings; an upcoming attempt has `status: ""`; intervals in use: 1/2 month, 1/2/6 week, 60 day.
- **History:** ended subscriptions sit under "Past subscriptions", so an old cancelled contract never reads as the current one.
- **Tests:** mocked Seal in `src/test/seal-fixtures.ts`; `pnpm seal:smoke` checks live shapes, read-only.
- **Still to verify live:** one pass of pause → resume → skip → restore → cancel on a test subscription paid with the owners' card, checked against Seal's admin.


# 113. Homepage and coffee shelf refinement (2026-11-30)

Updates §108's homepage sequence, catalogue tile proportions, and use of scroll reveals.

- Put subscriptions immediately after the hero, followed by the coffee shelf. Fold the separate statement into the shelf introduction. Keep the shipping answer beside the shelf. Bring the filters and first row closer to the title on shop category pages.
- Use 3:4 product tiles to match the studio portraits, with the clearest bag faces leading each studio set.
- Give the founders' portrait the largest editorial slot below the hero. Introduce the founders by name and link to the full About text. Give the café a compact address and directions section.
- Use the full photo-led chooser for Regular and Roaster's Choice on the homepage and subscriptions page. Show Shopify-derived cadences and starting prices, link each option to its shelf, and keep the cancellation answer nearby.
- Display homepage copy, page headings, and the standard product shelf in place. The hero, panel transitions, and scroll reveals on other features continue to use the existing motion system.
