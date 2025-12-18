# Security & JWT Implementation
> **Context**: Migrated from **Stateless Basic Auth** to **Stateless JWT Authentication**.

- **Dependencies**: Added `jjwt-api`, `jjwt-impl`, `jjwt-jackson`.
- **Components**:
  - `JwtTokenProvider`: Handles token generation/validation.
  - `JwtAuthenticationFilter`: Validates Bearer tokens.
  - `SecurityConfig`: Configured stateless session and filter chain.
  - `AuthController`: Handle registration and login.
- **Verification**:
  - `verify_jwt.sh` script confirmed full flow (Register -> Login -> Access).

### JWT Verification Steps
1. **Register**: `POST /api/register`
   ```bash
   curl -X POST http://localhost:8080/api/register -H "Content-Type: application/json" -d '{"username":"user","password":"pw"}'
   ```
2. **Login**: `POST /api/login` (Returns Token)
   ```bash
   curl -X POST http://localhost:8080/api/login -H "Content-Type: application/json" -d '{"username":"user","password":"pw"}'
   ```
3. **Access Protected API**:
   ```bash
   curl -H "Authorization: Bearer <TOKEN>" http://localhost:8080/api/bookmarks
   ```
