# Spring Boot JWT 인증 마이그레이션

이 문서는 기존 Session 기반 인증 방식을 **JWT(JSON Web Token)** 기반의 Stateless 인증 방식으로 마이그레이션한 내용과 구현 사항을 공유하기 위해 작성되었습니다.

---

## 1. JWT 소개 (Introduction to JWT)

### 1.1 JWT 구조 (Structure)
JWT(JSON Web Token)는 `Header.Payload.Signature` 세 부분으로 구성된 문자열입니다.
- **Header**: 토큰 타입(JWT)과 해싱 알고리즘(HS256 등) 정보
- **Payload**: 사용자 ID, 만료 시간(exp), 발급 시간(iat) 등 실질적인 데이터(Claims)
- **Signature**: Header와 Payload를 비밀키로 서명한 값 (위변조 방지)

### 1.2 동작 원리 (Statelessness)
JWT는 **그 자체로 인증 정보를 포함(Self-contained)**하고 있습니다.
- 서버는 별도의 세션 저장소에서 "현재 유효한 토큰인지"를 확인하지 않습니다.
- 단지 **서명(Signature)**이 올바른지, **유효기간(Expiration)**이 지나지 않았는지만 검증합니다.
- 따라서 서버의 상태(State)와 무관하게 인증을 처리할 수 있어 확장성(Scalability)이 뛰어납니다.

---

## 2. 마이그레이션 개요 (Migration Overview)

### 목표
- **Secure Authentication**: 매 요청마다 비밀번호를 전송하는 Basic Auth의 보안 취약점 개선
- **Token Based**: 사용자 정보를 포함하고 확장이 용이한 토큰 기반 인증 도입

### 변경 전/후 비교
| 구분 | 기존 (Basic Auth) | 변경 후 (JWT) |
|---|---|---|
| **인증 수단** | ID/Password (Every Request) | Access Token (After Login) |
| **보안성** | 매 요청마다 비밀번호 노출 위험 | 토큰 탈취 시 만료 시간 존재 |
| **전송 방식** | HTTP Header (`Authorization: Basic <base64>`) | HTTP Header (`Authorization: Bearer <token>`) |
| **상태 관리** | Stateless (설정 기반) | Stateless (토큰 기반) |

---

## 3. 주요 구현 내용 (Implementation Details)

### 3.1 의존성 추가 ([pom.xml](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/pom.xml))
JJWT(Java JWT) 라이브러리를 사용하여 토큰 생성 및 검증 기능을 구현했습니다.
```xml
<dependency>
    <groupId>io.jsonwebtoken</groupId>
    <artifactId>jjwt-api</artifactId>
    <version>0.11.5</version>
</dependency>
<!-- impl, jackson dependencies... -->
```

### 3.2 JWT 토큰 제공자 ([JwtTokenProvider.java](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/src/main/java/com/example/bookmark/security/JwtTokenProvider.java))
핵심 보안 모듈로, 다음 기능을 담당합니다:
- **`generateToken`**: 인증된 사용자 정보를 기반으로 Access Token 생성 (HMAC SHA256 서명)
- **`validateToken`**: 토큰 위변조, 만료 여부 검증
- **`getUsernameFromJWT`**: 토큰 payload에서 사용자 ID 추출

### 3.3 인증 필터 ([JwtAuthenticationFilter.java](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/src/main/java/com/example/bookmark/filter/JwtAuthenticationFilter.java))
Spring Security 필터 체인 앞단에 위치하여 모든 요청을 가로챕니다.
1. HTTP Header에서 `Authorization` 값 추출
2. `Bearer ` 접두사 제거 후 토큰 파싱
3. 토큰 유효성 검증 성공 시 `SecurityContext`에 인증 정보(`Authentication`) 설정

### 3.4 보안 설정 ([SecurityConfig.java](file:///Users/yhbyun/work/study/spring-boot/spring-boot-bookmark/src/main/java/com/example/bookmark/config/SecurityConfig.java))
- **Session Policy**: `STATELESS`로 설정하여 서버가 세션을 생성하지 않도록 강제함
- **Filter Chain**: `UsernamePasswordAuthenticationFilter` 이전에 `JwtAuthenticationFilter` 실행

### 3.5 JWT 설정 (Configuration)
`application.properties` 파일에서 비밀키와 만료 시간을 설정할 수 있습니다.
```properties
# 비밀키 (32byte 이상 권장)
jwt.secret=verysecretkeythatislongenoughformacsha256algorithmneeds32bytes

# 만료 시간 (단위: ms, 예: 1시간 = 3600000)
jwt.expiration=3600000
```

---

## 4. API 사용 흐름 (Authentication Flow)

### Step 1: 회원가입 (Registration)
```bash
POST /api/register
Body: { "username": "user1", "password": "password" }
```

### Step 2: 로그인 및 토큰 발급 (Login)
로그인 성공 시 JSON 형태로 JWT 토큰을 반환합니다.
```bash
POST /api/login
Body: { "username": "user1", "password": "password" }
Response: { "token": "eyJh..." }
```

### Step 3: 인증된 자원 접근 (Access Resource)
발급받은 토큰을 헤더에 포함하여 요청합니다.
```bash
GET /api/bookmarks
Header: Authorization: Bearer eyJh...
```

---

## 5. 데모 및 검증 (Verification)
프로젝트 루트의 `verify_jwt.sh` 스크립트를 통해 전체 인증 흐름을 자동으로 검증할 수 있습니다.

> [!TIP]
> **테스트 방법**: 터미널에서 `./verify_jwt.sh` 를 실행하면 회원가입부터 로그인, 자원 접근까지 자동으로 수행됩니다.

---

## 6. JWT 토큰 디버깅 및 파싱 (Debugging JWT)

발행된 토큰의 내용을 확인하는 3가지 방법입니다.

### 6.1 온라인 도구
[jwt.io](https://jwt.io) 사이트에 접속하여 토큰을 입력하면 즉시 디코딩된 Header와 Payload를 확인할 수 있습니다.

> [!IMPORTANT]
> **Invalid Signature**가 표시되는 것은 정상입니다. `jwt.io`가 우리 서버의 비밀키를 모르기 때문입니다.
> 우측 하단 **VERIFY SIGNATURE** 박스의 `your-256-bit-secret` 부분에 우리 서버의 비밀키(`verysecretkeythatislongenoughformacsha256algorithmneeds32bytes`)를 입력하면 **Signature Verified**로 변경됩니다.

### 6.2 터미널 (Base64 Decoding)
Payload(중간 부분)는 Base64로 인코딩되어 있으므로 터미널에서 바로 확인 가능합니다.
```bash
# 토큰의 Payload 부분만 추출하여 디코딩
echo $TOKEN | cut -d. -f2 | base64 -d
```

### 6.3 Java Code
`JwtTokenProvider` 내부 로직을 통해 파싱합니다.
```java
Jwts.parserBuilder()
    .setSigningKey(key)
    .build()
    .parseClaimsJws(token)
    .getBody();
```

---
**Q&A**
추가적인 보안 설정(Refresh Token, 예외 처리 등)은 다음 단계에서 진행할 예정입니다.
