-- Masar schema. Applied idempotently on every startup.

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('superadmin', 'schooladmin', 'teacher', 'student', 'parent')),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS schools (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  name           TEXT NOT NULL,
  students_count INTEGER NOT NULL DEFAULT 0,
  plan           TEXT NOT NULL CHECK (plan IN ('basic', 'pro')),
  status         TEXT NOT NULL CHECK (status IN ('active', 'inactive')),
  expires_on     TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS revenue_months (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  label     TEXT NOT NULL,
  amount    INTEGER NOT NULL,
  sort_order INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS complaints (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  school_name TEXT NOT NULL,
  subject     TEXT NOT NULL,
  status      TEXT NOT NULL CHECK (status IN ('open', 'resolved'))
);

CREATE TABLE IF NOT EXISTS classes (
  code TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS teachers (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT NOT NULL,
  subject         TEXT NOT NULL,
  delivery_status TEXT NOT NULL CHECK (delivery_status IN ('on_time', 'late')),
  user_id         INTEGER REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS students (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL,
  class_code   TEXT NOT NULL REFERENCES classes(code),
  attendance   INTEGER NOT NULL DEFAULT 0,
  average      INTEGER NOT NULL DEFAULT 0,
  fees_status  TEXT NOT NULL CHECK (fees_status IN ('paid', 'late')),
  fees_due     INTEGER NOT NULL DEFAULT 0,
  user_id      INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at   TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_students_class ON students(class_code);

CREATE TABLE IF NOT EXISTS parent_students (
  parent_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_id     INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  PRIMARY KEY (parent_user_id, student_id)
);

CREATE TABLE IF NOT EXISTS timetable (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id  INTEGER REFERENCES teachers(id) ON DELETE CASCADE,
  class_code  TEXT NOT NULL REFERENCES classes(code),
  subject     TEXT NOT NULL,
  starts_at   TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS homework (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  subject     TEXT NOT NULL,
  title       TEXT NOT NULL,
  class_code  TEXT NOT NULL REFERENCES classes(code),
  due_on      TEXT NOT NULL,
  created_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_homework_class ON homework(class_code);

CREATE TABLE IF NOT EXISTS exams (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  title            TEXT NOT NULL,
  subject          TEXT NOT NULL,
  class_code       TEXT NOT NULL REFERENCES classes(code),
  duration_minutes INTEGER NOT NULL,
  scheduled_at     TEXT NOT NULL,
  created_by       INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_exams_class ON exams(class_code);

CREATE TABLE IF NOT EXISTS questions (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  exam_id       INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  type          TEXT NOT NULL CHECK (type IN ('mc', 'tf', 'fill', 'essay')),
  text          TEXT NOT NULL,
  options       TEXT,
  correct_index INTEGER,
  correct_bool  INTEGER,
  sort_order    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_questions_exam ON questions(exam_id);

CREATE TABLE IF NOT EXISTS submissions (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  exam_id         INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  student_id      INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  correct_count   INTEGER NOT NULL,
  gradable_count  INTEGER NOT NULL,
  pending_count   INTEGER NOT NULL DEFAULT 0,
  percentage      INTEGER NOT NULL,
  passed          INTEGER NOT NULL,
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON submissions(student_id);

CREATE TABLE IF NOT EXISTS submission_answers (
  submission_id INTEGER NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  question_id   INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  answer        TEXT,
  PRIMARY KEY (submission_id, question_id)
);

CREATE TABLE IF NOT EXISTS attendance (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  marked_on  TEXT NOT NULL,
  status     TEXT NOT NULL CHECK (status IN ('present', 'late', 'absent')),
  marked_by  INTEGER REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE (student_id, marked_on)
);

CREATE TABLE IF NOT EXISTS challenge_scores (
  class_code  TEXT PRIMARY KEY REFERENCES classes(code),
  exam        INTEGER NOT NULL,
  homework    INTEGER NOT NULL,
  attendance  INTEGER NOT NULL,
  fees        INTEGER NOT NULL,
  cleanliness INTEGER NOT NULL,
  behavior    INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  role       TEXT NOT NULL CHECK (role IN ('superadmin', 'schooladmin', 'teacher', 'student', 'parent')),
  text       TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_notifications_role ON notifications(role);

CREATE TABLE IF NOT EXISTS coach_messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender     TEXT NOT NULL CHECK (sender IN ('user', 'coach')),
  text       TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_coach_messages_user ON coach_messages(user_id);

CREATE TABLE IF NOT EXISTS school_messages (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  parent_user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sender         TEXT NOT NULL CHECK (sender IN ('parent', 'school')),
  text           TEXT NOT NULL,
  auto_reply     INTEGER NOT NULL DEFAULT 0,
  created_at     TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_school_messages_parent ON school_messages(parent_user_id);
