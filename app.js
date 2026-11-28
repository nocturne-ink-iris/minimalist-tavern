const messagesList = document.getElementById('messages');
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');

// Здесь хранится вся история текущего чата
const messages = [];

function renderMessages() {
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

function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  messages.push({ role: 'user', text });
  userInput.value = '';
  userInput.style.height = 'auto';

  renderMessages();
}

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
