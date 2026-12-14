const moscowTime = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Moscow',
  dateStyle: 'short',
  timeStyle: 'medium',
})

export async function POST(request) {
  const {
    TELEGRAM_BOT_TOKEN: token,
    TELEGRAM_ADMIN_CHAT_ID: adminChatId,
    TELEGRAM_WEBHOOK_SECRET: webhookSecret,
  } = process.env

  if (!token || !/^[1-9]\d*$/.test(adminChatId ?? '') || !webhookSecret) {
    return new Response('Telegram configuration is missing or invalid', { status: 500 })
  }

  if (request.headers.get('x-telegram-bot-api-secret-token') !== webhookSecret) {
    return new Response(null, { status: 403 })
  }

  let update
  try {
    update = await request.json()
  } catch {
    return new Response(null, { status: 400 })
  }

  const message = update?.message
  if (
    message?.chat?.type !== 'private' ||
    !message.from ||
    message.from.is_bot ||
    typeof message.text !== 'string' ||
    !/^\/start(?:\s|$)/.test(message.text) ||
    !Number.isSafeInteger(message.date)
  ) {
    return new Response(null, { status: 204 })
  }

  const user = message.from.username
    ? `@${message.from.username}`
    : `${[message.from.first_name, message.from.last_name].filter(Boolean).join(' ')} (ID ${message.from.id})`
  const time = moscowTime.format(message.date * 1000)

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: Number(adminChatId),
        text: `Пользователь ${user} нажал /start\n${time} МСК`,
      }),
      signal: AbortSignal.timeout(8000),
    })

    if (response.ok && (await response.json()).ok) {
      return new Response(null, { status: 204 })
    }
    console.error('Telegram sendMessage failed with HTTP status', response.status)
  } catch {
    console.error('Telegram sendMessage request failed')
  }

  return new Response(null, { status: 502 })
}
