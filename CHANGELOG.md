# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [4.0.0] - 2026-04-06

### Added
- **Auth middleware** with `crypto.timingSafeEqual()` API key validation (`server/src/middleware/auth.js`)
- **Circuit breaker** pattern with CLOSED/OPEN/HALF_OPEN states (`server/src/utils/circuitBreaker.js`)
- **Structured JSON logging** with request IDs (`server/src/utils/logger.js`, `server/src/middleware/requestLogger.js`)
- **Retry logic** for SerpAPI (2 retries) and OpenAI (1 retry) with backoff
- **Prompt versioning** - externalized prompts to `.txt` files (`server/src/prompts/`)
- **Backend test suite** - 68 tests with Jest + Supertest (99.23% statement coverage)
- **Frontend test suite** - 112 tests with Karma/Jasmine (97.2% statement coverage)
- **GitHub Actions CI** pipeline with 5 jobs: lint, test-frontend, build, test-backend, security-audit
- **Docker support** - multi-stage Dockerfiles for backend and frontend + docker-compose + nginx
- **ESLint v10** flat config with TypeScript support (`eslint.config.mjs`)
- **Prettier** configuration for consistent code formatting
- **Husky + lint-staged** pre-commit hooks
- **Health endpoint** enhanced with circuit breaker states and memory usage
- **Input validation** module (`server/src/validators/input.js`)
- **CORS middleware** with configurable allowed origins
- **Rate limiting** middleware (50 req/15min)
- **Security middleware** with Helmet.js
- **Project scorecard** with 41 metrics across 9 categories (`docs/SCORECARD.md`)

### Changed
- **BREAKING:** Backend refactored from monolithic `server.js` (262 LOC) to 14 modular files
- **BREAKING:** Server entry point now imports from `src/app.js` instead of inline code
- ESLint migrated from `.eslintrc.json` to flat config format (`eslint.config.mjs`)
- `.env.example` rebuilt (was corrupted with UTF-16 encoding)
- Frontend template warnings fixed (removed 9 redundant `?? 0` operators)
- Backend npm scripts updated for Windows compatibility

### Security
- API key authentication required for `/api/` endpoints
- Timing-safe comparison prevents timing attacks on API key validation
- Non-root Docker user (`appuser`) in backend container
- Helmet.js security headers (HSTS, nosniff, X-Frame-Options, XSS-Protection)

### Performance
- Circuit breaker prevents cascading failures to external APIs
- Retry with backoff reduces perceived latency on transient errors
- Docker multi-stage builds minimize image size (node:22-alpine)

## [3.1.0] - 2026-04-05

### Added
- Initial project with Angular 19 frontend and Express.js backend
- LinkedIn profile search via SerpAPI
- AI analysis with OpenAI GPT-4o-mini
- Dark mode with theme toggle
- Responsive UI with Tailwind CSS
- 19 professional documentation files

## [2.0.0] - 2025-10-07

### Added
- Theme system (dark/light mode) with Angular Signals (`ThemeService`)
- Animated toggle with sun/moon icons and localStorage persistence
- Glassmorphism UI with backdrop-blur, multi-layer gradients, and hover transforms
- Professional footer with developer info, dynamic copyright, and tech stack badges
- Circular avatars with initials and gradient styling in results table
- Redesigned alert system with animated icons

### Changed
- Global background changed to animated gradient with 300ms transitions
- Form inputs updated to `rounded-xl` with improved contrast and themed placeholders
- Tailwind config updated with `darkMode: 'class'`
- Downgraded Tailwind CSS from 4.x to 3.4.17 for PostCSS compatibility

### Fixed
- Compilation error with Tailwind CSS 4.x
- PostCSS plugin incompatibility
- Linting warning for unused `RouterOutlet`
- Color contrast issues in dark mode

## [1.0.0] - 2025-10-07

### Added
- Reactive form with validations
- n8n webhook integration
- Responsive results table
- HTTP interceptor with timeout
- Express proxy server
- Error handling
- Tailwind CSS styling
- Accessibility support
- README, TESTING.md, and inline code comments
