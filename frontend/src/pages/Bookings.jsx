import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'

export default function Bookings() {
  const [bookings, setBookings] = useState([])
  const [page, setPage] = useState(1)
  const [error, setError] = useState('')
  const [minTotal, setMinTotal] = useState(550)
  const [maxTotal, setMaxTotal] = useState(1650)
  const size = 10

  const load = async () => {
    setError('')
    try {
      const { data } = await api.get('/api/bookings', {
        params: { page, size, minTotal, maxTotal },
      })
      setBookings(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Ошибка загрузки броней')
    }
  }

  useEffect(() => { load() }, [page])

  return (
    <div>
      <h1>Мои брони</h1>
      {error && <div className="error">{error}</div>}
      <div className="card">
        Итог от: <input type="number" value={minTotal} onChange={(e) => setMinTotal(e.target.value)} />
        до: <input type="number" value={maxTotal} onChange={(e) => setMaxTotal(e.target.value)} />
        <button onClick={() => { setPage(1); load() }}>Фильтр</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th><th>Номер</th><th>Даты</th><th>Итог</th><th>Скидка</th><th>Статус</th><th></th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b.id}>
              <td>{b.id}</td>
              <td>{b.room_number} ({b.room_type_name})</td>
              <td>{b.check_in} — {b.check_out}</td>
              <td>{b.total_price} ₽</td>
              <td>{b.discount_percent}%</td>
              <td>{b.status}</td>
              <td><Link to={`/bookings/${b.id}`}>Открыть</Link></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pager">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Назад</button>
        <span>Страница {page}</span>
        <button disabled={bookings.length < size} onClick={() => setPage(page + 1)}>Вперёд</button>
      </div>
    </div>
  )
}
