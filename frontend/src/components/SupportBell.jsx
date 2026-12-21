import React, { useEffect, useRef, useState } from 'react'

function playDing() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime

    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const gain = ctx.createGain()

    osc1.type = 'sine'
    osc2.type = 'triangle'
    osc1.frequency.setValueAtTime(1480, now)
    osc2.frequency.setValueAtTime(2960, now)

    gain.gain.setValueAtTime(0.09, now)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9)

    osc1.connect(gain)
    osc2.connect(gain)
    gain.connect(ctx.destination)

    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + 0.95)
    osc2.stop(now + 0.95)
  } catch (e) {
    // звук не критичен
  }
}

const QUICK_QUESTIONS = [
  'Как работает скидка 11%?',
  'Как забронировать номер?',
  'Какой фильтр по цене?',
  'Отчёт за 11 дней',
  'Контакты отеля',
]

function getBotReply(text) {
  const q = text.toLowerCase()

  if (q.includes('скидк') || q.includes('11%') || q.includes('1100')) {
    return 'Скидка 11% применяется автоматически, если сумма брони превышает 1100 ₽ (K = 11). В модальном окне бронирования скидка и итог считаются сразу при выборе дат и услуг.'
  }
  if (q.includes('брон') || q.includes('забронир') || q.includes('номер')) {
    return 'Выберите номер в разделе «Номера», нажмите «Забронировать», укажите даты (выезд автоматически ставится позже заезда) и при желании добавьте услуги: завтрак, трансфер, спа.'
  }
  if (q.includes('фильтр') || q.includes('цена') || q.includes('550') || q.includes('1650')) {
    return 'В списке номеров действует фильтр по цене в диапазоне от 550 до 1650 ₽ (11×50 и 11×150). Вы можете изменить границы в полях над карточками и нажать «Применить».'
  }
  if (q.includes('отчёт') || q.includes('отчет') || q.includes('11 дней') || q.includes('выручк')) {
    return 'Отчёт за последние 11 дней (выручка, число броней, средний чек и топ-5 номеров) доступен администратору во вкладке «Отчёт (11 дней)».'
  }
  if (q.includes('контакт') || q.includes('адрес') || q.includes('телефон') || q.includes('urus')) {
    return 'Urus Hotel — служба заботы о гостях 24/7. Стойка регистрации: +7 (900) 421-10-11, email: care@urushotel.local.'
  }
  if (q.includes('админ') || q.includes('роль') || q.includes('прав')) {
    return 'В системе две роли: admin (управление номерами, услугами, статусами и отчётами) и user. При K = 11 (нечётное) гость может создавать и отменять свои брони, но не редактировать их.'
  }
  if (q.includes('привет') || q.includes('здравств') || q.includes('добрый')) {
    return 'Здравствуйте! Рад помочь. Спросите про скидку 11%, бронирование, фильтр по цене или отчёт за 11 дней.'
  }

  return 'Спасибо за сообщение! Консьерж Urus Hotel принял запрос. Подсказка: спросите про скидку 11%, бронирование номера или фильтр 550–1650 ₽.'
}

export default function SupportBell() {
  const [open, setOpen] = useState(false)
  const [ringing, setRinging] = useState(false)
  const [messages, setMessages] = useState([
    {
      from: 'bot',
      text: 'Добро пожаловать в Urus Hotel! Позвоните в звоночек — и я отвечу на вопросы о бронировании, скидке 11% и услугах.',
    },
  ])
  const [input, setInput] = useState('')
  const [unread, setUnread] = useState(1)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (open) {
      setUnread(0)
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [open, messages])

  const ringAndToggle = () => {
    setRinging(true)
    playDing()
    setTimeout(() => setRinging(false), 650)
    setOpen((prev) => !prev)
  }

  const sendMessage = (rawText) => {
    const text = (rawText ?? input).trim()
    if (!text) return
    const next = [...messages, { from: 'user', text }]
    setMessages(next)
    setInput('')

    setTimeout(() => {
      setMessages((prev) => [...prev, { from: 'bot', text: getBotReply(text) }])
      if (!open) setUnread((u) => u + 1)
    }, 420)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    sendMessage()
  }

  return (
    <>
      {open && (
        <div className="support-window" role="dialog" aria-label="Чат поддержки Urus Hotel">
          <div className="support-header">
            <div>
              <div className="support-title">Urus Hotel • Консьерж</div>
              <div className="support-subtitle">На связи 24/7</div>
            </div>
            <button className="support-close" onClick={() => setOpen(false)} aria-label="Закрыть чат">✕</button>
          </div>

          <div className="support-messages">
            {messages.map((m, idx) => (
              <div key={idx} className={`support-msg ${m.from === 'user' ? 'support-msg-user' : 'support-msg-bot'}`}>
                {m.text}
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          <div className="support-quick">
            {QUICK_QUESTIONS.map((qq) => (
              <button key={qq} type="button" onClick={() => sendMessage(qq)}>
                {qq}
              </button>
            ))}
          </div>

          <form className="support-form" onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Напишите вопрос консьержу..."
            />
            <button type="submit">➤</button>
          </form>
        </div>
      )}

      <button
        type="button"
        className={`bell-fab ${ringing ? 'bell-fab-ringing' : ''}`}
        onClick={ringAndToggle}
        title="Служба поддержки Urus Hotel"
        aria-label="Открыть чат поддержки"
      >
        {unread > 0 && !open && <span className="bell-badge">{unread}</span>}

        <svg className="bell-svg" viewBox="0 0 140 130" xmlns="http://www.w3.org/2000/svg">
          <defs>
            {/* Тень под основанием */}
            <radialGradient id="bellShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#000" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#000" stopOpacity="0" />
            </radialGradient>

            {/* Тёмное основание (как на фото) */}
            <linearGradient id="baseDark" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#5a3d36" />
              <stop offset="45%" stopColor="#33201c" />
              <stop offset="100%" stopColor="#160d0b" />
            </linearGradient>
            <linearGradient id="baseTop" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7a554c" />
              <stop offset="100%" stopColor="#2e1c18" />
            </linearGradient>

            {/* Золото купола */}
            <radialGradient id="goldDome" cx="38%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#fff9d6" />
              <stop offset="22%" stopColor="#ffe680" />
              <stop offset="55%" stopColor="#e6b800" />
              <stop offset="82%" stopColor="#b38600" />
              <stop offset="100%" stopColor="#6e5200" />
            </radialGradient>

            {/* Золото кольца и кнопки */}
            <linearGradient id="goldRing" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8a6500" />
              <stop offset="25%" stopColor="#ffe680" />
              <stop offset="50%" stopColor="#fff9d6" />
              <stop offset="75%" stopColor="#e0b000" />
              <stop offset="100%" stopColor="#7a5900" />
            </linearGradient>

            <linearGradient id="goldKnob" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fffbe0" />
              <stop offset="50%" stopColor="#f0c419" />
              <stop offset="100%" stopColor="#8f6b00" />
            </linearGradient>
          </defs>

          {/* Тень */}
          <ellipse cx="70" cy="116" rx="52" ry="10" fill="url(#bellShadow)" />

          {/* Нижняя тёмная ступень */}
          <ellipse cx="70" cy="110" rx="48" ry="10" fill="#1c110f" />
          <path d="M22 105 C22 115, 118 115, 118 105 L115 97 C115 107, 25 107, 25 97 Z" fill="url(#baseDark)" />
          <ellipse cx="70" cy="97" rx="45" ry="8.5" fill="url(#baseTop)" stroke="#1b0f0d" strokeWidth="1" />

          {/* Золотой ободок над основанием */}
          <ellipse cx="70" cy="92" rx="38" ry="7" fill="#7a5900" />
          <ellipse cx="70" cy="89" rx="37" ry="6.8" fill="url(#goldRing)" stroke="#6d4f00" strokeWidth="0.8" />
          <ellipse cx="70" cy="87" rx="35" ry="6" fill="#b88a00" />
          <ellipse cx="70" cy="86" rx="34" ry="5.5" fill="url(#goldRing)" />

          {/* Золотой купол */}
          <path
            d="M35 85 C35 52, 47 38, 70 38 C93 38, 105 52, 105 85 C105 89, 93 91, 70 91 C47 91, 35 89, 35 85 Z"
            fill="url(#goldDome)"
            stroke="#8f6b00"
            strokeWidth="0.9"
          />

          {/* Блик на куполе */}
          <ellipse cx="56" cy="56" rx="13" ry="7" fill="#ffffff" opacity="0.45" transform="rotate(-24 56 56)" />
          <ellipse cx="80" cy="62" rx="6" ry="12" fill="#fff2a8" opacity="0.28" transform="rotate(14 80 62)" />

          {/* Ножка кнопки */}
          <rect x="63" y="24" width="14" height="10" rx="3" fill="url(#goldRing)" stroke="#8f6b00" strokeWidth="0.8" />
          <rect x="66" y="15" width="8" height="11" rx="2.5" fill="url(#goldRing)" stroke="#7d5d00" strokeWidth="0.8" />

          {/* Круглый упор под шляпкой */}
          <ellipse cx="70" cy="31" rx="10" ry="3.2" fill="url(#goldRing)" stroke="#7a5900" strokeWidth="0.7" />

          {/* Верхняя шляпка-кнопка */}
          <ellipse cx="70" cy="12" rx="14" ry="5" fill="url(#goldKnob)" stroke="#7a5900" strokeWidth="0.9" />
          <ellipse cx="66" cy="11" rx="5" ry="1.7" fill="#fffef0" opacity="0.75" />
        </svg>
      </button>
    </>
  )
}