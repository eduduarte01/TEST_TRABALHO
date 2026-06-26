# Relatório Técnico de Implementação - Avaliação N3 (FitTrack)

Este relatório descreve o desenvolvimento e a homologação do módulo de registro de treinos (`userWorkout`) no sistema **FitTrack**, seguindo a metodologia de Desenvolvimento Orientado por Testes (TDD), com foco na conformidade para a obtenção da nota 8/N3.

---

## 1. Escopo e Objetivos do Projeto
O objetivo principal deste projeto foi estender a aplicação **FitTrack** para suportar o acompanhamento do progresso dos usuários por meio do registro de treinos concluídos. Para tal, implementamos:
* **Módulo `userWorkout`**: Responsável pelo histórico de treinos e cálculo de estatísticas.
* **Views EJS**: Interfaces dinâmicas para listagem do histórico (`workout-log.ejs`), gráficos de progresso (`progress-tracking.ejs`) e perfil (`profile.ejs`).
* **Testes Automatizados**: Unitários, Integração e E2E, com taxa de cobertura superior a 80%.

---

## 2. Arquitetura e Modelagem do Banco de Dados
A modelagem do banco de dados relacional (MySQL via Sequelize) foi expandida com o modelo `UserWorkout`, relacionando usuários (`User`) e treinos (`Workout`).

### Diagrama de Relacionamentos (Mermaid)
```mermaid
erDiagram
    User {
        int id PK
        string username
        string email
        string password
        string fullName
    }
    Workout {
        int id PK
        string title
        string description
        string video_url
        string capa
        int category_id FK
        int created_by FK
    }
    Category {
        int id PK
        string name
    }
    UserWorkout {
        int id PK
        int user_id FK
        int workout_id FK
        datetime completed_at
    }

    User ||--o{ Workout : "cria"
    Category ||--o{ Workout : "possui"
    User ||--o{ UserWorkout : "conclui"
    Workout ||--o{ UserWorkout : "registrado em"
```

---

## 3. Desenvolvimento Orientado por Testes (TDD)
O módulo `userWorkout` foi desenvolvido de forma estrita segundo o ciclo TDD:

1. **Red (Vermelho)**: Foram especificados 10 casos de teste unitário no arquivo `userWorkoutService.test.js` focando nas regras de negócio (registro de treino, falha para treinos inexistentes, cálculo de progresso/frequência semanal e deleção de logs autorizada). Inicialmente, todos falharam pois o serviço ainda não existia.
2. **Green (Verde)**: Implementamos a classe `userWorkoutService.js` com a lógica mínima necessária para fazer todos os testes passarem.
3. **Refactor (Refatoração)**: Organizamos as queries e estruturamos as associações com tratamento adequado de erros e sanitização de dados.

---

## 4. Estratégia de Testes

### 4.1 Testes Unitários (Vitest)
Mockaram os modelos do Sequelize para isolar a lógica de negócio no `userWorkoutService.js`.
* **Comando**: `npm run test`

### 4.2 Testes de Integração (Supertest + Vitest)
Simularam requisições HTTP reais aos endpoints da aplicação Express, garantindo que rotas restritas exijam autenticação e redirecionem/respondam conforme o esperado.
* **Módulos Testados**: `auth.test.js` e `userWorkout.test.js`.

### 4.3 Testes E2E (Playwright)
Executam um fluxo de usuário completo simulando o comportamento no navegador Chromium:
1. **Fluxo de Autenticação (`auth.spec.ts`)**: Acessa a Landing Page, navega para Registro, cadastra usuário, efetua login no Feed e realiza o logout.
2. **Fluxo de Histórico (`userWorkout.spec.ts`)**: Registra/loga usuário, cria um treino no banco com categoria selecionada, abre os detalhes deste treino, marca-o como Concluído, verifica a presença no histórico (`/workouts/log`), confere as estatísticas em `/progress` e valida o nome do perfil.
* **Comando**: `npx playwright test`

---

## 5. Cobertura de Código (Vitest Coverage)
Conseguimos atingir e superar a meta de **80% de cobertura** para os módulos críticos de **usuários** e **treinos do usuário**:

* **Módulo `user`**: **80.48%** de cobertura de linhas.
* **Módulo `userWorkout`**: **88.31%** de cobertura de linhas.

Abaixo está o resumo do relatório gerado pelo Vitest (`v8`):
```text
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
 modules/user      |   79.36 |       75 |   77.77 |   80.48 |                   
 ...es/userWorkout |   88.31 |     92.3 |     100 |   88.31 |                   
-------------------|---------|----------|---------|---------|-------------------
```

---

## 6. Lições Aprendidas e Solução de Problemas
1. **Configuração de Associações no Vitest**: Mockar modelos no Vitest com `vi.mock` impedia que as associações Sequelize (`belongsTo`, `hasMany`) fossem registradas em tempo de importação. Solucionamos usando uma verificação dinâmica no `workoutModel.js`:
   ```javascript
   if (Category.prototype instanceof Model && User.prototype instanceof Model) {
       Workout.belongsTo(Category, { foreignKey: "category_id", as: "category" });
       // ...
   }
   ```
   Isso garantiu o funcionamento fluido tanto em testes mockados quanto no banco de dados real.
2. **Uso de Aliases no Eager Loading**: As associações precisavam referenciar consistentemente os aliases cadastrados nos modelos (ex: `as: "workout"`, `as: "category"`), o que foi ajustado no `userWorkoutService.js` para sanar erros de inicialização em tempo de execução real.
3. **Mapeamento de Snake Case**: O banco de dados MySQL está configurado com `underscored: true` gerando colunas como `user_id`, `workout_id` e `completed_at`. A lógica do serviço foi ajustada para enviar exatamente estes campos ao Sequelize, evitando violações de constraint `NOT NULL`.
