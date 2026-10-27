import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { RequireRole } from './components/auth/RequireRole'
import { AppShell } from './components/layout/AppShell'
import { AuthProvider } from './context/AuthContext'
import { LoginPage } from './pages/auth/LoginPage'
import { NotFoundPage } from './pages/common/NotFoundPage'

const StudentDashboardPage = lazy(() =>
  import('./pages/student/StudentDashboardPage').then((m) => ({
    default: m.StudentDashboardPage,
  })),
)
const StudentMaterialsPage = lazy(() =>
  import('./pages/student/StudentMaterialsPage').then((m) => ({
    default: m.StudentMaterialsPage,
  })),
)
const StudentMaterialDetailPage = lazy(() =>
  import('./pages/student/StudentMaterialDetailPage').then((m) => ({
    default: m.StudentMaterialDetailPage,
  })),
)
const StudentQuizzesPage = lazy(() =>
  import('./pages/student/StudentQuizzesPage').then((m) => ({ default: m.StudentQuizzesPage })),
)
const StudentQuizAttemptPage = lazy(() =>
  import('./pages/student/StudentQuizAttemptPage').then((m) => ({
    default: m.StudentQuizAttemptPage,
  })),
)
const StudentQuizResultPage = lazy(() =>
  import('./pages/student/StudentQuizResultPage').then((m) => ({
    default: m.StudentQuizResultPage,
  })),
)
const StudentScoresHistoryPage = lazy(() =>
  import('./pages/student/StudentScoresHistoryPage').then((m) => ({
    default: m.StudentScoresHistoryPage,
  })),
)
const StudentAttendancePage = lazy(() =>
  import('./pages/student/StudentAttendancePage').then((m) => ({
    default: m.StudentAttendancePage,
  })),
)

const TeacherDashboardPage = lazy(() =>
  import('./pages/teacher/TeacherDashboardPage').then((m) => ({
    default: m.TeacherDashboardPage,
  })),
)
const TeacherStudentsPage = lazy(() =>
  import('./pages/teacher/TeacherStudentsPage').then((m) => ({ default: m.TeacherStudentsPage })),
)
const TeacherMaterialsPage = lazy(() =>
  import('./pages/teacher/TeacherMaterialsPage').then((m) => ({
    default: m.TeacherMaterialsPage,
  })),
)
const TeacherMaterialFormPage = lazy(() =>
  import('./pages/teacher/TeacherMaterialFormPage').then((m) => ({
    default: m.TeacherMaterialFormPage,
  })),
)
const TeacherQuizzesPage = lazy(() =>
  import('./pages/teacher/TeacherQuizzesPage').then((m) => ({ default: m.TeacherQuizzesPage })),
)
const TeacherQuizEditorPage = lazy(() =>
  import('./pages/teacher/TeacherQuizEditorPage').then((m) => ({
    default: m.TeacherQuizEditorPage,
  })),
)
const TeacherResultsPage = lazy(() =>
  import('./pages/teacher/TeacherResultsPage').then((m) => ({ default: m.TeacherResultsPage })),
)
const TeacherAttendancePage = lazy(() =>
  import('./pages/teacher/TeacherAttendancePage').then((m) => ({
    default: m.TeacherAttendancePage,
  })),
)

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function PageLoader() {
  return <div className="py-12 text-center text-sm text-slate-600">Memuat halaman...</div>
}

function StudentLayoutRoute() {
  return (
    <RequireRole allowedRole="student">
      <AppShell role="student">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </AppShell>
    </RequireRole>
  )
}

function TeacherLayoutRoute() {
  return (
    <RequireRole allowedRole="teacher">
      <AppShell role="teacher">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </AppShell>
    </RequireRole>
  )
}

function KeyedRoute({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation()
  return <div key={pathname}>{children}</div>
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Rute Siswa (Terproteksi RequireRole="student") */}
          <Route path="/siswa" element={<StudentLayoutRoute />}>
            <Route index element={<Navigate to="/siswa/dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboardPage />} />
            <Route path="materi" element={<StudentMaterialsPage />} />
            <Route path="materi/:id" element={<StudentMaterialDetailPage />} />
            <Route path="kuis" element={<StudentQuizzesPage />} />
            <Route
              path="kuis/:id/kerjakan"
              element={
                <KeyedRoute>
                  <StudentQuizAttemptPage />
                </KeyedRoute>
              }
            />
            <Route path="kuis/hasil/:attemptId" element={<StudentQuizResultPage />} />
            <Route path="nilai" element={<StudentScoresHistoryPage />} />
            <Route path="kehadiran" element={<StudentAttendancePage />} />
          </Route>

          {/* Rute Pengajar (Terproteksi RequireRole="teacher") */}
          <Route path="/pengajar" element={<TeacherLayoutRoute />}>
            <Route index element={<Navigate to="/pengajar/dashboard" replace />} />
            <Route path="dashboard" element={<TeacherDashboardPage />} />
            <Route path="siswa" element={<TeacherStudentsPage />} />
            <Route path="materi" element={<TeacherMaterialsPage />} />
            <Route
              path="materi/baru"
              element={
                <KeyedRoute>
                  <TeacherMaterialFormPage />
                </KeyedRoute>
              }
            />
            <Route
              path="materi/:id/edit"
              element={
                <KeyedRoute>
                  <TeacherMaterialFormPage />
                </KeyedRoute>
              }
            />
            <Route path="kuis" element={<TeacherQuizzesPage />} />
            <Route
              path="kuis/:id"
              element={
                <KeyedRoute>
                  <TeacherQuizEditorPage />
                </KeyedRoute>
              }
            />
            <Route path="hasil" element={<TeacherResultsPage />} />
            <Route path="absensi" element={<TeacherAttendancePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
