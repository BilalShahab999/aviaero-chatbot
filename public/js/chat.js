const chatMessages = document.getElementById('chatMessages');
const messageInput = document.getElementById('messageInput');

// Set a userId for this session (replace with actual logged-in user UUID in production)
window.USER_ID = window.USER_ID || 'test-user-uuid';

const socket = io(); // assumes socket.io client loaded

function appendMessage(text, sender) {
  const div = document.createElement('div');
  div.classList.add('message', sender);
  div.textContent = text;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function showTyping() {
  const typing = document.createElement('div');
  typing.id = 'typing';
  typing.classList.add('message', 'bot');
  typing.textContent = 'Typing...';
  chatMessages.appendChild(typing);
}

function hideTyping() {
  const typing = document.getElementById('typing');
  if (typing) typing.remove();
}

function sendMessage() {
  const message = messageInput.value.trim();
  if (!message) return;

  appendMessage(message, 'user');
  messageInput.value = '';

  showTyping();

  // Emit message with userId as string
  socket.emit('chat_message', {
    userId: window.USER_ID,
    message,
    conversationId: window.CONVERSATION_ID || null,
  });
}

socket.on('chat_response', (data) => {
  hideTyping();
  appendMessage(data.reply, 'bot');

  // Save conversationId for next messages
  if (data.conversationId) {
    window.CONVERSATION_ID = data.conversationId;
  }
});

socket.on('connect_error', () => {
  hideTyping();
  appendMessage('Connection error.', 'bot');
});

// Send message on Enter key
messageInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    sendMessage();
  }
});
