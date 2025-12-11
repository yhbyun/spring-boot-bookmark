# API & Security Verification Walkthrough

## Overview
Verified the backend API endpoints and Security implementation. The application now supports full CRUD operations protected by Spring Security (Basic Auth).

## Part 1: API Verification (Pre-Security)
*Verified that `BookmarkController` works as a REST API.*
- **POST /api/bookmarks**: Created bookmark.
- **GET /api/bookmarks**: Retrieved list.
- **GET /api/bookmarks/{id}**: Retrieved single bookmark.
- **PUT /api/bookmarks/{id}**: Updated bookmark.
- **DELETE /api/bookmarks/{id}**: Deleted bookmark.

## Part 2: Security Verification
*Verified Authentication and Authorization.*

### 1. Unauthenticated Access
**Command:**
```bash
curl -I http://localhost:8080/api/bookmarks
```
**Result:** `401 Unauthorized`.

### 2. User Registration
**Command:**
```bash
curl -X POST http://localhost:8080/api/register \
-H "Content-Type: application/json" \
-d '{"username": "testuser2", "password": "password123"}'
```
**Result:** `200 OK` ("User registered successfully").

### 3. Authenticated Access
**Command:**
```bash
curl -u testuser2:password123 http://localhost:8080/api/bookmarks
```
**Result:** `200 OK` with list of bookmarks.

### 4. CORS Verification
*Verified Cross-Origin Resource Sharing negotiation.*

**Preflight Request (OPTIONS):**
```bash
curl -v -X OPTIONS http://localhost:8080/api/bookmarks \
-H "Origin: http://localhost:5173" \
-H "Access-Control-Request-Method: POST" \
-H "Access-Control-Request-Headers: Authorization, Content-Type"
```
**Result:** `200 OK` with headers:
- `Access-Control-Allow-Origin: http://localhost:5173`
- `Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS`
- `Access-Control-Allow-Credentials: true`

**Actual Request (GET with Origin):**
```bash
curl -v -H "Origin: http://localhost:5173" \
-u testuser2:password123 \
http://localhost:8080/api/bookmarks
```
**Result:** `200 OK` with `Access-Control-Allow-Origin: http://localhost:5173`.

## Notes
- **CSRF**: Disabled for now to facilitate API testing. Will need to be enabled/configured for the SPA.
- **Table Name**: `User` entity maps to `app_users` table to avoid reserved keyword conflicts.

## Part 3: Frontend Verification (SPA)
*Verified the React + Vite Frontend integration.*

### 1. Access Frontend
- **URL**: [http://localhost:5173](http://localhost:5173)
- **Result**: Login page loads successfully.

### 2. Login Flow
- **Credentials**: `testuser2` / `password123`
- **Action**: Enter credentials and click Login.
- **Result**: Successfully redirects to the Bookmark List view. `auth_token` is stored in `localStorage`.

### 3. Bookmark Management (UI)
- **List**: Displays all bookmarks fetched from `/api/bookmarks`.
- **Add**: Entering Title/URL/Description and clicking "Add" successfully creates a new bookmark and updates the list.
- **Edit**: Clicking "Edit" opens inline form; saving updates the bookmark.
- **Delete**: Clicking "Delete" removes the bookmark from the list.
- **Logout**: Clicking "Logout" clears the token and returns to the Login page.
