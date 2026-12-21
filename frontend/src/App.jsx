import React from 'react'
import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Rooms from './pages/Rooms.jsx'
import Bookings from './pages/Bookings.jsx'
import BookingCard from './pages/BookingCard.jsx'
import Report from './pages/Report.jsx'
import SupportBell from './components/SupportBell.jsx'

function RequireAuth({ children }) {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" replace />
}

function RequireAdmin({ children }) {
  const role = localStorage.getItem('role')
  return role === 'admin' ? children : <Navigate to="/bookings" replace />
}

export default function App() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const role = localStorage.getItem('role')

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    navigate('/login')
  }

  return (
    <div className="app">
      <header className="navbar">
        <div className="brand">
          <span className="brand-logo">U</span>
          Urus Hotel
        </div>

        <nav>
          {token && (
            <>
              <Link to="/rooms">Номера</Link>
              <Link to="/bookings">Брони</Link>
              {role === 'admin' && <Link to="/report">Отчёт (11 дней)</Link>}
            </>
          )}
        </nav>

        <div className="nav-right">
          {token ? (
            <div className="profile-box">
              <span className="profile-role">{role}</span>
              <button className="profile-logout" onClick={logout}>Выйти</button>
            </div>
          ) : (
            <Link to="/login" style={{ color: '#fff', fontWeight: 600 }}>Вход</Link>
          )}
        </div>
      </header>

      <main className="main">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/rooms" element={<RequireAuth><Rooms /></RequireAuth>} />
          <Route path="/bookings" element={<RequireAuth><Bookings /></RequireAuth>} />
          <Route path="/bookings/:id" element={<RequireAuth><BookingCard /></RequireAuth>} />
          <Route path="/report" element={<RequireAdmin><Report /></RequireAdmin>} />
          <Route path="*" element={<Navigate to={token ? '/rooms' : '/login'} replace />} />
        </Routes>
      </main>

      <SupportBell />

      <footer className="footer">Зачётка: 4211</footer>
    </div>
  )
}