# Development Plan: B2B Local Cafe & Boutique Marketing Agency Platform (Prototype)

## 1. Overview
- **Product:** A professional B2B marketing agency platform in Bhubaneswar, India, connecting local cafes and boutiques with high-impact Instagram reel content. 
- **The Walled Agency Model:** The agency acts as a strict, walled bridge between content creators and cafes. Cafes never meet or learn the identities of creators through the platform; instead, cafes browse standardized packages, sample reel styles, and standout reels of the week/month, then book directly with the agency. The agency manually assigns creators behind the scenes.
- **Prototype Goal:** Deliver a high-conversion agency marketing and booking site coupled with a private admin dashboard to handle bookings, inquiries, and message communications.
- **Explicitly Out of Scope for Prototype:** 
  - Creator login portals or public creator directories (creators remain completely anonymous and managed via admin).
  - Self-serve business login portals.
  - Automated payment gateways (Razorpay/Stripe webhooks) — orders use manual invoice generation, WhatsApp/manual confirmation, and offline bank transfer / UPI tracking.
  - Website building / hosting services.

---

## 2. Assumptions
- **User Verification & Trust:** The solo developer/admin personally manages all agency operations, client communications, and creator assignments.
- **Traffic Scale:** Local Bhubaneswar market (hundreds of visits/week), supported by MongoDB Atlas and Vercel/Node deployments.
- **Currency:** All monetary values are strictly in Indian Rupees (INR) and stored as integer paise to prevent floating-point rounding errors.
- **Authentication:** Single admin account provisioned via Better Auth email/password during setup; subsequent sign-ups are permanently disabled.
- **Content Delivery & Privacy:** Sample reels and "Standout Reels of the Week/Month" are showcased via Instagram embeds to demonstrate agency production quality without disclosing creator personal accounts.

---

## 3. Pages and Features

### Public Pages
1. **Landing Page (`/`)**
   - **Features:** 
     - High-impact hero section highlighting local Instagram reel marketing for Bhubaneswar cafes and boutiques.
     - Value proposition: Turn local foot traffic into viral reels.
     - **Standout Reels Showcase:** Curated section highlighting "Standout Reels of the Week/Month" demonstrating high-performing agency work via Instagram embeds.
     - Package comparison matrix (Basic, Pro, Premium).
     - Social proof / testimonials from early Bhubaneswar cafe partners.
     - **Contact Section:** Simple contact form footer / section allowing cafes to send quick inquiries (Name, Business Name, Phone, Email, Message).
   - **Fields/Data:** Static marketing copy, dynamic or curated standout reel embed links, package tier summaries.
2. **Packages & Pricing Page (`/pricing`)**
   - **Features:** Clear breakdown of agency packages (Basic: 1 reel; Pro: 2-3 reels, stories, 30-day reuse rights) with transparent pricing in INR. Excludes website-building costs.
   - **Fields/Data:** Package tiers, descriptions, feature checklists, pricing in INR.
3. **Booking Request Flow (`/book`)**
   - **Features:** Direct booking form with the agency. Cafes select their desired package, provide business details, preferred dates, and campaign notes. (No creator selection; agency handles assignment privately).
   - **Validation:** Zod schema validating Indian phone numbers, required business details, and package selection. Creates an `Order` with status `new` and redirects to a success confirmation view.

### Admin Panel (`/admin/*`)
1. **Admin Login (`/admin/login`)**
   - **Features:** Secure email/password login restricted to the single seeded agency admin account.
2. **Admin Dashboard (`/admin`)**
   - **Features:** High-level metrics: total orders, revenue pipeline (in paise/INR), pending bookings, and unread contact messages.
3. **Order Management (`/admin/orders`)**
   - **Features:** Datatable of all bookings filtered by status (`new`, `confirmed`, `paid`, `draft`, `approved`, `live`, `settled`, `cancelled`). Action buttons to assign a private creator behind the scenes, advance status, and view status history logs.
4. **Creator & Roster Management (`/admin/creators`)**
   - **Features:** Private CRUD interface for managing the roster of creator friends (names, handles, niches, payout rates). Hidden entirely from public view.
5. **Business / Client Directory (`/admin/businesses`)**
   - **Features:** Directory of cafes and boutiques that have booked or inquired for CRM tracking.
6. **Inquiries / Messages (`/admin/messages`)**
   - **Features:** Inbox for contact messages submitted via the landing page contact form, with status tracking (`unread`, `contacted`, `archived`) and admin notes.

---

## 4. Data Model (MongoDB / Mongoose)

### Collections, Fields, Types, Indexes, and Relationships

1. **`Admin` (Better Auth User / Credentials)**
   - `_id`: ObjectId
   - `email`: String (unique, lowercase, required)
   - `passwordHash`: String (required, managed by Better Auth)
   - `createdAt`: Date
   - **Indexes:** `{ email: 1 }` (Unique)

2. **`Creator` (Private Agency Roster)**
   - `_id`: ObjectId
   - `name`: String (required)
   - `instagramHandle`: String (required - kept strictly private from cafes)
   - `niche`: String[]
   - `payoutRatePaise`: Number (agency payout rate in paise)
   - `isActive`: Boolean (default: `true`)
   - `createdAt`: Date, `updatedAt`: Date
   - **Indexes:** `{ isActive: 1 }`

3. **`Business`**
   - `_id`: ObjectId
   - `businessName`: String (required)
   - `contactName`: String (required)
   - `phone`: String (required)
   - `email`: String
   - `instagramHandle`: String
   - `city`: String (default: `"Bhubaneswar"`)
   - `createdAt`: Date, `updatedAt`: Date
   - **Indexes:** `{ phone: 1 }`

4. **`Order`**
   - `_id`: ObjectId
   - `orderNumber`: String (unique, human-readable, e.g., `ORD-2026-0001`)
   - `creatorId`: ObjectId (Ref: `Creator`, optional/assigned privately by admin later)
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

5. **`ContactMessage`**
   - `_id`: ObjectId
   - `businessName`: String (required)
   - `contactName`: String (required)
   - `phone`: String (required)
   - `email`: String (required)
   - `message`: String (required)
   - `status`: String (Enum: `unread`, `contacted`, `archived`, default: `unread`)
   - `adminNotes`: String
   - `createdAt`: Date, `updatedAt`: Date
   - **Indexes:** `{ status: 1 }`, `{ createdAt: -1 }`

6. **`StandoutReel`**
   - `_id`: ObjectId
   - `title`: String (e.g., `"Café Mocha Bhubaneswar Launch Reel"`)
   - `instagramEmbedUrl`: String (required)
   - `category`: String (e.g., `"Cafe"`, `"Boutique"`)
   - `featuredPeriod`: String (e.g., `"Week 4, June 2026"`)
   - `displayOrder`: Number (default: `0`)
   - `createdAt`: Date
   - **Indexes:** `{ displayOrder: 1 }`

---

## 5. Order Lifecycle

### Status Transition Table
| Current Status | Allowed Next Statuses | Authorized Actor | Trigger / Description |
|---|---|---|---|
| `new` | `confirmed`, `cancelled` | Admin | Booking inquiry reviewed; agency contacts cafe and assigns creator privately. |
| `confirmed` | `paid`, `cancelled` | Admin | Invoice sent; advance/full payment received via UPI/bank transfer. |
| `paid` | `draft`, `cancelled` | Admin | Creator briefed; draft content submitted for review. |
| `draft` | `approved`, `draft`, `cancelled` | Admin | Content shared with cafe owner; revisions or approval obtained. |
| `approved` | `live`, `cancelled` | Admin | Reel published on Instagram by agency/creator; tagged appropriately. |
| `live` | `settled`, `cancelled` | Admin | Campaign completed; creator payout executed manually by agency. |
| `settled` | *None* (Terminal) | - | Completed and archived. |
| `cancelled` | *None* (Terminal) | - | Terminated booking. |

- **Strict Rule:** All status changes must pass through a single centralized service function `updateOrderStatus(orderId, newStatus, notes, adminEmail)`, validating allowed transitions and updating `statusHistory`.

---

## 6. Folder Structure
```text
├── app/
│   ├── (public)/
│   │   ├── page.tsx                  # Landing page (Hero, Standout Reels, Packages, Contact Form)
│   │   ├── pricing/
│   │   │   └── page.tsx              # Packages & pricing breakdown
│   │   └── book/
│   │       └── page.tsx              # Direct agency booking form
│   ├── admin/
│   │   ├── login/
│   │   │   └── page.tsx              # Admin login
│   │   ├── layout.tsx                # Admin sidebar layout & auth guard
│   │   ├── page.tsx                  # Admin dashboard metrics
│   │   ├── orders/
│   │   │   └── page.tsx              # Order pipeline management & creator assignment
│   │   ├── creators/
│   │   │   └── page.tsx              # Private creator roster CRUD
│   │   ├── businesses/
│   │   │   └── page.tsx              # Client/Cafe directory
│   │   ├── messages/
│   │   │   └── page.tsx              # Contact inquiries inbox
│   │   └── showcases/
│   │       └── page.tsx              # Standout Reels management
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
│       ├── creator.service.ts        # Private creator roster logic
│       ├── business.service.ts       # Business business logic
│       ├── order.service.ts          # Order lifecycle & state machine logic
│       ├── message.service.ts        # Contact message management
│       └── showcase.service.ts       # Standout reels management
├── proxy.ts                          # Next.js 16 Proxy boundary (formerly middleware.ts)
├── models/
│   ├── Creator.ts                    # Private Creator model
│   ├── Business.ts                   # Business model
│   ├── Order.ts                      # Order model
│   ├── ContactMessage.ts             # Contact Message model
│   └── StandoutReel.ts               # Standout Reel model
├── validators/
│   ├── booking.validator.ts          # Zod schema for agency bookings
│   ├── contact.validator.ts          # Zod schema for contact messages
│   └── creator.validator.ts          # Zod schema for creator roster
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
- [ ] Implement Mongoose schemas for `Creator`, `Business`, `Order`, `ContactMessage`, and `StandoutReel`.
- [ ] Create seed script with agency roster and initial standout reels.
- **Files Created:** `models/Creator.ts`, `models/Business.ts`, `models/Order.ts`, `models/ContactMessage.ts`, `models/StandoutReel.ts`, `scripts/seed.ts`.
- **Acceptance Criteria:** Seed script successfully populates MongoDB Atlas with test data and indexes.
- **Estimate:** 2 days

### Phase 3: Services & Validation (Days 4-5)
- [ ] Implement services for creators, businesses, orders (state machine), messages, and showcase reels.
- [ ] Create Zod validation schemas for booking, contact messages, and creator management.
- **Files Created:** `lib/services/*.service.ts`, `validators/*.validator.ts`.
- **Acceptance Criteria:** Unit tests/scripts verify state machine transition rules and validation rules.
- **Estimate:** 2 days

### Phase 4: Public Agency Site & Landing Page (Days 6-9)
- [ ] Build landing page (`/`) featuring hero, value proposition, Standout Reels showcase section, package tiers, and contact form.
- [ ] Build pricing page (`/pricing`).
- **Files Created:** `app/(public)/page.tsx`, `app/(public)/pricing/page.tsx`.
- **Acceptance Criteria:** Public pages render correctly with responsive Tailwind styling; contact form submits successfully via Server Action.
- **Estimate:** 4 days

### Phase 5: Agency Booking Flow (Days 10-11)
- [ ] Build agency booking page (`/book`) with Zod-validated Server Action.
- [ ] Implement business upsert logic and Order creation with `new` status.
- [ ] Build success/confirmation view with WhatsApp direct chat link.
- **Files Created:** `app/(public)/book/page.tsx`, Server actions.
- **Acceptance Criteria:** Submitting booking form creates Business and Order records in MongoDB Atlas without exposing any creator identities.
- **Estimate:** 2 days

### Phase 6: Admin Panel & Management Dashboards (Days 12-16)
- [ ] Configure Better Auth email/password authentication in `lib/auth.ts` and API route handler.
- [ ] Build admin login page (`/admin/login`).
- [ ] Implement protected admin layout (`app/admin/layout.tsx`).
- [ ] Build admin dashboard metrics (`/admin`).
- [ ] Build order pipeline management view (`/admin/orders`) with private creator assignment and status advancement.
- [ ] Build contact message inbox (`/admin/messages`) and showcase reels manager (`/admin/showcases`).
- **Files Created:** `lib/auth.ts`, `lib/auth-client.ts`, `app/api/auth/[...all]/route.ts`, `app/admin/**/*.tsx`.
- **Acceptance Criteria:** Admin can log in, view/manage orders, assign creators privately, reply/track contact messages, and manage standout reels.
- **Estimate:** 5 days

### Phase 7: Hardening, Testing & Deployment (Days 17-20)
- [ ] Implement rate limiting and input validation across all Server Actions.
- [ ] Perform comprehensive mobile responsiveness audit.
- [ ] Deploy production build to Railway or DigitalOcean App Platform.
- **Files Created:** Deployment config files (`railway.json`), test checklist.
- **Acceptance Criteria:** App runs stably in production with secure admin access and fully walled agency workflow.
- **Estimate:** 4 days

---

## 8. Security Checklist
- [ ] **Admin Authorization:** Every admin Server Action explicitly verifies the active Better Auth session.
- [ ] **Sign-up Lockdown:** Public Better Auth registration disabled; admin seeded directly.
- [ ] **Walled Anonymity:** Creator roster and payout rates are strictly kept in private backend collections (`Creator`), never exposed to public APIs or frontend routes.
- [ ] **Rate Limiting:** Protect contact form, booking submission, and admin login against spam/brute-force.
- [ ] **Input Sanitization:** All request bodies validated with strict Zod schemas.

---

## 9. Testing

### Unit Testing & State Machine Rules
- Test order state machine transitions (`lib/services/order.service.ts`):
  - Valid progression: `new` -> `confirmed` -> `paid` -> `draft` -> `approved` -> `live` -> `settled`.
  - Invalid regression test: Ensure `new` -> `approved` throws error.
- Test Zod validation schemas for contact messages and agency bookings.

### Manual Test Checklist (Including Mobile)
- [ ] **Landing Page:** Standout Reels Instagram embeds render correctly on mobile browsers.
- [ ] **Contact Form:** Submit a contact message from landing page footer; verify it appears in `/admin/messages`.
- [ ] **Booking Flow:** Submit an agency booking at `/book`; verify an order is created with status `new`.
- [ ] **Admin Assignment:** Log in as admin, assign a private creator to the order, and advance the status pipeline.

---

## 10. Deployment
- **Hosting Provider:** **Railway** or **DigitalOcean App Platform** (commercial-compliant).
- **Environment Variables Required:** `MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
- **Database Backups:** Automated daily snapshot backups configured in MongoDB Atlas dashboard.

---

## 11. Future Roadmap
- **V2: Creator Portal:** Private workspace for creators to view assigned briefs and upload drafts (maintaining strict agency anonymity).
- **V3: Business Portal:** Client portal for cafes to track ongoing campaigns.
- **V4: Razorpay Payments:** Automated payment gateway integration.
- **V5: Open Marketplace:** Advanced matching algorithms.

---

## 12. First 10 Tasks (First Working Session)
1. Initialize Next.js 16 project structure with Tailwind CSS and TypeScript (`npx create-next-app@latest .`).
2. Install core dependencies (`mongoose`, `zod`, `better-auth`, `cloudinary`, `lucide-react`).
3. Set up MongoDB Atlas cluster and configure `.env.local` with `MONGODB_URI`.
4. Create database connection singleton (`lib/db.ts`).
5. Create Mongoose schemas for `Creator`, `Business`, `Order`, `ContactMessage`, and `StandoutReel` (`models/*.ts`).
6. Create database seeding script for agency roster and sample standout reels (`scripts/seed.ts`).
7. Implement service layer (`lib/services/*.service.ts`) for orders, messages, and showcase reels.
8. Create Zod validation schemas for booking and contact forms (`validators/*.ts`).
9. Build landing page with hero, Standout Reels showcase, packages, and contact form (`app/(public)/page.tsx`).
10. Build agency booking flow (`app/(public)/book/page.tsx`) and admin messages inbox (`app/admin/messages/page.tsx`).
