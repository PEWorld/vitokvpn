# Уведомления о `/start`

На каждый `/start` в личке с ботом приходит уведомление в Telegram-чат админа. В нём указан `@username` и время команды по Москве. Если ника нет, используется имя и Telegram ID. Команды из ссылок с параметром `start` тоже учитываются.

1. Распакуй файлы в корень репозитория и импортируй его в Vercel с пресетом **Other**.
2. Создай локальный `.env` и добавь те же три переменные в **Settings → Environment Variables** для Production.

   ```dotenv
   TELEGRAM_BOT_TOKEN=
   TELEGRAM_ADMIN_CHAT_ID=
   TELEGRAM_WEBHOOK_SECRET=
   ```

   `TELEGRAM_BOT_TOKEN` — новый токен от [@BotFather](https://t.me/BotFather). `TELEGRAM_ADMIN_CHAT_ID` — числовой `chat.id` твоей лички с ботом. Сначала напиши боту в личку, чтобы он мог отправлять тебе сообщения. Если ID неизвестен, до установки вебхука отправь боту `/start` и получи ID из `result[].message.chat.id` методом `getUpdates`. [Документация Telegram](https://core.telegram.org/bots/api#getupdates)

   Для `TELEGRAM_WEBHOOK_SECRET` сгенерируй отдельное случайное значение и скопируй его в оба места.

   ```sh
   node -p "require('node:crypto').randomBytes(32).toString('hex')"
   ```

3. После деплоя запусти из корня проекта на Node.js 22+ одну команду, подставив адрес своего проекта Vercel. Маршрут `/api/telegram` должен быть доступен Telegram по HTTPS. [Регистрация вебхука](https://core.telegram.org/bots/api#setwebhook)

   ```sh
   node --env-file=.env scripts/set-webhook.mjs https://YOUR-PROJECT.vercel.app
   ```

4. Нажми `/start` в боте и проверь уведомление в своей личке.
