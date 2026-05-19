CREATE TABLE IF NOT EXISTS requirements (
  id VARCHAR(128) PRIMARY KEY,
  workspace_id VARCHAR(96) NOT NULL,
  state VARCHAR(48) NOT NULL,
  current_version_id VARCHAR(160) NOT NULL,
  document JSON NOT NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  INDEX idx_requirements_workspace_created_at (workspace_id, created_at),
  INDEX idx_requirements_state (state),
  CONSTRAINT fk_requirements_workspace
    FOREIGN KEY (workspace_id) REFERENCES workspaces(id)
    ON DELETE CASCADE
);
