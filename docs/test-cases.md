# Casos de Prueba — Desafío 02 (Selectores, XPath Dinámico y POM)

## Resumen de cobertura

| ID | Escenario | Resultado esperado | Estado |
| --- | --- | --- | --- |
| LOC-001 | Localizar campo Nombre por label | Elemento identificado correctamente | Aprobado |
| LOC-002 | Localizar campo Nombre por ID | Elemento identificado correctamente | Aprobado |
| LOC-003 | Localizar campo Nombre por name | Elemento identificado correctamente | Aprobado |
| LOC-004 | Seleccionar género masculino | Radio button seleccionado | Aprobado |
| LOC-005 | Seleccionar género femenino | Radio button seleccionado | Aprobado |
| LOC-006 | Seleccionar género otro | Radio button seleccionado | Aprobado |
| LOC-007 | Rechazar valor de género inválido | No se acepta un valor fuera del tipo permitido | Aprobado |

> Adicionalmente, `tests/registration-selectors.spec.ts` incluye la prueba de integración POM (`Demostración POM: Completar formulario de registro usando RegistrationPage`) que valida el flujo completo sobre `fixtures/registration.html`.

---

## Detalle de casos de prueba

### LOC-001 — Localizar campo Nombre por label

- **Precondiciones**: Navegador abierto en `fixtures/registration.html`.
- **Datos**: Etiqueta exacta `"Nombre:"`.
- **Pasos**:
  1. Invocar `page.getByLabel('Nombre:', { exact: true })`.
  2. Verificar cantidad de elementos coincidentes (`toHaveCount(1)`).
  3. Verificar visibilidad (`toBeVisible()`) y atributos `id="nombre"`, `name="nombre"`, `placeholder="Tu nombre completo"`.
- **Resultado esperado**: Se identifica un único elemento `<input type="text" id="nombre">` visible y con los atributos del HTML.
- **Resultado real**: Elemento único localizado y validado correctamente.
- **Estado**: Aprobado.

### LOC-002 — Localizar campo Nombre por ID

- **Precondiciones**: Navegador abierto en `fixtures/registration.html`.
- **Datos**: Selector CSS `#nombre`.
- **Pasos**:
  1. Invocar `page.locator('#nombre')`.
  2. Verificar `toHaveCount(1)` y `toBeVisible()`.
  3. Verificar atributos `type="text"` y `name="nombre"`.
- **Resultado esperado**: Se identifica un único `<input>` con `id="nombre"`.
- **Resultado real**: Elemento único localizado y validado correctamente.
- **Estado**: Aprobado.

### LOC-003 — Localizar campo Nombre por name

- **Precondiciones**: Navegador abierto en `fixtures/registration.html`.
- **Datos**: Selector CSS `input[name="nombre"]`.
- **Pasos**:
  1. Invocar `page.locator('input[name="nombre"]')`.
  2. Verificar `toHaveCount(1)` y `toBeVisible()`.
  3. Verificar atributo `id="nombre"`.
- **Resultado esperado**: Se identifica un único `<input>` con `name="nombre"`.
- **Resultado real**: Elemento único localizado y validado correctamente.
- **Estado**: Aprobado.

### LOC-004 — Seleccionar género masculino

- **Precondiciones**: Navegador abierto en `fixtures/registration.html` e instancia de `RegistrationPage`.
- **Datos**: `gender = 'masculino'` (Estrategia A por `@value` y Estrategia B por texto visible `'Masculino'`).
- **Pasos**:
  1. Obtener el localizador con `registrationPage.getGenderRadio('masculino', strategy)`.
  2. Verificar `toHaveCount(1)`.
  3. Ejecutar `registrationPage.selectGender('masculino', strategy)`.
  4. Verificar `toBeChecked()` en `'masculino'` y `not.toBeChecked()` en `'femenino'` y `'otro'`.
- **Resultado esperado**: El radio button `value="masculino"` queda seleccionado con ambas estrategias XPath.
- **Resultado real**: Ambas variantes (`LOC-004A` y `LOC-004B`) seleccionaron el radio button correctamente.
- **Estado**: Aprobado.

### LOC-005 — Seleccionar género femenino

- **Precondiciones**: Navegador abierto en `fixtures/registration.html` e instancia de `RegistrationPage`.
- **Datos**: `gender = 'femenino'` (Estrategia A por `@value` y Estrategia B por texto visible `'Femenino'`).
- **Pasos**:
  1. Obtener el localizador con `registrationPage.getGenderRadio('femenino', strategy)`.
  2. Verificar `toHaveCount(1)`.
  3. Ejecutar `registrationPage.selectGender('femenino', strategy)`.
  4. Verificar `toBeChecked()` en `'femenino'` y `not.toBeChecked()` en `'masculino'` y `'otro'`.
- **Resultado esperado**: El radio button `value="femenino"` queda seleccionado con ambas estrategias XPath.
- **Resultado real**: Ambas variantes (`LOC-005A` y `LOC-005B`) seleccionaron el radio button correctamente.
- **Estado**: Aprobado.

### LOC-006 — Seleccionar género otro

- **Precondiciones**: Navegador abierto en `fixtures/registration.html` e instancia de `RegistrationPage`.
- **Datos**: `gender = 'otro'` (Estrategia A por `@value` y Estrategia B por texto visible `'Otro'`).
- **Pasos**:
  1. Obtener el localizador con `registrationPage.getGenderRadio('otro', strategy)`.
  2. Verificar `toHaveCount(1)`.
  3. Ejecutar `registrationPage.selectGender('otro', strategy)`.
  4. Verificar `toBeChecked()` en `'otro'` y `not.toBeChecked()` en `'masculino'` y `'femenino'`.
- **Resultado esperado**: El radio button `value="otro"` queda seleccionado con ambas estrategias XPath.
- **Resultado real**: Ambas variantes (`LOC-006A` y `LOC-006B`) seleccionaron el radio button correctamente.
- **Estado**: Aprobado.

### LOC-007 — Rechazar valor de género inválido

- **Precondiciones**: Funciones y clase `RegistrationPage` cargadas.
- **Datos**: `'desconocido'` (forzado vía cast `as Gender` para simular entrada no tipada en runtime).
- **Pasos**:
  1. Invocar `assertValidGender('desconocido')`.
  2. Invocar `buildGenderXPathByValue('desconocido' as Gender)`.
  3. Invocar `buildGenderXPathByLabelText('desconocido' as Gender)`.
  4. Invocar `registrationPage.selectGender('desconocido' as Gender)`.
- **Resultado esperado**: Todas las llamadas lanzan un error explícito indicando que el valor está fuera del conjunto permitido (`masculino`, `femenino`, `otro`), sin construir ni evaluar XPath arbitrario.
- **Resultado real**: Las 4 invocaciones lanzaron el error `Valor de género inválido`.
- **Estado**: Aprobado.
