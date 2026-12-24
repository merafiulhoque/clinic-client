# Clinic Management App

A full-stack clinic operations and appointment platform built with Next.js. It combines public doctor discovery and patient booking with clinic-owner tools for doctors, schedules, staff, appointments, walk-in patients, and patient queues.

The frontend is a Next.js App Router application that communicates with a separate REST API through server actions and a shared API client.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Application Routes](#application-routes)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [API Integration](#api-integration)
- [Authentication](#authentication)
- [Payment Flow](#payment-flow)
- [Project Structure](#project-structure)
- [Data and UI Conventions](#data-and-ui-conventions)
- [Development Guidelines](#development-guidelines)
- [Testing and Quality](#testing-and-quality)
- [Deployment](#deployment)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

## Features

### Public experience

- Clinic-themed landing page
- Dark and light themes
- Public doctor search
- Search by doctor name, clinic, location, and specialization
- Doctor schedules organized by date
- Available appointment slot selection
- Patient appointment registration
- Registration-only or registration-plus-consultation payment selection
- Razorpay checkout for online payments
- Appointment confirmation receipt
- Patient appointment lookup
- OTP-based appointment status verification
- Password reset request and reset flow
- Responsive navigation and layouts

### Clinic owner experience

- Owner signup and signin
- Clinic selection and clinic onboarding
- Clinic dashboard with statistics
- Add, view, and search doctors
- Assign doctors to clinics
- Configure doctor fees and schedules
- Create clinic members
- View clinic-member roles
- View appointments by:
  - Today
  - All appointments
  - Custom date range
- Walk-in patient registration
- Patient lookup
- Today's schedule selection
- Patient queue and queue status
- Sign-out flow

## Tech Stack

| Area | Technology |
|---|---|
| Framework | Next.js 16, App Router |
| UI | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Forms | React Hook Form |
| Validation | Zod |
| Server/client data | TanStack React Query |
| State management | Zustand |
| Icons | Lucide React |
| Payments | Razorpay Checkout |
| Linting | ESLint 9 |

## Architecture

This repository is the frontend client. It does not contain the backend API, database schema, or Prisma configuration.

The main request flow is:

```text
App Router page
  -> React Hook Form / Zod
  -> Next.js server action
  -> shared API client
  -> external REST API
  -> JSON or text response
  -> UI state, Zustand store, or React Query cache
```

### Server actions

The `src/actions` directory contains domain-specific Next.js server actions. They coordinate API calls and authentication headers, validate inputs, set cookies, and convert API responses into values that client components can consume.

Domains include:

- Authentication
- Clinics
- Clinic members
- Doctors
- Doctor-clinic assignments
- Schedules
- Public booking
- Patient management
- Appointments
- Payments

### Shared API client

The shared API client:

- Reads `API_BASE_URL`
- Sends JSON requests
- Supports credentials and custom headers
- Handles `204` responses
- Parses JSON API errors
- Reports text and network failure states
- Protects against unexpected HTML or Cloudflare challenge responses

### Client state

Zustand stores manage UI and short-lived application state such as:

- Authenticated user
- Active clinic
- Doctors
- Clinic members
- Theme
- Toast notifications

TanStack Query caches server data and manages loading, mutation, and refetch behavior.

## Application Routes

### Public and authentication routes

| Route | Purpose |
|---|---|
| `/` | Landing page |
| `/signin` | Sign in |
| `/signup` | Clinic-owner registration |
| `/password-reset-link` | Request a password reset link |
| `/password-reset/[uuid]` | Reset a password |
| `/not-found` | Custom not-found page |

### Public patient routes

| Route | Purpose |
|---|---|
| `/patients-corner` | Search for doctors |
| `/patients-corner/book/[publicId]/schedule` | View a doctor's weekly schedules |
| `/patients-corner/book/[publicId]/slots?date=YYYY-MM-DD` | Choose a slot and create a booking |
| `/status` | Look up appointment status |

### Authenticated owner routes

| Route | Purpose |
|---|---|
| `/clinics` | Choose an existing clinic or sign out |
| `/clinics/new` | Create a clinic |
| `/owner-dashboard` | Owner dashboard |
| `/owner-dashboard/doctors` | Doctor module landing |
| `/owner-dashboard/doctors/add` | Add a doctor |
| `/owner-dashboard/doctors/list` | View doctors |
| `/owner-dashboard/doctors/assign` | Assign a doctor to a clinic |
| `/owner-dashboard/doctors/schedule/create` | Create a doctor schedule |
| `/owner-dashboard/doctors/all-doctors-lookup` | Search registered doctors |
| `/owner-dashboard/clinic-members` | Clinic-member module |
| `/owner-dashboard/clinic-members/create` | Add a clinic member |
| `/owner-dashboard/clinic-members/view` | View clinic members |
| `/owner-dashboard/patient-module` | Patient module landing |
| `/owner-dashboard/patient-module/appointments` | View appointments |
| `/owner-dashboard/patient-module/walk-in` | Register a walk-in patient |
| `/owner-dashboard/patient-module/lookup` | Search for patients |
| `/owner-dashboard/patient-module/queue` | View the patient queue |

## Getting Started

### Prerequisites

Install:

- Node.js 20 or newer
- npm
- A running copy of the backend REST API
- A Razorpay test account for the payment flow

### 1. Clone the repository

```bash
git clone https://github.com/merafiulhoque/clinic-client.git
cd clinic-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local `.env` or `.env.local` file:

```env
API_BASE_URL=http://localhost:3001
NEXT_PUBLIC_RAZORPAY_TEST_API_KEY=rzp_test_replace_me
```

See [Environment Variables](#environment-variables) for details.

### 4. Start the development server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

The frontend and backend must use compatible CORS, cookie, and URL settings during local development.

## Environment Variables

| Variable | Required | Purpose |
|---|---:|---|
| `API_BASE_URL` | Yes | Base URL of the backend REST API |
| `NEXT_PUBLIC_RAZORPAY_TEST_API_KEY` | Payment flow | Razorpay public key used by the browser checkout |

Do not place the Razorpay secret key in `NEXT_PUBLIC_*` variables or in this repository.

For production, a Razorpay key may come from a separate environment variable depending on the payment component. The deployment configuration should use one consistent, clearly named public-key variable across all payment components.

### Example production configuration

```env
API_BASE_URL=https://api.example.com
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_replace_me
```

The API base URL is server-side configuration. Public Razorpay keys are visible to browsers and must never be confused with the server-side Razorpay secret.

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

Before delivery, run:

```bash
npm run lint
npm run build
```

## API Integration

API endpoint constants are defined in:

```text
src/shared/config/constants/api_endpoints.ts
```

The shared client is defined in:

```text
src/shared/api/index.ts
```

Server actions are grouped under:

```text
src/actions/
```

### Example API actions

```text
src/actions/auth/signin.ts
src/actions/clinics/createClinic.ts
src/actions/doctors/getDoctorsListAction.ts
src/actions/schedules/createNew.ts
src/actions/public/booking.ts
src/actions/patient-module/queue.ts
src/actions/payment/createOrder.ts
src/actions/payment/verifyPayment.ts
```

The API utility sends requests with `Content-Type: application/json` and can attach authorization headers for authenticated endpoints.

Successful JSON responses are parsed automatically. Successful text responses are returned as text. HTTP `204` responses resolve to `undefined`.

Expected JSON error shape:

```json
{
  "error": "User-facing error message"
}
```

## Authentication

Sign-in creates HTTP-only access and refresh token cookies.

- Access token lifetime: 1 hour
- Refresh token lifetime: 7 days
- Cookies use `httpOnly`
- Cookies use `sameSite: strict`
- Cookies use the secure flag in production

The access token is sent as a Bearer token when the frontend calls `/api/v1/auth/me` and other protected backend operations.

Authentication is reinforced at:

- Server layout level
- Next.js proxy/middleware level
- Individual server actions
- Backend authorization

Middleware cookie presence is not a substitute for server-side token validation. Protected backend endpoints must always validate the token and enforce role or clinic ownership.

## Payment Flow

The booking payment flow is:

1. The patient chooses an available slot.
2. The patient chooses a payment type.
3. The frontend starts a 30-minute payment countdown.
4. `createOrderAction` requests a Razorpay order from the backend.
5. Razorpay Checkout opens in the browser.
6. Razorpay returns the order ID, payment ID, and signature.
7. `verifyPaymentAction` sends the response to the backend.
8. The backend verifies the Razorpay signature.
9. The frontend displays the confirmed appointment receipt.

The frontend loads Razorpay Checkout from the root layout:

```text
https://checkout.razorpay.com/v1/checkout.js
```

Never trust payment status or amounts calculated only by the browser. The backend must verify:

- Razorpay signature
- Order ID
- Payment ID
- Currency
- Amount
- Appointment ownership
- Appointment and payment status

## Project Structure

```text
src/
├── actions/                 # Next.js server actions by domain
│   ├── appointments/
│   ├── auth/
│   ├── clinic-members/
│   ├── clinics/
│   ├── doctor-clinic/
│   ├── doctors/
│   ├── patient-module/
│   ├── payment/
│   ├── public/
│   └── schedules/
├── app/                     # App Router pages and layouts
│   ├── (authenticated)/     # Clinic-owner routes
│   ├── (public)/            # Public and authentication routes
│   ├── layout.tsx
│   └── not-found.tsx
├── components/
│   ├── layout/              # Navbar, sidebar, authenticated shell
│   ├── public/              # Public landing components
│   ├── re-usables/          # Booking, payment, queue, and form components
│   ├── ui/                  # Shared UI primitives
│   └── utility/             # Authentication initializer
└── shared/
    ├── api/                 # Shared REST API client
    ├── config/              # Routes and endpoint constants
    ├── hooks/               # Reusable hooks
    ├── lib/                 # Query client setup
    ├── providers/           # Query and theme providers
    ├── stores/              # Zustand stores
    ├── types/               # Shared types and Zod schemas
    └── utils/               # Formatters and URL helpers
```

## Data and UI Conventions

### Forms

Forms use React Hook Form together with Zod resolvers. Form types, schemas, and reusable validation helpers live in:

```text
src/shared/types/
```

### API mutations

Mutations use TanStack React Query. The UI should:

- Disable submissions while pending
- Show a loading state
- Display server-returned user-facing errors
- Refresh or invalidate related queries after success
- Avoid silently treating thrown production server-action errors as normal errors

### Theme

Theme state is persisted in local storage and applied before hydration to reduce theme flashing.

### Status values

Backend enums should be compared consistently across frontend components.

Examples of backend statuses may include:

```text
PENDING
CONFIRMED
CANCELLED
UNPAID
PARTIAL
PAID
```

Status components must use labels that are easy for users to read while retaining the raw enum values for API logic.

## Development Guidelines

- Keep API endpoints in `src/shared/config/constants/api_endpoints.ts`.
- Keep public routes in `src/shared/config/constants/urls.ts`.
- Add Zod schemas for external or user-submitted data.
- Prefer typed action results over thrown server-action errors.
- Keep payment verification on the backend.
- Do not store sensitive secrets in client components or `NEXT_PUBLIC_*` variables.
- Invalidate React Query cache entries after mutations.
- Keep one source of truth for reusable UI components and API types.
- Avoid hardcoded URLs outside the shared API and route configuration.
- Preserve responsive behavior for both desktop and mobile layouts.
- Add tests for every high-risk or revenue-bearing workflow.

## Testing and Quality

The project uses [Vitest](https://vitest.dev/) for unit tests and server-action integration tests. Tests run locally without a backend, database, or Razorpay account: external API calls are replaced with controlled mocks.

Run the tests with:

```bash
npm test
```

Run lint and the production build with:

```bash
npm run lint
npm run build
```

### What the test types mean

- **Unit test:** tests one small unit in isolation. For example, the search schema checks normalization and pagination rules, while API-client tests check response parsing and errors.
- **Integration test:** tests multiple pieces working together. The server-action tests exercise input validation, query/body construction, and the API-client call. The actual backend request is mocked, so these tests do not need a running API.
- **End-to-end (E2E) test:** runs the app and verifies a complete user flow through the browser. The project does not have automated E2E tests yet; manual browser testing remains separate.

Tests live alongside their related code as `*.test.ts` files. For example:

```text
src/shared/types/schemas.test.ts
src/shared/api/index.test.ts
src/actions/public/searchDoctors.test.ts
src/actions/payment/createOrder.test.ts
```

To run a single test file while developing:

```bash
npx vitest run src/actions/public/searchDoctors.test.ts
```

To watch tests and rerun them as files change:

```bash
npx vitest
```

### Continuous integration

The GitHub Actions workflow at `.github/workflows/ci.yml` runs on every push and pull request. It installs dependencies and runs lint, tests, and the production build. The workflow uses placeholder environment values only; it does not connect to production services or require secrets.

When a check fails, open the repository's **Actions** tab on GitHub, select the failed run, and read the first failing step and its error output. Fix the issue locally, rerun the matching command, and push the change.

### Good next tests

As you add tests, prioritize high-risk behavior:

- Authentication cookie creation and sign-out
- Booking input validation and duplicate-submission protection
- Appointment status OTP validation
- Queue date and status filtering
- Payment verification action behavior
- User-visible error handling for API failures

## Deployment

### Frontend

The application can be deployed on Vercel or any Node.js hosting platform that supports Next.js.

Before deployment:

1. Set `API_BASE_URL` to the public backend URL.
2. Set the environment-specific Razorpay public key.
3. Set a production-safe password-reset API URL.
4. Confirm secure cross-origin cookie configuration.
5. Confirm CORS allows the frontend origin.
6. Run lint and build locally.
7. Run end-to-end smoke tests against the production API.
8. Monitor server and client error logs.

### Checklist

- [ ] Backend is deployed and reachable
- [ ] Database migrations are applied
- [ ] Seed data exists for demo access
- [ ] Environment variables are configured
- [ ] HTTPS is enabled
- [ ] Razorpay credentials match the test or live account
- [ ] Payment webhooks and signature verification are configured
- [ ] Password reset emails or links are reliable
- [ ] CSP and security headers are reviewed
- [ ] Error monitoring is configured
- [ ] Backups and retention policies are defined

## Known Limitations

- This repository depends on a separate backend that is not included.
- No automated test suite is currently present.
- No CI workflow is currently present.
- Public OTP delivery and password-reset delivery may require production email or SMS integration.
- Razorpay environment variable names should be standardized across the payment components.
- Server-action response shapes should be audited and standardized.
- Queue real-time updates may require WebSockets or server-sent events.
- Payment expiry and unpaid-appointment cancellation require a scheduled worker.
- Staff, permissions, audit logs, and multi-clinic authorization need product-level hardening.
- Hardcoded seed or demo values must not be used in production.

## Roadmap

Potential production improvements:

- Complete a single typed server-action response pattern
- Add comprehensive automated tests
- Add CI/CD pipelines
- Centralize environment validation
- Consolidate duplicate Razorpay components
- Add role-based access control
- Add clinic-level authorization guards
- Add queue WebSocket or SSE updates
- Add cash, UPI, and online fee collection workflows
- Add payment expiry and cancellation workers
- Add appointment reminders
- Add email and SMS notifications
- Add audit logs
- Add patient medical history
- Add reporting and analytics
- Add downloadable receipts
- Add backup and restore procedures
- Add localization
- Add accessibility audits
- Add observability and application monitoring

## Contributing

1. Create a feature branch.
2. Follow the existing folder and naming conventions.
3. Add or update Zod validation when changing forms.
4. Keep API endpoints in shared constants.
5. Add tests for behavior changes.
6. Run lint and build before opening a pull request.

```bash
npm run lint
npm run build
```

## License

Add a license before public distribution or commercial use.
