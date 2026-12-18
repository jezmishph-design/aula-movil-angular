const { test, expect } = require('@playwright/test');
test('buscar, guardar favorito, despachar Leer ahora y restaurar Redux', async ({ page }) => {
  await page.goto('/cursos');
  await page.getByRole('searchbox', { name: 'Buscar curso o tecnología' }).fill('Angular');
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  const card = page.locator('.course-card').first();
  await expect(card).toBeVisible();
  const title = await card.locator('h3').innerText();
  await card.getByRole('button', { name: /^Guardar en favoritos:/ }).click();
  await expect(card.getByRole('button', { name: /^Quitar de favoritos:/ })).toBeVisible();
  await page.goto('/cursos/favoritos');
  await page.getByRole('button', { name: 'Leer ahora', exact: true }).click();
  await page.goto('/home');
  const reading = page.locator('.course-card').filter({ hasText: title });
  await expect(reading).toBeVisible();
  await reading.getByRole('button', { name: 'Comenzar lectura' }).click();
  await page.reload();
  await expect(page.locator('.reading-status')).toHaveText('En lectura');
});
test('persiste el nombre y ofrece recuperación para búsqueda sin resultados', async ({ page }) => {
  await page.goto('/settings/perfil');
  await page.getByLabel('¿Cómo quieres que te llamemos?').fill('Estudiante E2E');
  await page.getByRole('button', { name: 'Guardar nombre' }).click();
  await page.goto('/home');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Estudiante E2E');
  await page.goto('/cursos');
  await page.getByRole('searchbox').fill('ningun-curso-e2e');
  await page.getByRole('button', { name: 'Buscar', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'No encontramos ese curso' })).toBeVisible();
  await page.getByRole('button', { name: 'Ver todos los cursos' }).click();
  await expect(page.locator('.course-card').first()).toBeVisible();
});

test('comparte el curso elegido con título y descripción', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: async data => { window.__sharedCourse = data; } });
  });
  await page.goto('/cursos');
  const first = page.locator('.course-card').first();
  await expect(first).toBeVisible();
  const title = await first.locator('h3').innerText();
  await first.getByRole('link', { name: 'Ver curso' }).click();
  await page.getByRole('button', { name: 'Compartir este curso' }).click();
  await expect(page.getByText('Recomendación compartida.', { exact: true })).toBeVisible();
  const data = await page.evaluate(() => window.__sharedCourse);
  expect(data.title).toBe(title);
  expect(data.text).toContain(title);
  expect(data.text).toContain('min sugeridos');
  expect(data.text).not.toContain('localhost');
});

test('si no hay API de compartir ni portapapeles conserva una recomendación seleccionable', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw new Error('denegado'); } } });
  });
  await page.goto('/cursos');
  await page.locator('.course-card').first().getByRole('link', { name: 'Ver curso' }).click();
  await page.getByRole('button', { name: 'Compartir este curso' }).click();
  await expect(page.getByLabel('Recomendación del curso')).toHaveValue(/Te recomiendo/);
});
