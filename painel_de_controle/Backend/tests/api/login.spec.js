const { test, expect } = require('@playwright/test'); // importa test (cria um teste) e expect (faz as verificações)
const { usuarioValido, loginsInvalidos } = require('./massas'); // importa as massas de login do arquivo massas.js

test.describe('POST /auth/login', () => { // agrupa todos os testes de login sob um nome no relatório
  const usuario = usuarioValido(); // gera um usuário que todos os testes deste arquivo vão usar

  test.beforeAll(async ({ request }) => { // roda uma vez antes de todos os testes: prepara o cenário
    const resposta = await request.post('/auth/register', { data: usuario }); // cadastra o usuário que vai fazer login
    expect(resposta.status()).toBe(201); // se o cadastro falhar, para aqui: os testes de login não fariam sentido
  }); // fim da preparação

  test('4. login válido responde 200 com token', async ({ request }) => { // teste 4: caminho feliz
    const resposta = await request.post('/auth/login', { // envia o POST de login
      data: { login: usuario.email, password: usuario.password }, // corpo com o login (email ou username) e a senha certos
    }); // fim das opções da requisição
    expect(resposta.status()).toBe(200); // verifica se o status é 200 (ok)
    const corpo = await resposta.json(); // transforma o corpo da resposta em objeto JavaScript
    expect(corpo.token).toBeTruthy(); // verifica se o token veio e não está vazio
  }); // fim do teste 4

  loginsInvalidos(usuario).forEach(({ caso, dados }, i) => { // percorre os casos inválidos; i é a posição (0, 1, 2, 3)
    test(`${5 + i}. ${caso} responde 401`, async ({ request }) => { // cria os testes 5 a 8, um por caso
      const resposta = await request.post('/auth/login', { data: dados }); // envia o login com as credenciais erradas daquele caso
      expect(resposta.status()).toBe(401); // verifica se veio 401 (não autenticado)
    }); // fim do teste daquele caso
  }); // fim do laço de casos inválidos

  test('9. todos os erros têm a mesma resposta', async ({ request }) => { // teste 9: a API não pode revelar qual dado errou
    const corpos = []; // lista vazia para guardar o corpo de cada resposta de erro
    for (const { dados } of loginsInvalidos(usuario)) { // percorre os mesmos casos inválidos
      const resposta = await request.post('/auth/login', { data: dados }); // envia o login errado
      corpos.push(await resposta.json()); // guarda o corpo da resposta na lista
    } // fim do laço que coleta as respostas
    for (const corpo of corpos) { // percorre cada corpo guardado
      expect(corpo).toEqual(corpos[0]); // compara com o primeiro; toEqual compara o conteúdo do objeto inteiro
    } // fim do laço de comparação
  }); // fim do teste 9
}); // fim do grupo de login