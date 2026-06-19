-- users: every WhatsApp/Instagram contact we've ever seen
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL CHECK(channel IN ('whatsapp','instagram')),
  external_id TEXT NOT NULL,             -- wa_id or IG-scoped user id
  display_name TEXT,
  phone TEXT,
  first_seen_at INTEGER NOT NULL DEFAULT (unixepoch()),
  last_seen_at INTEGER NOT NULL DEFAULT (unixepoch()),
  metadata TEXT,                          -- JSON blob: lead score, tags
  UNIQUE(channel, external_id)
);
CREATE INDEX IF NOT EXISTS idx_users_last_seen ON users(last_seen_at DESC);

-- conversations: a logical thread per user (we'll keep one open per user)
CREATE TABLE IF NOT EXISTS conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed','handover')),
  bot_enabled INTEGER NOT NULL DEFAULT 1,
  opened_at INTEGER NOT NULL DEFAULT (unixepoch()),
  closed_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_conv_user ON conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_conv_status ON conversations(status, opened_at DESC);

-- messages: every inbound + outbound message
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL REFERENCES conversations(id),
  direction TEXT NOT NULL CHECK(direction IN ('in','out')),
  role TEXT NOT NULL CHECK(role IN ('user','assistant','system','template')),
  wamid TEXT UNIQUE,                      -- WhatsApp/IG message id — idempotency key
  body TEXT NOT NULL,
  media_url TEXT,
  llm_provider TEXT,                       -- 'groq' | 'gemini' | null
  tokens_in INTEGER,
  tokens_out INTEGER,
  latency_ms INTEGER,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS idx_msg_conv_created ON messages(conversation_id, created_at);
CREATE INDEX IF NOT EXISTS idx_msg_wamid ON messages(wamid);

-- sessions: short-lived state per user (current intent, slot-filling)
CREATE TABLE IF NOT EXISTS sessions (
  user_id INTEGER PRIMARY KEY REFERENCES users(id),
  state TEXT,                              -- JSON: { intent, slots, last_msg_at }
  expires_at INTEGER NOT NULL
);

-- logs: structured app logs (webhook events, errors, LLM calls)
CREATE TABLE IF NOT EXISTS logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  level TEXT NOT NULL CHECK(level IN ('debug','info','warn','error')),
  source TEXT NOT NULL,                    -- 'webhook' | 'llm' | 'sender' | 'admin'
  message TEXT NOT NULL,
  context TEXT,                            -- JSON blob
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS idx_logs_created ON logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_logs_level ON logs(level, created_at DESC);

-- templates: cached copy of Meta-approved templates
CREATE TABLE IF NOT EXISTS templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  language TEXT NOT NULL DEFAULT 'es_MX',
  category TEXT,                            -- 'MARKETING' | 'UTILITY' | 'AUTHENTICATION'
  status TEXT,                              -- 'APPROVED' | 'PENDING' | 'REJECTED'
  body TEXT NOT NULL,
  variables_count INTEGER DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- config: key/value store for runtime flags
CREATE TABLE IF NOT EXISTS config (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

-- idempotency keys for inbound webhooks (separate from wamid for cross-channel safety)
CREATE TABLE IF NOT EXISTS webhook_events (
  event_id TEXT PRIMARY KEY,                -- e.g. `${channel}:${wamid}`
  processed_at INTEGER NOT NULL DEFAULT (unixepoch())
);