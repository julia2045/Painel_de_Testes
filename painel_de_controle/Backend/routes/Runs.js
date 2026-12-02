// routes/runs.js
const express = require("express");
const router = express.Router();
const pool = require("../db"); // igual ao seu middleware
const apiKeyAuth = require("../middleware/apiKey"); // o porteiro que você fez
const auth = require("../middleware/authLogin");
// Conexão com o banco de dados
// apiKeyAuth entre a rota e a função = "passe pelo porteiro antes de entrar"
router.post("/", apiKeyAuth, async (req, res) => {
  // 1. tirar os dados do pacote (body)
  //é um atalho. Em vez de escrever req.body.name,
  // req.body.branch linha por linha, você "desembrulha" tudo de uma vez. Cada nome vira uma variável.
  const {
    name,
    branch,
    environment,
    status,
    started_at,
    finished_at,
    total_tests,
    passed_count,
    failed_count,
    flaky_count,
    skipped_count,
    tests,
  } = req.body;

  // 2. validar o mínimo: sem esses, não dá para gravar
  if (!name || !status || !Array.isArray(tests)) {
    return res
      .status(400)
      .json({ error: "name, status e tests são obrigatórios" });
  }
  if (!["running", "passed", "failed"].includes(status)) {
    return res.status(400).json({ error: "status inválido" });
  }
  // status aceitos pela tabela test_results (igual ao CHECK do banco)
  const statusDeTeste = [
    "passed",
    "failed",
    "timedOut",
    "skipped",
    "interrupted",
  ];

  for (const test of tests) {
    if (!statusDeTeste.includes(test.status)) {
      return res.status(400).json({ error: `status de teste inválido` });
    }
  }
  const client = await pool.connect();
  //   try {
  //     // 3. gravar a EXECUÇÃO (o pai) e pedir o "comprovante" com o id
  //     const runResult = await pool.query(
  //       `INSERT INTO runs (project_id, name, branch, environment, status, started_at, finished_at,
  //                          total_tests, passed_count, failed_count, flaky_count, skipped_count)
  //        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
  //        RETURNING id`,
  //       [
  //         req.projectId,
  //         name,
  //         branch,
  //         environment,
  //         status,
  //         started_at ?? new Date(),
  //         finished_at,
  //         total_tests ?? 0,
  //         passed_count ?? 0,
  //         failed_count ?? 0,
  //         flaky_count ?? 0,
  //         skipped_count ?? 0,
  //       ],
  //       //?? quer dizer "se isso vier vazio, use este outro".
  //       // total_tests ?? 0 significa: "se não mandaram o total, grave 0".
  //       // É necessário porque essas colunas são NOT NULL no banco,
  //       //  e um valor ausente viraria NULL, que o banco recusa.
  //     );
  //     const runId = runResult.rows[0].id;

  //     // 4. gravar cada TESTE (os filhos), apontando para a execução
  //     //"para cada teste da lista, faça o que está dentro das chaves".
  //     // Se a lista tem 3 testes, o INSERT roda 3 vezes.
  //     for (const test of tests) {
  //       await pool.query(
  //         `INSERT INTO test_results (run_id, title, file_path, browser, status, retries, duration_ms, error_message)
  //          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
  //         [
  //           runId,
  //           test.title,
  //           test.file_path,
  //           test.browser,
  //           test.status,
  //           test.retries ?? 0,
  //           test.duration_ms,
  //           test.error_message,
  //         ],
  //       );
  //     }

  //     // 5. responder: deu certo, algo foi CRIADO
  //     return res.status(201).json({ id: runId, tests_saved: tests.length });
  //   } catch (err) {
  //     console.error("Erro ao gravar execução:", err);
  //     return res.status(500).json({ error: "Erro interno do servidor" });
  //   }
  try {
    // 4. começar o pacote
    await client.query("BEGIN");

    // 5. gravar a EXECUÇÃO (agora com client, não pool)
    const runResult = await client.query(
      `INSERT INTO runs (project_id, name, branch, environment, status, started_at, finished_at,
                         total_tests, passed_count, failed_count, flaky_count, skipped_count)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        req.projectId,
        name,
        branch,
        environment,
        status,
        started_at ?? new Date(),
        finished_at,
        total_tests ?? 0,
        passed_count ?? 0,
        failed_count ?? 0,
        flaky_count ?? 0,
        skipped_count ?? 0,
      ],
    );
    const runId = runResult.rows[0].id;

    // 6. gravar cada TESTE (também com client)
    for (const test of tests) {
      await client.query(
        `INSERT INTO test_results (run_id, title, file_path, browser, status, retries, duration_ms, error_message)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          runId,
          test.title,
          test.file_path,
          test.browser,
          test.status,
          test.retries ?? 0,
          test.duration_ms,
          test.error_message,
        ],
      );
    }

    // 7. chegou aqui = tudo deu certo: confirmar o pacote
    await client.query("COMMIT");
    return res.status(201).json({ id: runId, tests_saved: tests.length });
  } catch (err) {
    // 8. algo deu errado no meio: desfazer o pacote inteiro
    await client.query("ROLLBACK");
    console.error("Erro ao gravar execução:", err);
    return res.status(500).json({ error: "Erro interno do servidor" });
  } finally {
    // 9. SEMPRE (dando certo ou errado): devolver o atendente
    client.release();
  }

});
// GET /runs/:id: detalhe de uma execução (tela "Detalhe da execução")
// Protegida por JWT: só a dona do projeto pode ver a execução
router.get("/:id", auth, async (req, res) => {
  try {
    // id da usuária, colocado no req pelo middleware de auth
    const userId = req.userId;
    // id da execução, que vem da URL; Number converte o texto em número
    const runId = Number(req.params.id);

    // URL com id inválido (ex.: /runs/abc) → 404 sem nem consultar o banco
    if (!Number.isInteger(runId)) {
      return res.status(404).json({ error: "Execução não encontrada" });
    }

    // Busca a execução e já confere a dona: o JOIN liga runs ao projeto,
    // e o WHERE exige que o projeto seja desta usuária
    const run = await pool.query(
      `SELECT r.id, r.project_id, p.name AS project_name,
            r.started_at, r.finished_at,
            r.total_tests, r.passed_count, r.failed_count, r.skipped_count
       FROM runs r
       JOIN projects p ON p.id = r.project_id
      WHERE r.id = $1 AND p.user_id = $2`,
      [runId, userId],
    );

    // Não achou: a execução não existe ou é de outra usuária → mesmo 404 nos dois casos
    if (run.rows.length === 0) {
      return res.status(404).json({ error: "Execução não encontrada" });
    }

    // Busca os testes desta execução: falhas primeiro, depois os com mais retries
    const tests = await pool.query(
      `SELECT id, title, file_path, status, duration_ms, retries, error_message
       FROM test_results
      WHERE run_id = $1
      ORDER BY CASE WHEN status = 'failed' THEN 0 ELSE 1 END, retries DESC, title`,
      [runId],
    );

    // Separa as listas que a tela mostra
    const failed = tests.rows.filter((t) => t.status === "failed");
    // Instável = não falhou no fim, mas precisou de pelo menos 1 retry
    const flaky = tests.rows.filter(
      (t) => t.status !== "failed" && t.retries > 0,
    );

    // Envia o resumo da execução, as duas listas e todos os testes
    return res.json({ ...run.rows[0], failed, flaky, tests: tests.rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Erro ao buscar execução" });
  }
});

module.exports = router;
