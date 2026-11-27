CREATE TABLE IF NOT EXISTS source_documents (
  version text PRIMARY KEY,
  filename text NOT NULL,
  sha256 text NOT NULL
);
CREATE TABLE IF NOT EXISTS source_sections (
  version text REFERENCES source_documents(version),
  id text,
  payload jsonb NOT NULL,
  PRIMARY KEY (version, id)
);
CREATE TABLE IF NOT EXISTS profiles (
  version text REFERENCES source_documents(version),
  id text,
  name text NOT NULL,
  stage text NOT NULL,
  identity_status text NOT NULL,
  payload jsonb NOT NULL,
  PRIMARY KEY (version, id)
);
CREATE INDEX IF NOT EXISTS profiles_stage ON profiles(version, stage);
CREATE TABLE IF NOT EXISTS base_stats (
  version text,
  profile_id text,
  hp integer CHECK (hp > 0),
  dam integer CHECK (dam > 0),
  crit integer CHECK (crit > 0),
  def integer CHECK (def > 0),
  arm integer CHECK (arm > 0),
  speed integer CHECK (speed > 0),
  bst integer CHECK (bst > 0),
  calculated_bst integer CHECK (calculated_bst > 0),
  source jsonb NOT NULL,
  PRIMARY KEY (version, profile_id),
  FOREIGN KEY (version, profile_id) REFERENCES profiles(version, id)
);
CREATE TABLE IF NOT EXISTS skills (
  version text,
  id text,
  profile_id text NOT NULL,
  position integer NOT NULL,
  payload jsonb NOT NULL,
  PRIMARY KEY (version, id),
  FOREIGN KEY (version, profile_id) REFERENCES profiles(version, id)
);
CREATE INDEX IF NOT EXISTS skills_profile ON skills(version, profile_id, position);
CREATE TABLE IF NOT EXISTS combat_rules (
  version text REFERENCES source_documents(version),
  id text,
  payload jsonb NOT NULL,
  PRIMARY KEY (version, id)
);
CREATE TABLE IF NOT EXISTS audit_issues (
  version text REFERENCES source_documents(version),
  id text,
  payload jsonb NOT NULL,
  review_state text NOT NULL DEFAULT 'OPEN' CHECK (review_state IN ('OPEN','REVIEWED')),
  review_note text,
  revision integer NOT NULL DEFAULT 0,
  PRIMARY KEY (version, id)
);
CREATE TABLE IF NOT EXISTS change_history (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  version text REFERENCES source_documents(version),
  entity text NOT NULL,
  entity_id text NOT NULL,
  previous jsonb,
  current jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS simulation_runs (
  id uuid PRIMARY KEY,
  version text REFERENCES source_documents(version),
  status text NOT NULL CHECK (status IN ('QUEUED','RUNNING','COMPLETED','CANCELLED','FAILED')),
  completed integer NOT NULL DEFAULT 0 CHECK (completed >= 0),
  request jsonb NOT NULL,
  result jsonb,
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS simulation_queue ON simulation_runs(status, created_at);
