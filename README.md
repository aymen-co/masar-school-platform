# Masar | مِسار

School management platform: a React front end in Arabic (right-to-left) with a
Node.js/Express API and a real SQLite database behind it. Five account types
share one school: platform admin, school admin, teacher, student and parent.
Every screen reads from the API; writes (adding a school, publishing homework,
creating an exam, marking attendance, submitting an exam, rating a class,
sending a message) go back to the API and are stored.

**Interface preview:** https://school-demo-nu-lake.vercel.app/ — the static
build of the front end, published without an API. In that mode the app loads a
bundled demo copy of the data and shows a banner saying nothing is saved.

## What it does

- **Platform admin:** schools and subscriptions, monthly revenue chart, plan
  mix, open complaints, and a form to add a school.
- **School admin:** students, teachers, class averages, fee status, a weekly
  attendance report built from the attendance table, and CSV import of students.
- **Teacher:** today's timetable, open homework, exams, the daily register per
  class, and the weekly class challenge rating.
- **Student:** own timetable, homework, an exam runner with a countdown that is
  graded on the server, own results, and a study coach with canned replies.
- **Parent:** each child's attendance, average and outstanding fees, the class
  homework, notifications, and a message thread with the school.

Sessions use email and password (bcrypt hashes) and a JWT. Every endpoint is
scoped to the role that may call it: a student cannot read the school list, a
parent only sees their own children, and an exam's answer key never leaves the
server for a student.

## Stack

React 18, Vite, Tailwind CSS, Recharts, lucide-react on the front end.
Express 5, `node:sqlite`, bcryptjs and jsonwebtoken on the server. No native
modules and no external database server: the database is one file.

## Requirements

Node.js 22.5 or newer (the API uses the SQLite driver that ships with Node).

## Run locally

```bash
npm install
cp .env.example .env      # then set JWT_SECRET to a long random string
npm run seed              # creates server/data/masar.db with the demo school
npm run server            # API on http://localhost:4000/api
npm run dev               # front end on http://localhost:5173
```

The Vite dev server proxies `/api` to the API, so open http://localhost:5173.
To run the whole app from one process instead, `npm start` builds the front end
and serves it and the API together on http://localhost:4000.

## Demo accounts

All five accounts use the password `masar1234`. They are seeded placeholder
records for the demo school, not real people.

| Role           | Email                    |
| -------------- | ------------------------ |
| Platform admin | `superadmin@masar.demo`  |
| School admin   | `schooladmin@masar.demo` |
| Teacher        | `teacher@masar.demo`     |
| Student        | `student@masar.demo`     |
| Parent         | `parent@masar.demo`      |

## Tests

```bash
npm test
```

The suite starts the real server on an ephemeral port against an in-memory
database and covers login and token handling, role restrictions, validation,
school creation, homework and exam creation, server-side exam grading, the
attendance register, the challenge calculation, parent/child scoping, the
message thread, the coach, notifications, the timetable, the attendance report
and bulk import. A second file unit-tests the validation helpers.

## API overview

All responses are JSON. Validation errors look like
`{ "error": "validation_failed", "details": { "field": "message" } }`.
Authenticated endpoints expect `Authorization: Bearer <token>`.

| Method | Path                            | Who                   | Description                              |
| ------ | ------------------------------- | --------------------- | ---------------------------------------- |
| GET    | `/api/health`                   | -                     | Liveness check                           |
| POST   | `/api/auth/login`               | -                     | Email + password, returns a JWT          |
| GET    | `/api/auth/me`                  | any                   | The signed-in user                       |
| GET    | `/api/schools`                  | platform admin        | Schools                                  |
| POST   | `/api/schools`                  | platform admin        | Add a school                             |
| GET    | `/api/overview`                 | platform admin        | Dashboard figures                        |
| GET    | `/api/classes`                  | any                   | Class codes                              |
| GET    | `/api/students?class=3A`        | school admin, teacher | Students                                 |
| POST   | `/api/students/import`          | school admin          | Bulk insert from parsed CSV rows         |
| GET    | `/api/teachers`                 | school admin          | Teachers                                 |
| GET    | `/api/timetable`                | teacher, student      | Own lessons, or the student's class      |
| GET    | `/api/me/student`               | student               | Own record                               |
| GET    | `/api/homework`                 | any                   | Scoped to the role                       |
| POST   | `/api/homework`                 | teacher               | Publish homework                         |
| GET    | `/api/exams`                    | teacher, student      | Exams for the role                       |
| POST   | `/api/exams`                    | teacher               | Create an exam (optional `questions`)    |
| GET    | `/api/exams/:id`                | teacher, student      | Exam with questions; no key for students |
| POST   | `/api/exams/:id/submissions`    | student               | Submit answers, graded on the server     |
| GET    | `/api/results`                  | student               | Own results                              |
| GET    | `/api/attendance?class=3A`      | teacher, school admin | Today's register                         |
| PATCH  | `/api/attendance/:studentId`    | teacher, school admin | Mark present / late / absent             |
| GET    | `/api/challenge`                | any                   | Weekly class challenge                   |
| POST   | `/api/challenge/:code/evaluation` | teacher             | Rate cleanliness and behaviour (1-5)     |
| GET    | `/api/notifications`            | any                   | Own role's feed                          |
| GET    | `/api/parent/children`          | parent                | Own children                             |
| GET    | `/api/messages`                 | parent                | Thread with the school                   |
| POST   | `/api/messages`                 | parent                | Send a message                           |
| GET    | `/api/coach/messages`           | student               | Coach conversation                       |
| POST   | `/api/coach/messages`           | student               | Send to the coach                        |
| GET    | `/api/reports/attendance`       | school admin, teacher | Attendance percentage per day            |

## Project layout

```
index.html               document shell (Arabic, RTL)
src/
  App.jsx                session, routing between screens, page switch
  api/                   fetch client, session store, data hook with actions
  components/            cards, badges, table cells, modal, sidebar, header
  config/                API base URL, navigation and role metadata
  data/                  bundled demo data used only when the API is offline
  lib/format.js          Arabic labels for dates, fees, plans and statuses
  pages/                 one module per screen, grouped by role
  styles/main.css        Tailwind entry
server/
  index.js               start-up: open the database, seed, listen
  app.js                 Express app factory (also used by the tests)
  config.js              settings from environment variables
  routes/                route table, mounted under /api
  controllers/           request handlers
  middleware/            auth (JWT + roles), validation, error handling
  db/                    schema.sql, connection, seed data, reset script
  tests/                 API and validation tests (node --test)
vite.config.js           dev server and /api proxy
```

## What this repo does not do

These are deliberate limits, not hidden gaps:

- Accounts are seeded only; there is no sign-up, password reset or account
  management screen.
- One school is seeded. Classes, teachers and students all belong to it.
- An exam created from the interface starts with no questions. The API accepts
  a `questions` array when creating one, and a student cannot start an exam
  that has none.
- The study coach is a small rule-based responder; no AI model is called.
- The school side of the parent thread replies with a fixed acknowledgement.
  No staff account or notification to a real school is wired up.
- No file uploads (the homework attachment area is a placeholder), no email,
  no payments, no real-time updates.

## Author

Aymen Ahmed, full-stack developer from Egypt. Portfolio: https://aymen.is-a.dev

---

# مِسار

منصة إدارة مدارس: واجهة React عربية (من اليمين لليسار) مع خادم Node.js/Express
وقاعدة بيانات SQLite حقيقية. خمسة أنواع حسابات في مدرسة واحدة: مدير المنصة،
مدير المدرسة، المعلم، الطالب، وولي الأمر. كل الشاشات تقرأ من الـ API، والعمليات
(إضافة مدرسة، نشر واجب، إنشاء امتحان، تسجيل الحضور، تسليم امتحان، تقييم فصل،
إرسال رسالة) تُحفظ في قاعدة البيانات.

**معاينة الواجهة:** https://school-demo-nu-lake.vercel.app/ — نسخة ثابتة من
الواجهة منشورة بدون خادم، وتعمل على بيانات تجريبية داخلية مع تنبيه بأن التعديلات
لا تُحفظ.

## التشغيل

```bash
npm install
cp .env.example .env      # ثم اضبط JWT_SECRET
npm run seed              # ينشئ قاعدة البيانات ببيانات تجريبية
npm run server            # الخادم على http://localhost:4000/api
npm run dev               # الواجهة على http://localhost:5173
```

حسابات التجربة كلها بكلمة المرور `masar1234`: `superadmin@masar.demo`،
`schooladmin@masar.demo`، `teacher@masar.demo`، `student@masar.demo`،
`parent@masar.demo`.

`npm test` يشغّل اختبارات الـ API على قاعدة بيانات في الذاكرة. تفاصيل المسارات
والحدود الحالية في الأقسام الإنجليزية أعلاه.
