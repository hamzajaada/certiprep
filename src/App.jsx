import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Vendors from './pages/Vendors'
import VendorExams from './pages/VendorExams'
import CertificationDetail from './pages/CertificationDetail'
import ExamDetail from './pages/ExamDetail'
import ExamSession from './pages/ExamSession'
import Result from './pages/Result'
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import Search from './pages/Search'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Le simulateur s'affiche en plein écran, sans en-tête ni pied de page */}
        <Route
          path="/exams/:code/session"
          element={
            <ProtectedRoute>
              <ExamSession />
            </ProtectedRoute>
          }
        />

        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/vendors" element={<Vendors />} />
          <Route path="/vendors/:vendorId" element={<VendorExams />} />
          <Route path="/certifications/:certId" element={<CertificationDetail />} />
          <Route path="/exams/:code" element={<ExamDetail />} />
          <Route path="/search" element={<Search />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/results/:attemptId" element={<Result />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  )
}
