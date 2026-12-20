import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';
import {
  assertValidGender,
  buildGenderXPathByLabelText,
  buildGenderXPathByValue,
  Gender,
  RegistrationPage,
} from '../pages/RegistrationPage';

const FIXTURE_URL = pathToFileURL(
  path.resolve(__dirname, '../fixtures/registration.html'),
).href;

test.describe('Desafío 02 — Estrategia de Selectores, XPath Dinámico y POM', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(FIXTURE_URL);
  });

  test('LOC-001: Localizar campo Nombre mediante getByLabel()', async ({ page }) => {
    const nameByLabel = page.getByLabel('Nombre:', { exact: true });

    await expect(nameByLabel).toHaveCount(1);
    await expect(nameByLabel).toBeVisible();
    await expect(nameByLabel).toHaveAttribute('id', 'nombre');
    await expect(nameByLabel).toHaveAttribute('name', 'nombre');
    await expect(nameByLabel).toHaveAttribute('placeholder', 'Tu nombre completo');
  });

  test('LOC-002: Localizar campo Nombre mediante CSS Selector por ID (#nombre)', async ({
    page,
  }) => {
    const nameById = page.locator('#nombre');

    await expect(nameById).toHaveCount(1);
    await expect(nameById).toBeVisible();
    await expect(nameById).toHaveAttribute('type', 'text');
    await expect(nameById).toHaveAttribute('name', 'nombre');
  });

  test('LOC-003: Localizar campo Nombre mediante CSS Selector por atributo name', async ({
    page,
  }) => {
    const nameByAttr = page.locator('input[name="nombre"]');

    await expect(nameByAttr).toHaveCount(1);
    await expect(nameByAttr).toBeVisible();
    await expect(nameByAttr).toHaveAttribute('id', 'nombre');
  });

  const genders: readonly Gender[] = ['masculino', 'femenino', 'otro'];
  const genderTestIds: Record<Gender, string> = {
    masculino: 'LOC-004',
    femenino: 'LOC-005',
    otro: 'LOC-006',
  };

  for (const gender of genders) {
    test(`${genderTestIds[gender]}A: Seleccionar género "${gender}" con XPath dinámico por @value`, async ({
      page,
    }) => {
      const registrationPage = new RegistrationPage(page);
      const radio = registrationPage.getGenderRadio(gender, 'value');

      await expect(radio).toHaveCount(1);
      await registrationPage.selectGender(gender, 'value');
      await expect(radio).toBeChecked();
      await expect(radio).toHaveAttribute('value', gender);

      for (const other of genders.filter((g) => g !== gender)) {
        await expect(registrationPage.getGenderRadio(other, 'value')).not.toBeChecked();
      }
    });

    test(`${genderTestIds[gender]}B: Seleccionar género "${gender}" con XPath dinámico por texto visible del label`, async ({
      page,
    }) => {
      const registrationPage = new RegistrationPage(page);
      const radio = registrationPage.getGenderRadio(gender, 'labelText');

      await expect(radio).toHaveCount(1);
      await registrationPage.selectGender(gender, 'labelText');
      await expect(radio).toBeChecked();
      await expect(radio).toHaveAttribute('value', gender);

      for (const other of genders.filter((g) => g !== gender)) {
        await expect(
          registrationPage.getGenderRadio(other, 'labelText'),
        ).not.toBeChecked();
      }
    });
  }

  test('LOC-007: Rechazar valor de género inválido fuera del tipo permitido', async ({
    page,
  }) => {
    const registrationPage = new RegistrationPage(page);
    const invalidValue = 'desconocido' as Gender;

    expect(() => assertValidGender(invalidValue)).toThrow(
      /Valor de género inválido/,
    );
    expect(() => buildGenderXPathByValue(invalidValue)).toThrow(
      /Valor de género inválido/,
    );
    expect(() => buildGenderXPathByLabelText(invalidValue)).toThrow(
      /Valor de género inválido/,
    );

    await expect(
      registrationPage.selectGender(invalidValue),
    ).rejects.toThrow(/Valor de género inválido/);
  });

  test('Demostración POM: Completar formulario de registro usando RegistrationPage', async ({
    page,
  }) => {
    const registrationPage = new RegistrationPage(page);
    const selectedGender: Gender = 'femenino';

    await registrationPage.goto(FIXTURE_URL);
    await registrationPage.fillName('Ana María Pérez');
    await registrationPage.fillEmail('ana.perez@example.com');
    await registrationPage.selectGender(selectedGender);

    await expect(registrationPage.getNameInput()).toHaveValue('Ana María Pérez');
    await expect(registrationPage.getEmailInput()).toHaveValue(
      'ana.perez@example.com',
    );
    await expect(
      registrationPage.getGenderRadio(selectedGender),
    ).toBeChecked();
    await expect(
      registrationPage.getGenderRadio('masculino'),
    ).not.toBeChecked();
    await expect(registrationPage.getGenderRadio('otro')).not.toBeChecked();
  });
});
