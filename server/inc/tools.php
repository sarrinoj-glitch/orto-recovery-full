<?php
// Дополнения бота: орфография, «статья вышла», цены, авторы.
// Подключается в bot/poll.php и bot/webhook.php после inc/bot.php.
if (!defined('ORTO')) { http_response_code(404); exit; }

// ======================================================================== Орфография (Яндекс.Спеллер)
// Бесплатный сервис Яндекса. Только подсказка: публикацию не блокирует, медицинские термины может считать ошибкой.
function spell_issues(&$d)
{
    $parts = [];
    foreach (['title', 'lead', 'body', 'urgent'] as $f) {
        if (!empty($d[$f])) $parts[] = preg_replace('/^#+\s*|^[-•*—–]\s*/mu', '', (string)$d[$f]);
    }
    $text = implode("\n", $parts);
    $hash = md5($text);
    if (isset($d['spell_hash']) && $d['spell_hash'] === $hash) return (array)$d['spell'];

    // сервис принимает до 10 000 символов на запрос — режем по абзацам
    $chunks = [];
    $cur = '';
    foreach (preg_split('/\n/u', $text) as $line) {
        if (ulen($cur) + ulen($line) > 9000 && $cur !== '') { $chunks[] = $cur; $cur = ''; }
        $cur .= $line . "\n";
    }
    if (trim($cur) !== '') $chunks[] = $cur;

    $found = [];
    foreach ($chunks as $ch) {
        // options=14: не проверять слова с цифрами и адреса, искать повторы слов
        $body = 'lang=ru,en&options=14&format=plain&text=' . rawurlencode($ch);
        list($code, $res) = http_req('POST', 'https://speller.yandex.net/services/spellservice.json/checkText', $body,
            ['Content-Type: application/x-www-form-urlencoded'], 10);
        if ($code !== 200) { logline("speller http $code"); return []; } // сервис недоступен — просто без подсказок
        foreach ((array)json_decode($res, true) as $e) {
            if (empty($e['word'])) continue;
            $w = $e['word'];
            if (isset($found[$w])) continue;
            $found[$w] = !empty($e['s']) ? $e['s'][0] : '';
            if (count($found) >= 12) break 2;
        }
    }
    $out = [];
    foreach ($found as $w => $s) $out[] = $s !== '' ? "$w → $s" : "$w (повтор или неизвестное слово)";
    $d['spell_hash'] = $hash;
    $d['spell'] = $out;
    return $out;
}

// ======================================================================== «Статья вышла»
// После коммита ждём сборку на GitHub (Build for ortorecovery.ru) и пишем, когда изменение уже на сайте.
function watch_add($sha, $chat, $msgOk, $url = '')
{
    if (!$sha) return;
    $w = (array)jread('watch.json', []);
    $w[] = ['sha' => $sha, 'chat' => $chat, 'ok' => $msgOk, 'url' => $url, 't' => time()];
    jwrite('watch.json', $w);
}

function watch_check()
{
    $w = (array)jread('watch.json', []);
    if (!$w) return;
    $left = [];
    foreach ($w as $x) {
        $age = time() - (int)$x['t'];
        list($code, $j) = gh('GET', 'actions/runs?head_sha=' . $x['sha'] . '&per_page=10');
        $run = null;
        if ($code === 200 && !empty($j['workflow_runs'])) {
            foreach ($j['workflow_runs'] as $r) if (isset($r['name']) && $r['name'] === 'Build for ortorecovery.ru') { $run = $r; break; }
        }
        if ($run && $run['status'] === 'completed') {
            if ($run['conclusion'] === 'success') {
                say($x['chat'], $x['ok'] . ($x['url'] ? "\n" . $x['url'] : ''));
            } else {
                logline('build failed for ' . $x['sha'] . ': ' . $run['conclusion']);
                say($x['chat'], 'Сборка сайта не прошла — изменение пока не на сайте. Я записал ошибку; сообщите разработчику, если через час не появится.');
            }
            continue;
        }
        if ($code !== 200 && $age > 600) {
            // нет доступа к статусу сборки — сообщаем по времени
            say($x['chat'], $x['ok'] . ' (обычно сборка занимает 3–5 минут)' . ($x['url'] ? "\n" . $x['url'] : ''));
            continue;
        }
        if ($age > 3600) { say($x['chat'], 'Сборка сайта идёт больше часа — сообщите разработчику.'); continue; }
        $left[] = $x;
    }
    jwrite('watch.json', $left);
}

// ======================================================================== Цены (/price)
// Цены лежат в коде сайта: src/lib/clinic.ts (PRICE_GROUPS — страница «Цены» и цены на страницах услуг)
// и src/lib/nav.ts (меню «Услуги» и блоки цен услуг). Бот меняет все места, где стоит эта услуга с этой ценой.
const RU_MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

function price_items()
{
    $src = gh_file('src/lib/clinic.ts');
    if ($src === null) return null;
    $a = strpos($src, 'export const PRICE_GROUPS');
    if ($a === false) return null;
    $part = substr($src, $a);
    $b = strpos($part, "\n]\n");
    if ($b !== false) $part = substr($part, 0, $b);
    preg_match_all("/\\{ name: '([^']+)', price: '([^']+)' \\}/u", $part, $m, PREG_SET_ORDER);
    $out = [];
    foreach ($m as $x) $out[] = ['name' => $x[1], 'price' => $x[2]];
    return $out;
}

function price_normalize($s)
{
    $s = trim(mb_strtolower(preg_replace('/\s+/u', ' ', $s), 'UTF-8'));
    if (!preg_match('/^(от |до )?(\d[\d ]{0,8})\s*(₽|р\.?|руб\.?|рублей)?$/u', $s, $m)) return null;
    $n = (int)str_replace(' ', '', $m[2]);
    if ($n < 50 || $n > 1000000) return null;
    return $m[1] . number_format($n, 0, '', ' ') . ' ₽';
}

function price_menu($chat)
{
    $items = price_items();
    if ($items === null) { say($chat, 'Не получилось загрузить цены: ошибка связи с сервером сайта. Попробуйте через минуту.'); return; }
    $rows = [];
    foreach ($items as $i => $it) {
        $rows[] = ['pr:' . $i => mb_strimwidth($it['name'], 0, 40, '…', 'UTF-8') . ' — ' . $it['price']];
    }
    say($chat, "Цены на сайте. Выберите услугу, чтобы поменять цену:", kb($rows));
}

function price_pick($uid, $chat, $i)
{
    $items = price_items();
    if (!$items || !isset($items[$i])) { say($chat, 'Список цен изменился — откройте заново: /price'); return; }
    jwrite("state/$uid.json", ['mode' => 'price', 'name' => $items[$i]['name'], 'old' => $items[$i]['price']]);
    say($chat, "«{$items[$i]['name']}» — сейчас {$items[$i]['price']}.\n\nНапишите новую цену, например:\nдо 3 500 ₽\nот 2 000 ₽\n4 000 ₽", kb([['st:cancel' => 'Отмена']]));
}

function price_text($uid, $chat, $st, $text)
{
    $new = price_normalize($text);
    if ($new === null) { say($chat, 'Не понял цену. Напишите так: «до 3 500 ₽», «от 2 000 ₽» или «4 000 ₽».'); return; }
    if ($new === $st['old']) { say($chat, 'Это та же цена. Напишите новую или нажмите «Отмена».'); return; }
    $st['new'] = $new;
    jwrite("state/$uid.json", $st);
    say($chat, "Поменять цену «{$st['name']}»:\n{$st['old']} → {$new}?\n\nНа сайте обновятся страница «Цены», меню «Услуги» и цены на страницах услуг; дата «Цены по данным центра на …» станет сегодняшней.",
        kb([['pr:ok' => 'Да, поменять', 'st:cancel' => 'Отмена']]));
}

function price_apply($uid, $chat)
{
    $st = jread("state/$uid.json");
    if (!$st || ($st['mode'] ?? '') !== 'price' || empty($st['new'])) { say($chat, 'Нечего менять. Цены — /price'); return; }
    jdelete("state/$uid.json");
    $name = $st['name']; $old = $st['old']; $new = $st['new'];
    $files = [];
    $hits = 0;
    $clinic = gh_file('src/lib/clinic.ts');
    $nav = gh_file('src/lib/nav.ts');
    $ceny = gh_file('src/app/ceny/page.tsx');
    if ($clinic === null || $nav === null) { say($chat, 'Не получилось: ошибка связи с сервером сайта. Попробуйте позже — /price'); return; }
    $c2 = str_replace("{ name: '$name', price: '$old' }", "{ name: '$name', price: '$new' }", $clinic, $n1);
    $n2 = $n3 = 0;
    $v2 = str_replace("{ name: '$name', price: '$old',", "{ name: '$name', price: '$new',", $nav, $n2);
    $v2 = str_replace("['$name', '$old']", "['$name', '$new']", $v2, $n3);
    $hits = $n1 + $n2 + $n3;
    // Приём травматолога-ортопеда показан ещё в карточке врача, блоках услуг и на первом экране
    $content = null;
    if ($name === 'Консультация травматолога-ортопеда' && $hits > 0) {
        $c2 = str_replace(["price: '$old',\n", "visit: '$old',\n"], ["price: '$new',\n", "visit: '$new',\n"], $c2, $n4);
        $content = gh_file('src/lib/content.ts');
        $n5 = 0;
        if ($content !== null) $content = str_replace("price: '$old', priceNote: 'приём'", "price: '$new', priceNote: 'приём'", $content, $n5);
        if ($n4) $n1 += $n4;
        if ($n5) $files['src/lib/content.ts'] = $content;
        $hits += $n4 + $n5;
    }
    if ($hits === 0) { say($chat, "Цена «{$name}» на сайте уже не {$old} — откройте список заново: /price"); return; }
    if ($n1) $files['src/lib/clinic.ts'] = $c2;
    if ($n2 + $n3) $files['src/lib/nav.ts'] = $v2;
    if ($ceny !== null) {
        $today = (int)date('j') . ' ' . RU_MONTHS[(int)date('n') - 1] . ' ' . date('Y') . ' года';
        $ceny2 = preg_replace('/Цены по данным центра на \d{1,2} [а-я]+ \d{4} года/u', 'Цены по данным центра на ' . $today, $ceny, 1, $nd);
        if ($nd && $ceny2 !== $ceny) $files['src/app/ceny/page.tsx'] = $ceny2;
    }
    try {
        $sha = gh_commit("Цена: $name — $old → $new (бот)", $files);
    } catch (Exception $e) {
        logline('price failed: ' . $e->getMessage());
        say($chat, 'Не получилось сохранить цену: ошибка связи с сервером сайта. Попробуйте позже — /price');
        return;
    }
    say($chat, "Сохранил: «{$name}» — {$new} (мест на сайте: {$hits}). Напишу, когда обновится сайт.");
    watch_add($sha, $chat, "Новая цена «{$name}» — {$new} уже на сайте:", site_url() . '/ceny/');
}

// ======================================================================== Авторы (/authors)
// Авторы из config.php меняет только разработчик; авторов, добавленных через бота, хранит authors_extra.json.
function authors_extra()
{
    return (array)jread('authors_extra.json', []);
}

function authors_menu($chat)
{
    $rows = [];
    $lines = [];
    foreach ((array)cfg('authors') as $k => $n) $lines[] = "• $n ($k) — из настроек сайта";
    foreach (authors_extra() as $k => $n) {
        $lines[] = "• $n ($k)";
        $rows[] = ['au:del:' . md5($k) => 'Убрать: ' . mb_strimwidth($n, 0, 30, '…', 'UTF-8')];
    }
    $rows[] = ['au:add' => '+ Добавить автора'];
    say($chat, "Авторы статей:\n" . implode("\n", $lines) . "\n\nПисать статьи должны только специалисты центра с подходящим образованием.", kb($rows));
}

function authors_add_ask($uid, $chat)
{
    jwrite("state/$uid.json", ['mode' => 'author']);
    say($chat, "Пришлите имя пользователя Telegram и ФИО через пробел — ФИО точно как на сайте.\nНапример:\n@ivanov_doc Иванов Иван Иванович\n\nИмя пользователя видно в профиле человека в Telegram (начинается с @).", kb([['st:cancel' => 'Отмена']]));
}

function authors_add_text($uid, $chat, $text)
{
    if (!preg_match('/^@([A-Za-z0-9_]{5,32})\s+([А-ЯЁ][а-яё-]+(?:\s+[А-ЯЁ][а-яё-]+){1,3})$/u', trim($text), $m)) {
        say($chat, 'Не понял. Нужно так: @имя_пользователя Фамилия Имя Отчество');
        return;
    }
    $key = '@' . $m[1];
    $name = $m[2];
    foreach ((array)cfg('authors') as $k => $n) if (is_string($k) && strtolower($k) === strtolower($key)) { jdelete("state/$uid.json"); say($chat, "$n уже автор."); return; }
    $ex = authors_extra();
    $ex[$key] = $name;
    jwrite('authors_extra.json', $ex);
    jdelete("state/$uid.json");
    logline("bot: автор добавлен $key $name (by $uid)");
    say($chat, "Добавил автора: $name ($key).\nПусть откроет бота и нажмёт «Запустить»: https://t.me/" . bot_username() . "\nСтатьи будут подписаны «$name · автор»; если это врач — попросите разработчика добавить его в раздел «Врачи», тогда подпись будет с должностью.");
}

function authors_del($chat, $h)
{
    $ex = authors_extra();
    foreach ($ex as $k => $n) {
        if (md5($k) !== $h) continue;
        unset($ex[$k]);
        jwrite('authors_extra.json', $ex);
        $b = (array)jread('bound.json', []);
        unset($b[strtolower($k)]);
        jwrite('bound.json', $b);
        say($chat, "Убрал автора: $n. Его опубликованные статьи остаются на сайте — скрыть их можно через /list.");
        return;
    }
    say($chat, 'Автор уже убран. Список — /authors');
}

function bot_username()
{
    static $u = null;
    if ($u === null) { $me = tg('getMe'); $u = $me ? $me['username'] : 'ortorecovery_blog_bot'; }
    return $u;
}

// ======================================================================== Состояния и меню команд
function state_cancel($uid, $chat)
{
    jdelete("state/$uid.json");
    say($chat, 'Отменил.');
}

// Меню команд в Telegram обновляется само, когда меняется список
const BOT_COMMANDS = [
    ['command' => 'new', 'description' => 'Новая статья'],
    ['command' => 'edit', 'description' => 'Изменить статью на сайте'],
    ['command' => 'draft', 'description' => 'Текущий черновик'],
    ['command' => 'list', 'description' => 'Статьи на сайте: изменить или скрыть'],
    ['command' => 'cancel', 'description' => 'Удалить черновик'],
    ['command' => 'price', 'description' => 'Цены на сайте (для руководителя)'],
    ['command' => 'authors', 'description' => 'Авторы статей (для руководителя)'],
    ['command' => 'help', 'description' => 'Как пользоваться'],
];

function ensure_commands()
{
    $v = md5(json_encode(BOT_COMMANDS, JSON_UNESCAPED_UNICODE));
    if (jread('commands.json', '') === $v) return;
    if (tg('setMyCommands', ['commands' => BOT_COMMANDS])) jwrite('commands.json', $v);
}
