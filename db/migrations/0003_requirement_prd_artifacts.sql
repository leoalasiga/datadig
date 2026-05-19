CREATE TABLE IF NOT EXISTS requirement_prd_artifacts (
  requirement_id VARCHAR(128) PRIMARY KEY,
  prd_document JSON NOT NULL,
  score_report JSON NOT NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  CONSTRAINT fk_requirement_prd_artifacts_requirement
    FOREIGN KEY (requirement_id) REFERENCES requirements(id)
    ON DELETE CASCADE
);
