import { Locator, Page } from '@playwright/test';

/**
 * Valores permitidos para el campo Género según el HTML del formulario.
 */
export type Gender = 'masculino' | 'femenino' | 'otro';

/**
 * Estrategia de localización XPath para los radio buttons de género.
 */
export type GenderSelectorStrategy = 'value' | 'labelText';

const ALLOWED_GENDERS: readonly Gender[] = ['masculino', 'femenino', 'otro'];

const GENDER_LABEL_MAP: Record<Gender, string> = {
  masculino: 'Masculino',
  femenino: 'Femenino',
  otro: 'Otro',
};

/**
 * Valida en tiempo de ejecución que el parámetro pertenezca al conjunto cerrado de géneros.
 * Evita la interpolación de valores arbitrarios en expresiones XPath.
 */
export function assertValidGender(gender: string): asserts gender is Gender {
  if (!ALLOWED_GENDERS.includes(gender as Gender)) {
    throw new Error(
      `Valor de género inválido: "${gender}". Valores permitidos: ${ALLOWED_GENDERS.join(', ')}.`,
    );
  }
}

/**
 * Construye el XPath dinámico por atributo @value para un género válido.
 */
export function buildGenderXPathByValue(gender: Gender): string {
  assertValidGender(gender);
  return `//input[@name='genero' and @value='${gender}']`;
}

/**
 * Construye el XPath dinámico por texto visible de la etiqueta <label> asociada.
 */
export function buildGenderXPathByLabelText(gender: Gender): string {
  assertValidGender(gender);
  const labelText = GENDER_LABEL_MAP[gender];
  return `//label[normalize-space(.)='${labelText}']/input[@type='radio' and @name='genero']`;
}

/**
 * Page Object Model para el Formulario de Registro (fixtures/registration.html).
 * Encapsula únicamente localizadores e interacciones; las validaciones pertenecen a los tests.
 */
export class RegistrationPage {
  private readonly page: Page;
  private readonly nameInput: Locator;
  private readonly emailInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameInput = page.getByLabel('Nombre:', { exact: true });
    this.emailInput = page.getByLabel('Correo electrónico:', { exact: true });
  }

  /**
   * Navega hacia la URL proporcionada (por ejemplo, el fixture local via file://).
   */
  async goto(url: string): Promise<void> {
    await this.page.goto(url);
  }

  /**
   * Devuelve el localizador del campo Nombre.
   */
  getNameInput(): Locator {
    return this.nameInput;
  }

  /**
   * Devuelve el localizador del campo Correo electrónico.
   */
  getEmailInput(): Locator {
    return this.emailInput;
  }

  /**
   * Devuelve el localizador dinámico del radio button de género según la estrategia elegida.
   */
  getGenderRadio(
    gender: Gender,
    strategy: GenderSelectorStrategy = 'value',
  ): Locator {
    const xpath =
      strategy === 'labelText'
        ? buildGenderXPathByLabelText(gender)
        : buildGenderXPathByValue(gender);

    return this.page.locator(`xpath=${xpath}`);
  }

  /**
   * Completa el campo Nombre.
   */
  async fillName(name: string): Promise<void> {
    await this.nameInput.fill(name);
  }

  /**
   * Completa el campo Correo electrónico.
   */
  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  /**
   * Selecciona el radio button de género usando la estrategia XPath indicada.
   */
  async selectGender(
    gender: Gender,
    strategy: GenderSelectorStrategy = 'value',
  ): Promise<void> {
    await this.getGenderRadio(gender, strategy).check();
  }
}
