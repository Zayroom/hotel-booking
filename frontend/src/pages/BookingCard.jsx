import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../api.js'

export default function BookingCard() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')
  const role = localStorage.getItem('role')

  const load = async () => {
    try {
      const { data } = await api.get(`/api/bookings/${id}`)
      setBooking(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка загрузки')
    }
  }

  useEffect(() => { load() }, [id])

  const cancel = async () => {
    if (!window.confirm('Отменить бронь?')) return
    try {
      await api.delete(`/api/bookings/${id}`)
      navigate('/bookings')
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка отмены')
    }
  }

  if (!booking && !error) return <div className="card">Загрузка...</div>
  if (error) return <div className="error">{error}</div>

  return (
    <div className="card">
      <h1>Бронь №{booking.id}</h1>
      <p>Номер: <strong>{booking.room_number}</strong> ({booking.room_type_name})</p>
      <p>Даты: {booking.check_in} — {booking.check_out}</p>
      <p>Гостей: {booking.guests_count}</p>
      <p>Сумма без скидки: {booking.subtotal} ₽</p>
      <p>Скидка: <strong>{booking.discount_percent}%</strong> ({booking.discount_amount} ₽)</p>
      <p>Итого: <strong>{booking.total_price} ₽</strong></p>
      <p>Статус: <span className="badge">{booking.status}</span></p>
      {role === 'user' && (
        <p style={{ fontSize: 12, color: '#555' }}>
          Роль user (K = 11 нечётное) может только создавать брони — редактирование недоступно.
        </p>
      )}
      <button className="btn-danger" onClick={cancel}>Отменить бронь</button>
    </div>
  )
}
