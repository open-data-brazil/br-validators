import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('locale', 'en');
    localStorage.setItem('theme', 'dark');
  });
});

test('home page loads welcome panel', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'CPF validator' })).toBeVisible();
});

test('CPF document workspace loads', async ({ page }) => {
  await page.goto('/cpf');
  await expect(page.getByRole('heading', { name: 'CPF Validator' })).toBeVisible();
  await expect(page.getByLabel('Input')).toBeVisible();
});

test('CNPJ document workspace loads', async ({ page }) => {
  await page.goto('/cnpj');
  await expect(page.getByRole('heading', { name: 'CNPJ Validator' })).toBeVisible();
});

test('reference data IBGE page loads', async ({ page }) => {
  await page.goto('/data/ibge');
  await expect(page.getByRole('heading', { name: 'IBGE localities' })).toBeVisible();
});

test('sidebar navigates from home to PIX', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'PIX key + QR code' }).click();
  await expect(page).toHaveURL(/\/pix$/);
  await expect(page.getByRole('heading', { name: 'PIX key Validator' })).toBeVisible();
});

test('CPF workspace hydrates shareable URL state', async ({ page }) => {
  await page.goto('/cpf?input=12345678909&uf=SP&tab=format');
  await expect(page.getByLabel('Input')).toHaveValue('12345678909');
  await expect(page).toHaveURL(/\/cpf\?input=12345678909&uf=SP&tab=format$/);
});

test('CPF workspace persists edited state to the URL', async ({ page }) => {
  await page.goto('/cpf');
  const input = page.getByLabel('Input');
  await input.fill('123.456.789-09');
  await expect(page).toHaveURL(/\/cpf\?input=123\.456\.789-09&uf=SP&tab=validate$/);
});

test('CEP workspace online lookup uses ViaCEP adapter', async ({ page }) => {
  await page.route('https://viacep.com.br/ws/01001000/json/', async (route) => {
    await route.fulfill({
      status: 200,
      headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
      body: JSON.stringify({
        cep: '01001-000',
        logradouro: 'Praça da Sé',
        complemento: 'lado ímpar',
        bairro: 'Sé',
        localidade: 'São Paulo',
        uf: 'SP',
        ibge: '3550308',
        ddd: '11',
      }),
    });
  });
  await page.goto('/cep?input=01001-000&uf=SP&tab=validate');
  await expect(page.getByLabel('Input')).toHaveValue('01001-000');
  await page.getByRole('button', { name: 'Look up address online' }).click();
  await expect(page.getByText('Praça da Sé')).toBeVisible();
  await expect(page.getByText('São Paulo / SP')).toBeVisible();
  await expect(page.getByText('viacep', { exact: true })).toBeVisible();

  await page.getByLabel('Input').fill('20040-020');
  await expect(page.getByText('Praça da Sé')).toBeHidden();
});

test('CEP workspace online lookup reuses cache on repeat and shows errors', async ({ page }) => {
  let requests = 0;
  await page.route('https://viacep.com.br/ws/01001000/json/', async (route) => {
    requests += 1;
    await route.fulfill({
      status: 200,
      headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
      body: JSON.stringify({
        cep: '01001-000',
        logradouro: 'Praça da Sé',
        localidade: 'São Paulo',
        uf: 'SP',
      }),
    });
  });
  await page.goto('/cep?input=01001-000&uf=SP&tab=validate');
  const button = page.getByRole('button', { name: 'Look up address online' });
  await button.click();
  await expect(page.getByText('Praça da Sé')).toBeVisible();
  await button.click();
  await expect(page.getByText('cached')).toBeVisible();
  expect(requests).toBe(1);

  await page.unroute('https://viacep.com.br/ws/01001000/json/');
  await page.route('https://viacep.com.br/ws/20040020/json/', async (route) => {
    await route.fulfill({
      status: 404,
      headers: { 'access-control-allow-origin': '*' },
      body: 'not found',
    });
  });
  await page.goto('/cep?input=20040-020&uf=SP&tab=validate');
  await page.getByRole('button', { name: 'Look up address online' }).click();
  await expect(page.getByText('CEP lookup failed: NOT_FOUND')).toBeVisible();
});

test('CEP workspace ignores stale in-flight lookup and exposes loading state', async ({ page }) => {
  await page.route('https://viacep.com.br/ws/01001000/json/', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    await route.fulfill({
      status: 200,
      headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' },
      body: JSON.stringify({
        cep: '01001-000',
        logradouro: 'Praça da Sé',
        localidade: 'São Paulo',
        uf: 'SP',
      }),
    });
  });
  await page.goto('/cep?input=01001-000&uf=SP&tab=validate');
  await page.getByRole('button', { name: 'Look up address online' }).click();
  await expect(page.getByRole('button', { name: 'Looking up…' })).toBeDisabled();
  await expect(page.locator('section[aria-busy="true"]')).toBeVisible();
  await page.getByLabel('Input').fill('20040-020');
  await expect(page.getByRole('button', { name: 'Look up address online' })).toBeEnabled();
  await page.waitForTimeout(500);
  await expect(page.getByText('Praça da Sé')).toBeHidden();
});
