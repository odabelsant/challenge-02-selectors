# Desafío 02 — Estrategia de Selectores, XPath Dinámico y Page Object Model

Solución técnica en **Playwright + TypeScript** para el ejercicio de selección de elementos, XPath dinámico seguro y diseño de Page Object Model sobre el HTML estático proporcionado.

## Estructura del proyecto

```text
challenge-02-selectors/
├── pages/
│   └── RegistrationPage.ts          # Page Object Model + validadores y builders XPath
├── tests/
│   └── registration-selectors.spec.ts # Suite ejecutable (LOC-001 a LOC-007 + demo POM)
├── fixtures/
│   └── registration.html            # HTML exacto proporcionado como fuente de verdad
├── docs/
│   ├── estrategia-selectores.md     # Análisis del DOM, justificación y comparación
│   ├── test-cases.md                # Matriz y detalle de casos de prueba
│   └── pull-request.md              # Plantilla descriptiva del Pull Request
├── package.json
├── playwright.config.ts
├── tsconfig.json
└── README.md
```

## Requisitos previos

- Node.js 20+
- npm

## Instalación

```bash
npm install
npx playwright install chromium
```

## Comandos de ejecución

| Comando | Descripción |
| --- | --- |
| `npm run typecheck` | Verifica el tipado estricto de TypeScript (`tsc --noEmit`) |
| `npm run test:list` | Lista las pruebas detectadas por Playwright |
| `npm test` | Ejecuta toda la suite en Chromium contra `fixtures/registration.html` |
| `npm run test:headed` | Ejecuta la suite con navegador visible |
| `npm run report` | Abre el reporte HTML generado por Playwright |

## Resumen técnico

- **Campo Nombre**: priorización de `getByLabel('Nombre:', { exact: true })`, seguido de `#nombre` y `input[name="nombre"]`.
- **XPath dinámico para Género**:
  - Por atributo `@value`: `//input[@name='genero' and @value='${gender}']`
  - Por texto visible del `<label>`: `//label[normalize-space(.)='${labelText}']/input[@type='radio' and @name='genero']`
- **Seguridad de tipos**: `type Gender = 'masculino' | 'femenino' | 'otro'` con guarda en tiempo de ejecución (`assertValidGender`) para rechazar parámetros inválidos.
- **Page Object Model**: `RegistrationPage` encapsula localizadores e interacciones sin mezclar assertions.

## Documentación adicional

- [Estrategia de selectores y XPath dinámico](docs/estrategia-selectores.md)
- [Casos de prueba](docs/test-cases.md)
- [Descripción del Pull Request](docs/pull-request.md)
