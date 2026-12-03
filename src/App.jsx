import { useCallback, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

import { ApiError, api, setToken } from './api/client.js';
import { clearSession, loadSession, saveSession } from './api/session.js';
import { usePlatform } from './api/usePlatform.js';
import { ROLES } from './config/nav.js';

import Header from './components/Header.jsx';
import LoadingScreen from './components/LoadingScreen.jsx';
import OfflineBanner from './components/OfflineBanner.jsx';
import Sidebar from './components/Sidebar.jsx';
import Toast from './components/Toast.jsx';

import LoginPage from './pages/LoginPage.jsx';
import RoleSelectPage from './pages/RoleSelectPage.jsx';
import NotificationsPage from './pages/shared/NotificationsPage.jsx';
import ChallengePage from './pages/shared/ChallengePage.jsx';
import SuperAdminDashboardPage from './pages/superadmin/DashboardPage.jsx';
import SchoolsPage from './pages/superadmin/SchoolsPage.jsx';
import SchoolAdminDashboardPage from './pages/schooladmin/DashboardPage.jsx';
import StudentsPage from './pages/schooladmin/StudentsPage.jsx';
import TeachersPage from './pages/schooladmin/TeachersPage.jsx';
import ReportsPage from './pages/schooladmin/ReportsPage.jsx';
import FeesPage from './pages/schooladmin/FeesPage.jsx';
import TeacherDashboardPage from './pages/teacher/DashboardPage.jsx';
import HomeworkPage from './pages/teacher/HomeworkPage.jsx';
import TeacherExamsPage from './pages/teacher/ExamsPage.jsx';
import AttendancePage from './pages/teacher/AttendancePage.jsx';
import StudentDashboardPage from './pages/student/DashboardPage.jsx';
import StudentHomeworkPage from './pages/student/HomeworkPage.jsx';
import StudentExamsPage from './pages/student/ExamsPage.jsx';
import CoachPage from './pages/student/CoachPage.jsx';
import ParentDashboardPage from './pages/parent/DashboardPage.jsx';
import ChatPage from './pages/parent/ChatPage.jsx';

function renderPage({ role, page, data, actions, notify, setPage }) {
  if (page === 'notifications') return <NotificationsPage notifications={data.notifications} />;
  if (page === 'challenge') {
    return (
      <ChallengePage
        classes={data.challenge}
        actions={actions}
        notify={notify}
        teacherView={role === 'teacher'}
      />
    );
  }

  switch (role) {
    case 'superadmin':
      if (page === 'dashboard') return <SuperAdminDashboardPage overview={data.overview} />;
      if (page === 'schools') return <SchoolsPage schools={data.schools} actions={actions} notify={notify} />;
      break;
    case 'schooladmin':
      if (page === 'dashboard') {
        return <SchoolAdminDashboardPage students={data.students} teachers={data.teachers} classes={data.classes} />;
      }
      if (page === 'students') return <StudentsPage students={data.students} actions={actions} notify={notify} />;
      if (page === 'teachers') return <TeachersPage teachers={data.teachers} />;
      if (page === 'reports') {
        return <ReportsPage students={data.students} classes={data.classes} report={data.report} />;
      }
      if (page === 'fees') return <FeesPage students={data.students} />;
      break;
    case 'teacher':
      if (page === 'dashboard') {
        return (
          <TeacherDashboardPage
            students={data.students}
            classes={data.classes}
            homework={data.homework}
            exams={data.exams}
            timetable={data.timetable}
          />
        );
      }
      if (page === 'homework') {
        return <HomeworkPage homework={data.homework} classes={data.classes} actions={actions} notify={notify} />;
      }
      if (page === 'exams') {
        return <TeacherExamsPage exams={data.exams} classes={data.classes} actions={actions} notify={notify} />;
      }
      if (page === 'attendance') {
        return <AttendancePage classes={data.classes} attendance={data.attendance} actions={actions} notify={notify} />;
      }
      break;
    case 'student':
      if (page === 'dashboard') {
        return (
          <StudentDashboardPage
            student={data.student}
            homework={data.homework}
            exams={data.exams}
            results={data.results}
            challenge={data.challenge}
            timetable={data.timetable}
          />
        );
      }
      if (page === 'homework') return <StudentHomeworkPage homework={data.homework} notify={notify} />;
      if (page === 'exams') {
        return <StudentExamsPage exams={data.exams} actions={actions} setPage={setPage} notify={notify} />;
      }
      if (page === 'aicoach') return <CoachPage coach={data.coach} actions={actions} notify={notify} />;
      break;
    case 'parent':
      if (page === 'dashboard') return <ParentDashboardPage children={data.children} homework={data.homework} />;
      if (page === 'chat') return <ChatPage messages={data.messages} actions={actions} notify={notify} />;
      break;
    default:
      break;
  }
  return null;
}

export default function App() {
  const [session, setSession] = useState(loadSession);
  const [role, setRole] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // Keep the API client's token in step with the session before any request.
  setToken(session?.token ?? null);

  const notify = useCallback((message) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const signOut = useCallback(() => {
    clearSession();
    setToken(null);
    setSession(null);
    setRole(null);
    setPage('dashboard');
  }, []);

  const onSessionExpired = useCallback(() => {
    signOut();
    notify('انتهت الجلسة، سجّل الدخول من جديد.');
  }, [signOut, notify]);

  const { data, loading, offline, error, actions, reload } = usePlatform(session, onSessionExpired);

  const signIn = async (roleKey, email, password) => {
    try {
      const result = await api.post('/auth/login', { email, password });
      setToken(result.token);
      const next = { token: result.token, user: result.user };
      saveSession(next);
      setSession(next);
      setRole(null);
      setPage('dashboard');
    } catch (err) {
      if (err instanceof ApiError && err.isOffline) {
        // No API reachable: open the bundled demo so the interface can still
        // be reviewed.
        const meta = ROLES.find((item) => item.key === roleKey);
        const next = { demo: true, user: { name: meta.person, role: meta.key, email: meta.email } };
        saveSession(next);
        setSession(next);
        setRole(null);
        setPage('dashboard');
        notify('تعذّر الاتصال بالخادم، تم فتح العرض التجريبي.');
        return;
      }
      if (err instanceof ApiError && err.status === 401) {
        throw new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      }
      if (err instanceof ApiError && err.details) {
        throw new Error(Object.values(err.details)[0]);
      }
      throw new Error('تعذّر تسجيل الدخول، جرّب تاني.');
    }
  };

  const fontFamily = "'Tajawal', 'Segoe UI', sans-serif";

  if (!session) {
    return role ? (
      <LoginPage roleKey={role} onBack={() => setRole(null)} onSignIn={signIn} />
    ) : (
      <RoleSelectPage onPick={(key) => setRole(key)} />
    );
  }

  if (loading) return <LoadingScreen />;

  if (!data) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4" dir="rtl" style={{ fontFamily }}>
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 max-w-sm text-center">
          <AlertTriangle size={28} className="text-amber-500 mx-auto mb-3" />
          <p className="text-sm text-slate-700 mb-1">تعذّر تحميل البيانات</p>
          <p className="text-xs text-slate-400 mb-4">{error?.message || 'خطأ غير متوقع'}</p>
          <div className="flex gap-2">
            <button
              onClick={reload}
              className="flex-1 bg-blue-700 text-white text-sm font-medium py-2.5 rounded-xl hover:bg-blue-800"
            >
              إعادة المحاولة
            </button>
            <button
              onClick={signOut}
              className="flex-1 bg-white border border-slate-200 text-slate-600 text-sm font-medium py-2.5 rounded-xl hover:bg-slate-50"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </div>
    );
  }

  const notifCount = data.notifications?.length ?? 0;

  return (
    <div style={{ fontFamily }} dir="rtl" className="min-h-screen bg-slate-50">
      <Sidebar
        role={session.user.role}
        page={page}
        setPage={setPage}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        onSwitchRole={signOut}
      />
      <div className="md:mr-64">
        <Header
          role={session.user.role}
          userName={session.user.name}
          setMobileOpen={setMobileOpen}
          notifCount={page === 'notifications' ? 0 : notifCount}
          onBell={() => setPage('notifications')}
        />
        <main className="p-4 md:p-6">
          {offline && <OfflineBanner />}
          {renderPage({ role: session.user.role, page, data, actions, notify, setPage })}
        </main>
      </div>
      <Toast toast={toast} />
    </div>
  );
}
