-- 单实例 API 的 SQLite 初始结构。画板手稿、完整游玩进度与生活绘本留在浏览器。
-- 每个连接都应启用外键。时间为 UTC 毫秒，文件键由服务端分配，外部不能直接访问。
PRAGMA foreign_keys = ON;

CREATE TABLE sessions (
  owner_id TEXT PRIMARY KEY NOT NULL,
  token_digest TEXT NOT NULL UNIQUE,
  allow_ai INTEGER NOT NULL DEFAULT 0 CHECK (allow_ai IN (0,1)),
  expires_ms INTEGER NOT NULL
);

-- 只有服务端用对应版本的关卡规则核对操作记录后才能写入这张表。
CREATE TABLE receipts (
  owner_id TEXT NOT NULL REFERENCES sessions(owner_id) ON DELETE CASCADE,
  unit_id TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  artist_id TEXT NOT NULL,
  ink_id TEXT NOT NULL,
  PRIMARY KEY (owner_id, unit_id, revision)
);

-- 临时输入。自由画室 scope 为 free，关卡内为 unitId。仅存处理后的文件引用。
CREATE TABLE uploads (
  owner_id TEXT NOT NULL REFERENCES sessions(owner_id) ON DELETE CASCADE,
  version_id TEXT NOT NULL,
  scope TEXT NOT NULL,
  file_key TEXT NOT NULL UNIQUE,
  expires_ms INTEGER NOT NULL,
  PRIMARY KEY (owner_id, version_id)
);

CREATE TABLE style_jobs (
  job_id TEXT PRIMARY KEY NOT NULL,
  owner_id TEXT NOT NULL,
  request_id TEXT NOT NULL,
  version_id TEXT NOT NULL,
  ink_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('queued','running','ready','failed','unknown')),
  result_key TEXT UNIQUE,
  expires_ms INTEGER NOT NULL,
  FOREIGN KEY (owner_id, version_id) REFERENCES uploads(owner_id, version_id) ON DELETE CASCADE,
  UNIQUE (owner_id, request_id),
  CHECK ((status = 'ready') = (result_key IS NOT NULL))
);

CREATE INDEX sessions_expiry ON sessions(expires_ms);
CREATE INDEX uploads_expiry ON uploads(expires_ms);
CREATE INDEX style_jobs_expiry ON style_jobs(expires_ms);
CREATE INDEX style_jobs_source ON style_jobs(owner_id, version_id);
