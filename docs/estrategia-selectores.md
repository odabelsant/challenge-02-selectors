# Estrategia de Selectores, XPath Dinámico y Page Object Model

## 1. Análisis del DOM proporcionado

El documento HTML (`fixtures/registration.html`) define un formulario estático mínimo sin botón de envío, sin scripts ni validaciones del lado del servidor:

- **Contenedor principal**: `<form id="registroForm">` bajo un encabezado `<h1>Formulario de Registro</h1>`.
- **Campo Nombre**:
  - `<label for="nombre">Nombre:</label>`
  - `<input type="text" id="nombre" name="nombre" placeholder="Tu nombre completo" />`
  - Asociación **explícita** mediante el par `for="nombre"` ↔ `id="nombre"`, lo que expone un *accessible name* (`"Nombre:"`) en el árbol de accesibilidad del navegador.
- **Campo Correo electrónico**:
  - `<label for="email">Correo electrónico:</label>`
  - `<input type="email" id="email" name="email" />`
  - Asociación **explícita** mediante `for="email"` ↔ `id="email"`.
- **Grupo Género**:
  - `<fieldset>` con `<legend>Género</legend>`.
  - Tres `<input type="radio" name="genero">` con atributos `value` cerrados (`"masculino"`, `"femenino"`, `"otro"`).
  - A diferencia de Nombre y Correo, aquí la asociación entre `<label>` y `<input>` es **implícita por anidamiento**: cada `<label>` envuelve directamente al `<input>` y contiene el texto visible (`Masculino`, `Femenino`, `Otro`) separado por saltos de línea y espacios.

> **Nota de alcance**: No existen atributos `data-testid`, clases CSS, botones de envío ni lógica de negocio en el HTML. Toda la estrategia de selectores se fundamenta exclusivamente en esta estructura real.

---

## 2. Evaluación de alternativas y los tres selectores recomendados para el campo Nombre

Para identificar `<input type="text" id="nombre" name="nombre" placeholder="Tu nombre completo" />` se evaluaron cuatro alternativas: `getByLabel()`, CSS por `#id`, CSS por `[name]`, y `getByPlaceholder()`.

Se descarta `getByPlaceholder('Tu nombre completo')` del podio porque el `placeholder` es una sugerencia visual de UX: suele modificarse por copywriting, traducirse o eliminarse sin afectar la funcionalidad ni la accesibilidad, generando acoplamiento innecesario a texto decorativo.

Los **tres selectores recomendados**, ordenados de mayor a menor prioridad arquitectónica, son:

### 1. Playwright `getByLabel()` (Más recomendado)

1. **Sintaxis exacta**:
   ```ts
   page.getByLabel('Nombre:', { exact: true })
   ```
2. **Explicación técnica**:
   Consulta el árbol de accesibilidad del navegador buscando el control de formulario cuyo *accessible name* calculado a partir del `<label for="nombre">` sea exactamente `"Nombre:"`. No depende de etiquetas HTML internas ni de la posición del `<input>` en el DOM.
3. **Ventajas**:
   - **Alineado con el usuario real y la accesibilidad**: si la relación `<label for="nombre">` se rompe (un defecto real de accesibilidad), la prueba falla detectándolo de inmediato.
   - **Bajo acoplamiento estructural**: es inmune a refactorizaciones de layout, cambio de `id`, cambio de `name` o envolturas con `<div>`.
   - **Legibilidad en reportes y código**: expresa intención de negocio (`"Nombre:"`), no detalles de implementación.
4. **Desventajas**:
   - Acoplado al texto visible de la etiqueta (sensible a cambios de copy o internacionalización si no se parametriza el diccionario de textos).
   - Exclusivo de Playwright (no es un selector CSS/XPath portable a herramientas externas sin motor de accesibilidad).
5. **Estabilidad ante cambios del DOM**:
   **Muy alta** frente a cambios estructurales (mover el campo dentro de contenedores, cambiar clases, cambiar `id` y `for` juntos, cambiar `name`).
6. **Qué modificaciones podrían romperlo**:
   - Cambiar el texto del `<label>` (por ejemplo, de `"Nombre:"` a `"Nombre completo:"`) cuando se usa `{ exact: true }`.
   - Romper la asociación `for="nombre"` ↔ `id="nombre"` sin anidar el `<input>` dentro del `<label>`.
   - Duplicar otro control con el mismo texto de etiqueta en la misma página (violaría el modo estricto de Playwright).
7. **En qué situaciones lo utilizarías**:
   Como **selector por defecto** en pruebas E2E con Playwright para cualquier campo de formulario con `<label>` visible, ya que valida simultáneamente la interacción funcional y el contrato de accesibilidad.

---

### 2. CSS Selector por ID (Segunda opción recomendada)

1. **Sintaxis exacta**:
   ```ts
   page.locator('#nombre')
   ```
2. **Explicación técnica**:
   Utiliza el motor CSS nativo del navegador para localizar el elemento cuyo atributo `id` es `"nombre"`. En HTML válido, `id` debe ser único en todo el documento y en este formulario además actúa como ancla del atributo `for="nombre"`.
3. **Ventajas**:
   - **Conciso y determinista**: apunta directamente a un identificador único del DOM.
   - **Independiente del idioma/copy**: no se rompe si cambia el texto visible `"Nombre:"` o el `placeholder`.
   - **Estándar universal**: funciona en Playwright, DevTools, CSS y cualquier motor DOM.
4. **Desventajas**:
   - **No valida accesibilidad**: seguirá encontrando el `<input>` incluso si alguien elimina el `<label>` o rompe el `for="nombre"`.
   - **Acoplamiento a un atributo de implementación**: en frameworks modernos con IDs autogenerados o dinámicos, este patrón no es viable (aunque aquí es estático).
5. **Estabilidad ante cambios del DOM**:
   **Alta** frente a cambios de texto, idioma, orden de elementos o jerarquía de contenedores.
6. **Qué modificaciones podrían romperlo**:
   - Renombrar el atributo `id` (por ejemplo, a `id="fullName"`).
   - Duplicar accidentalmente `id="nombre"` en otro elemento del documento (rompería la unicidad y el *strict mode* de Playwright).
7. **En qué situaciones lo utilizarías**:
   Cuando la aplicación es multi-idioma (el texto del `<label>` cambia dinámicamente según locale) y los `id` son estáticos y mantenidos por contrato con desarrollo, o cuando un campo carece de `<label>` visible y no dispone de `data-testid`.

---

### 3. CSS Selector por atributo `name` (Tercera opción recomendada)

1. **Sintaxis exacta**:
   ```ts
   page.locator('input[name="nombre"]')
   ```
2. **Explicación técnica**:
   Combina el tipo de elemento (`input`) con el atributo de contrato de formulario (`name="nombre"`), el cual identifica el parámetro que el navegador serializaría en un envío HTTP tradicional.
3. **Ventajas**:
   - **Inmune a cambios visuales**: no depende de texto, `placeholder`, clases CSS ni `id`.
   - **Ligado al contrato de datos del formulario**: suele cambiar menos que el diseño visual cuando existe un backend o serialización tipada.
4. **Desventajas**:
   - **Riesgo de ambigüedad**: a diferencia de `id`, el atributo `name` no es único por especificación HTML (ejemplo claro: los tres radio buttons comparten `name="genero"`).
   - **Acoplado al tag `<input>`**: si el componente pasara a ser un `<textarea>` o un *custom component*, el selector fallaría.
   - **No garantiza accesibilidad**: no verifica relación con `<label>`.
5. **Estabilidad ante cambios del DOM**:
   **Media-Alta** frente a cambios visuales y de layout; **Media** si existen múltiples formularios en la misma vista con campos homónimos.
6. **Qué modificaciones podrían romperlo**:
   - Renombrar `name="nombre"` (por ejemplo, a `name="firstName"`).
   - Agregar otro `<input name="nombre">` en un segundo formulario de la misma página (el selector devolvería 2 elementos y fallaría en *strict mode*).
   - Cambiar el tag `<input>` por otro elemento de entrada.
7. **En qué situaciones lo utilizarías**:
   Cuando no hay `data-testid`, el `<label>` cambia por idioma o está ausente, y el atributo `id` es dinámico o inexistente, pero el `name` permanece estable como identificador de campo dentro de un único `<form>`.

---

## 3. Tabla comparativa de selectores para el campo Nombre

| Criterio | `page.getByLabel('Nombre:', { exact: true })` | `page.locator('#nombre')` | `page.locator('input[name="nombre"]')` |
| --- | --- | --- | --- |
| **Prioridad** | 1.ª (Recomendada) | 2.ª | 3.ª |
| **Acoplamiento al DOM** | Muy bajo (semántico/accesibilidad) | Bajo (atributo `id`) | Medio (tag + atributo `name`) |
| **Valida accesibilidad** | Sí (exige `<label>` asociado) | No | No |
| **Inmune a cambios de texto/i18n** | No | Sí | Sí |
| **Unicidad garantizada** | Alta (por etiqueta única) | Muy alta (por especificación `id`) | Media (depende del formulario) |
| **Mantenibilidad en POM** | Excelente | Buena | Aceptable |

---

## 4. XPath dinámico para el campo Género

### Estrategia A: Selección por atributo `value`

```xpath
//input[@name='genero' and @value='masculino']
```

Parametrizado en TypeScript:
```ts
//input[@name='genero' and @value='${gender}']
```

- **Cómo funciona**: filtra todos los elementos `<input>` cuyo atributo `name` sea `'genero'` (acotando al grupo de radio buttons) y cuyo atributo `value` coincida exactamente con el parámetro validado (`'masculino'`, `'femenino'` u `'otro'`).
- **Ventajas**:
  - Totalmente independiente de la estructura interna del `<label>`, saltos de línea o cambios de capitalización en el texto visible.
  - Combina `@name` y `@value`, evitando colisiones si existieran otros grupos de radio buttons en la página.

### Estrategia B: Selección por texto visible de la etiqueta asociada

```xpath
//label[normalize-space(.)='Masculino']/input[@type='radio' and @name='genero']
```

- **Cómo funciona**:
  1. `//label[normalize-space(.)='Masculino']` evalúa el texto completo dentro de cada `<label>`, eliminando espacios iniciales, finales y saltos de línea mediante `normalize-space(.)`. Esto es **indispensable** en este HTML porque el texto está indentado en líneas separadas (`\n        Masculino\n      `). Sin `normalize-space(.)`, una comparación exacta `text()='Masculino'` fallaría.
  2. `/input[@type='radio' and @name='genero']` navega al `<input>` hijo directo de ese `<label>`.
- **Relación entre `input` y `label` en este HTML**:
  En `<fieldset>`, cada `<input type="radio">` está **anidado dentro** de su `<label>` (asociación implícita). No existe atributo `for` ni `id` en los radio buttons, por lo que no se puede usar `//label[@for=...]` ni CSS `#id`. La relación padre-hijo `<label>` → `<input>` es el único vínculo estructural entre el texto visible y el control.
- **Diferencias frente a buscar por `@value`**:
  - La Estrategia A (`@value`) depende del valor interno de dominio (`'masculino'`, en minúsculas).
  - La Estrategia B (`normalize-space(.)`) depende del texto presentado al usuario (`'Masculino'`, capitalizado) y de que el `<input>` siga siendo hijo directo de `<label>`.
- **¿Qué alternativa es más estable en este HTML y por qué?**
  La **Estrategia A (`//input[@name='genero' and @value='${gender}']`)** es más estable en este HTML porque:
  1. No se rompe si cambia el texto visible (por ejemplo, `"Hombre"` en lugar de `"Masculino"`, o traducción a inglés `"Male"`).
  2. No se rompe si cambia la estructura del `<label>` (por ejemplo, si el `<input>` pasa a ser hermano del `<label>` con `for`/`id` en lugar de estar anidado, o si se añade un `<span>` alrededor del texto).
  3. No depende de funciones de normalización de espacios sobre nodos de texto.

| Aspecto | Estrategia A (`@name` + `@value`) | Estrategia B (`normalize-space(.)` en `<label>`) |
| --- | --- | --- |
| **Dependencia de estructura `<label>`** | Ninguna | Alta (exige `<input>` hijo directo de `<label>`) |
| **Dependencia de texto visible / idioma** | Ninguna | Alta (exige texto exacto tras `normalize-space`) |
| **Sensibilidad a espacios / saltos de línea** | Ninguna | Requiere `normalize-space(.)` |
| **Estabilidad recomendada** | **Más estable (estrategia por defecto)** | Útil cuando se requiere validar el texto visible |

---

## 5. Implementación TypeScript segura y tipada

Para evitar la construcción de expresiones XPath con parámetros arbitrarios o inyección de sintaxis XPath:

1. Se define un tipo unión estricto en `pages/RegistrationPage.ts`:
   ```ts
   export type Gender = 'masculino' | 'femenino' | 'otro';
   ```
2. Se implementa una guarda en tiempo de ejecución (`assertValidGender`) que valida contra una lista cerrada (`readonly Gender[]`) antes de interpolar el valor en la cadena XPath. Así, incluso si un llamador fuerza un cast inseguro (`'invalido' as Gender`), la función lanza un `Error` explícito y nunca evalúa un XPath inválido o no autorizado.
3. Para la Estrategia B, los valores de `Gender` se mapean mediante un diccionario tipado `Record<Gender, string>` (`GENDER_LABEL_MAP`) hacia su etiqueta exacta (`'Masculino'`, `'Femenino'`, `'Otro'`).

---

## 6. Diseño del Page Object Model (`RegistrationPage.ts`)

`pages/RegistrationPage.ts` aplica los siguientes principios:

- **Responsabilidad única**: encapsula únicamente los localizadores e interacciones del formulario de registro. No contiene assertions (`expect`) ni lógica de negocio.
- **Encapsulación y centralización**: `nameInput` y `emailInput` son `private readonly Locator` inicializados en el constructor; el acceso externo se realiza mediante `getNameInput()`, `getEmailInput()` y `getGenderRadio(gender, strategy)`.
- **Interacciones limpias**: `goto(url)`, `fillName(name)`, `fillEmail(email)` y `selectGender(gender, strategy)` utilizan las acciones auto-esperantes nativas de Playwright (`fill`, `check`).

---

## 7. Ejemplo de utilización

En `tests/registration-selectors.spec.ts`:
- Se instancia `new RegistrationPage(page)`.
- Se carga el fixture local `fixtures/registration.html` mediante `pathToFileURL(...)`.
- Se ejecutan `fillName()`, `fillEmail()` y `selectGender('femenino')`.
- Las aserciones (`toHaveValue`, `toBeChecked`, `not.toBeChecked`) residen exclusivamente en el archivo de pruebas.

---

## 8. Conclusiones

1. En Playwright, `getByLabel()` debe ser la primera opción cuando existe una relación semántica `<label>`–`<input>` válida, porque combina estabilidad estructural con verificación de accesibilidad.
2. Cuando el texto visible puede variar (i18n) o no existe etiqueta asociada, `#id` y `input[name="..."]` ofrecen alternativas deterministas ordenadas por unicidad.
3. Para grupos de radio buttons con `name` compartido, el XPath dinámico parametrizado mediante tipo cerrado (`Gender`) y validación en tiempo de ejecución (`assertValidGender`) garantiza reutilización sin sacrificar seguridad ni tipado estático.
