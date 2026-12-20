# Pull Request — Desafío 02: Estrategia de Selectores, XPath Dinámico y POM

## Descripción del ejercicio

Implementación completa y ejecutable del **Desafío 02** sobre el HTML estático proporcionado (`fixtures/registration.html`), sin inventar URLs externas, botones de envío ni validaciones inexistentes.

## Estrategia de localizadores y justificación técnica

- **Campo Nombre (`<input id="nombre" name="nombre">`)**:
  1. `page.getByLabel('Nombre:', { exact: true })`: prioridad máxima por validar el contrato de accesibilidad (`<label for="nombre">`) y desacoplarse de la estructura HTML.
  2. `page.locator('#nombre')`: alternativa determinista e independiente de idioma/copy cuando el `id` es estático.
  3. `page.locator('input[name="nombre"]')`: respaldo ligado al atributo de formulario cuando no hay etiqueta ni `id` estable.
- **Campo Género (`<input type="radio" name="genero">`)**:
  - **Estrategia A (por `@value`)**: `//input[@name='genero' and @value='${gender}']` (recomendada por defecto al no depender de texto ni anidamiento).
  - **Estrategia B (por texto visible)**: `//label[normalize-space(.)='${labelText}']/input[@type='radio' and @name='genero']` (usa `normalize-space(.)` para absorber saltos de línea e indentación dentro del `<label>`).
  - Validación estricta en compilación (`type Gender = 'masculino' | 'femenino' | 'otro'`) y en ejecución (`assertValidGender`) para impedir XPath arbitrarios.

## Implementación POM

- `pages/RegistrationPage.ts`: encapsula `nameInput`, `emailInput`, `getGenderRadio()`, `fillName()`, `fillEmail()`, `selectGender()` y métodos de consulta de localizadores, sin assertions dentro del Page Object.

## Casos de prueba y resultados

- `npm run typecheck` (`tsc --noEmit`): sin errores.
- `npm test` (`playwright test`): **11/11 pruebas aprobadas** en Chromium contra `fixtures/registration.html` (`LOC-001` a `LOC-007`, incluyendo estrategias `value` y `labelText` para los 3 géneros, y demostración completa de `RegistrationPage`).

## Evidencias

- Reporte HTML generable localmente con `npm run report` tras ejecutar `npm test`.
- Documentación técnica completa en `docs/estrategia-selectores.md` y matriz de casos en `docs/test-cases.md`.

## Instrucciones de ejecución

```bash
npm install
npx playwright install chromium
npm run typecheck
npm test
npm run report
```
