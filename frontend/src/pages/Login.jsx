import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function Login() {
  const [email, setEmail] = useState('user@hotel.local')
  const [password, setPassword] = useState('user123')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const body = new URLSearchParams()
      body.append('username', email)
      body.append('password', password)
      const { data } = await api.post('/api/auth/login', body, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      localStorage.setItem('token', data.access_token)
      localStorage.setItem('role', data.role)
      navigate('/rooms')
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка входа')
    }
  }

  return (
    <div className="card auth-card">
      <h1 style={{ marginBottom: 6 }}>Urus Hotel</h1>
      <p className="muted" style={{ marginTop: 0, marginBottom: 20 }}>Личный кабинет гостя и администратора</p>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        <div style={{ marginBottom: 14 }}>
          <label>Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} style={{ width: '100%' }} required />
        </div>
        <div style={{ marginBottom: 18 }}>
          <label>Пароль</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ width: '100%' }} required />
        </div>
        <button type="submit" style={{ width: '100%' }}>Войти</button>
      </form>
      <p className="muted" style={{ marginTop: 16 }}>
        Тестовые аккаунты:<br />
        admin@hotel.local / admin123<br />
        user@hotel.local / user123
      </p>
    </div>
  )
}