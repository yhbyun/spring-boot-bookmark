# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

---

# 프론트엔드 (React + Vite) 가이드

이 디렉토리는 Spring Boot 애플리케이션의 프론트엔드(SPA) 소스 코드를 담고 있습니다. React와 Vite를 사용하여 구축되었습니다.

## 사전 요구 사항

- **Node.js**: v18 이상 권장
- **npm**: Node.js 설치 시 함께 설치됨

## 설치 (Installation)

프로젝트 루트에서 `frontend` 디렉토리로 이동한 후 의존성을 설치합니다.

```bash
cd frontend
npm install
```

---

## 1. 개발 환경 (Development)

개발 중에는 Vite의 개발 서버를 사용하여 빠른 HMR(Hot Module Replacement) 기능을 활용할 수 있습니다.

### 실행 방법

```bash
npm run dev
```

- **접속 주소**: [http://localhost:5173](http://localhost:5173)
- **API 프록시**: `/api`로 시작하는 요청은 자동으로 백엔드(`http://localhost:8080`)로 전달됩니다. (`vite.config.js` 설정 참고)

---

## 2. 운영 환경 (Production)

운영 환경에 배포하기 위해서는 소스 코드를 최적화된 정적 파일로 빌드해야 합니다.

### 빌드 (Build)

```bash
npm run build
```

- 이 명령을 실행하면 `dist` 디렉토리에 최적화된 HTML, CSS, JavaScript 파일이 생성됩니다.
- 생성된 `dist` 폴더의 내용물을 웹 서버(Nginx, Apache 등)에 배포하거나, Spring Boot의 정적 리소스 경로(`src/main/resources/static`)로 복사하여 함께 배포할 수 있습니다.

### 미리보기 (Preview)

빌드된 결과물이 정상적으로 동작하는지 로컬에서 확인해 볼 수 있습니다.

```bash
npm run preview
```

- **주의**: 이 명령은 개발 서버가 아니라, `dist` 폴더에 빌드된 파일을 서빙합니다.

---

## 주요 스크립트 요약

| 명령어 | 설명 |
| --- | --- |
| `npm install` | 프로젝트 의존성 설치 |
| `npm run dev` | 개발 서버 실행 (HMR 지원) |
| `npm run build` | 운영 배포용 빌드 (dist 폴더 생성) |
| `npm run preview` | 빌드된 결과물 미리보기 |
| `npm run lint` | 코드 스타일 및 오류 검사 (ESLint) |
