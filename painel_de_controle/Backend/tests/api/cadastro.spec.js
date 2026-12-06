const { test, expect } = require('@playwright/test'); // importa test (cria um teste) e expect (faz as verificações)
const { usuarioValido, cadastrosInvalidos } = require('./massas'); // importa as massas de cadastro do arquivo massas.js

test.describe('POST /auth/register', () => { // agrupa todos os testes de cadastro sob um nome no relatório
  test('1. cadastro válido responde 201', async ({ request }) => { // teste 1; request é o cliente HTTP do Playwright
    const resposta = await request.post('/auth/register', { data: usuarioValido() }); // envia o POST com um usuário novo como corpo JSON
    expect(resposta.status()).toBe(201); // verifica se o status é 201 (criado)
  }); // fim do teste 1

  for (const { caso, dados } of cadastrosInvalidos()) { // percorre a lista de casos inválidos, um de cada vez
    test(`2. ${caso} responde 400`, async ({ request }) => { // cria um teste para cada caso, com o nome dele no título
      const resposta = await request.post('/auth/register', { data: dados }); // envia o POST com os dados inválidos daquele caso
      expect(resposta.status()).toBe(400); // verifica se a API recusou com 400 (dado inválido)
    }); // fim do teste daquele caso
  } // fim do laço de casos inválidos

  test('3. email duplicado responde 409', async ({ request }) => { // teste 3: cadastro repetido
    const usuario = usuarioValido(); // gera um usuário que vai ser enviado duas vezes
    const primeira = await request.post('/auth/register', { data: usuario }); // primeiro cadastro, que deve funcionar
    expect(primeira.status()).toBe(201); // garante que o primeiro deu certo; sem isso o 409 não provaria nada
    const segunda = await request.post('/auth/register', { // segundo cadastro com o mesmo email
      data: { ...usuario, username: `${usuario.username.slice(0, 25)}_2` }, // copia o usuário e troca só o username, para testar apenas o email
    }); // fim das opções da segunda requisição
    expect(segunda.status()).toBe(409); // verifica se veio 409 (conflito, o erro 23505 do banco)
  }); // fim do teste 3
}); // fim do grupo de cadastro