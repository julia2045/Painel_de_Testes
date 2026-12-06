const { test, expect } = require('@playwright/test'); // importa test (cria um teste) e expect (faz as verificações)
const { runValida, runsInvalidas, chaveValida, chaveInvalida } = require('./massas'); // importa as massas de execução e as chaves

test.describe('POST /runs', () => { // agrupa todos os testes de execução sob um nome no relatório
  test.beforeAll(() => { // roda uma vez antes de todos os testes
    if (!chaveValida()) throw new Error('Falta TEST_API_KEY no .env'); // sem chave no .env, para com uma mensagem clara
  }); // fim da verificação inicial

  test('10. execução válida com chave certa responde 201', async ({ request }) => { // teste 10: caminho feliz
    const resposta = await request.post('/runs', { // envia o POST da execução
      data: runValida(), // corpo com uma execução válida de 3 testes
      headers: { 'x-api-key': chaveValida() }, // envia a chave certa no cabeçalho (confira se sua rota usa este nome)
    }); // fim das opções da requisição
    expect(resposta.status()).toBe(201); // verifica se o status é 201 (criado)
  }); // fim do teste 10

  test('11. sem chave responde 401', async ({ request }) => { // teste 11: requisição sem chave
    const resposta = await request.post('/runs', { data: runValida() }); // envia sem headers, ou seja, sem chave
    expect(resposta.status()).toBe(401); // verifica se a API recusou com 401
  }); // fim do teste 11

  test('12. chave inválida responde 401', async ({ request }) => { // teste 12: chave que não existe
    const resposta = await request.post('/runs', { // envia o POST da execução
      data: runValida(), // corpo válido, para o erro vir só da chave
      headers: { 'x-api-key': chaveInvalida }, // envia uma chave falsa no cabeçalho
    }); // fim das opções da requisição
    expect(resposta.status()).toBe(401); // verifica se a API recusou com 401
  }); // fim do teste 12

  for (const { caso, dados } of runsInvalidas()) { // percorre os corpos inválidos, um de cada vez
    test(`13. ${caso} responde 400`, async ({ request }) => { // cria um teste para cada caso, com o nome dele no título
      const resposta = await request.post('/runs', { // envia o POST da execução
        data: dados, // corpo inválido daquele caso
        headers: { 'x-api-key': chaveValida() }, // chave certa: assim o erro tem que vir do corpo, não da chave
      }); // fim das opções da requisição
      expect(resposta.status()).toBe(400); // verifica se a API recusou com 400 (dado inválido)
    }); // fim do teste daquele caso
  } // fim do laço de corpos inválidos
}); // fim do grupo de execuções