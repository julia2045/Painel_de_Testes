import React from "react";
import Styles from "./ProjectCard.module.css";

// transforma uma execução em status, a partir dos contadores que a API manda
function getRunStatus(run) {
  if (!run) return null;                  // projeto sem execução
  if (run.failed_count > 0) return "failed";
  return "passed";
}

// traduz o status da API para o texto que aparece na tela
const statusLabel = {
  passed: "Passou",
  failed: "Falhou",
};

const ProjectCard = ({ name, lastRun, successRate, recentRuns = [] }) => {
  const status = getRunStatus(lastRun);   // status da última execução

  return (
    <div className={Styles.ProjectCard}>
      <div className={Styles.ProjectCardHeader}>
        <h3>{name}</h3>
        {status && (
          <span className={Styles[status]}>{statusLabel[status]}</span>
        )}
      </div>

      {lastRun && (
        <p className={Styles.ProjectCardBranch}>
          Última execução: {new Date(lastRun.started_at).toLocaleString("pt-BR")}
        </p>
      )}

      <div className={Styles.runs}>
        {recentRuns.map((run) => (
          <span
            key={run.id}
            className={`${Styles.run} ${Styles[getRunStatus(run)]}`}
          />
        ))}
      </div>

      <div className={Styles.ProjectCardFooter}>
        <div className={Styles.successRate}>
          <span>{successRate != null ? `${successRate.toFixed(1)}%` : "—"}</span>
          <p>Taxa de sucesso</p>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;