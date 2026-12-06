const unico = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`; // sufixo único por chamada: não repete email, username nem telefone

// ---------- CADASTRO (campos iguais aos que a rota /register lê do req.body) ----------
function usuarioValido() { // devolve um usuário novo que passa em todas as validações da rota
  const s = unico(); // sufixo desta chamada
  const d = s.slice(-8); // últimos 8 dígitos do sufixo, para montar um telefone único
  return { // corpo que vai no POST /auth/register
    name: 'Ana Teste', // nome e sobrenome: a rota exige pelo menos 2 palavras
    username: `ana_${s}`, // minúsculo, com menos de 30 caracteres
    email: `ana.${s}@teste.com`, // email único
    phone: `(11) 9${d.slice(0, 4)}-${d.slice(4)}`, // formato (11) 99999-9999 que a rota exige
    password: 'SenhaTeste@123', // 8+ caracteres, maiúscula, número e símbolo; senha de teste, não é real
  }; // fim do corpo
} // fim de usuarioValido

function cadastrosInvalidos() { // cada caso quebra UMA regra só, para saber qual validação falhou
  return [ // lista de casos: todos devem dar 400
    { caso: 'nome em branco', dados: { ...usuarioValido(), name: '' } }, // copia o usuário válido e esvazia o nome
    { caso: 'nome sem sobrenome', dados: { ...usuarioValido(), name: 'Ana' } }, // só uma palavra
    { caso: 'email sem @', dados: { ...usuarioValido(), email: 'ana.teste.com' } }, // formato de email errado
    { caso: 'email sem domínio', dados: { ...usuarioValido(), email: 'ana@' } }, // falta o domínio
    { caso: 'telefone fora do formato', dados: { ...usuarioValido(), phone: '11999999999' } }, // sem parênteses, espaço e hífen
    { caso: 'senha curta', dados: { ...usuarioValido(), password: 'Ab@1' } }, // menos de 8 caracteres
    { caso: 'senha sem símbolo', dados: { ...usuarioValido(), password: 'SenhaTeste123' } }, // falta o símbolo
    { caso: 'username com 2 letras', dados: { ...usuarioValido(), username: 'ab' } }, // abaixo do mínimo de 3
    { caso: 'username com 31 letras', dados: { ...usuarioValido(), username: 'a'.repeat(31) } }, // acima do máximo de 30
    { caso: 'corpo vazio', dados: {} }, // nenhum campo enviado
  ]; // fim da lista
} // fim de cadastrosInvalidos

// ---------- LOGIN (a rota lê "login", que aceita email ou username) ----------
function loginsInvalidos(usuario) { // recebe o usuário já cadastrado no beforeAll
  return [ // lista de casos: todos devem dar 401 com a mesma mensagem
    { caso: 'login inexistente', dados: { login: `nao.existe.${unico()}@teste.com`, password: usuario.password } }, // ninguém tem esse email
    { caso: 'senha errada', dados: { login: usuario.email, password: 'SenhaErrada@999' } }, // login certo, senha errada
    { caso: 'login e senha errados', dados: { login: `x.${unico()}@teste.com`, password: 'SenhaErrada@999' } }, // os dois errados
    { caso: 'senha com espaço no fim', dados: { login: usuario.email, password: `${usuario.password} ` } }, // a senha não pode sofrer trim
  ]; // fim da lista
} // fim de loginsInvalidos

// ---------- POST /runs (campos iguais aos que a rota lê do req.body) ----------
function runValida() { // execução com 3 testes: 1 passou, 1 falhou, 1 instável
  return { // corpo que vai no POST /runs
    name: 'Execução dos testes', // obrigatório na rota
    branch: 'main', // branch de exemplo
    environment: 'test', // ambiente de exemplo
    status: 'failed', // obrigatório: running, passed ou failed (houve 1 falha)
    started_at: new Date(Date.now() - 60000).toISOString(), // começou há 1 minuto
    finished_at: new Date().toISOString(), // terminou agora
    total_tests: 3, // total de testes da execução
    passed_count: 2, // os dois que terminaram como passed
    failed_count: 1, // o que falhou
    flaky_count: 1, // o que passou só no retry
    skipped_count: 0, // nenhum pulado
    tests: [ // lista de testes: obrigatória na rota
      { title: 'login com senha válida', file_path: 'tests/login.spec.js', browser: 'chromium', status: 'passed', duration_ms: 1200, retries: 0 }, // passou de primeira
      { title: 'checkout com cartão', file_path: 'tests/checkout.spec.js', browser: 'chromium', status: 'failed', duration_ms: 5400, retries: 2, error_message: 'Timeout 5000ms exceeded' }, // falhou mesmo com 2 retries
      { title: 'busca por produto', file_path: 'tests/busca.spec.js', browser: 'chromium', status: 'passed', duration_ms: 2100, retries: 1 }, // passou no retry: instável
    ], // fim da lista de testes
  }; // fim do corpo
} // fim de runValida

function runsInvalidas() { // cada caso quebra uma validação da rota: todos devem dar 400
  return [ // lista de casos
    { caso: 'sem name', dados: { ...runValida(), name: undefined } }, // falta o nome da execução
    { caso: 'status da execução inválido', dados: { ...runValida(), status: 'quebrado' } }, // fora de running/passed/failed
    { caso: 'sem lista de testes', dados: { ...runValida(), tests: undefined } }, // tests não é uma lista
    { caso: 'status de teste inválido', dados: { ...runValida(), tests: [{ ...runValida().tests[0], status: 'quebrado' }] } }, // fora da lista aceita
  ]; // fim da lista
} // fim de runsInvalidas

const chaveValida = () => process.env.TEST_API_KEY; // a chave vem do .env, nunca escrita no código
const chaveInvalida = 'chave-que-nao-existe-123'; // chave falsa para os testes de 401

module.exports = { usuarioValido, cadastrosInvalidos, loginsInvalidos, runValida, runsInvalidas, chaveValida, chaveInvalida }; // exporta tudo para os testes usarem