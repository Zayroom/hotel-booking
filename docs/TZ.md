# Техническое задание: Гостиница (K = 11)

## Параметры
- Предметная область: Гостиница (11 mod 6 = 5)
- Скидка: 11 % при сумме > 1 100 ₽
- Отчётный период: 11 дней
- Фильтр по сумме: [550; 1 650] ₽
- UI: зелёная гамма (K нечётное)
- Права user: только создание заявок
- Футер: «Зачётка: <номер>»
- Сиды: 110 записей

## User Stories (18)
(вставить 18 историй из предыдущего сообщения...)

## ER-модель (7 таблиц)
users, room_types, rooms, services, bookings, booking_services, payments

## REST API (14 эндпоинтов + 2 бизнес-операции)
- POST /api/auth/register, POST /api/auth/login, GET /api/auth/me
- GET/POST/PUT/DELETE /api/rooms
- GET/POST/PUT/DELETE /api/bookings (+ PATCH status)
- CRUD /api/services
- Бизнес-операция 1: POST /api/bookings/{id}/apply-discount
- Бизнес-операция 2: GET /api/reports/bookings?days=11

## Git-flow
main / develop / feature/*