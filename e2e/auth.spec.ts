import { test, expect } from '@playwright/test';

test.describe('E2E - Authentication Flow', () => {
  const uniqueId = Date.now();
  const testUser = {
    fullName: `Auth User ${uniqueId}`,
    username: `authuser${uniqueId}`,
    email: `auth${uniqueId}@test.com`,
    password: 'password123',
    confirmPassword: 'password123'
  };

  test('Deve registrar um usuário e fazer login com sucesso', async ({ page }) => {
    // 1. Acessar a home/landing page
    await page.goto('/');
    
    // 2. Navegar para registro
    await page.click('text=Criar conta');
    await expect(page).toHaveURL('/register');

    // 3. Preencher formulário de registro
    await page.fill('input[name="fullName"]', testUser.fullName);
    await page.fill('input[name="username"]', testUser.username);
    await page.fill('input[name="email"]', testUser.email);
    await page.fill('input[name="password"]', testUser.password);
    await page.fill('input[name="confirmPassword"]', testUser.confirmPassword);
    await page.click('button[type="submit"]');

    // Redireciona para login após cadastro com sucesso
    await expect(page).toHaveURL('/login');

    // 4. Fazer Login
    await page.fill('input[name="login"]', testUser.email);
    await page.fill('input[name="password"]', testUser.password);
    await page.click('button[type="submit"]');

    // Redireciona para o feed logado
    await expect(page).toHaveURL('/feed');

    // 5. Fazer Logout
    await page.click('nav a:has-text("Sair")');
    await expect(page).toHaveURL('/');
  });
});
