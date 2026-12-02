const express = require('express');
const pool = require('../db');
const auth = require('../middleware/authLogin');

const router = express.Router();

// GET /flaky?projectId=1: ranking dos testes instáveis dos últimos 14 dias
// O ?projectId é opcional: sem ele, entram todos os projetos da usuária
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.userId;

    // Lê o filtro da query string (o que vem depois do ? na URL)
    const projectId = req.query.projectId ? Number(req.query.projectId) : null;

    // Filtro enviado, mas não é número (ex.: ?projectId=abc) → 400
    if (projectId !== null && !Number.isInteger(projectId)) {
      return res.status(400).json({ error: 'projectId inválido' });
    }

    // Agrupa os resultados por teste e conta, para cada um:
    // em quantas execuções ele apareceu e em quantas precisou de retry
    const result = await pool.query(
      `SELECT tr.title, tr.file_path, p.id AS project_id, p.name AS project_name,
              COUNT(*) AS total_runs,
              COUNT(*) FILTER (WHERE tr.retries > 0) AS flaky_runs,
              MAX(r.started_at) FILTER (WHERE tr.retries > 0) AS last_flaky_at
         FROM test_results tr
         JOIN runs r ON r.id = tr.run_id
         JOIN projects p ON p.id = r.project_id
        WHERE p.user_id = $1
          AND ($2::int IS NULL OR p.id = $2)
          AND r.started_at >= NOW() - INTERVAL '14 days'
        GROUP BY tr.title, tr.file_path, p.id, p.name
       HAVING COUNT(*) FILTER (WHERE tr.retries > 0) > 0
        ORDER BY COUNT(*) FILTER (WHERE tr.retries > 0)::float / COUNT(*) DESC
        LIMIT 20`,
      [userId, projectId]
    );

    // Converte os contadores (vêm como texto) e calcula a taxa de cada teste
    const ranking = result.rows.map((row) => {
      const totalRuns = Number(row.total_runs);
      const flakyRuns = Number(row.flaky_runs);
      return {
        title: row.title,
        file_path: row.file_path,
        projectId: row.project_id,
        projectName: row.project_name,
        totalRuns,
        flakyRuns,
        // % das execuções em que o teste precisou de retry
        flakyRate: Math.round((flakyRuns / totalRuns) * 100),
        lastFlakyAt: row.last_flaky_at,
      };
    });

    return res.json(ranking);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro ao buscar testes instáveis' });
  }
});

module.exports = router;