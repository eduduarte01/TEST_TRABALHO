import { test, expect } from '@playwright/test';

test.describe('E2E - Workout and Progress Flow', () => {
  const uniqueId = Date.now();
  const testUser = {
    fullName: `Workout User ${uniqueId}`,
    username: `workoutuser${uniqueId}`,
    email: `workout${uniqueId}@test.com`,
    password: 'password123',
    confirmPassword: 'password123'
  };

  test('Deve criar treino, registrar histórico de conclusão e acompanhar progresso', async ({ page }) => {
    // 1. Cadastrar e Logar
    await page.goto('/register');
    await page.fill('input[name="fullName"]', testUser.fullName);
    await page.fill('input[name="username"]', testUser.username);
    await page.fill('input[name="email"]', testUser.email);
    await page.fill('input[name="password"]', testUser.password);
    await page.fill('input[name="confirmPassword"]', testUser.confirmPassword);
    await page.click('button[type="submit"]');

    await page.fill('input[name="login"]', testUser.email);
    await page.fill('input[name="password"]', testUser.password);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/feed');

    // 2. Navegar para criação de treino
    await page.click('nav a:has-text("Criar")');
    await expect(page).toHaveURL('/workouts/create');

    // 3. Preencher formulário de treino
    const workoutName = `E2E Workout ${uniqueId}`;
    await page.fill('input[name="title"]', workoutName);
    await page.fill('textarea[name="description"]', 'Descrição do treino e2e');
    await page.fill('input[name="video_url"]', 'https://www.youtube.com/embed/dQw4w9WgXcQ');
    
    // Selecionar a primeira categoria disponível no dropdown
    const categorySelect = await page.$('select[name="category_id"]');
    if (categorySelect) {
      await page.selectOption('select[name="category_id"]', { index: 1 });
    }
    await page.click('button[type="submit"]');

    // Deve redirecionar de volta para o feed onde o treino aparece
    await expect(page).toHaveURL('/feed');

    // 4. Acessar detalhes do treino criado
    await page.locator(`.workout-card:has-text("${workoutName}")`).locator('text=Ver Detalhes').first().click();
    await expect(page.url()).toMatch(/\/workouts\/\d+/);

    // 5. Marcar treino como Concluído
    await page.click('text=Marcar como Concluído');

    // 6. Deve redirecionar para a página de Histórico de Treinos e mostrar o log
    await expect(page).toHaveURL('/workouts/log');
    await expect(page.locator('h1')).toHaveText('Seu Histórico de Treinos');
    await expect(page.locator('.log-body h3').first()).toHaveText(workoutName);

    // 7. Navegar para a página de estatísticas de Progresso
    await page.click('nav a:has-text("Progresso")');
    await expect(page).toHaveURL('/progress');

    // Verificar que o total de treinos concluídos é no mínimo 1
    const totalWorkouts = await page.locator('.stat-number').first().innerText();
    expect(parseInt(totalWorkouts, 10)).toBeGreaterThanOrEqual(1);

    // 8. Navegar para o Perfil e validar nome do usuário
    await page.click('nav a:has-text("Perfil")');
    await expect(page.locator('.profile-info h2')).toHaveText(testUser.fullName);

    // 9. Voltar ao Feed, acessar o treino criado e excluí-lo
    await page.goto('/feed');
    await page.locator(`.workout-card:has-text("${workoutName}")`).locator('text=Ver Detalhes').first().click();
    await expect(page.url()).toMatch(/\/workouts\/\d+/);

    // Configurar o handler de diálogo do browser para aceitar a confirmação
    page.once('dialog', async dialog => {
      expect(dialog.message()).toContain('Tem certeza que deseja excluir este treino?');
      await dialog.accept();
    });

    // Clicar no botão Excluir este Treino
    await page.click('text=Excluir este Treino');

    // Deve redirecionar de volta para o feed
    await expect(page).toHaveURL('/feed');

    // Garantir que o treino excluído não aparece mais no feed
    await expect(page.locator(`.workout-card:has-text("${workoutName}")`)).toHaveCount(0);
  });
});
