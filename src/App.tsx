import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PublicLayout } from './components/layout/PublicLayout'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { AudioCheckPage } from './pages/AudioCheckPage'
import { LandingPage } from './pages/LandingPage'
import { LessonPage } from './pages/LessonPage'
import { LoginPage } from './pages/LoginPage'
import { MindmapPage } from './pages/MindmapPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { PracticePage } from './pages/PracticePage'
import { ProgramCatalogPage } from './pages/ProgramCatalogPage'
import { RegisterPage } from './pages/RegisterPage'
import { StudentDashboardPage } from './pages/StudentDashboardPage'
import { TeacherDashboardPage } from './pages/TeacherDashboardPage'

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Rute Publik dengan Navbar & Footer */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/program" element={<ProgramCatalogPage />} />
          <Route path="/katalog" element={<Navigate to="/program" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Rute UI Autentikasi (Mode Pratinjau Fase 1) */}
        <Route path="/masuk" element={<LoginPage />} />
        <Route path="/login" element={<Navigate to="/masuk" replace />} />
        <Route path="/daftar" element={<RegisterPage />} />
        <Route path="/register" element={<Navigate to="/daftar" replace />} />

        {/* Rute Pasca-Login Utama blankspace */}
        <Route path="/mindmap" element={<MindmapPage />} />
        <Route path="/lesson/:lessonId" element={<LessonPage />} />
        <Route path="/practice/:lessonId" element={<PracticePage />} />
        <Route path="/dev/audio-check" element={<AudioCheckPage />} />

        {/* Rute Arsip Modul & Panel Admin Fase 1 (Dipertahankan Aman) */}
        <Route path="/siswa" element={<StudentDashboardPage />} />
        <Route path="/pengajar" element={<TeacherDashboardPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
