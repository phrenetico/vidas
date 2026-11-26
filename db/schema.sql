-- VIDAS · esquema (SQLite / libSQL). Todo lo que aporta la gente entra como 'pending' y se publica al moderarlo.
CREATE TABLE IF NOT EXISTS moments(id TEXT PRIMARY KEY, ord INTEGER, kind TEXT, phase TEXT, icon TEXT, color TEXT, title TEXT, subtitle TEXT, intro TEXT);
CREATE TABLE IF NOT EXISTS moment_questions(id INTEGER PRIMARY KEY AUTOINCREMENT, moment_id TEXT, key TEXT, text TEXT, options TEXT, allow_free INTEGER DEFAULT 0, ord INTEGER, audience TEXT DEFAULT 'all');
CREATE TABLE IF NOT EXISTS contributors(id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE, consent_at TEXT, role TEXT DEFAULT 'paciente', profession TEXT, license TEXT, verified INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS stories(id INTEGER PRIMARY KEY AUTOINCREMENT, moment_id TEXT, contributor_id INTEGER, answers TEXT, free TEXT, consult_q TEXT, narrative TEXT, status TEXT DEFAULT 'pending', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS questions(id INTEGER PRIMARY KEY AUTOINCREMENT, moment_id TEXT, text TEXT, contributor_id INTEGER, status TEXT DEFAULT 'pending', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS answers(id INTEGER PRIMARY KEY AUTOINCREMENT, question_id INTEGER, contributor_id INTEGER, who TEXT, profession TEXT, text TEXT, status TEXT DEFAULT 'pending', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS sources(id TEXT PRIMARY KEY, moment_id TEXT, topic TEXT, kind TEXT, text TEXT, label TEXT, url TEXT, reliability TEXT);
CREATE TABLE IF NOT EXISTS hospitals(id TEXT PRIMARY KEY, name TEXT, municipality TEXT, kind TEXT, grupo INTEGER, breast_unit TEXT, breast_url TEXT, note TEXT);
CREATE TABLE IF NOT EXISTS hospital_experiences(id INTEGER PRIMARY KEY AUTOINCREMENT, hospital_id TEXT, contributor_id INTEGER, answers TEXT, comment TEXT, status TEXT DEFAULT 'pending', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS terms(id INTEGER PRIMARY KEY AUTOINCREMENT, moment_id TEXT, term TEXT, definition TEXT, origin TEXT, contributor_id INTEGER, status TEXT DEFAULT 'pending', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS consult_suggestions(id INTEGER PRIMARY KEY AUTOINCREMENT, moment_id TEXT, text TEXT, who TEXT, contributor_id INTEGER, status TEXT DEFAULT 'pending', created_at TEXT DEFAULT CURRENT_TIMESTAMP);
