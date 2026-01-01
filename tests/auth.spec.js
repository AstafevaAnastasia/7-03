// tests/auth.spec.js
const { test, expect } = require('@playwright/test');
const user = require('../user.js');

test.use({ ignoreHTTPSErrors: true });

async function openEmailLoginForm(page) {
  await page.goto('https://netology.ru');

  // Ждём и кликаем "Войти"
  const signInSelectors = [
    'text="Войти"',
    'button:has-text("Войти")',
    'a:has-text("Войти")',
    'a[href="/login"]',
    'a[href*="modal=sign_in"]',
  ];

  let elementFound = false;

  for (const selector of signInSelectors) {
    try {
      await page.waitForSelector(selector, { state: 'visible', timeout: 10000 });
      await page.click(selector, { timeout: 5000 });
      elementFound = true;
      console.log(`Кликнули по селектору: ${selector}`);
      break;
    } catch (e) {
      continue;
    }
  }

  if (!elementFound) {
    throw new Error('Не найдена кнопка "Войти" ни по одному из селекторов');
  }

  // Ждём "Войти по почте"
  await page.waitForSelector('text="Войти по почте"', { timeout: 10000 });
  await page.click('text="Войти по почте"');

  // Ждём поля
  await page.waitForSelector('input[placeholder="Email"]', { timeout: 5000 });
  await page.waitForSelector('input[placeholder="Пароль"]', { timeout: 5000 });
}

test.describe('Авторизация на Netology.ru', () => {
  test('Успешная авторизация', async ({ page }) => {
    await openEmailLoginForm(page);

    await page.fill('input[placeholder="Email"]', user.email);
    await page.fill('input[placeholder="Пароль"]', user.password);

    await page.click('button[data-testid="login-submit-btn"]', { timeout: 5000 });

    // ✅ Ждём, что URL **содержит** /profile/, а не ждём новой навигации
    await page.waitForTimeout(5000); // даём больше времени на переход
    expect(page.url()).toContain('/profile/');
  });

  test('Неуспешная авторизация', async ({ page }) => {
    await openEmailLoginForm(page);

    await page.fill('input[placeholder="Email"]', 'invalid@test.netology.ru');
    await page.fill('input[placeholder="Пароль"]', 'wrong_password');

    await page.click('button[data-testid="login-submit-btn"]', { timeout: 5000 });

    // ✅ Ждём, что **URL **всё ещё содержит** ?modal=sign_in (т.е. форма не закрыта)
    await page.waitForTimeout(3000); // даём время на обработку
    expect(page.url()).toContain('?modal=sign_in');
  });
});