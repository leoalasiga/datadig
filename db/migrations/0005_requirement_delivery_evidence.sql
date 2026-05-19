CREATE TABLE IF NOT EXISTS requirement_delivery_evidence (
  id VARCHAR(128) PRIMARY KEY,
  requirement_id VARCHAR(128) NOT NULL,
  evidence_document JSON NOT NULL,
  created_at DATETIME(3) NOT NULL,
  INDEX idx_delivery_evidence_requirement_created_at (requirement_id, created_at),
  CONSTRAINT fk_delivery_evidence_requirement
    FOREIGN KEY (requirement_id) REFERENCES requirements(id)
    ON DELETE CASCADE
);
