# 프론트엔드 JWT 도입 구현 계획

이 문서는 React 프론트엔드 애플리케이션의 인증 방식을 기존 Basic Auth 기반에서 **JWT(JSON Web Token)** 방식으로 마이그레이션하기 위한 세부 단계를 설명합니다.

## 목표
- **토큰 저장소**: 응답받은 JWT를 안전하게 저장합니다 (예: `localStorage` 또는 `sessionStorage`).
- **요청 인터셉터 (Interceptor)**: 백엔드로 보내는 모든 API 요청에 자동으로 JWT를 첨부합니다.
- **로그인 처리**: JWT 응답을 처리하도록 로그인 로직을 업데이트합니다.
- **로그아웃 처리**: 로그아웃 시 저장된 JWT를 제거합니다.

## 사용자 검토 필요 사항
> [!IMPORTANT]
> **저장 전략**: 마이그레이션의 단순함을 위해 **`localStorage`**를 사용할 예정입니다. 프로덕션 환경에서 더 높은 보안(XSS 방지)을 위해서는 `HttpOnly` 쿠키 사용이 권장되지만, 이는 백엔드 변경(쿠키를 통한 토큰 전송)이 필요합니다. 현재 백엔드 구현에 맞춰 `localStorage` + `Authorization Header` 방식을 진행합니다.

## 변경 제안

### 1. API 클라이언트 설정
#### [MODIFY] [frontend/src/api/axios.js](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/frontend/src/api/axios.js)
- **Request Interceptor**: 스토리지에서 토큰을 읽어와 `Authorization: Bearer <token>` 헤더를 설정하는 인터셉터를 추가합니다.
- **CORS 설정**: `withCredentials: true`는 JWT 방식에서 필수적인 것은 아니지만(쿠키 미사용 시), 유지해도 무방합니다. 핵심은 헤더 설정입니다.

### 2. 로그인 컴포넌트
#### [MODIFY] [frontend/src/components/LoginPage.jsx](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/frontend/src/components/LoginPage.jsx)
- 로그인 성공 핸들러를 업데이트합니다.
- 단순히 리다이렉트하는 대신, 응답 데이터(`data`)에서 `token`을 추출합니다.
- 토큰 저장: `localStorage.setItem('jwtToken', token)`.

### 3. 로그아웃 로직
- 로그아웃 함수/핸들러를 생성합니다 (예: `App.jsx` 또는 Navbar 컴포넌트).
- 반드시 `localStorage.removeItem('jwtToken')`을 실행해야 합니다.
- 이후 로그인 페이지로 리다이렉트합니다.

## 검증 계획
### 수동 검증
1.  **로그인**: 계정 정보 입력 -> 개발자 도구 > Application > Local Storage 확인 -> `jwtToken` 존재 여부 검증.
2.  **API 호출**: 동작 수행 (예: 북마크 조회) -> Network 탭 확인 -> 요청 헤더에 `Authorization: Bearer eyJ...` 포함 여부 검증.
3.  **로그아웃**: 로그아웃 클릭 -> Local Storage 비워짐 확인 -> 로그인 페이지 리다이렉트 검증.
