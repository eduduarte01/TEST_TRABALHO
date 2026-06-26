# Meu Relatório do Projeto FitTrack (Usando TDD)

## 1. O que é este projeto?
Este é o meu relatório sobre como desenvolvi e melhorei o sistema **FitTrack**. Usei uma técnica chamada **TDD (Desenvolvimento Orientado por Testes)**. A ideia principal foi escrever testes antes de fazer o código de verdade, para garantir que tudo funciona direitinho e não ter tantos erros chatos no futuro.

## 2. Como eu usei o TDD (O ciclo que aprendi)
Para fazer as funções do site, eu segui três passos que sempre se repetem:

1.  **Vermelho (Falha):** Primeiro, eu criava um teste para algo que ainda não existia. Como não tinha código, o teste dava erro (ficava vermelho).
2.  **Verde (Passa):** Depois, eu escrevia o código mais simples possível só para o teste passar e ficar tudo verdinho.
3.  **Refatorar (Melhorar):** Com tudo funcionando, eu dava uma organizada no código para ele ficar mais limpo e bonito, mas sempre conferindo se os testes continuavam passando.

## 3. O que eu consegui fazer
Consegui colocar testes nas partes mais importantes do sistema:

*   **Parte dos Usuários:**
    *   Criar conta nova (conferindo se a senha está protegida).
    *   Fazer login com e-mail ou nome de usuário.
    *   Ver e mudar as informações do perfil.
*   **Parte dos Treinos:**
    *   Criar treinos novos.
    *   Ver a lista de treinos e os detalhes de cada um.
    *   Apagar um treino (mas só se for o dono do treino que estiver a apagar).

## 4. Como os testes foram organizados
Eu dividi os testes em dois tipos:

### 4.1 Testes Unitários
Estes são testes pequenos que testam uma coisinha de cada vez. Usei uma ferramenta chamada **Vitest**. Eles servem para ver se a lógica do código está certa sem precisar de ligar ao banco de dados.

### 4.2 Testes de Integração
Estes são testes maiores. Eles fingem que são um utilizador a clicar no site para ver se as rotas (os links) estão a responder bem. Usei o **Supertest** para isso.

## 5. O que eu achei do resultado
Depois de correr todos os testes, vi que quase todo o meu código está protegido. Se eu mudar alguma coisa e estragar outra sem querer, os testes vão avisar-me na hora.

## 6. Conclusão
Aprender TDD foi um desafio, mas ajudou-me muito a encontrar erros que eu nem sabia que tinha (como um problema que eu tinha na hora de salvar quem criou o treino). O projeto agora está muito mais seguro e fácil de entender. Estou muito contente com o que aprendi.
