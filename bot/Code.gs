/** @OnlyCurrentDoc */

const STORE = PropertiesService.getScriptProperties();

function setup() {
  const me = telegram_('getMe', {});
  if (me.username !== 'iloyouNovaVPBot') throw Error('Wrong bot');
  if (telegram_('getWebhookInfo', {}).url) throw Error('Webhook already active');
  inbox_();
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'poll')) {
    ScriptApp.newTrigger('poll').timeBased().everyMinutes(1).create();
  }
  poll();
}

function inbox_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Задача 2');
  if (!sheet || sheet.getRange('A1').getValue() !== 'Email') throw Error('Check sheet');
  return sheet;
}

function telegram_(method, body) {
  const token = STORE.getProperty('BOT_TOKEN');
  if (!token) throw Error('Missing BOT_TOKEN');
  try {
    const response = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + method, {
      method:'post', contentType:'application/json', payload:JSON.stringify(body),
      muteHttpExceptions:true, followRedirects:false
    });
    const data = JSON.parse(response.getContentText());
    if (data.ok || (method === 'sendMessage' && data.error_code === 403)) return data.result;
  } catch (_) {}
  throw Error('Telegram unavailable: ' + method);
}

function valid_(address) {
  if (address.length > 254 || address.includes('..')) return false;
  const [user, host, more] = address.split('@');
  return more === undefined && !!host && user.length <= 64 &&
    /^[\p{L}\d_!#$%&'*+/=?^{}|~-]+(?:\.[\p{L}\d_!#$%&'*+/=?^{}|~-]+)*$/u.test(user) &&
    /^(?:[\p{L}\d](?:[\p{L}\d-]{0,61}[\p{L}\d])?\.)+(?:\p{L}{2,63}|xn--[a-z\d-]{2,59})$/iu.test(host);
}

function record_(sheet, address) {
  const last = sheet.getLastRow();
  if (last > 1) {
    const match = sheet.getRange(2, 1, last-1, 1).createTextFinder(address)
      .useRegularExpression(false).matchEntireCell(true).matchCase(false).findNext();
    if (match) return [match.getRow(), false];
  }
  const cell = sheet.getRange(last+1, 1);
  cell.setNumberFormat('@');
  cell.setRichTextValue(SpreadsheetApp.newRichTextValue().setText(address).build());
  SpreadsheetApp.flush();
  if (cell.getFormula() || cell.getDisplayValue() !== address) throw Error('Write not verified');
  return [last+1, true];
}

function respond_(msg) {
  const address = (msg.text || '').trim();
  let text, url;
  try {
    const sheet = inbox_();
    url = sheet.getParent().getUrl().split('#')[0] + '#gid=' + sheet.getSheetId();
    if (/^\/(start|help)\b/.test(address)) {
      text = 'Пришлите один тестовый email, например nova@example.com. Лист «Задача 2» публичный. Не указывайте личную почту. Я сохраняю только адрес. Ответ обычно приходит в течение минуты.';
    } else if (!valid_(address)) {
      text = 'Нужен один email без пояснений. Попробуйте nova@example.com. Таблица публичная, используйте вымышленный адрес.';
    } else {
      const [row, added] = record_(sheet,address);
      text = (added ? 'Готово! Адрес записан' : 'Этот адрес уже есть') + ' на листе «Задача 2», строка ' + row + '.';
      url += '&range=A' + row;
    }
  } catch (_) {
    text = 'Не удалось подтвердить запись. Повторите отправку через минуту. Дубликата не будет.';
    url = null;
  }
  const body = {chat_id:msg.chat.id, text};
  if (url) body.reply_markup = {inline_keyboard:[[{text:'Открыть таблицу',url}]]};
  telegram_('sendMessage', body);
}

function poll() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(500)) return;
  try {
    const updates = telegram_('getUpdates', {
      offset:Number(STORE.getProperty('OFFSET') || 0), limit:30,
      allowed_updates:['message'], timeout:0
    });
    for (const u of updates) {
      const msg = u.message;
      if (msg && msg.chat.type === 'private' && !msg.from.is_bot) respond_(msg);
      STORE.setProperty('OFFSET',String(u.update_id+1));
    }
  } finally { lock.releaseLock(); }
}
