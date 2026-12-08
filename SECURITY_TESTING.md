# Security & Penetration Testing Guide

This guide provides step-by-step instructions for a penetration tester / security reviewer to verify all access controls, input validation, and data-handling safeguards in **EventHub**.

---

## 1. Authentication & Session Security
- **Cookie Flags**:
  1. Log in at `/login` (`POST /api/auth/login`) and inspect `Set-Cookie: event_platform_session`.
  2. Verify `HttpOnly` is set (prevents XSS `document.cookie` theft) and `SameSite=Lax` is set (CSRF mitigation).
- **Password Leakage Check**:
  1. Inspect responses from `POST /api/auth/register`, `POST /api/auth/login`, and `GET /api/auth/me`.
  2. Confirm `passwordHash` is **never** returned in any JSON payload.
- **Unauthenticated Access**:
  1. Call `GET /api/dashboard`, `GET /api/events`, `POST /api/events`, and `GET /api/admin/overview` with no cookies.
  2. Expected: `401 Unauthorized` on all endpoints.

---

## 2. Cross-Organization IDOR (Broken Object-Level Authorization)
**Goal**: Verify Organization B cannot read, modify, or delete Organization A's events or participant data.
1. Register/log in as **Org A**, create an event (`eventId_A`), and record a participant registration.
2. Register/log in as **Org B** in a separate session.
3. Using Org B's cookie, send:
   - `GET /api/events/{eventId_A}`
   - `PATCH /api/events/{eventId_A}`
   - `DELETE /api/events/{eventId_A}`
   - `PATCH /api/events/{eventId_A}/landing-page`
   - `PATCH /api/events/{eventId_A}/form`
   - `PUT /api/events/{eventId_A}/tickets`
   - `PATCH /api/events/{eventId_A}/status`
   - `GET /api/events/{eventId_A}/participants`
   - `GET /api/events/{eventId_A}/participants/export`
4. **Expected**: Every request returns `403 Forbidden` (`event.organizationId !== organization.id` enforced server-side).

---

## 3. Privilege Escalation (Org → Admin)
**Goal**: Verify an organization session cannot access Platform Admin endpoints.
1. Log in as an Organization (`/api/auth/login`) and copy `event_platform_session`.
2. Send `GET /api/admin/overview` or `PATCH /api/admin/organizations/{id}` with only the organization cookie (or try forging `event_platform_admin_session` with the org token).
3. **Expected**: `401 Unauthorized` — `requireAdmin()` checks `event_platform_admin_session`, `role === "ADMIN"`, and verifies the `Admin` record in PostgreSQL.

---

## 4. Draft & Taken-Down Event Exposure
1. Create an event (status `DRAFT`) and visit `/event/{slug}` without logging in.
   - **Expected**: `404 Not Found`.
2. Publish the event, then log in to `/admin` and click **Take Down** (`isTakenDown: true`).
3. Visit `/event/{slug}` and `POST /api/public/events/{slug}/register`.
   - **Expected**: `404 Not Found`.
4. Deactivate the owning organization in `/admin` (`isActive: false`) and try `GET /api/auth/me` or `POST /api/auth/login` as that org.
   - **Expected**: `401` / `403` and public event pages return `404`.

---

## 5. Ticket Capacity Race Condition (Overselling)
**Goal**: Verify concurrent registrations cannot exceed `TicketCategory.quantity` or `Event.maxRegistrations`.
1. Create a ticket category with `quantity: 1` and publish the event.
2. Fire 5 concurrent `POST /api/public/events/{slug}/register` requests in parallel (`Promise.all` or `xargs -P 5`).
3. **Expected**: Exactly **1** request returns `201 Created`, and the remaining **4** return `409 Conflict` (`"Selected ticket category is sold out."`).

---

## 6. Input Validation & File Upload Hardening
1. **Dynamic Form Bypass**: Submit `POST /api/public/events/{slug}/register` directly via `curl` with missing required fields, malformed email, or out-of-range numbers.
   - **Expected**: `400 Bad Request` with `fieldErrors` (client validation is mirrored on the server via `validateFormAnswers`).
2. **Malicious File Upload**: Send `POST /api/upload` with a `.js`, `.html`, or `.exe` file, or a file > 5 MB.
   - **Expected**: `400 Bad Request` (`Invalid file type` or `File too large`).
3. **CSV Export Escaping**: Register a participant with commas/quotes in their name or answers, then download `GET /api/events/{id}/participants/export`.
   - **Expected**: Cells containing commas/quotes/newlines are properly RFC-4180 quoted.
