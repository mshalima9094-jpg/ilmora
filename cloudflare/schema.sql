-- ILMORA হাজিরা মেশিন — Cloudflare D1 ডেটাবেসের টেবিল (একবার চালালেই হবে)
CREATE TABLE IF NOT EXISTS devices (
  sn   TEXT PRIMARY KEY,          -- মেশিনের সিরিয়াল নং
  th   TEXT NOT NULL,             -- গোপন কী-এর SHA-256 (আসল কী কোথাও জমা থাকে না)
  seen INTEGER NOT NULL DEFAULT 0,-- মেশিনের শেষ যোগাযোগ (মিলিসেকেন্ড)
  at   INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS punches (
  id  INTEGER PRIMARY KEY AUTOINCREMENT,
  sn  TEXT NOT NULL,
  pin TEXT NOT NULL,              -- মেশিনের আইডি (= অ্যাপের "আইডি নং")
  ts  TEXT NOT NULL,              -- 'YYYY-MM-DD HH:MM:SS' (মেশিনের সময়)
  at  INTEGER NOT NULL,
  UNIQUE (sn, pin, ts)
);
CREATE INDEX IF NOT EXISTS punches_sn_ts ON punches (sn, ts);
