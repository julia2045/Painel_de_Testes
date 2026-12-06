const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'; // endereço da API: usa o do .env do front ou, se não houver, o local

async function request(path, options = {}) {                 // função única que faz todas as chamadas à API
  const token = localStorage.getItem('token');               // pega o token salvo depois do login (ou null, se ainda não logou)
  const resposta = await fetch(`${BASE_URL}${path}`, {        // junta o endereço base com a rota e faz a requisição
    ...options,                                               // copia o método e o corpo que quem chamou mandou
    headers: {                                                // abre os cabeçalhos da requisição
      'Content-Type': 'application/json',                      // avisa o back que o corpo vai em JSON
      ...(token ? { Authorization: `Bearer ${token}` } : {}), // se houver token, envia junto; se não, não envia nada
    },                                                        // fecha os cabeçalhos
  });                                                         // fim do fetch
  const dados = await resposta.json().catch(() => ({}));      // lê o corpo como JSON; se vier vazio, usa um objeto vazio
  if (!resposta.ok) {                                         // essa propriedade é true quando o status está entre 200 e 299
    throw new Error(dados.error || 'Erro na requisição');     // lança um erro com a mensagem que o back mandou
  }                                                           // fim do if
  return dados;                                               // deu certo: devolve os dados para a tela
}                                                             // fim do request

export function login(email, password) {                      // chama o POST /auth/login
  return request('/auth/login', {                             // usa a função única com a rota de login
    method: 'POST',                                            // qual método HTTP o login usa?
    body: JSON.stringify({ email, password }),                // transforma o objeto em texto JSON
  });                                                         // fim das opções
}                                                             // fim do login

export function register(dados) {                             // chama o POST /auth/register
  return request('/auth/register', {                           // qual é a rota de cadastro?
    method: 'POST',                                           // cadastro também é POST
    body: JSON.stringify(dados),                              // qual função transforma objeto em texto JSON?
  });                                                         // fim das opções
}                                                             // fim do register

export function getProjects() {                               // chama o GET /projects
  return request('/projects');                                // sem method: o fetch usa GET como padrão
}                                                             // fim do getProjects