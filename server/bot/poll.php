<?php
// Бот в режиме опроса: cron на хостинге раз в минуту запускает этот файл из командной строки,
// он ~50 секунд забирает новые сообщения у Telegram (getUpdates) и обрабатывает их.
// Зачем: входящие соединения от серверов Telegram до хостинга REG.RU не доходят (Connection timed out),
// а исходящие запросы с хостинга к Telegram работают. Из браузера файл не открывается.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
define('ORTO', 1);
require __DIR__ . '/../inc/common.php';
require __DIR__ . '/../inc/article.php';
require __DIR__ . '/../inc/github.php';
require __DIR__ . '/../inc/bot.php';
require __DIR__ . '/../inc/tools.php';

$token = (string)cfg('bot_token');
if ($token === '' || !is_dir(PRIV)) exit;

// Один запуск за раз: если предыдущий ещё работает — выходим
$lock = fopen(PRIV . '/poll.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) exit;

// getUpdates не работает, пока у бота задан webhook — снимаем его
$info = tg('getWebhookInfo');
if ($info && !empty($info['url'])) tg('deleteWebhook');

ensure_commands();

$start = time();
$offset = (int)jread('offset.json', 0);
while (time() - $start < 50) {
    list($code, $res) = http_req('POST', "https://api.telegram.org/bot$token/getUpdates",
        json_encode(['offset' => $offset, 'timeout' => 20, 'allowed_updates' => ['message', 'callback_query']]),
        ['Content-Type: application/json'], 30);
    $j = json_decode($res, true);
    if (!$j || empty($j['ok'])) { logline("poll: getUpdates http $code"); sleep(5); continue; }
    try { watch_check(); } catch (Throwable $e) { logline('watch error: ' . $e->getMessage()); }
    foreach ($j['result'] as $u) {
        $offset = (int)$u['update_id'] + 1;
        jwrite('offset.json', $offset); // сначала сдвигаем — упавшее сообщение не будет обрабатываться по кругу
        try {
            bot_handle($u);
        } catch (Throwable $e) {
            logline('bot error: ' . get_class($e) . ' ' . $e->getMessage() . ' @' . basename($e->getFile()) . ':' . $e->getLine());
        }
    }
}
