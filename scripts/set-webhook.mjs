const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_WEBHOOK_SECRET: secret } = process.env

try {
  if (!token || !/^[A-Za-z0-9_-]{1,256}$/.test(secret ?? '')) {
    throw new Error('Укажи TELEGRAM_BOT_TOKEN и TELEGRAM_WEBHOOK_SECRET в .env.')
  }

  let url
  try {
    url = new URL('/api/telegram', process.argv[2])
  } catch {
    throw new Error('Передай адрес проекта Vercel после имени скрипта.')
  }
  if (url.protocol !== 'https:') {
    throw new Error('Адрес проекта должен начинаться с https://.')
  }

  const response = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      url: url.href,
      secret_token: secret,
      allowed_updates: ['message'],
    }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null)

  if (!response) {
    throw new Error('Не удалось связаться с Telegram.')
  }
  const result = await response.json().catch(() => null)
  if (!response.ok || !result?.ok) {
    throw new Error(`Telegram не подключил вебхук (HTTP ${response.status}).`)
  }

  console.log('Вебхук подключён.')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
