import { getSettings } from '../api/settings.js';
import { buildRequest, apiFetch, readApiResponse } from '../api/client.js';

const messagesList = document.getElementById('messages'); // document: вся текущая
// веб страница глазами JS; getElementById - встроенный в браузер метод поиска.
// Ты передаёшь ему в скобках id (уникальное имя блока из HTML),
// а он находит этот блок на странице и
// возвращает его в JavaScript, чтобы им можно было управлять из кода.

// Обе этих переменных работают также, как и переменная выше:
// находят куски экрана, чтобы код мог с ними работать:
// chatForm - это **весь нижний блок отправки**, userInput -
// **само текстовое поле**.
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');

// Здесь хранится вся история текущего чата
const messages = [];

// Эта функция рисует на экране всю переписку из памяти
// (из массива const messages = []).
//
// Каждый раз, когда появляется новое сообщение, она:
// 1. Стирает всё, что сейчас показано в ленте на экране
// 2. Берёт все сообщения из списка messages и заново выкладывает их в ленту по одному
// 3. Прокручивает экран в самый низ к последнему сообщению
export function renderMessages() {
  messagesList.innerHTML = '';

  for (const msg of messages) {
    const div = document.createElement('div');
    div.className = `message ${msg.role}`;
    div.textContent = msg.text;
    messagesList.appendChild(div);
  }

  // Прокручиваем ленту вниз к новому сообщению
  messagesList.scrollTop = messagesList.scrollHeight;
}

async function askAI() {
  const settings = getSettings();

  if (settings.apiMode !== 'text' && settings.provider !== 'custom' && !settings.apiKey.trim()) {
    messages.push({ role: 'error', text: 'Сначала впиши API Key в настройках («⚙ API connections» в правом верхнем углу).' });
    renderMessages();
    return;
  }

  // Убираем сообщения с ошибками из истории перед отправкой
  const cleanMessages = messages.filter((msg) => msg.role === 'user' || msg.role === 'assistant');

  // Добавляем временную заглушку «...», пока ждём ответ
  const pendingMsg = { role: 'assistant', text: '...' };
  messages.push(pendingMsg);
  renderMessages();

  try {
    const req = buildRequest(cleanMessages, settings);
    const response = await apiFetch(req.url, {
      method: 'POST',
      headers: req.headers,
      body: req.body
    });

    await readApiResponse(response, req, pendingMsg, renderMessages);
  } catch (err) {
    pendingMsg.role = 'error';
    pendingMsg.text = `Не удалось получить ответ: ${err.message}`;
  }

  renderMessages();
}

function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  messages.push({ role: 'user', text });
  userInput.value = '';
  userInput.style.height = 'auto';

  renderMessages();
  askAI();
}

export function focusChatInput() {
  userInput.focus();
}

export function initChat() {
  // Этот кусок кода отвечает за нажатие на кнопку отправки (стрелочку →)
  chatForm.addEventListener('submit', (event) => {
    event.preventDefault();
    sendMessage();
  });

  // Enter отправляет, Shift + Enter переносит строку
  userInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  });

  // Поле ввода плавно растёт по высоте, если текста много
  userInput.addEventListener('input', () => {
    userInput.style.height = 'auto';
    userInput.style.height = userInput.scrollHeight + 'px';
  });

  renderMessages();
}
