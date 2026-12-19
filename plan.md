# Development Plan: B2B Local Creator & Cafe Marketing Platform (Prototype)

## 1. Overview
- **Product:** A specialized B2B marketing platform connecting verified local content creators (Instagram influencers/reels creators) with local cafes and boutiques in Bhubaneswar, India, for targeted Instagram ad content.
- **Prototype Goal:** Deliver a professional-looking, high-conversion public portfolio & booking site coupled with a private admin dashboard. It facilitates manual offline/assisted booking for 4-5 initial creator friends and local cafes, while keeping the data architecture completely open for seamless expansion into a self-serve multi-tenant marketplace.
- **Explicitly Out of Scope for Prototype:** 
  - Self-serve creator or business login portals (creators and businesses are managed solely through the admin dashboard).
  - Automated payment gateways (Razorpay/Stripe webhooks) — orders use manual invoice generation, WhatsApp/manual confirmation, and offline bank transfer / UPI tracking.
  - Website building / hosting services.
  - Real-time chat messaging (replaced by direct WhatsApp integration/buttons).

---

## 2. Assumptions
- **User Verification:** The solo developer/admin will personally vet all onboarding requests from local cafes and creators.
- **Traffic Scale:** Low-to-moderate traffic (local Bhubaneswar market, hundreds of visits/week), easily handled by MongoDB Atlas free/shared tier and Vercel/Node deployments.
- **Currency:** All monetary values are strictly handled in Indian Rupees (INR) and stored as integer paise to prevent floating-point rounding errors.
- **Authentication:** Single admin account provisioned via Better Auth email/password during setup; subsequent sign-ups are permanently disabled.
- **Content Delivery:** Instagram reels are embedded directly using Instagram's official embed markup or oEmbed API. Creator portfolio media (avatars, portfolio thumbnails) are stored on Cloudinary.

---

## 3. Pages and Features

### Public Pages
1. **Landing Page (`/`)**
   - **Features:** High-impact hero section highlighting local micro-influencer power for Bhubaneswar cafes/boutiques, value proposition, featured creator grid, package comparison matrix (Basic, Pro), social proof/testimonials from early cafe partners, and prominent "Book Creator" / "Explore Creators" CTAs.
   - **Fields/Data:** Static marketing copy, dynamic list of featured active creators fetched from the database.
2. **Creator Directory (`/creators`)**
   - **Features:** Browse all available creator profiles with filters for niche (cafe, boutique, lifestyle), follower count range, starting price, and neighborhood.
   - **Fields/Data:** Grid of creator cards showing avatar, Instagram handle, category tags, follower count, engagement rate indicator, starting rate (in ₹), and "View Profile" button.
3. **Creator Profile Detail (`/creators/[slug]`)**
   - **Features:** Detailed view of a creator's portfolio. Showcases bio, niche, audience demographics ( Bhubaneswar local %), embedded Instagram reels samples, pricing packages offered, and an embedded "Book This Creator" booking form modal/page.
   - **Fields/Data:** Full bio, Instagram handle, follower count, rating/reviews count, array of Cloudinary portfolio images, array of Instagram reel embed URLs, package options, booking inquiry trigger.
4. **Packages / Pricing Page (`/pricing`)**
   - **Features:** Clear breakdown of Basic (1 reel) and Pro (2-3 reels, stories, 30-day reuse rights) packages, pricing in INR, excluded items (website building), and clear booking initiation.
   - **Fields/Data:** Package tiers, descriptions, feature checklists, transparent pricing in INR.
5. **Booking Request Flow (`/book/[creatorSlug]` or modal)**
   - **Features:** Simple multi-step or single-page booking form for businesses. Collects Business Name, Contact Person, WhatsApp/Phone Number, Instagram handle, selected Package, preferred dates, and notes.
   - **Validation:** Zod schema validating phone numbers (Indian format), required business details, valid package selection. On submission, creates an `Order` record with status `new` and redirects to a success/confirmation view with next steps (WhatsApp redirect).

### Admin Panel (`/admin/*`)
1. **Admin Login (`/admin/login`)**
   - **Features:** Secure email/password login restricted to the single seeded admin account. Registrations disabled via configuration.
2. **Admin Dashboard (`/admin`)**
   - **Features:** High-level metrics: total orders, revenue pipeline (in paise/INR), active creators count, pending booking requests requiring manual outreach.
3. **Order Management (`/admin/orders`)**
   - **Features:** Datatable of all bookings with filter by status (`new`, `confirmed`, `paid`, `draft`, `approved`, `live`, `settled`, `cancelled`). Action buttons to transition status, update payment status, assign creator, and view status history logs.
4. **Creator Management (`/admin/creators`)**
   - **Features:** CRUD interface for creator profiles. Add new creator friends, edit bio, set rates, upload portfolio photos/reels links, toggle active status. Optional `userId` field (null initially, sparse index).
5. **Business / Client Directory (`/admin/businesses`)**
   - **Features:** Directory of cafes and boutiques that have booked or inquired. Captures contact details for manual CRM tracking.

---

## 4. Data Model (MongoDB / Mongoose)

### Collections, Fields, Types, Indexes, and Relationships

1. **`Admin` (Better Auth User / Credentials)**
   - `_id`: ObjectId
   - `email`: String (unique, lowercase, required)
   - `passwordHash`: String (required, managed by Better Auth)
   - `createdAt`: Date
   - **Indexes:** `{ email: 1 }` (Unique)

2. **`Creator`**
   - `_id`: ObjectId
   - `name`: String (required)
   - `slug`: String (required, unique) - e.g., `priya-bhubaneswar`
   - `instagramHandle`: String (required)
   - `niche`: String[] (e.g., `['cafe', 'food', 'lifestyle']`)
   - `followerCount`: Number (required)
   - `engagementRate`: Number (optional)
   - `startingPricePaise`: Number (required, stored in paise)
   - `bio`: String
   - `avatarUrl`: String (Cloudinary)
   - `portfolioImages`: String[] (Cloudinary URLs)
   - `instagramReelUrls`: String[] (Embed/Post URLs)
   - `isActive`: Boolean (default: `true`)
   - `userId`: ObjectId (Ref: `User`, sparse, unique, default: `null` for prototype phase)
   - `createdAt`: Date, `updatedAt`: Date
   - **Indexes:** `{ slug: 1 }` (Unique), `{ userId: 1 }` (Sparse, Unique), `{ isActive: 1, startingPricePaise: 1 }`

3. **`Business`**
   - `_id`: ObjectId
   - `businessName`: String (required)
   - `contactName`: String (required)
   - `phone`: String (required)
   - `instagramHandle`: String
   - `city`: String (default: `"Bhubaneswar"`)
   - `userId`: ObjectId (Ref: `User`, sparse, unique, default: `null` for prototype phase)
   - `createdAt`: Date, `updatedAt`: Date
   - **Indexes:** `{ phone: 1 }`, `{ userId: 1 }` (Sparse, Unique)

4. **`Order`**
   - `_id`: ObjectId
   - `orderNumber`: String (unique, human-readable, e.g., `ORD-2026-0001`)
   - `creatorId`: ObjectId (Ref: `Creator`, required)
   - `businessId`: ObjectId (Ref: `Business`, required)
   - `packageSnapshot`: Object (required)
     - `name`: String (e.g., `"Basic"`, `"Pro"`)
     - `deliverables`: String[]
     - `pricePaise`: Number (locked price snapshot)
   - `status`: String (Enum: `new`, `confirmed`, `paid`, `draft`, `approved`, `live`, `settled`, `cancelled`)
   - `statusHistory`: Array of Objects
     - `status`: String
     - `timestamp`: Date
     - `notes`: String
     - `updatedBy`: String (Admin email or system)
   - `notes`: String (Admin/client notes)
   - `createdAt`: Date, `updatedAt`: Date
   - **Indexes:** `{ orderNumber: 1 }` (Unique), `{ creatorId: 1 }`, `{ businessId: 1 }`, `{ status: 1 }`

---

## 5. Order Lifecycle

### Status Transition Table
| Current Status | Allowed Next Statuses | Authorized Actor | Trigger / Description |
|---|---|---|---|
| `new` | `confirmed`, `cancelled` | Admin | Booking inquiry reviewed; manual contact established. |
| `confirmed` | `paid`, `cancelled` | Admin | Invoice sent; advance/full payment received via UPI/bank transfer. |
| `paid` | `draft`, `cancelled` | Admin | Creator briefed; draft content submitted for review. |
| `draft` | `approved`, `draft`, `cancelled` | Admin | Content shared with cafe owner; revisions or approval obtained. |
| `approved` | `live`, `cancelled` | Admin | Reel published on Instagram by creator; tagged appropriately. |
| `live` | `settled`, `cancelled` | Admin | Campaign completed; creator payout executed manually. |
| `settled` | *None* (Terminal) | - | Completed and archived. |
| `cancelled` | *None* (Terminal) | - | Terminated booking. |

- **Strict Rule:** All status changes must pass through a single centralized service function `updateOrderStatus(orderId, newStatus, notes, adminEmail)`, which validates the transition against allowed paths and appends to `statusHistory`.

---

## 6. Folder Structure
```text
├── app/
│   ├── (public)/
│   │   ├── page.tsx                  # Landing page
│   │   ├── creators/
│   │   │   ├── page.tsx              # Creator directory
│   │   │   └── [slug]/
│   │   │       └── page.tsx          # Creator profile detail & booking trigger
│   │   ├── pricing/
│   │   │   └── page.tsx              # Packages & pricing
│   │   └── book/
│   │       └── [creatorSlug]/
│   │           └── page.tsx          # Booking form
│   ├── admin/
│   │   ├── login/
│   │   │   └── page.tsx              # Admin login
│   │   ├── layout.tsx                # Admin sidebar layout & auth guard
│   │   ├── page.tsx                  # Admin dashboard metrics
│   │   ├── orders/
│   │   │   └── page.tsx              # Order pipeline management
│   │   ├── creators/
│   │   │   └── page.tsx              # Creator CRUD management
│   │   └── businesses/
│   │       └── page.tsx              # Client/Cafe directory
│   ├── api/
│   │   └── auth/
│   │       └── [...all]/
│   │           └── route.ts          # Better Auth route handler
│   ├── layout.tsx                    # Root layout (Tailwind, Fonts)
│   └── globals.css                   # Global styles
├── lib/
│   ├── db.ts                         # Mongoose connection singleton
│   ├── auth.ts                       # Better Auth configuration
│   ├── auth-client.ts                # Better Auth client hooks
│   └── services/
│       ├── creator.service.ts        # Creator business logic
│       ├── business.service.ts       # Business business logic
│       └── order.service.ts          # Order lifecycle & state machine logic
├── proxy.ts                          # Next.js 16 Proxy boundary (formerly middleware.ts)
├── models/
│   ├── Creator.ts                    # Mongoose Creator model
│   ├── Business.ts                   # Mongoose Business model
│   └── Order.ts                      # Mongoose Order model
├── validators/
│   ├── booking.validator.ts          # Zod schemas for booking requests
│   └── creator.validator.ts          # Zod schemas for creator management
├── .env.local                        # Environment variables (git-ignored)
├── package.json
├── tsconfig.json
└── plan.md                           # This development plan
```

---

## 7. Build Phases

### Phase 1: Preparation & Environment Setup (Day 1)
- [ ] Initialize Next.js 16 project with TypeScript and Tailwind CSS.
- [ ] Install dependencies (`mongoose`, `zod`, `better-auth`, `cloudinary`, `lucide-react`).
- [ ] Configure MongoDB Atlas cluster and connection string in `.env.local`.
- [ ] Verify Next.js 16 file conventions (`proxy.ts` setup).
- **Files Created:** `package.json`, `tsconfig.json`, `lib/db.ts`, `proxy.ts`, `.env.local`.
- **Acceptance Criteria:** `npm run dev` starts successfully; Mongoose connects to MongoDB Atlas without errors.
- **Estimate:** 1 day

### Phase 2: Data Layer & Models (Days 2-3)
- [ ] Implement Mongoose schema for `Creator` with slug and sparse `userId` indexes.
- [ ] Implement Mongoose schema for `Business` with phone and sparse `userId` indexes.
- [ ] Implement Mongoose schema for `Order` with snapshot fields and `statusHistory` subdocument array.
- [ ] Create seed script with 4-5 initial creator friend profiles in Bhubaneswar.
- **Files Created:** `models/Creator.ts`, `models/Business.ts`, `models/Order.ts`, `scripts/seed.ts`.
- **Acceptance Criteria:** Seed script successfully populates MongoDB Atlas with test creators and indexes are verified.
- **Estimate:** 2 days

### Phase 3: Services & Validation (Days 4-5)
- [ ] Implement `lib/services/creator.service.ts` for listing, filtering, and fetching single creator details.
- [ ] Implement `lib/services/business.service.ts` for registering and retrieving business entities.
- [ ] Implement `lib/services/order.service.ts` with state machine transition rules (`updateOrderStatus`).
- [ ] Create Zod validation schemas for booking submission and creator profiles.
- **Files Created:** `lib/services/creator.service.ts`, `lib/services/business.service.ts`, `lib/services/order.service.ts`, `validators/booking.validator.ts`, `validators/creator.validator.ts`.
- **Acceptance Criteria:** Unit tests or script checks verify state machine rejects invalid status jumps (e.g., `new` -> `approved`).
- **Estimate:** 2 days

### Phase 4: Public Site & Creator Discovery (Days 6-10)
- [ ] Build root landing page (`/`) with value proposition, featured creators, and package comparison.
- [ ] Build creator directory (`/creators`) with niche/price filters.
- [ ] Build creator profile detail page (`/creators/[slug]`) featuring Instagram embeds and package breakdown.
- [ ] Build pricing page (`/pricing`).
- **Files Created:** `app/(public)/page.tsx`, `app/(public)/creators/page.tsx`, `app/(public)/creators/[slug]/page.tsx`, `app/(public)/pricing/page.tsx`.
- **Acceptance Criteria:** Pages render correctly with responsive Tailwind styling; creator profiles load dynamic data from MongoDB.
- **Estimate:** 5 days

### Phase 5: Booking Form & Flow (Days 11-12)
- [ ] Build booking page/modal (`/book/[creatorSlug]`) with Zod-validated Server Action.
- [ ] Implement business upsert logic (match existing phone/handle or create new).
- [ ] Implement order creation with package snapshot and initial `new` status.
- [ ] Build success/confirmation view with WhatsApp direct chat link for manual coordination.
- **Files Created:** `app/(public)/book/[creatorSlug]/page.tsx`, Server action handlers.
- **Acceptance Criteria:** Submitting the booking form successfully creates a Business record and an Order with status `new` in MongoDB, redirecting to the success state.
- **Estimate:** 2 days

### Phase 6: Admin Panel (Days 13-17)
- [ ] Configure Better Auth email/password authentication in `lib/auth.ts` and API route handler.
- [ ] Build admin login page (`/admin/login`).
- [ ] Implement admin layout with sidebar navigation and authentication middleware/proxy guard.
- [ ] Build admin dashboard summary metrics (`/admin`).
- [ ] Build order pipeline management view (`/admin/orders`) with status transition triggers.
- [ ] Build creator CRUD management view (`/admin/creators`).
- **Files Created:** `lib/auth.ts`, `lib/auth-client.ts`, `app/api/auth/[...all]/route.ts`, `app/admin/login/page.tsx`, `app/admin/layout.tsx`, `app/admin/page.tsx`, `app/admin/orders/page.tsx`, `app/admin/creators/page.tsx`.
- **Acceptance Criteria:** Admin can log in, view order pipeline, advance order statuses, and add/edit creator profiles. Non-admins are blocked.
- **Estimate:** 5 days

### Phase 7: Hardening, Testing & Deployment (Days 18-21)
- [ ] Implement rate limiting and input validation across all Server Actions.
- [ ] Perform comprehensive mobile responsiveness audit across public pages and admin panel.
- [ ] Verify security rules (admin actions verify session; admin registration disabled after initial seed).
- [ ] Deploy production build to a commercial-compatible host (e.g., Railway, Render, or DigitalOcean App Platform).
- [ ] Final end-to-end manual test run in Bhubaneswar staging context.
- **Files Created:** Deployment config files (`railway.json` or `Dockerfile`), test checklist doc.
- **Acceptance Criteria:** Application runs stably in production environment with HTTPS, database connection pooling, and secured admin access.
- **Estimate:** 4 days

---

## 8. Security Checklist
- [ ] **Admin Authorization:** Every admin Server Action explicitly verifies the active Better Auth session and checks admin role/email.
- [ ] **Sign-up Lockdown:** Public registration endpoints for Better Auth are permanently disabled; admin account is seeded directly via script or initial setup script.
- [ ] **Rate Limiting:** Protect booking submission and admin login routes against brute-force attacks.
- [ ] **Input Sanitization:** All incoming request bodies validated using strict Zod schemas before hitting MongoDB/Mongoose.
- [ ] **Public Data Isolation:** Public pages query only safe public creator fields (`name`, `slug`, `niche`, `startingPricePaise`, `portfolioImages`, `instagramReelUrls`), hiding internal IDs, financial notes, and business CRM details.
- [ ] **Secrets Handling:** Database connection strings, Better Auth secrets, and Cloudinary API keys stored exclusively in environment variables (`.env.local` / host secret managers).

---

## 9. Testing

### Unit Testing (Status Rules & Validation)
- Test order state machine transitions (`lib/services/order.service.ts`):
  - Valid progression: `new` -> `confirmed` -> `paid` -> `draft` -> `approved` -> `live` -> `settled`.
  - Invalid regression test: Ensure `new` -> `approved` throws a validation error.
- Test Zod validation schemas for phone number formatting (Indian 10-digit / +91 prefix) and positive integer paise amounts.

### Manual Test Checklist (Including Mobile)
- [ ] **Landing Page:** Responsive layout check on iPhone Safari & Android Chrome (Bhubaneswar local network simulation).
- [ ] **Creator Directory:** Filter creators by niche (cafe vs. boutique) and verify instant card updates.
- [ ] **Booking Flow:** Submit a test booking as a cafe owner; verify form validation catches missing phone numbers.
- [ ] **Admin Pipeline:** Log into `/admin`, locate the test order, advance status from `new` to `confirmed`, and verify history logs update.
- [ ] **Instagram Embeds:** Verify reels render correctly without breaking layout on mobile screens.

---

## 10. Deployment

- **Hosting Provider:** **Railway** or **DigitalOcean App Platform** (selected because Vercel Hobby tier terms prohibit commercial use, whereas Railway/DigitalOcean offer compliant cloud deployment for commercial micro-SaaS prototypes).
- **Environment Variables Required:**
  - `MONGODB_URI`: MongoDB Atlas connection string with read/write credentials.
  - `BETTER_AUTH_SECRET`: Cryptographic secret for session signing.
  - `BETTER_AUTH_URL`: Production application URL.
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Media management credentials.
- **Database Backups:** Automated daily snapshot backups configured in MongoDB Atlas dashboard.
- **Production Launch Checklist:**
  - [ ] SSL certificate active (HTTPS forced).
  - [ ] Environment variables verified in production host dashboard.
  - [ ] Admin seed account created securely.
  - [ ] Initial 4-5 creator profiles and portfolio items loaded.

---

## 11. Future Roadmap

### V2: Creator Panel (`/creator`)
- **Added:** Secure authentication for creators to log in, view their assigned bookings, upload draft reels, track earnings in INR, and manage portfolio items.
- **Prototype Invariant:** The underlying `Creator` model schema retains `userId` (sparse index), allowing existing creator records to be claimed without schema rewrites.

### V3: Business Panel (`/business`)
- **Added:** Business login portal for cafe owners to submit briefs directly, review drafts, approve content, and view past campaigns.
- **Prototype Invariant:** The `Business` model schema retains `userId` (sparse index), allowing manual business profiles to be claimed seamlessly.

### V4: Razorpay Payments & Webhooks
- **Added:** Automated payment gateway integration (Razorpay) for booking deposits and full settlements, replacing manual UPI/bank transfer tracking.
- **Prototype Invariant:** Order pricing continues to be stored in integer paise. The `paid` status transition automates upon receiving verified Razorpay webhook events.

### V5: Open Marketplace
- **Added:** Self-serve onboarding, automated creator matching algorithms, and public ratings/reviews.
- **Prototype Invariant:** All public routes, admin service patterns, and the 7-state order lifecycle remain untouched.

---

## 12. First 10 Tasks (First Working Session)
1. Initialize Next.js 16 project structure with Tailwind CSS and TypeScript (`npx create-next-app@latest .`).
2. Install core dependencies (`mongoose`, `zod`, `better-auth`, `cloudinary`, `lucide-react`).
3. Set up MongoDB Atlas cluster and configure `.env.local` with `MONGODB_URI`.
4. Create database connection singleton (`lib/db.ts`).
5. Create Mongoose schemas for `Creator`, `Business`, and `Order` (`models/*.ts`).
6. Create database seeding script for initial 4-5 Bhubaneswar creator friends (`scripts/seed.ts`).
7. Implement creator service and queries (`lib/services/creator.service.ts`).
8. Create Zod validation schemas for booking and creator forms (`validators/*.ts`).
9. Build root landing page with responsive Tailwind design (`app/(public)/page.tsx`).
10. Build creator directory and detail pages (`app/(public)/creators/page.tsx` & `[slug]/page.tsx`).
