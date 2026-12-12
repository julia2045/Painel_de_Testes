const express = require("express");
const pool = require("../db");
const auth = require("../middleware/authLogin");

//criamos um conte que armzana as rotas do express, para que possamos criar rotas de forma mais organizada

const router = express.Router();

// depois iniciamos a rota e damos o seu proposito entre post, get,put,delete
//DENTRO TEMOS QUE PASSAR 3 PARAMENTROS, O CAMINHO, O MIDDLEWARE E A FUNÇÃO QUE VAI SER EXECUTADA
router.get("/", auth, async (req, res) => {
  try {
    const userId = req.userId;
    const projects = await pool.query(
      `SELECT id, name, created_at
            FROM projects
            WHERE user_id = $1
            ORDER BY name`,
      [userId],
    );
    //crio uma const para armazenar o retultado do for
    const result = [];
    for (const project of projects.rows) {
      const runs = await pool.query(
        `SELECT id, total_tests, passed_count, failed_count, skipped_count, started_at
           FROM runs
          WHERE project_id = $1
          ORDER BY started_at DESC
          LIMIT 14`,
        [project.id],
      );
      const lastRun = runs.rows[0];
      const successRate =
        lastRun && lastRun.total_tests > 0
          ? (lastRun.passed_count / lastRun.total_tests) * 100
          : null;

      //agr eu pego esses dados e coloco no result,
      // que é o que vai ser retornado para o front-end
      result.push({
        //trago os dados do projeto os tres pontinhos, tras tudo o que tem em projects
        ...project,
        //eu retorno a ultima run ou null
        lastRun: lastRun || null,
        //depois trago a taxa de sucesso que foi calculada acima,
        // e o resultado das runs, que é o que vai ser mostrado no grafico
        successRate,
        //trago as runs do mais antigos para o maisrecente
        //eu utilizo os tes pontos para fazer uma copia do array,
        // e depois utilizo o reverse para inverter a ordem
        recentRuns: [...runs.rows].reverse(),
      });
    }
    return res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar projetos" });
  }
});

router.get("/:id/stats", auth, async (req, res) => {
  try {
    //pego o id do usuario que esta logado e o id do projeto que esta sendo acessado
    const userId = req.userId;
    //pego o id do projeto que esta sendo acessado
    const projectId = req.params.id;

    //verifico se o projeto pertence ao usuario que esta logado
    const project = await pool.query(
      `SELECT id, name
            FROM projects
            WHERE id = $1 AND user_id = $2`,
      [projectId, userId],
    );
    // valido se o projeto existe, se não existir, retorno um erro 404
    if (project.rows.length === 0) {
      return res.status(404).json({ error: "Projeto não encontrado" });
    }
    const stats = await pool.query(
      `SELECT COUNT(*) AS total_runs,
            COALESCE(SUM(passed_count), 0) AS passed,
            COALESCE(SUM(total_tests), 0) AS total_tests,
            COUNT(*) FILTER (WHERE failed_count > 0) AS failed_runs,
            AVG(EXTRACT(EPOCH FROM (finished_at - started_at))) AS avg_duration_seconds
            FROM runs
            WHERE project_id = $1
            AND started_at >= NOW() - INTERVAL '14 days'`,
      [projectId],
    );

    // A query de agregação devolve uma linha só, com os totais
    const s = stats.rows[0];

    // O PostgreSQL devolve COUNT e SUM como texto; Number() converte para número
    const totalRuns = Number(s.total_runs); // execuções nos últimos 14 dias
    const passed = Number(s.passed); // soma dos testes aprovados
    const totalTests = Number(s.total_tests); // soma de todos os testes
    const failedRuns = Number(s.failed_runs); // execuções com pelo menos 1 falha

    // Sem execuções finalizadas, o AVG vem null; senão, arredonda para segundos inteiros
    const avgDuration = s.avg_duration_seconds
      ? Math.round(Number(s.avg_duration_seconds))
      : null;

    // Só calcula se houver testes, para não dividir por zero (daria NaN)
    const successRate = totalTests > 0 ? (passed / totalTests) * 100 : null;
    const daily = await pool.query(
      `SELECT DATE(started_at) AS day,
                COALESCE(SUM(passed_count), 0) AS passed,
                COALESCE(SUM(total_tests), 0) AS total_tests
            FROM runs
            WHERE project_id = $1
            AND started_at >= NOW() - INTERVAL '14 days'
            GROUP BY DATE(started_at)
            ORDER BY day`,
      [projectId],
    );
    // percorre cada linha do banco e devolve uma lista nova, um item por dia
    const chart = daily.rows.map((row) => {
      // converte os totais do dia de texto para número
      const dayTotal = Number(row.total_tests);
      const dayPassed = Number(row.passed);

      // devolve o objeto que o gráfico vai usar: o dia e a taxa
      return {
        day: row.day,
        // se o dia não tiver testes, devolve null para não dividir por zero
        successRate: dayTotal > 0 ? (dayPassed / dayTotal) * 100 : null,
      };
    });

    // Envia os números dos 4 cartões para o front
    return res.json({ totalRuns, successRate, avgDuration, failedRuns, chart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar estatisticas do projeto" });
  }
});
module.exports = router;
