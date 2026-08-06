# Software Requirements Specification (SRS)

## PDF Digital Bookstore — MERN Stack Application

| Field          | Detail                                      |
| -------------- | ------------------------------------------- |
| Document Title | Software Requirements Specification         |
| Project Name   | PDF Digital Bookstore                       |
| Version        | 1.0.0                                       |
| Date           | August 3, 2026                              |
| Status         | Final                                        |
| Prepared For   | Internal Development Reference              |

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Overall Description](#2-overall-description)
3. [System Architecture](#3-system-architecture)
4. [Tech Stack & Versions](#4-tech-stack--versions)
5. [Buyer App — Functional Requirements](#5-buyer-app--functional-requirements)
6. [Admin App — Functional Requirements](#6-admin-app--functional-requirements)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [Database Design](#8-database-design)
9. [API Contract Overview](#9-api-contract-overview)
10. [Security Requirements](#10-security-requirements)
11. [Payment Flow — Razorpay](#11-payment-flow--razorpay)
12. [Digital Delivery Flow — Cloudflare R2](#12-digital-delivery-flow--cloudflare-r2)
13. [Testing Requirements](#13-testing-requirements)
14. [Deployment & Hosting](#14-deployment--hosting)
15. [Out of Scope](#15-out-of-scope)

---

## 1. Introduction

### 1.1 Purpose

This document defines the complete software requirements for the **PDF Digital Bookstore**, a MERN-stack e-commerce platform that allows a single seller (Admin) to list and sell digital books in PDF format to buyers worldwide. It serves as the single source of truth for design, development, and testing decisions.

### 1.2 Scope

The system consists of:

- **Buyer App** — A customer-facing React storefront where users discover, purchase, and download PDF books.
- **Admin App** — A private seller dashboard for managing books, viewing orders, and tracking revenue.
- **Backend API** — A shared Express 5 REST API serving both apps, backed by MongoDB and integrated with Razorpay (payments) and Cloudflare R2 (PDF storage).

### 1.3 Definitions & Acronyms

| Term | Definition |
| --- | --- |
| SRS | Software Requirements Specification |
| MERN | MongoDB, Express, React, Node.js |
| RBAC | Role-Based Access Control |
| R2 | Cloudflare R2 — S3-compatible object storage |
| RTK | Redux Toolkit |
| RTL | React Testing Library |
| JWT | JSON Web Token |
| E2E | End-to-End |
| PDF | Portable Document Format |
| MSW | Mock Service Worker |

### 1.4 References

- [Razorpay Node.js SDK Docs](https://razorpay.com/docs/payments/server-integration/nodejs/)
- [Cloudflare R2 Docs](https://developers.cloudflare.com/r2/)
- [Redux Toolkit RTK Query](https://redux-toolkit.js.org/rtk-query/overview)
- [DaisyUI 5 Docs](https://daisyui.com/docs/v5/)
- [Playwright Docs](https://playwright.dev/)
- [Vitest Docs](https://vitest.dev/)

---

## 2. Overall Description

### 2.1 Product Perspective

A fully self-hosted digital bookstore with no dependency on third-party marketplace platforms (e.g., Amazon, Gumroad). The seller retains full control over pricing, delivery, and customer data. Buyers pay once and receive time-limited secure download links to their purchased PDFs.

### 2.2 User Roles

| Role  | Description |
| ----- | ----------- |
| **Buyer** | Registered customer who browses, purchases, and downloads PDF books |
| **Guest** | Unauthenticated visitor who can browse and add to cart, but must register to purchase |
| **Admin** | Single store owner/seller who manages books, orders, and users via the Admin App |

### 2.3 Operating Environment

- **Browsers Supported:** Chrome, Firefox, Safari, Edge (latest 2 major versions)
- **Mobile:** Responsive design — iOS Safari, Android Chrome
- **Backend Runtime:** Node.js 24 (Active LTS) on Linux container (Render)
- **Database:** MongoDB Atlas (cloud-managed)
- **File Storage:** Cloudflare R2 (private bucket, S3-compatible)

### 2.4 Design Constraints

- All PDFs must be stored in a **private** Cloudflare R2 bucket — no public URLs ever exposed.
- Payment fulfillment must **only** occur via Razorpay webhook, never from frontend success redirect.
- Access tokens expire in 15 minutes; refresh tokens rotate on each use.
- Download links expire in 300 seconds (5 minutes) after generation.
- The admin role is limited to **one user** — no multi-seller marketplace.

---

## 3. System Architecture

### 3.1 High-Level Architecture

```
┌─────────────────────┐     ┌─────────────────────┐
│     Buyer App        │     │     Admin App        │
│  React 19 + Vite    │     │  React 19 + Vite    │
│  Firebase Hosting   │     │  Firebase Hosting   │
└────────┬────────────┘     └──────────┬──────────┘
         │  HTTPS / REST API           │
         └──────────┬──────────────────┘
                    │
         ┌──────────▼──────────┐
         │    Express 5 API    │
         │    Node.js 24       │
         │    Render Hosting   │
         └──────┬──────┬───────┘
                │      │
     ┌──────────▼─┐  ┌─▼────────────┐
     │ MongoDB     │  │ Cloudflare   │
     │ Atlas 8.0   │  │ R2 (PDFs)    │
     └─────────────┘  └─────────────┘
                │
     ┌──────────▼──────────┐
     │   Cloudinary        │
     │  (Cover Images)     │
     └─────────────────────┘
```

### 3.2 Monorepo Folder Structure

```
/online-bookstore
├── /server                         ← Express 5 API (shared by both apps)
│   ├── /src
│   │   ├── /controllers
│   │   ├── /models                 ← Mongoose schemas
│   │   ├── /routes
│   │   ├── /middleware             ← auth, rateLimiter, errorHandler
│   │   ├── /services               ← razorpay, r2, cloudinary, email, pdf
│   │   ├── /tests
│   │   │   ├── /unit
│   │   │   ├── /integration
│   │   │   └── setup.ts
│   │   └── /types
│   ├── jest.config.ts
│   └── package.json
│
├── /buyer-app                      ← Customer storefront
│   ├── /src
│   │   ├── /pages
│   │   ├── /components
│   │   ├── /features               ← Redux slices + RTK Query API slices
│   │   ├── /hooks
│   │   ├── /tests
│   │   │   ├── /unit
│   │   │   ├── /integration
│   │   │   └── setup.ts
│   │   └── /types
│   ├── vite.config.ts              ← includes Vitest config
│   └── package.json
│
├── /admin-app                      ← Seller dashboard
│   ├── /src                        ← same structure as buyer-app
│   ├── vite.config.ts
│   └── package.json
│
├── /shared                         ← Shared TypeScript types + Zod schemas
│   ├── /types                      ← Book.ts, Order.ts, User.ts
│   └── /schemas                    ← Zod validation schemas (used by API + FE)
│
├── /tests
│   └── /e2e                        ← Playwright end-to-end tests
│       ├── /flows
│       └── playwright.config.ts
│
└── package.json                    ← Root workspace config
```

---

## 4. Tech Stack & Versions

### 4.1 Core Stack

| Technology | Version | Role |
| --- | --- | --- |
| Node.js | 24.19.0 (Active LTS) | Backend runtime |
| Express | 5.2.x | Web framework |
| MongoDB | 8.0.x (LTS) | Database |
| Mongoose | 8.x | MongoDB ODM |
| React | 19.2.x | Frontend UI library |
| TypeScript | 5.x | Type safety (end-to-end) |
| Vite | 6.x | Frontend build tool |

### 4.2 Frontend Packages

| Package | Version | Purpose |
| --- | --- | --- |
| `@reduxjs/toolkit` | 2.12.0 | State management |
| `react-redux` | 9.x | React bindings for Redux |
| `react-router-dom` | 7.x | Client-side routing |
| `axios` | latest | HTTP client with interceptor for token refresh |
| `tailwindcss` | 4.x | Utility-first CSS framework |
| `daisyui` | 5.x | UI component library (Tailwind 4 plugin) |
| `@react-oauth/google` | latest | Google One Tap login |
| `react-hook-form` | latest | Form state management |
| `zod` | latest | Schema validation (shared with backend) |
| `react-pdf` | latest | In-browser PDF page preview (buyer app) |
| `recharts` | latest | Revenue & analytics charts (admin app) |
| `framer-motion` | latest | Page and component transition animations |

### 4.3 Backend Packages

| Package | Version | Purpose |
| --- | --- | --- |
| `mongoose` | 8.x | MongoDB ODM with schema middleware |
| `jsonwebtoken` | latest | JWT access token sign/verify |
| `bcryptjs` | latest | Password hashing |
| `cookie-parser` | latest | httpOnly refresh token cookies |
| `razorpay` | 2.9.8 | Razorpay payment SDK |
| `@aws-sdk/client-s3` | latest | Cloudflare R2 file operations (S3-compatible) |
| `@aws-sdk/s3-request-presigner` | latest | Time-limited signed URL generation |
| `cloudinary` | latest | Cover image upload and CDN delivery |
| `multer` | latest | Multipart file upload handling |
| `nodemailer` | latest | Transactional email (order confirm, verify) |
| `pdf-lib` | latest | Generate preview PDF (first N pages) |
| `express-rate-limit` | latest | Rate limiting / brute-force protection |
| `helmet` | latest | HTTP security headers |
| `cors` | latest | Cross-origin policy (Firebase → Render) |
| `express-mongo-sanitize` | latest | NoSQL injection prevention |
| `dotenv` | latest | Environment variable management |

### 4.4 Testing Packages

| Package | Version | Layer |
| --- | --- | --- |
| `vitest` | 4.1.x | Frontend test runner |
| `@vitest/ui` | 4.1.x | Visual test dashboard |
| `@vitest/coverage-v8` | 4.1.x | Frontend code coverage |
| `@testing-library/react` | 16.3.2 | Component rendering + DOM queries |
| `@testing-library/user-event` | latest | Real user interaction simulation |
| `@testing-library/jest-dom` | latest | Extended DOM assertion matchers |
| `msw` | latest | API network mocking (frontend) |
| `jest` | 30.x | Backend test runner |
| `ts-jest` | latest | TypeScript support for Jest |
| `supertest` | latest | HTTP assertions against Express |
| `mongodb-memory-server` | latest | In-memory MongoDB for integration tests |
| `@faker-js/faker` | latest | Realistic test data generation |
| `@playwright/test` | 1.62.1 | E2E cross-browser testing |

---

## 5. Buyer App — Functional Requirements

### 5.1 Authentication & Account

#### FR-B-01: Email Registration
- User provides name, email, and password on the signup form.
- Password must be minimum 8 characters with at least one number.
- A verification email is sent via Nodemailer after registration.
- Account is inactive until email is verified.

#### FR-B-02: Email Login
- Registered users log in with email and password.
- On success, the server issues:
  - A short-lived **access token** (15-minute JWT) returned in the response body.
  - A **refresh token** (7-day, rotating) set in an httpOnly cookie.
- Failed login attempts return a generic error — no indication of whether email or password is wrong.

#### FR-B-03: Google One Tap Login
- On the `/login` page, the `useGoogleOneTapLogin` hook from `@react-oauth/google` fires on mount.
- A non-intrusive One Tap prompt appears in the top-right corner.
- On tap, the Google credential JWT is sent to `POST /api/auth/google`.
- The backend verifies the token using Google's public keys and creates or finds the user in MongoDB.
- If the user is new, an account is created without a password.
- `googleLogout()` must be called on sign-out to prevent automatic re-sign-in.

#### FR-B-04: Token Refresh
- Axios interceptor on the frontend automatically calls `POST /api/auth/refresh` when a 401 is received.
- The server issues a new access token and rotates the refresh token cookie.
- If the refresh token is invalid or expired, the user is logged out and redirected to `/login`.

#### FR-B-05: User Profile
- Authenticated users can view and update their name and avatar.
- Avatar is uploaded to Cloudinary. The stored URL is updated in the user document.
- Password change requires current password confirmation.

#### FR-B-06: Logout
- Clears the Redux auth state.
- Calls `googleLogout()` to disable Google auto-sign-in.
- Calls `POST /api/auth/logout` to invalidate the refresh token cookie on the server.

---

### 5.2 Book Discovery

#### FR-B-07: Home Page
- Displays three curated sections: **Featured**, **New Releases**, and **Bestsellers**.
- Each section renders a horizontal scroll row of book cards.
- Book cards show: cover image, title, author, price, and average rating.

#### FR-B-08: Full-Text Search
- A search bar in the navigation triggers `GET /api/books?q={query}`.
- Backend uses MongoDB Atlas Search for full-text matching across title, author, and description.
- Results appear on a `/search` results page with a URL-encoded query parameter.

#### FR-B-09: Filtering & Sorting
- Filters available: Genre (multi-select), Price range (slider), Author, Minimum rating.
- Sort options: Price (low to high / high to low), Newest, Most Popular.
- Filters and sort options are reflected in URL query parameters to support shareable links.

#### FR-B-10: Book Detail Page
- Displays: cover image, title, author, description, genre tags, price, and average rating.
- Shows a **PDF preview** rendered using `react-pdf` (first 10 pages from the preview PDF stored in R2).
- Shows a **reviews section** with user ratings and comments below the main content.
- If the authenticated user has already purchased this book, the "Buy" button is replaced with "Go to My Library".

#### FR-B-11: Wishlist
- Authenticated users can add/remove books to a wishlist.
- Wishlist is stored per user in MongoDB.
- A wishlist icon appears on book cards and on the detail page.

---

### 5.3 Shopping Cart

#### FR-B-12: Cart Management
- Cart is stored in Redux state for guests and merged with the user's saved cart on login.
- Users can add, remove, and view cart items.
- Cart displays total price.
- A book already purchased cannot be added to the cart.

---

### 5.4 Purchase Flow

#### FR-B-13: Checkout Initiation
- User clicks **Buy Now** or **Checkout** from the cart.
- Frontend sends `POST /api/orders/create-razorpay-order` with the book IDs.
- Server validates prices server-side (never trust client-sent prices).
- Server creates a Razorpay Order and returns `{ razorpayOrderId, amount, currency, keyId }`.

#### FR-B-14: Razorpay Payment Modal
- Frontend initializes the Razorpay checkout modal using the response from FR-B-13.
- The modal opens on top of the buyer app (hosted on `checkout.razorpay.com`).
- The seller never handles card data — the buyer app only receives a `razorpay_payment_id` after payment.

#### FR-B-15: Payment Fulfillment via Webhook
- Razorpay sends `POST /api/webhooks/razorpay` after successful payment.
- The server verifies the HMAC-SHA256 signature using the Razorpay webhook secret.
- On valid signature: create an `Order` document in MongoDB, mark payment status as `paid`.
- Trigger order confirmation email via Nodemailer.
- **The frontend success callback is cosmetic only — it does not trigger fulfillment.**

#### FR-B-16: Order Confirmation Email
- Sent via Nodemailer after webhook confirms payment.
- Contains: order ID, list of purchased books, and a link to "My Library".

---

### 5.5 Digital Delivery

#### FR-B-17: My Library
- Accessible only to authenticated users.
- Displays all books the user has purchased, with cover image, title, and a **Download** button.
- Shows remaining downloads out of the allowed limit (e.g., "3 of 5 downloads used").

#### FR-B-18: Secure PDF Download
- User clicks **Download** on a book in My Library.
- Frontend calls `GET /api/orders/:orderId/download/:bookId`.
- Server performs three checks:
  1. Is the user authenticated?
  2. Does this order belong to this user and include this book?
  3. Is `downloadCount < downloadLimit` (default: 5)?
- If all pass: generate a Cloudflare R2 **presigned GET URL** with `expiresIn: 300` (5 minutes).
- Increment `downloadCount` on the order document atomically.
- Return the signed URL to the frontend.
- Browser downloads directly from R2 — no PDF bytes pass through the Express server.
- **If the download limit is reached, return HTTP 403 with a clear message.**

---

### 5.6 Order History & Reviews

#### FR-B-19: Order History
- Users can view a list of all their past orders under `/account/orders`.
- Each order shows: date, books purchased, total amount, and order status.

#### FR-B-20: Book Reviews
- Authenticated users who have purchased a book may leave one review per book.
- Review contains a rating (1–5 stars) and an optional comment.
- Reviews are displayed on the book detail page with the reviewer's name and avatar.
- Users can edit or delete their own review.

---

## 6. Admin App — Functional Requirements

### 6.1 Authentication

#### FR-A-01: Admin Login
- Admin logs in with email and password via `POST /api/auth/login`.
- The backend checks the user's role is `admin`.
- Non-admin users receive HTTP 403 if they attempt to access admin-only endpoints.
- Google One Tap is **not** available on the Admin login page.

---

### 6.2 Dashboard

#### FR-A-02: Revenue Overview
- Displays key metrics: total revenue, total orders, total registered users, total published books.
- Recharts line chart showing revenue trend (daily / monthly / yearly toggle).
- Top 5 bestselling books by revenue generated.

---

### 6.3 Book Management

#### FR-A-03: Create a Book Listing
Step-by-step process:
1. Admin fills in title, author, description, price (in paise/smallest unit), genre tags.
2. Admin uploads a **cover image** → uploaded directly to Cloudinary via the backend; URL stored in the book document.
3. Admin uploads the **full PDF** → backend generates a Cloudflare R2 presigned PUT URL; admin uploads directly from browser to R2 (PDF never passes through Express server).
4. Backend triggers `pdf-lib` to extract the first 10 pages and save as a separate **preview PDF** in R2 (stored under a different key).
5. Book is saved with status `draft` by default.

#### FR-A-04: Publish / Unpublish a Book
- Admin can toggle a book's status between `draft`, `published`, and `archived`.
- Only `published` books appear on the buyer storefront.

#### FR-A-05: Edit a Book Listing
- Admin can update any text field (title, author, description, price, genres).
- Admin can replace the cover image or the full PDF.
- Replacing the PDF triggers re-generation of the preview PDF.

#### FR-A-06: Delete a Book Listing
- Soft-delete only — book is marked `archived`, not removed from the database.
- Previously purchased copies remain accessible in buyers' libraries.

#### FR-A-07: Genre Management
- Admin can create, rename, and delete genre tags.
- Deleting a genre removes it from all associated books.

---

### 6.4 Order Management

#### FR-A-08: Order List
- Displays all orders in a paginated table.
- Columns: Order ID, Buyer name/email, Books purchased, Total amount, Payment status, Date.
- Filterable by date range and payment status.

#### FR-A-09: Order Detail
- Clicking an order shows full detail: buyer info, books, Razorpay Payment ID, and per-book download counts.

---

### 6.5 User Management

#### FR-A-10: User List
- Paginated table of all registered users.
- Columns: Name, Email, Join date, Total orders, Total spent, Status (active/blocked).

#### FR-A-11: Block / Unblock a User
- Admin can block a user account.
- Blocked users receive HTTP 403 on all authenticated requests.
- Blocked users cannot log in.

#### FR-A-12: View User Purchase History
- Admin can view all orders placed by a specific user.

---

### 6.6 Analytics

#### FR-A-13: Sales Analytics
- Revenue breakdown by genre (Recharts pie chart).
- Revenue breakdown by individual book (Recharts bar chart).
- Sales volume trend over time (Recharts line chart).
- Date range picker to filter all charts.

---

## 7. Non-Functional Requirements

### 7.1 Performance

| Requirement | Target |
| --- | --- |
| API response time (P95) | < 300ms for all non-file endpoints |
| Home page load time | < 2 seconds on a 4G connection |
| PDF presigned URL generation | < 200ms |
| Search results | < 500ms for full-text queries |

### 7.2 Scalability

- MongoDB Atlas supports horizontal scaling via sharding when needed.
- Express API deployed on Render with autoscaling enabled.
- Cloudflare R2 scales automatically with no egress fees.
- RTK Query client-side caching reduces repeated API calls.

### 7.3 Availability

- Target uptime: **99.5%** (Render + Atlas + Firebase SLAs combined).
- MongoDB Atlas automated backups enabled (daily snapshots, 7-day retention).
- Firebase Hosting and Render provide HTTPS by default.

### 7.4 Usability

- Fully responsive — all buyer-app pages usable on screens ≥ 320px wide.
- DaisyUI 5 light/dark theme toggle available on all pages.
- Loading states shown via DaisyUI skeleton components while RTK Query fetches data.
- All form validation errors displayed inline, not as alert popups.

### 7.5 Maintainability

- TypeScript 5 end-to-end — shared types in `/shared/types` used by server, buyer-app, and admin-app.
- Shared Zod schemas in `/shared/schemas` — the same schema validates API inputs on the server and form inputs on the frontend.
- One RTK Query API slice per resource (books, orders, users, auth).
- All environment variables validated at startup using `zod`.

---

## 8. Database Design

### 8.1 Collections

#### `users`

| Field | Type | Description |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `name` | String | Display name |
| `email` | String (unique) | Login identifier |
| `passwordHash` | String | bcryptjs hash (null for Google-only accounts) |
| `googleId` | String | Google OAuth subject ID |
| `avatar` | String | Cloudinary URL |
| `role` | Enum: `buyer` / `admin` | RBAC role |
| `isVerified` | Boolean | Email verified flag |
| `isBlocked` | Boolean | Admin-set block flag |
| `refreshTokenHash` | String | Hash of the current refresh token |
| `wishlist` | ObjectId[] | References to `books` collection |
| `createdAt` | Date | Auto-managed by Mongoose timestamps |

#### `books`

| Field | Type | Description |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `title` | String | Book title |
| `author` | String | Author name |
| `description` | String | Full description (markdown supported) |
| `genres` | String[] | Genre tag array |
| `price` | Number | Price in paise (smallest currency unit) |
| `coverUrl` | String | Cloudinary CDN URL for cover image |
| `r2Key` | String | R2 object key for the full private PDF |
| `previewR2Key` | String | R2 object key for the preview PDF |
| `status` | Enum: `draft` / `published` / `archived` | Visibility flag |
| `averageRating` | Number | Cached computed average (updated on review write) |
| `totalReviews` | Number | Cached count of reviews |
| `createdAt` | Date | Auto-managed |
| `updatedAt` | Date | Auto-managed |

#### `orders`

| Field | Type | Description |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `userId` | ObjectId | Reference to `users` |
| `books` | Array | Sub-documents: `{ bookId, downloadCount, downloadLimit }` |
| `razorpayOrderId` | String | Razorpay Order ID (from order creation) |
| `razorpayPaymentId` | String | Razorpay Payment ID (from webhook) |
| `totalAmount` | Number | Total in paise |
| `status` | Enum: `pending` / `paid` / `failed` | Payment status |
| `createdAt` | Date | Auto-managed |

#### `reviews`

| Field | Type | Description |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `bookId` | ObjectId | Reference to `books` |
| `userId` | ObjectId | Reference to `users` |
| `rating` | Number | 1–5 integer |
| `comment` | String | Optional review text |
| `createdAt` | Date | Auto-managed |

> **Unique constraint:** `{ bookId, userId }` — one review per user per book.

---

## 9. API Contract Overview

### 9.1 Auth Routes

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | None | Register new buyer |
| GET | `/api/auth/verify-email/:token` | None | Verify email address |
| POST | `/api/auth/login` | None | Email/password login |
| POST | `/api/auth/google` | None | Google One Tap credential exchange |
| POST | `/api/auth/refresh` | Cookie | Issue new access token |
| POST | `/api/auth/logout` | Bearer | Clear refresh token |

### 9.2 Book Routes

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/books` | None | List published books (search, filter, sort, paginate) |
| GET | `/api/books/:id` | None | Get single book detail |
| POST | `/api/books` | Admin | Create book listing |
| PUT | `/api/books/:id` | Admin | Update book listing |
| PATCH | `/api/books/:id/status` | Admin | Change publish status |
| DELETE | `/api/books/:id` | Admin | Soft-delete (archive) |
| GET | `/api/books/:id/upload-url` | Admin | Get R2 presigned PUT URL for PDF upload |

### 9.3 Order Routes

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/orders/create-razorpay-order` | Buyer | Create Razorpay order server-side |
| GET | `/api/orders` | Admin | List all orders (paginated) |
| GET | `/api/orders/my` | Buyer | List authenticated user's orders |
| GET | `/api/orders/:id` | Buyer/Admin | Get order detail |
| GET | `/api/orders/:orderId/download/:bookId` | Buyer | Generate signed R2 download URL |

### 9.4 Webhook Route

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/api/webhooks/razorpay` | HMAC signature | Razorpay payment event handler |

> This route uses `express.raw({ type: 'application/json' })` middleware — it must **not** use `express.json()` middleware, as the raw body is required for signature verification.

### 9.5 User Routes

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/users/me` | Buyer | Get authenticated user profile |
| PUT | `/api/users/me` | Buyer | Update name / avatar |
| PUT | `/api/users/me/password` | Buyer | Change password |
| GET | `/api/users/wishlist` | Buyer | Get wishlist |
| POST | `/api/users/wishlist/:bookId` | Buyer | Add to wishlist |
| DELETE | `/api/users/wishlist/:bookId` | Buyer | Remove from wishlist |
| GET | `/api/users` | Admin | List all users (paginated) |
| PATCH | `/api/users/:id/block` | Admin | Block/unblock a user |

### 9.6 Review Routes

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/books/:id/reviews` | None | Get reviews for a book |
| POST | `/api/books/:id/reviews` | Buyer (purchased) | Create review |
| PUT | `/api/books/:id/reviews/:reviewId` | Buyer (owner) | Edit own review |
| DELETE | `/api/books/:id/reviews/:reviewId` | Buyer (owner) | Delete own review |

---

## 10. Security Requirements

### 10.1 Authentication Security

- Passwords hashed with `bcryptjs` (salt rounds: 12).
- Access tokens: HS256 JWT, expire in **15 minutes**, stored in memory (Redux state) — never in localStorage.
- Refresh tokens: stored in an **httpOnly, Secure, SameSite=Strict cookie** — not accessible from JavaScript.
- Refresh tokens are rotated on every use (old token invalidated).
- Refresh token hash stored in the `users` collection — allows server-side invalidation on logout.

### 10.2 API Security

- `helmet` sets security HTTP headers on all responses.
- `express-rate-limit`: 100 requests/15 min per IP on all routes; 10 requests/15 min on auth routes.
- `express-mongo-sanitize` strips `$` and `.` characters from request bodies to prevent NoSQL injection.
- CORS configured to allow only Firebase Hosting domains (buyer-app and admin-app URLs).
- All inputs validated by Zod schemas before reaching controller logic.

### 10.3 Payment Security

- Razorpay webhook endpoint verifies HMAC-SHA256 signature before processing any event.
- Order amounts are always computed server-side from the database price — client-sent amounts are ignored.
- Razorpay API keys (`key_id`, `key_secret`) and webhook secret stored in environment variables only.

### 10.4 File Storage Security

- Cloudflare R2 bucket is **private** — zero public access.
- Presigned URLs for download expire in **300 seconds**.
- Presigned URLs for PDF upload (admin) expire in **900 seconds**.
- The Express server validates purchase ownership before generating any download URL.
- PDF bytes are never proxied through the Express server.

### 10.5 Admin Security

- The `admin` role is set manually in the database — there is no registration flow for admins.
- All admin-only routes are protected by a dedicated `requireAdmin` middleware that checks `req.user.role === 'admin'`.
- The Admin App is deployed to a separate Firebase Hosting site with a non-public URL.

---

## 11. Payment Flow — Razorpay

```
Buyer clicks "Buy Now"
        │
        ▼
POST /api/orders/create-razorpay-order
  Server validates prices from DB
  Server creates Razorpay Order (amount in paise)
  Returns { razorpayOrderId, amount, currency, keyId }
        │
        ▼
Razorpay Modal opens on buyer-app
  Buyer completes payment on Razorpay's hosted page
  Razorpay returns { razorpay_order_id, razorpay_payment_id, razorpay_signature }
        │
        ▼
POST /api/webhooks/razorpay  ← Razorpay fires this asynchronously
  Server verifies HMAC-SHA256 signature
  Event type: checkout.session.completed
  Server creates Order document (status: paid)
  Server sends confirmation email
  Book appears in buyer's My Library
        │
        ▼
Frontend success callback fires (UI-only, no fulfillment logic)
  Redirect to /orders/success page
```

**Razorpay HMAC Verification (server):**
```
signature = HMAC_SHA256(razorpay_order_id + "|" + razorpay_payment_id, webhook_secret)
compare(signature, razorpay_signature)
```

---

## 12. Digital Delivery Flow — Cloudflare R2

### 12.1 PDF Upload Flow (Admin)

```
Admin fills book form and selects PDF file
        │
        ▼
GET /api/books/:id/upload-url
  Server generates R2 presigned PUT URL (expires: 900s)
  Returns { uploadUrl, r2Key }
        │
        ▼
Admin browser uploads PDF directly to R2 using the PUT URL
  (PDF never touches Express server)
        │
        ▼
Admin submits form → POST /api/books or PUT /api/books/:id
  Server stores r2Key in book document
  Server triggers pdf-lib preview generation (background job)
  Preview PDF (first 10 pages) saved under previewR2Key
```

### 12.2 PDF Download Flow (Buyer)

```
Buyer clicks "Download" in My Library
        │
        ▼
GET /api/orders/:orderId/download/:bookId
  ✔ Is user authenticated?
  ✔ Does order belong to this user?
  ✔ Is bookId in this order?
  ✔ Is downloadCount < downloadLimit?
        │
        ▼
Server generates R2 presigned GET URL (expires: 300 seconds)
Server increments downloadCount (atomic $inc)
Returns { downloadUrl }
        │
        ▼
Browser downloads PDF directly from R2
URL expires — cannot be shared or reused after 5 minutes
```

---

## 13. Testing Requirements

### 13.1 Testing Strategy (Pyramid)

```
              ▲
             /E2E\         Playwright — 10–15 flows, run on PRs to main
            /──────\
           / Integ  \      Supertest + Jest (backend)
          /──────────\     Vitest + RTL + MSW (frontend)
         /    Unit    \    Vitest (frontend) | Jest (backend)
        /──────────────\
```

### 13.2 Backend Tests (`/server`)

| Test Type | Tool | What to Cover |
| --- | --- | --- |
| Unit | Jest | Utility functions, validators, Razorpay HMAC verifier, price calculations |
| Integration | Jest + Supertest + `mongodb-memory-server` | All API routes — happy paths + main error cases |

**Key integration test cases:**
- `POST /api/auth/register` — creates user, returns 201, sends verification email
- `POST /api/auth/login` — returns 200 + access token on valid credentials, 401 on invalid
- `POST /api/webhooks/razorpay` — creates order on valid signature, rejects invalid signature with 400
- `GET /api/orders/:orderId/download/:bookId` — 200 + signed URL for valid purchase; 403 when limit reached; 401 without token

### 13.3 Frontend Tests (`/buyer-app`, `/admin-app`)

| Test Type | Tool | What to Cover |
| --- | --- | --- |
| Unit | Vitest | Redux slices, Zod schema validation, utility functions |
| Integration | Vitest + RTL + MSW | Components with mocked API responses |

**Key frontend test cases:**
- `authSlice` — sets/clears token on login/logout
- `BookCard` — renders title, price, and cover image correctly
- `LoginForm` — shows inline error on invalid email; calls API on valid submit
- `CartPage` — add/remove items; updates total price
- `MyLibraryPage` — shows purchased books; disables download when limit reached
- RTK Query `getBooksQuery` — handles pagination, loading state, and error state

### 13.4 E2E Tests (`/tests/e2e`)

Run with Playwright 1.62.1 across Chromium, Firefox, and WebKit.

| Flow | Critical Path Covered |
| --- | --- |
| Buyer signup + email verify | Registration form → email → verification link → home |
| Buyer Google One Tap login | One Tap prompt → credential → redirect to home |
| Book search and filter | Search input → results page → filter by genre → detail page |
| Book purchase (Razorpay) | Cart → checkout → Razorpay modal → success → My Library |
| PDF download | My Library → Download → file downloads in browser |
| Admin login + publish book | Admin login → create book form → publish → visible on storefront |

### 13.5 Coverage Targets

| Layer | Target |
| --- | --- |
| Backend unit (utils, validators) | ≥ 90% |
| Backend integration (routes) | ≥ 75% |
| Frontend Redux slices | ≥ 85% |
| Frontend components | ≥ 75% |
| E2E | 10–15 critical flows |

### 13.6 CI/CD Test Execution

```
On every push:
  └── Run backend Jest tests (unit + integration)
  └── Run frontend Vitest tests (buyer-app + admin-app)
  └── Generate coverage report

On every PR to main:
  └── All push tests above
  └── Run Playwright E2E suite (headless, all browsers)
  └── Upload Playwright HTML report as CI artifact
  └── Block merge if any test fails
```

---

## 14. Deployment & Hosting

### 14.1 Infrastructure Summary

| Component | Service | Notes |
| --- | --- | --- |
| **Express API** | Render (Starter plan, ~$7/mo) | Node.js 24 container; `/health` route for health check |
| **Buyer App** | Firebase Hosting (Spark free tier) | Vite build output (`/dist`); SPA rewrite to `index.html` |
| **Admin App** | Firebase Hosting (separate site, Spark free tier) | Same setup as buyer app; non-public URL |
| **Database** | MongoDB Atlas (M0 free → paid) | Atlas Search enabled; daily backups |
| **PDF Storage** | Cloudflare R2 | Private bucket; S3-compatible; zero egress fees |
| **Image CDN** | Cloudinary (free tier) | Cover image upload, transformation, and delivery |
| **Email** | Nodemailer + SMTP provider | Gmail for dev; Zoho Mail / Resend for production |

### 14.2 Environment Variables

All secrets managed via platform environment variable settings. Never committed to version control.

**Server (Render):**
```
NODE_ENV
PORT
MONGODB_URI
JWT_ACCESS_SECRET
JWT_REFRESH_SECRET
JWT_REFRESH_EXPIRY
RAZORPAY_KEY_ID
RAZORPAY_KEY_SECRET
RAZORPAY_WEBHOOK_SECRET
R2_ACCOUNT_ID
R2_ACCESS_KEY_ID
R2_SECRET_ACCESS_KEY
R2_BUCKET_NAME
R2_ENDPOINT
CLOUDINARY_CLOUD_NAME
CLOUDINARY_API_KEY
CLOUDINARY_API_SECRET
SMTP_HOST
SMTP_PORT
SMTP_USER
SMTP_PASS
EMAIL_FROM
BUYER_APP_URL
ADMIN_APP_URL
```

**Frontend (Firebase — build-time env):**
```
VITE_API_BASE_URL
VITE_RAZORPAY_KEY_ID
VITE_GOOGLE_CLIENT_ID
```

### 14.3 Deployment Checklist

- [ ] MongoDB Atlas: connection string added to Render environment variables
- [ ] Cloudflare R2: private bucket created; CORS policy allows Render API origin for PUT operations
- [ ] Razorpay: webhook URL registered in dashboard pointing to `https://<render-api>/api/webhooks/razorpay`
- [ ] Firebase: both buyer-app and admin-app initialized with `firebase init hosting`, public directory set to `dist`
- [ ] Render: `POST_BUILD` command runs database index creation
- [ ] CORS on Express set to allow both Firebase Hosting URLs
- [ ] All environment variables validated at Express startup via Zod

---

## 15. Out of Scope

The following features are **explicitly excluded** from v1.0 of this application:

| Feature | Reason |
| --- | --- |
| Coupon & Discount Management | Excluded per project decision |
| Multi-seller marketplace | Single store seller only |
| Subscription / recurring billing | One-time purchases only |
| Physical product support | Digital PDF books only |
| Mobile native app (iOS/Android) | Web-only (responsive design) |
| Multi-currency support | Single currency (INR via Razorpay) |
| Real-time notifications (WebSockets) | Not required for v1 |
| Inventory / stock management | Not applicable for digital products |
| Social sharing features | Not required for v1 |
| Affiliate / referral program | Not required for v1 |

---

*End of SRS Document — Version 1.0.0*
*Last Updated: August 3, 2026*
