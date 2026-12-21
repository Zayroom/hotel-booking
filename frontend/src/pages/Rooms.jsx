import React, { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function Rooms() {
  const [rooms, setRooms] = useState([])
  const [page, setPage] = useState(1)
  const [minPrice, setMinPrice] = useState(550)
  const [maxPrice, setMaxPrice] = useState(1650)
  const [services, setServices] = useState([])
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [form, setForm] = useState({ check_in: '', check_out: '', guests_count: 1, serviceIds: [] })
  const size = 10

  const load = async () => {
    setError('')
    try {
      const { data } = await api.get('/api/rooms', { params: { page, size, minPrice, maxPrice } })
      setRooms(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка загрузки номеров')
    }
  }

  useEffect(() => { load() }, [page])
  useEffect(() => { api.get('/api/services').then((r) => setServices(r.data)).catch(() => {}) }, [])

  const createBooking = async (e) => {
    e.preventDefault()
    setError(''); setMsg('')
    try {
      const body = {
        room_id: selectedRoom.id,
        check_in: form.check_in,
        check_out: form.check_out,
        guests_count: Number(form.guests_count),
        services: form.serviceIds.map((id) => ({ service_id: Number(id), quantity: 1 })),
      }
      const { data } = await api.post('/api/bookings', body)
      setMsg(`Бронь №${data.id} создана. Итог: ${data.total_price} ₽ (скидка ${data.discount_percent}%)`)
      setSelectedRoom(null)
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка создания брони')
    }
  }

  return (
    <div>
      <h1>Номера отеля</h1>
      {error && <div className="error">{error}</div>}
      {msg && <div className="success">{msg}</div>}

      <div className="card">
        <strong>Фильтр по цене (550–1650 ₽):</strong><br /><br />
        от <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} />
        до <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
        <button onClick={() => { setPage(1); load() }}>Применить</button>
      </div>

      <div className="rooms-grid">
        {rooms.map((r) => (
          <div className="card" key={r.id}>
            <h3>Номер {r.number}</h3>
            <div className="badge">{r.room_type_name}</div>
            <p className="room-price">{r.base_price} ₽ <span className="muted">/ ночь</span></p>
            <p className="muted">Вместимость: {r.capacity} гост. · Этаж: {r.floor}</p>
            <button onClick={() => setSelectedRoom(r)}>Забронировать</button>
          </div>
        ))}
      </div>

      <div className="pager">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>← Назад</button>
        <span>Страница {page}</span>
        <button disabled={rooms.length < size} onClick={() => setPage(page + 1)}>Вперёд →</button>
      </div>

      {selectedRoom && (
        <div className="card" style={{ border: '2px solid var(--primary)' }}>
          <h2>Бронирование номера {selectedRoom.number}</h2>
          <form onSubmit={createBooking}>
            <div style={{ marginBottom: 10 }}>
              Заезд: <input type="date" value={form.check_in} onChange={(e) => setForm({ ...form, check_in: e.target.value })} required />
              Выезд: <input type="date" value={form.check_out} onChange={(e) => setForm({ ...form, check_out: e.target.value })} required />
            </div>
            <div style={{ marginBottom: 10 }}>
              Гостей: <input type="number" min="1" max={selectedRoom.capacity} value={form.guests_count} onChange={(e) => setForm({ ...form, guests_count: e.target.value })} />
            </div>
            <div style={{ marginBottom: 12 }}>
              Доп. услуги:<br /><br />
              {services.map((s) => (
                <label key={s.id} style={{ marginRight: 14 }}>
                  <input
                    type="checkbox"
                    checked={form.serviceIds.includes(String(s.id))}
                    onChange={(e) => {
                      const val = String(s.id)
                      setForm({
                        ...form,
                        serviceIds: e.target.checked
                          ? [...form.serviceIds, val]
                          : form.serviceIds.filter((x) => x !== val),
                      })
                    }}
                  /> {s.name} ({s.price} ₽)
                </label>
              ))}
            </div>
            <button type="submit">Создать бронь</button>
            <button type="button" className="btn-secondary" onClick={() => setSelectedRoom(null)} style={{ marginLeft: 8 }}>Отмена</button>
          </form>
        </div>
      )}
    </div>
  )
}