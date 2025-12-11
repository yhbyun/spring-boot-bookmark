# SPA 마이그레이션 및 보안 구현 계획

## 목표
기존의 서버 사이드 렌더링(Thymeleaf) 방식인 Spring Boot 애플리케이션을 최신 SPA(Single Page Application) 아키텍처로 전환합니다. 동시에 Spring Security를 사용하여 강력한 API 보안을 적용하고 사용자 인증을 관리합니다.

## 사용자 검토 필요 사항
> [!IMPORTANT]
> **아키텍처 변경**: Thymeleaf(서버 사이드 렌더링)에서 React 기반 SPA(클라이언트 사이드 렌더링)로 전환합니다. 이는 프론트엔드를 위한 별도의 빌드 단계가 필요하거나 Spring Boot에서 정적 자원을 제공해야 함을 의미합니다.
>
> **보안 모델**: 초기에는 구현의 단순함과 표준 브라우저 보안(HttpOnly 쿠키)을 위해 **세션 기반 인증**을 구현할 예정입니다. 만약 엄격한 무상태(Stateless)가 요구된다면 **JWT**를 고려할 수 있습니다. **추천: 세션 기반** (현재 학습 단계에서 Spring Security의 보안 모범 사례(CSRF, HttpOnly 등)를 익히기에 적합합니다.)

## 변경 제안

### 백엔드 (Spring Boot)

#### [수정] `pom.xml`
- `spring-boot-starter-security` 의존성을 추가합니다.
- (선택 사항) `spring-boot-starter-validation`이 없다면 추가합니다.

#### [수정] `BookmarkController.java`
- `@Controller`를 `@RestController`로 변경합니다.
- 메소드들이 String(뷰 이름) 대신 `ResponseEntity<?>` 또는 DTO를 반환하도록 수정합니다.
- `Model` 파라미터를 제거합니다.

#### [신규] `SecurityConfig.java`
- `SecurityFilterChain`을 구성합니다.
- 프론트엔드 개발 서버(예: localhost:5173)에서의 요청을 허용하기 위해 CORS(Cross-Origin Resource Sharing)를 설정합니다.
- CSRF 보호(CookieCsrfTokenRepository)를 설정합니다.
- 공개 엔드포인트(예: `/api/login`, `/api/register`)와 보호된 엔드포인트를 정의합니다.

#### [신규] `User` 엔티티 및 서비스 (최소 기능)
- 간단한 `User` 엔티티(username, password)를 생성합니다.
- Spring Security 인증을 위한 `UserDetailsService`를 구현합니다.

### 프론트엔드 (React + Vite)

#### [신규] `frontend/` 디렉토리
- 리포지토리 내부에 새로운 Vite 프로젝트를 초기화합니다. (권장 경로: `src/main/frontend` 또는 루트의 `frontend` 폴더)
- 기술 스택: React, Axios, CSS (Vanilla 또는 Tailwind).

#### [신규] 프론트엔드 컴포넌트
- `LoginPage`: 아이디/비밀번호 입력 폼.
- `BookmarkList`: 북마크 목록 표시.
- `BookmarkForm`: 북마크 추가/수정.
- `ApiClient`: 401/403 오류 및 CSRF 토큰을 처리하는 중앙화된 Axios 인스턴스.

## 검증 계획

### 자동화 테스트
- **백엔드**: `MockMvc` 테스트를 통해 API 엔드포인트가 JSON을 반환하고 보안 규칙(인증되지 않은 경우 401)을 준수하는지 확인합니다.
- **보안**: 로그인 성공/실패, 보호된 리소스 접근 테스트를 수행합니다.

### 수동 검증
- Spring Boot 애플리케이션 실행.
- Vite 개발 서버 실행.
- 로그인 흐름 검증.
- 북마크 CRUD 작업 검증.
- 로그아웃 검증.
