-- IAstudio Database Schema
-- Version: 1.0.0

-- Table agents
CREATE TABLE IF NOT EXISTS agents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  description TEXT,
  model_name TEXT NOT NULL,
  model_size TEXT,
  temperature REAL DEFAULT 0.7,
  max_tokens INTEGER DEFAULT 2000,
  system_prompt TEXT,
  permissions TEXT, -- JSON
  mode TEXT DEFAULT 'solo', -- solo/team/assistant
  status TEXT DEFAULT 'idle', -- idle/active/busy
  supervision_mode TEXT DEFAULT 'supervised', -- autopilot/supervised/manual
  team_id TEXT,
  avatar TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT,
  last_active TEXT,
  stats TEXT -- JSON: {tasks_count, success_rate, avg_time}
);

-- Table teams
CREATE TABLE IF NOT EXISTS teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  workflow_type TEXT DEFAULT 'sequential', -- sequential/parallel/hierarchical/custom
  workflow_config TEXT, -- JSON
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  stats TEXT -- JSON
);

-- Table missions
CREATE TABLE IF NOT EXISTS missions (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending', -- pending/running/completed/failed
  started_at INTEGER,
  completed_at INTEGER,
  duration INTEGER,
  result TEXT, -- JSON: {files, summary, errors}
  FOREIGN KEY (team_id) REFERENCES teams(id)
);

-- Table tasks
CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  mission_id TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending',
  started_at INTEGER,
  completed_at INTEGER,
  result TEXT, -- JSON
  FOREIGN KEY (mission_id) REFERENCES missions(id),
  FOREIGN KEY (agent_id) REFERENCES agents(id)
);

-- Table messages (conversation inter-agents)
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  mission_id TEXT NOT NULL,
  from_agent_id TEXT NOT NULL,
  to_agent_id TEXT, -- NULL si broadcast
  content TEXT NOT NULL,
  timestamp INTEGER NOT NULL,
  FOREIGN KEY (mission_id) REFERENCES missions(id)
);

-- Table models
CREATE TABLE IF NOT EXISTS models (
  name TEXT PRIMARY KEY,
  size INTEGER, -- bytes
  status TEXT DEFAULT 'cold', -- hot/warm/cold/installing
  installed_at INTEGER,
  last_used INTEGER,
  usage_count INTEGER DEFAULT 0,
  avg_response_time REAL
);

-- Table settings
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_agents_team ON agents(team_id);
CREATE INDEX IF NOT EXISTS idx_missions_team ON missions(team_id);
CREATE INDEX IF NOT EXISTS idx_tasks_mission ON tasks(mission_id);
CREATE INDEX IF NOT EXISTS idx_tasks_agent ON tasks(agent_id);
CREATE INDEX IF NOT EXISTS idx_messages_mission ON messages(mission_id);
CREATE INDEX IF NOT EXISTS idx_models_status ON models(status);
