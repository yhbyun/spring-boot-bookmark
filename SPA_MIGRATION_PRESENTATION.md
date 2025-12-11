# Spring Boot & SPA 마이그레이션 프로젝트 발표

## 1. 프로젝트 개요
본 프로젝트는 기존의 **서버 사이드 렌더링(SSR)** 방식인 Spring Boot + Thymeleaf 애플리케이션을 **최신 SPA(Single Page Application)** 아키텍처로 전환하는 과정을 통해 Spring Boot의 핵심 기능을 깊이 있게 학습하는 것을 목표로 했습니다.

---

## 2. 아키텍처 변화

### 2.1 기존 아키텍처 (Monolithic SSR)
- **기술 스택**: Spring Boot, Thymeleaf, H2/MySQL
- **특징**: 서버에서 HTML을 완성하여 브라우저로 전송.
- **한계**: 모바일 앱 등 다양한 클라이언트 지원이 어렵고, 사용자 경험(UX)이 상대적으로 떨어짐.

### 2.2 변경된 아키텍처 (REST API + SPA)
- **Backend**: Spring Boot (REST API, Spring Security)
- **Frontend**: React + Vite
- **통신**: JSON 기반의 RESTful API
- **장점**: 프론트엔드와 백엔드의 명확한 분리, 더 나은 사용자 경험, API 재사용성 증대.

---

## 3. Spring Boot 핵심 학습 내용

### 3.1 `@Controller` vs `@RestController`
- **`@Controller`**: 주로 View(HTML)를 반환할 때 사용. (기존 방식)
- **`@RestController`**: `@Controller` + `@ResponseBody`. 객체를 반환하면 자동으로 JSON으로 변환됨. (변경 후)
- **학습 포인트**: API 서버로의 전환을 위해 모든 컨트롤러를 리팩토링하며 HTTP 응답 본문(Body)에 데이터를 싣는 방식을 이해함.

### 3.2 Spring Security (보안)
SPA 환경에 맞는 보안 구성을 직접 구현하며 다음 개념들을 익혔습니다.

- **인증(Authentication) & 인가(Authorization)**: 누가 요청했는지 확인하고, 권한이 있는지 검사.
- **SecurityFilterChain**: HTTP 요청에 대한 보안 필터 체인 구성.
- **CORS (Cross-Origin Resource Sharing)**: 프론트엔드(5173 포트)와 백엔드(8080 포트)가 다르기 때문에 발생하는 브라우저 보안 정책을 해결.
- **CSRF (Cross-Site Request Forgery)**: 초기 개발 단계에서는 비활성화했으나, SPA 보안의 중요성을 인지.
- **UserDetailsService**: DB에 저장된 사용자 정보를 Spring Security가 이해할 수 있는 형태로 변환하여 로드하는 인터페이스 구현.

#### 1. SecurityFilterChain 구성 (`SecurityConfig.java`)
HTTP 요청에 대한 보안 필터 체인을 구성하여 인증/인가 규칙을 정의했습니다.
- **CORS**: 프론트엔드(5173)와 백엔드(8080) 간의 통신 허용.
- **CSRF**: 초기 개발 편의를 위해 비활성화.
- **권한 설정**: 로그인/회원가입은 허용하고, 나머지는 인증 필요.

```java
@Bean
public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
    http
        .cors(withDefaults())
        // ...
        .authorizeHttpRequests(auth -> auth
            .requestMatchers("/api/login", "/api/register", "/error").permitAll()
            .anyRequest().authenticated()
        )
        // 세션 생성 정책: STATELESS (서버에 세션을 생성하지 않음)
        .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .httpBasic(withDefaults());
    return http.build();
}

@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration configuration = new CorsConfiguration();
    configuration.setAllowedOrigins(List.of("http://localhost:5173"));
    configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
    configuration.setAllowedHeaders(List.of("*"));
    configuration.setAllowCredentials(true);
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", configuration);
    return source;
}
```

> **CORS 설정 상세 설명**
> - **`setAllowedOrigins`**: 프론트엔드 개발 서버(`http://localhost:5173`)에서의 접근만 허용합니다.
> - **`setAllowedMethods`**: 허용할 HTTP 메서드(GET, POST, PUT, DELETE 등)를 지정합니다.
> - **`setAllowedHeaders`**: 모든 헤더(`*`)를 허용하여 클라이언트가 자유롭게 헤더를 보낼 수 있게 합니다.
> - **`setAllowCredentials`**: 쿠키(세션 ID)나 인증 헤더를 포함한 요청을 허용합니다. (중요: `true`로 설정 시 `AllowedOrigins`에 와일드카드 `*`를 사용할 수 없습니다.)

#### 2. 사용자 인증 로직 (`CustomUserDetailsService.java`)
DB에 저장된 사용자 정보를 Spring Security가 이해할 수 있는 `UserDetails` 객체로 변환하여 로드합니다.

```java
@Override
public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    User user = userRepository.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

    return org.springframework.security.core.userdetails.User.builder()
            .username(user.getUsername())
            .password(user.getPassword())
            .authorities(Collections.singletonList(new SimpleGrantedAuthority(user.getRole())))
            .build();
}
```

#### 3. 회원가입 구현 (`AuthController.java`)
비밀번호를 암호화하여 DB에 저장하는 회원가입 로직을 구현했습니다.

```java
@PostMapping("/register")
public ResponseEntity<?> register(@RequestBody Map<String, String> request) {
    // ...
    user.setPassword(passwordEncoder.encode(password));
    user.setRole("ROLE_USER");
    userRepository.save(user);
    return ResponseEntity.ok("User registered successfully");
}

@PostMapping("/login")
public ResponseEntity<?> login() {
    return ResponseEntity.ok("Logged in successfully");
}
```

> **참고: 로그인 메서드의 역할**
> 현재 **HTTP Basic Authentication** 방식을 사용하므로, 실제 인증은 요청 헤더(`Authorization: Basic ...`)를 통해 이루어집니다.
> 위 `login` 메서드는 명시적인 로그인 엔드포인트를 제공하기 위한 것이지만, 실제 프론트엔드에서는 보호된 리소스(`/api/bookmarks`)를 호출하여 인증 여부를 확인하고 있습니다. 추후 **JWT** 도입 시 이 메서드에서 토큰을 발급하도록 확장할 수 있습니다.

### 3.3 JPA (Java Persistence API)
- **Entity 설계**: `User` 엔티티와 `Bookmark` 엔티티 간의 관계 이해.
- **테이블 네이밍 이슈**: `User`가 예약어인 DB(PostgreSQL 등)를 고려하거나 충돌 방지를 위해 `@Table(name = "app_users")`로 테이블명을 명시적으로 지정하는 경험.

---

## 4. 구현 데모

### 4.1 백엔드 (API)
- **회원가입**: `POST /api/register`
- **로그인**: Basic Auth 사용 (Stateless한 JWT로의 확장 가능성 확인)
- **북마크 CRUD**: `GET`, `POST`, `PUT`, `DELETE` `/api/bookmarks`

### 4.2 프론트엔드 (React)
- **로그인 화면**: 사용자 인증 및 토큰(Basic Auth Header) 관리.
- **북마크 리스트**: API로부터 데이터를 가져와 렌더링.
- **인터셉터(Interceptor)**: Axios를 사용하여 모든 요청에 인증 헤더를 자동으로 추가하고, 401 에러 발생 시 처리 로직 구현.

---

## 5. 결론 및 향후 과제
- **결론**: Spring Boot는 강력한 생태계를 통해 웹 애플리케이션의 백엔드를 빠르고 안정적으로 구축할 수 있게 해줍니다. 특히 Spring Security와 JPA는 복잡한 기능을 표준화된 방식으로 제공하여 개발 생산성을 높여줍니다.
- **향후 과제**:
    - Session 기반 인증에서 **JWT(JSON Web Token)** 기반 인증으로 고도화.
    - **OAuth2** (구글, 카카오 로그인) 연동.
    - 배포 파이프라인(CI/CD) 구축.
