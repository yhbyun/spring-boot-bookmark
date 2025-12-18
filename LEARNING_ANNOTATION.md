# Spring Boot Annotation 학습 노트

이 문서는 프로젝트를 진행하며 학습한 Spring Boot의 핵심 Annotation과 개념들을 실제 프로젝트 코드를 예시로 정리한 노트입니다.

## 1. 의존성 주입 (Dependency Injection)

### @RequiredArgsConstructor
Lombok 라이브러리에서 제공하는 어노테이션으로, `final`이 선언된 모든 필드를 인자로 받는 **생성자**를 자동으로 생성해줍니다. Spring Framework 4.3부터는 클래스에 생성자가 하나만 존재할 경우 `@Autowired` 없이도 자동으로 의존성 주입(DI)이 수행됩니다.

**[예시 코드: AuthController.java]**
```java
@RestController
@RequiredArgsConstructor // 1. final 필드에 대한 생성자 자동 생성
public class AuthController {

    // 2. 생성자 주입을 통해 Spring Container가 관리하는 Bean들이 자동으로 연결됨
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;

    // ...
}
```

---

## 2. 컴포넌트 스캔과 Bean 등록 (Stereotype Annotations)

Spring은 `@Component`와 그 특수화된 어노테이션(`@Service`, `@Controller`, `@Repository`)이 붙은 클래스를 자동으로 스캔하여 **Singleton Bean**으로 등록합니다.

### @Component
가장 기본적인 범용 Bean 등록 어노테이션입니다. 특정 계층(Layer)에 속하지 않는 유틸리티성 클래스에 주로 사용됩니다.

**[예시 코드: JwtTokenProvider.java]**
```java
@Component // 암호화, 토큰 생성 등의 유틸리티 기능을 제공하므로 범용 @Component 사용
public class JwtTokenProvider {
    // ...
}
```

### @Service
`@Component`의 특수화된 형태로, **비즈니스 로직**을 수행하는 서비스 계층임을 명시합니다. 기능적으로는 `@Component`와 동일하지만, 개발자에게 "이곳에 핵심 로직이 있다"는 의미를 전달합니다.

**[예시 코드: CustomUserDetailsService.java]**
```java
@Service // "사용자 정보를 로드한다"는 비즈니스 로직을 수행하므로 @Service 사용
public class CustomUserDetailsService implements UserDetailsService {
    // ...
}
```

### Singleton Scope (싱글톤 스코프)
`@Component`, `@Service` 등으로 등록된 Bean들은 기본적으로 애플리케이션 내에서 **단 하나만 생성**되어 재사용됩니다. 따라서 상태(state)를 가지지 않도록(Stateless) 설계하는 것이 중요합니다.

#### 비교: @Component vs @Service
기능적으로 **`@Service`는 `@Component`를 포함(상속)**하고 있어 동작 방식은 동일합니다. 하지만 **의미적 차이**가 중요합니다.

| 구분 | @Component | @Service |
| :--- | :--- | :--- |
| **의미** | 범용 Bean | 비즈니스 로직 (Service Layer) |
| **용도** | 유틸리티, 보조 기능 (예: `JwtTokenProvider`) | 핵심 업무 로직 (예: `CustomUserDetailsService`) |
| **특징** | 가장 기본이 되는 어노테이션 | AOP 적용 시 서비스 계층만 타겟팅하기 유리함 |

#### 💡 참고
*   기능상으로는 `JwtTokenProvider`에 `@Service`를 붙여도 동작은 합니다.
*   하지만 `JwtTokenProvider`는 비즈니스 로직보다는 **암호화/토큰 발행이라는 기능(Utility)**을 제공하므로, 범용적인 **`@Component`**가 더 적절합니다.
*   반면 `CustomUserDetailsService`는 "사용자 정보를 로드한다"는 명확한 비즈니스 로직을 수행하므로 **`@Service`**가 적합합니다.

---

## 3. 수동 Bean 등록

### @Configuration & @Bean
개발자가 작성한 클래스가 아닌, 외부 라이브러리의 객체나 설정을 Bean으로 등록해야 할 때는 `@Configuration` 클래스 내부에서 `@Bean` 어노테이션을 사용합니다.

**[예시 코드: SecurityConfig.java]**
```java
@Configuration // 설정 클래스임을 명시
public class SecurityConfig {

    // AuthenticationManager는 Spring Security 내부 클래스이므로 @Component를 붙일 수 없음.
    // 따라서 @Bean을 사용하여 수동으로 Spring Context에 등록하고 다른 곳(AuthController)에서 주입받아 사용 가능하게 함.
    @Bean
    public AuthenticationManager authenticationManager(...) throws Exception {
        return authenticationConfiguration.getAuthenticationManager();
    }
}
```
