# Spring Boot JWT 인증 구현 계획

이 계획서는 Spring Boot 프로젝트에 JWT(JSON Web Token) 기반 인증을 도입하여, 무상태(Stateless) API 인증 방식을 학습하고 구현하는 것을 목표로 합니다.

## 목표
- 기존 Basic Auth(Stateless) 기반 인증을 JWT 기반 인증으로 전환
- JWT 생성, 검증 로직 이해 및 구현
- Spring Security 필터 체인에 JWT 필터 통합

## 사용자 리뷰 필요 사항
- **의존성 추가**: `io.jsonwebtoken` 라이브러리를 추가합니다.
- **인증 방식 변경**: 기존 로그인 방식이 Authorization 헤더에 Bearer Token을 싣는 방식으로 변경됩니다.

## 변경 제안

### 1. 의존성 관리
#### [MODIFY] [pom.xml](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/pom.xml)
- `jjwt-api`, `jjwt-impl`, `jjwt-jackson` 의존성 추가

### 2. JWT 코어 로직 구현
#### [NEW] [JwtTokenProvider.java](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/src/main/java/com/example/bookmark/security/JwtTokenProvider.java)
- 토큰 생성 (Create)
- 토큰에서 사용자 정보 추출 (Parse)
- 토큰 유효성 검증 (Validate)

### 3. 인증 필터 구현
#### [NEW] [JwtAuthenticationFilter.java](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/src/main/java/com/example/bookmark/filter/JwtAuthenticationFilter.java)
- 요청 헤더에서 토큰 추출
- 토큰 유효성 검사 후 SecurityContext에 인증 정보 설정

### 4. 보안 설정 업데이트
#### [MODIFY] [SecurityConfig.java](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/src/main/java/com/example/bookmark/config/SecurityConfig.java)
- `JwtAuthenticationFilter` 를 `UsernamePasswordAuthenticationFilter` 앞에 배치
- 세션 정책을 STATELESS로 설정
- Form Login, Http Basic 비활성화

### 5. 로그인 컨트롤러 개선
#### [MODIFY] [AuthController.java](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/src/main/java/com/example/bookmark/controller/AuthController.java)
- 로그인 성공 시 JWT 토큰 발급 및 반환 로직 추가

## 검증 계획

### 자동화 테스트
- `curl` 또는 `httpie`를 사용하여 회원가입, 로그인(토큰 발급), 토큰을 이용한 보호된 리소스 접근 테스트

### 수동 검증
1. `/api/register` 로 회원 가입
2. `/api/login` 으로 로그인 및 Access Token 획득
3. 획득한 토큰을 Header(`Authorization: Bearer <token>`)에 담아 `/api/bookmarks` 등 보호된 API 호출
