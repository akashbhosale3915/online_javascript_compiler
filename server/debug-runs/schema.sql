CREATE TABLE IF NOT EXISTS debug_runs (
  id uuid PRIMARY KEY,
  source text NOT NULL,
  status text NOT NULL CHECK (status IN ('ok', 'error')),
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
