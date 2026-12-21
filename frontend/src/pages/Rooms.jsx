import React, { useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'

const ROOM_PHOTOS = {
  Standard: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80',
  Superior: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
  Family: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
  Suite: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
  President: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80',
}
const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=800&q=80'

function getPhoto(room) {
  return ROOM_PHOTOS[room.room_type_name] || DEFAULT_PHOTO
}

function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00')
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function todayStr() {
  return new Date().toISOString().slice(0, 10)
}

export default function Rooms() {
  const [rooms, setRooms] = useState([])
  const [page, setPage] = useState(1)
  const [minPrice, setMinPrice] = useState(550)
  const [maxPrice, setMaxPrice] = useState(1650)
  const [services, setServices] = useState([])
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [form, setForm] = useState({
    check_in: todayStr(),
    check_out: addDays(todayStr(), 2),
    guests_count: 1,
    serviceIds: [],
  })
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
  useEffect(() => {
    api.get('/api/services').then((r) => setServices(r.data)).catch(() => {})
  }, [])

  const openBooking = (room) => {
    const start = todayStr()
    setSelectedRoom(room)
    setForm({
      check_in: start,
      check_out: addDays(start, 2),
      guests_count: 1,
      serviceIds: [],
    })
    setError('')
    setMsg('')
  }

  const onCheckInChange = (val) => {
    let out = form.check_out
    if (!val) out = ''
    else if (!out || out <= val) out = addDays(val, 1)
    setForm({ ...form, check_in: val, check_out: out })
  }

  const onCheckOutChange = (val) => {
    if (form.check_in && val && val <= form.check_in) {
      setForm({ ...form, check_out: addDays(form.check_in, 1) })
    } else {
      setForm({ ...form, check_out: val })
    }
  }

  const calc = useMemo(() => {
    if (!selectedRoom || !form.check_in || !form.check_out) {
      return { nights: 0, servicesTotal: 0, subtotal: 0, percent: 0, discount: 0, total: 0 }
    }
    const d1 = new Date(form.check_in + 'T00:00:00')
    const d2 = new Date(form.check_out + 'T00:00:00')
    const nights = Math.max(0, Math.round((d2 - d1) / 86400000))
    const roomCost = nights * selectedRoom.base_price
    const servicesTotal = services
      .filter((s) => form.serviceIds.includes(String(s.id)))
      .reduce((sum, s) => sum + s.price, 0)
    const subtotal = Math.round((roomCost + servicesTotal) * 100) / 100
    const percent = subtotal > 1100 ? 11 : 0
    const discount = Math.round(subtotal * percent) / 100
    const total = Math.round((subtotal - discount) * 100) / 100
    return { nights, servicesTotal, subtotal, percent, discount, total }
  }, [selectedRoom, form, services])

  const createBooking = async (e) => {
    e.preventDefault()
    setError(''); setMsg('')
    if (calc.nights <= 0) {
      setError('Дата выезда должна быть позже даты заезда')
      return
    }
    try {
      const body = {
        room_id: selectedRoom.id,
        check_in: form.check_in,
        check_out: form.check_out,
        guests_count: Number(form.guests_count),
        services: form.serviceIds.map((id) => ({ service_id: Number(id), quantity: 1 })),
      }
      const { data } = await api.post('/api/bookings', body)
      setMsg(`Бронь №${data.id} создана! Итог: ${data.total_price} ₽ (скидка ${data.discount_percent}%)`)
      setSelectedRoom(null)
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка создания брони')
    }
  }

  return (
    <div>
      <h1>Номера Urus Hotel</h1>
      {error && !selectedRoom && <div className="error">{error}</div>}
      {msg && <div className="success">{msg}</div>}

      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <strong>Фильтр по цене (550–1650 ₽):</strong>
        <span>от <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} style={{ width: 100 }} /></span>
        <span>до <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} style={{ width: 100 }} /></span>
        <button onClick={() => { setPage(1); load() }}>Применить</button>
      </div>

      <div className="rooms-grid">
        {rooms.map((r) => (
          <div className="card room-card" key={r.id}>
            <img className="room-img" src={getPhoto(r)} alt={r.room_type_name} />
            <div className="room-body">
              <div className="room-top">
                <h3 style={{ margin: 0 }}>Номер {r.number}</h3>
                <span className="badge">{r.room_type_name}</span>
              </div>
              <div className="room-price">{r.base_price} ₽ <span className="muted">/ ночь</span></div>
              <p className="muted" style={{ margin: '0 0 14px' }}>
                Вместимость: {r.capacity} гост. · Этаж: {r.floor}
              </p>
              <button style={{ marginTop: 'auto' }} onClick={() => openBooking(r)}>
                Забронировать
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="pager">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>← Назад</button>
        <span>Страница {page}</span>
        <button disabled={rooms.length < size} onClick={() => setPage(page + 1)}>Вперёд →</button>
      </div>

      {selectedRoom && (
        <div className="modal-overlay" onClick={() => setSelectedRoom(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ margin: 0 }}>Бронирование номера</h2>
              <button className="btn-secondary" style={{ padding: '6px 12px' }} onClick={() => setSelectedRoom(null)}>✕</button>
            </div>

            <div className="modal-room-preview">
              <img src={getPhoto(selectedRoom)} alt={selectedRoom.room_type_name} />
              <div>
                <strong>Номер {selectedRoom.number} · {selectedRoom.room_type_name}</strong>
                <div className="muted">Цена за ночь: <strong>{selectedRoom.base_price} ₽</strong> · до {selectedRoom.capacity} гостей</div>
              </div>
            </div>

            {error && <div className="error">{error}</div>}

            <form onSubmit={createBooking}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                <div>
                  <label className="muted">Дата заезда</label>
                  <input
                    type="date"
                    value={form.check_in}
                    min={todayStr()}
                    onChange={(e) => onCheckInChange(e.target.value)}
                    style={{ width: '100%' }}
                    required
                  />
                </div>
                <div>
                  <label className="muted">Дата выезда</label>
                  <input
                    type="date"
                    value={form.check_out}
                    min={form.check_in ? addDays(form.check_in, 1) : todayStr()}
                    onChange={(e) => onCheckOutChange(e.target.value)}
                    style={{ width: '100%' }}
                    required
                  />
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label className="muted">Количество гостей</label><br />
                <input
                  type="number"
                  min="1"
                  max={selectedRoom.capacity}
                  value={form.guests_count}
                  onChange={(e) => setForm({ ...form, guests_count: e.target.value })}
                  style={{ width: 120, marginTop: 4 }}
                />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label className="muted">Дополнительные услуги</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
                  {services.map((s) => {
                    const checked = form.serviceIds.includes(String(s.id))
                    return (
                      <label key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f4faf6', padding: '6px 10px', borderRadius: 8, border: '1px solid var(--border)', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const val = String(s.id)
                            setForm({
                              ...form,
                              serviceIds: e.target.checked
                                ? [...form.serviceIds, val]
                                : form.serviceIds.filter((x) => x !== val),
                            })
                          }}
                        />
                        {s.name} <span className="muted">({s.price} ₽)</span>
                      </label>
                    )
                  })}
                </div>
              </div>

              <div className="price-summary">
                <div className="price-row">
                  <span>Проживание ({calc.nights} ноч. × {selectedRoom.base_price} ₽)</span>
                  <strong>{calc.nights * selectedRoom.base_price} ₽</strong>
                </div>
                <div className="price-row">
                  <span>Доп. услуги</span>
                  <strong>{calc.servicesTotal} ₽</strong>
                </div>
                <div className="price-row">
                  <span>Скидка (11% при сумме &gt; 1100 ₽)</span>
                  <strong style={{ color: calc.percent ? 'var(--primary)' : 'var(--muted)' }}>
                    {calc.percent ? `−${calc.discount} ₽ (${calc.percent}%)` : 'нет'}
                  </strong>
                </div>
                <div className="price-row price-total">
                  <span>Итого к оплате</span>
                  <span>{calc.total} ₽</span>
                </div>
              </div>

              <div className="modal-actions">
                <button type="submit">Подтвердить бронирование</button>
                <button type="button" className="btn-secondary" onClick={() => setSelectedRoom(null)}>Отмена</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}