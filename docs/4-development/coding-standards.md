# Coding Standards: LinkedIn Scraping Web App

> **Version:** 1.0.0
> **Fecha:** 2026-04-05
> **Autor:** NXT Dev
> **Aplica a:** Frontend (Angular 19 + TypeScript) y Backend (Express.js / Node.js)

---

## 1. Principios Generales

1. **KISS** -- Keep It Simple. Preferir soluciones simples y legibles.
2. **DRY** -- No repetir logica. Extraer en funciones/servicios reutilizables.
3. **YAGNI** -- No agregar funcionalidad que no se necesita ahora.
4. **Fail Fast** -- Validar inputs temprano, fallar con mensajes claros.
5. **Single Responsibility** -- Una funcion, un proposito. Un componente, una responsabilidad.
6. **Explicit over Implicit** -- Preferir imports explicitos, tipado explicito, dependencias declaradas.

---

## 2. Estructura de Proyecto

### 2.1 Frontend (Angular)

```
src/app/
├── core/                    # Singleton services, interceptors, guards
│   ├── http/                # Servicios HTTP (uno por dominio)
│   ├── services/            # Servicios de estado/utilidad
│   └── interceptors/        # HTTP interceptors funcionales
├── features/                # Funcionalidades de negocio
│   └── [feature-name]/      # Cada feature en su carpeta
│       └── [component]/     # Componentes de la feature
├── shared/                  # Componentes reutilizables
│   └── ui/                  # Componentes de presentacion
└── app.config.ts            # Configuracion de providers
```

**Reglas:**
- `core/` contiene servicios `providedIn: 'root'` que se instancian una sola vez
- `features/` contiene componentes y logica especifica de cada feature
- `shared/` contiene componentes que se reutilizan en multiples features
- No crear carpetas vacias ni archivos placeholder

### 2.2 Backend (Express)

```
server/
├── server.js                # Entry point y configuracion
├── routes/                  # Definiciones de rutas
├── services/                # Logica de negocio (SerpAPI, OpenAI)
├── middleware/               # Middleware custom (validation, etc.)
├── utils/                   # Funciones utilitarias
└── package.json
```

**Nota:** Actualmente el backend esta en un solo archivo. La estructura de arriba es el objetivo al modularizar.

---

## 3. Naming Conventions

### 3.1 Archivos

| Tipo | Patron | Ejemplo |
|------|--------|---------|
| Componente Angular | `kebab-case.component.ts` | `search-form.component.ts` |
| Servicio Angular | `kebab-case.service.ts` | `linkedin.service.ts` |
| Interceptor | `kebab-case.interceptor.ts` | `http-timeout.interceptor.ts` |
| Guard | `kebab-case.guard.ts` | `auth.guard.ts` |
| Interface / Type | Dentro del servicio o en `models/` | `linkedin.service.ts` (interfaces al inicio) |
| Test | `kebab-case.spec.ts` | `linkedin.service.spec.ts` |
| Environment | `environment[.suffix].ts` | `environment.prod.ts` |

### 3.2 Codigo TypeScript

| Elemento | Convencion | Ejemplo |
|----------|-----------|---------|
| Clases | PascalCase | `SearchFormComponent` |
| Interfaces | PascalCase (sin prefijo `I`) | `CandidateProfile` |
| Type aliases | PascalCase | `SearchState`, `ErrorCode` |
| Variables | camelCase | `searchForm`, `errorMessage` |
| Constantes (modulo) | UPPER_SNAKE_CASE | `REQUEST_TIMEOUT`, `TIMEOUT_MS` |
| Funciones | camelCase | `validateInput()`, `sanitize()` |
| Propiedades privadas | camelCase (sin prefijo `_`) | `private handleError()` |
| Observables | Sufijo `$` (opcional) | `results$` |
| Signals | Sin sufijo especial | `isDarkMode` |
| Booleanos | Prefijo `is`, `has`, `can` | `isLoading`, `isRetryable` |
| Event handlers | Prefijo `on` | `onSubmit()`, `onToggle()` |

### 3.3 Codigo JavaScript (Backend)

Mismas convenciones que TypeScript, excepto:
- Sin anotaciones de tipo (hasta que se migre a TypeScript)
- Constantes de entorno en UPPER_SNAKE_CASE: `SERPAPI_KEY`, `NODE_ENV`

### 3.4 CSS / Tailwind

| Elemento | Convencion | Ejemplo |
|----------|-----------|---------|
| Clases custom | kebab-case | `gradient-primary`, `hover-scale` |
| BEM (cuando aplique) | `block__element--modifier` | `alert__icon`, `input--error` |
| Tailwind utilities | Directamente en HTML | `flex items-center gap-3` |
| CSS custom properties | `--color-*`, `--spacing-*` | `var(--color-text-primary)` |

---

## 4. Angular: Guia Especifica

### 4.1 Componentes

```typescript
// CORRECTO: Standalone component con imports explicitos
@Component({
  selector: 'app-feature-name',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './feature-name.component.html',
  styleUrl: './feature-name.component.css'
})
export class FeatureNameComponent {
  // 1. Inyeccion de dependencias
  private service = inject(ServiceName);

  // 2. Propiedades publicas (para el template)
  state: FeatureState = 'idle';
  results: Item[] = [];

  // 3. Propiedades computadas (getters)
  get isLoading(): boolean {
    return this.state === 'loading';
  }

  // 4. Lifecycle hooks
  ngOnInit(): void { }

  // 5. Metodos publicos (event handlers)
  onSubmit(): void { }

  // 6. Metodos privados
  private processData(): void { }
}
```

**Reglas:**
- Usar `standalone: true` en todos los componentes
- Usar `inject()` function para DI (patron moderno, preferido sobre constructor injection)
- Usar `@if` / `@for` (control flow nativo) en vez de `*ngIf` / `*ngFor`
- No acceder al DOM directamente (`document.getElementById`). Usar `ViewChild` o `Renderer2`
- Desuscribirse de Observables con `takeUntilDestroyed()` o `DestroyRef`

### 4.2 Servicios

```typescript
@Injectable({ providedIn: 'root' })
export class FeatureService {
  private http = inject(HttpClient);

  getData(): Observable<Result> {
    return this.http.get<ApiResponse>(environment.API_URL).pipe(
      map(response => this.transformResponse(response)),
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    // Mapear errores a mensajes legibles
    return throwError(() => new AppError(message, code));
  }
}
```

**Reglas:**
- Un servicio HTTP por dominio (`LinkedinService`, no `ApiService` generico)
- Siempre tipar respuestas con interfaces
- Manejar errores en el servicio, no en el componente
- Usar operadores RxJS (`map`, `catchError`, `tap`) en el pipe

### 4.3 Interceptores

```typescript
// CORRECTO: Functional interceptor (Angular 19)
export const myInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    // operadores
  );
};
```

**Reglas:**
- Usar `HttpInterceptorFn` (funcional), no `HttpInterceptor` (class-based legacy)
- Registrar en `appConfig` con `withInterceptors([])`
- No mutar el request original, usar `req.clone()`

### 4.4 State Management

Para este proyecto (pequenio), el manejo de estado es local por componente:

```typescript
// Estado como type union (state machine)
type SearchState = 'idle' | 'loading' | 'success' | 'empty' | 'error';

// Para estado global (tema), usar Signals
isDarkMode = signal<boolean>(false);
```

**Reglas:**
- Estado local con propiedades del componente o Signals
- Estado global (tema, auth) con servicios singleton + Signals
- No usar NgRx/NGXS a menos que la complejidad lo justifique
- Definir estados posibles como union types

---

## 5. Backend: Guia Especifica

### 5.1 Estructura de Ruta

```javascript
// CORRECTO: Validar primero, luego procesar
app.post('/api/resource', async (req, res) => {
  try {
    // 1. Validar input
    const validation = validateInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: validation.error,
        code: validation.code
      });
    }

    // 2. Sanitizar
    const data = sanitize(req.body);

    // 3. Logica de negocio
    const result = await processData(data);

    // 4. Responder
    return res.json({ success: true, data: result });
  } catch (error) {
    // 5. Manejar errores
    return handleRouteError(error, res);
  }
});
```

### 5.2 Formato de Respuesta API

```javascript
// Exito
{ "success": true, "data": {}, "total": 0 }

// Error
{ "success": false, "error": "Mensaje legible", "code": "ERROR_CODE" }
```

**Reglas:**
- Siempre incluir `success: boolean` en la respuesta
- Errores con `error` (mensaje humano) y `code` (codigo maquina)
- HTTP status codes correctos (400 validacion, 401 auth, 429 rate limit, 500 interno)
- Nunca exponer stack traces ni informacion interna en produccion

### 5.3 Variables de Entorno

```bash
# .env (NUNCA commitear)
SERPAPI_KEY=sk-...
OPENAI_API_KEY=sk-...
ALLOWED_ORIGINS=http://localhost:4200
NODE_ENV=development
PORT=3000
```

**Reglas:**
- Validar variables requeridas al inicio (`if (!VAR) process.exit(1)`)
- Usar `dotenv` solo en desarrollo
- Documentar todas las variables en `.env.example` (sin valores reales)
- NUNCA hardcodear secrets en el codigo

---

## 6. Seguridad

### 6.1 Reglas Mandatorias

1. **API keys nunca en el frontend.** Siempre a traves del proxy backend.
2. **Validar todo input** del usuario (tipo, longitud, caracteres).
3. **Sanitizar** antes de usar en queries o enviar a APIs externas.
4. **Rate limiting** en todos los endpoints publicos.
5. **CORS** restringido a origenes conocidos.
6. **Helmet** habilitado en Express para headers de seguridad.
7. **No loguear datos sensibles** (API keys, datos personales) en produccion.

### 6.2 Validacion de Input

```javascript
// OBLIGATORIO para cada endpoint
function validateInput(body) {
  // 1. Verificar tipo
  if (!body || typeof body !== 'object') return { valid: false, error: '...', code: 'INVALID_BODY' };

  // 2. Verificar campos requeridos
  if (!field || typeof field !== 'string' || field.trim().length === 0) return { valid: false, ... };

  // 3. Verificar longitud
  if (field.length > MAX_LENGTH) return { valid: false, ... };

  // 4. Verificar contenido peligroso
  if (DANGEROUS_PATTERN.test(field)) return { valid: false, ... };

  return { valid: true };
}
```

---

## 7. Error Handling

### 7.1 Frontend

```typescript
// Servicio: Mapear errores HTTP a mensajes legibles
private handleError(error: HttpErrorResponse): Observable<never> {
  let message: string;
  let code: ErrorCode = 'UNKNOWN';

  if (error.error?.code) {
    code = error.error.code;
    message = error.error.error;
  } else {
    // Mapear por HTTP status
  }

  return throwError(() => new AppError(message, code));
}

// Componente: Manejar resultado
this.service.getData().subscribe({
  next: (data) => { this.state = 'success'; },
  error: (err) => { this.state = 'error'; this.errorMessage = err.message; }
});
```

### 7.2 Backend

```javascript
// Errores tipados con status y code
throw { status: 429, code: 'RATE_LIMIT', message: 'Too many requests' };

// Catch general al final de la ruta
catch (error) {
  if (error.name === 'AbortError') return res.status(504).json({ ... });
  if (error.code && error.status) return res.status(error.status).json({ ... });
  console.error('[ERROR]', error.message);
  return res.status(500).json({ success: false, error: 'Error interno', code: 'INTERNAL_ERROR' });
}
```

---

## 8. Commits y Versionado

### 8.1 Conventional Commits

```
feat(scope): nueva funcionalidad
fix(scope): correccion de bug
docs(scope): documentacion
refactor(scope): refactorizacion sin cambio funcional
test(scope): agregar o modificar tests
chore(scope): tareas de mantenimiento (deps, config)
perf(scope): mejora de rendimiento
style(scope): formateo, sin cambio de logica
```

**Scopes sugeridos:** `search`, `server`, `auth`, `theme`, `ui`, `config`

**Ejemplos:**
```
feat(search): add retry button for timeout errors
fix(server): handle malformed OpenAI JSON response
refactor(search): extract CandidateCard component
test(service): add LinkedinService unit tests
chore(deps): update Angular to 19.3
```

### 8.2 Branches

```
main                    # Produccion estable
develop                 # Integracion (opcional para proyecto pequenio)
feat/[description]      # Nuevas features
fix/[description]       # Bug fixes
refactor/[description]  # Refactorizaciones
```

---

## 9. Comentarios y Documentacion

### 9.1 Cuando Comentar

- **SI:** Logica de negocio no obvia, workarounds, decisiones con trade-offs
- **NO:** Codigo autoexplicativo, getters triviales, imports

```typescript
// MAL: Comentario obvio
// Obtener elemento HTML
const htmlElement = document.documentElement;

// BIEN: Explica el "por que"
// Score max ~75 sin CV porque solo tenemos snippets publicos de Google
const MAX_PUBLIC_SCORE = 75;

// BIEN: Explica un workaround
// OpenAI a veces devuelve JSON envuelto en backticks markdown
const clean = content.replace(/```json\n?/g, '').replace(/```\n?/g, '');
```

### 9.2 JSDoc

Usar para funciones publicas de servicios:

```typescript
/**
 * Busca candidatos en LinkedIn y genera analisis IA.
 * @param perfil - Puesto o rol a buscar (ej: "Desarrollador Frontend")
 * @param lugar - Ubicacion geografica (ej: "Mexico")
 * @returns Observable con perfiles analizados y perfil ideal
 */
search(perfil: string, lugar: string): Observable<SearchResult> { }
```

---

## 10. Performance

### 10.1 Backend

- Ejecutar llamadas independientes en paralelo con `Promise.all()`
- Usar `AbortController` para timeout de requests externos
- Rate limiting para proteger contra abuso
- Body parser con limite de tamanio (`10kb`)

### 10.2 Frontend

- Angular `eventCoalescing: true` para optimizar change detection
- Lazy loading de features via routes (cuando se agreguen mas features)
- Tailwind purge en produccion (automatico)
- Output hashing para cache busting
- Budget limits en `angular.json` (500kB warning, 1MB error)

---

## 11. Checklist Pre-Commit

```
[ ] Codigo compila sin errores (ng build)
[ ] Sin console.log de debug (excepto en bloques isDevelopment)
[ ] Sin secrets hardcodeados
[ ] Variables y funciones con nombres descriptivos
[ ] Manejo de errores en toda llamada async
[ ] Input validado y sanitizado
[ ] Tests relevantes escritos o actualizados (cuando aplique)
[ ] Commit message sigue conventional commits
```

---

## 12. Herramientas Recomendadas

| Herramienta | Proposito | Estado |
|-------------|-----------|--------|
| **ESLint** | Linting TypeScript/JavaScript | Pendiente de configurar |
| **Prettier** | Formateo automatico | Pendiente de configurar |
| **Husky** | Git hooks (pre-commit) | Pendiente de configurar |
| **lint-staged** | Lint solo archivos staged | Pendiente de configurar |
| **Angular CLI** | Build, serve, generate | Configurado |
| **Tailwind CLI** | CSS processing | Configurado (via PostCSS) |
