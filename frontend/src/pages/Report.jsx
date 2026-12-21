import React, { useEffect, useState } from 'react'
import { api } from '../api.js'

export default function Report() {
  const [report, setReport] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/api/reports/bookings', { params: { days: 11 } })
      .then((r) => setReport(r.data))
      .catch((err) => setError(err.response?.data?.detail || 'Ошибка отчёта'))
  }, [])

  if (error) return <div className="error">{error}</div>
  if (!report) return <div className="card">Загрузка отчёта...</div>

  return (
    <div className="card">
      <h1>Отчёт за {report.days} дней</h1>
      <p>Количество броней: <strong>{report.bookings_count}</strong></p>
      <p>Выручка: <strong>{report.revenue} ₽</strong></p>
      <p>Средний чек: <strong>{report.avg_check} ₽</strong></p>
      <h3>По статусам</h3>
      <ul>
        {Object.entries(report.by_status).map(([k, v]) => (
          <li key={k}>{k}: {v}</li>
        ))}
      </ul>
      <h3>Топ-5 номеров</h3>
      <ul>
        {report.top_rooms.map((r) => (
          <li key={r.room_id}>Номер ID {r.room_id}: {r.count} броней</li>
        ))}
      </ul>
    </div>
  )
}
