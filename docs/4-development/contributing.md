# Guia de Contribucion

## Como Contribuir

### 1. Setup del Entorno

```bash
# Clonar el repositorio
git clone <repo-url>
cd linkedin-n8n

# Instalar dependencias del frontend
npm install

# Instalar dependencias del servidor
npm run server:install

# Configurar variables de entorno
cp server/.env.example server/.env
# Editar server/.env con tus API keys (SERPAPI_KEY, OPENAI_API_KEY)
```

### 2. Verificar el Setup

```bash
# Terminal 1: Iniciar servidor
npm run server:dev

# Terminal 2: Iniciar frontend
npm start

# Verificar health check
curl http://localhost:3000/health
```

### 3. Workflow de Desarrollo

1. Crear branch desde `main`: `git checkout -b feature/mi-feature`
2. Implementar cambios
3. Escribir tests para el codigo nuevo
4. Verificar linting: `npm run lint`
5. Ejecutar tests: `npm test`
6. Commit siguiendo convenciones: `git commit -m "feat(search): agregar filtro por industria"`
7. Push: `git push origin feature/mi-feature`
8. Crear Pull Request contra `main`

### 4. Convenciones de Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/):

| Tipo | Descripcion | Ejemplo |
|------|-------------|---------|
| `feat(scope)` | Nueva funcionalidad | `feat(search): agregar paginacion de resultados` |
| `fix(scope)` | Correccion de bug | `fix(api): manejar timeout de SerpAPI correctamente` |
| `docs(scope)` | Documentacion | `docs(readme): actualizar instrucciones de setup` |
| `refactor(scope)` | Refactorizacion | `refactor(server): extraer validacion a middleware` |
| `test(scope)` | Tests | `test(service): agregar tests para LinkedinService` |
| `style(scope)` | Formato, CSS | `style(form): ajustar spacing en mobile` |
| `chore(scope)` | Tareas de mantenimiento | `chore(deps): actualizar Angular a v19.3` |

**Scopes validos:** `search`, `api`, `server`, `service`, `ui`, `config`, `deps`

### 5. Code Review

- Al menos 1 aprobacion requerida
- Tests pasando en CI
- Sin conflictos con `main`
- Linting sin errores

## Estructura del Proyecto

```
linkedin-n8n/
├── src/app/
│   ├── core/http/
│   │   └── linkedin.service.ts    # Servicio HTTP para el API
│   ├── features/search/
│   │   └── search-form/           # Componente principal de busqueda
│   └── shared/ui/                 # Componentes reutilizables
├── server/
│   └── server.js                  # API Express completa
├── docs/                          # Documentacion
└── netlify.toml                   # Config de deploy
```

### Donde Hacer Cambios

| Cambio | Archivos |
|--------|----------|
| Modificar UI del formulario | `src/app/features/search/search-form/` |
| Agregar nuevo endpoint | `server/server.js` |
| Cambiar logica de llamadas HTTP | `src/app/core/http/linkedin.service.ts` |
| Ajustar prompts de IA | `server/server.js` (funciones `generateIdealProfile`, `compareCandidate`) |
| Modificar validacion | `server/server.js` (funcion `validateInput`) |
| Agregar variable de entorno | `server/.env` + documentar en README |

## Estandares de Codigo

### Angular (Frontend)

- Componentes standalone (no NgModules)
- Reactive Forms para formularios
- Tipos estrictos (TypeScript strict mode)
- Servicios en `core/http/` para llamadas HTTP
- Componentes de UI en `shared/ui/`

### Express (Backend)

- ES Modules (`import/export`)
- Async/await para operaciones asincronas
- Respuestas siempre con `{ success: boolean, ... }`
- Errores con `{ success: false, error: string, code: string }`
- Validacion de input antes de procesamiento

### CSS

- TailwindCSS para utilidades
- CSS custom properties para temas (variables `--color-*`)
- Mobile-first responsive design

## Testing

### Frontend

```bash
# Ejecutar tests unitarios
npm test

# Tests con cobertura
npm test -- --code-coverage
```

### Backend

```bash
cd server
# (Pendiente: agregar test runner)
# npm test
```

## Reportar Bugs

Usa el template de issues de GitHub con:

1. Descripcion clara del problema
2. Pasos para reproducir
3. Resultado actual vs resultado esperado
4. Capturas de pantalla (si aplica)
5. Navegador y sistema operativo

## Codigo de Conducta

- Respetar a todos los contribuidores
- Dar feedback constructivo en code reviews
- Documentar decisiones tecnicas importantes
- Priorizar la experiencia del usuario final
