
const messagesEl = document.getElementById('messages');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const chatHistory = document.getElementById('chatHistory');

let chatSessions = [{ id: 1, title: 'New Chat', msgs: [] }];
let currentSession = 0;
let historyCounter = 1;

const RESPONSES = [
  (q) => `That's a great question about "${q.slice(0,30)}...". Here's what I know:\n\nBased on my knowledge, this topic involves several important aspects. Let me break it down for you in a structured way.\n\n**Key Points:**\n• The fundamental concept here is well-established\n• There are multiple perspectives worth considering\n• Practical applications are numerous and varied\n\nWould you like me to dive deeper into any specific aspect?`,
  (q) => `I'd be happy to help with that! Here's a comprehensive response:\n\nThe topic you've raised is fascinating. When we examine "${q.slice(0,25)}", we can see that it connects to broader themes in interesting ways.\n\nMy analysis suggests:\n1. First, consider the foundational principles\n2. Then examine the practical implications\n3. Finally, think about real-world applications\n\nLet me know if you need more detail on any of these points!`,
  (q) => `Excellent question! Let me give you a thoughtful answer.\n\nRegarding your query about this subject — there are several dimensions to explore. The intersection of ideas here creates an opportunity for creative thinking.\n\n\`\`\`\n// Example code or structured output\nconst result = analyzeQuery("${q.slice(0,20)}");\nconsole.log(result); // → insightful answer\n\`\`\`\n\nThis demonstrates how we can approach the problem systematically. Does this help clarify things?`,
  (q) => `Great prompt! Here are my thoughts:\n\nThis is a multifaceted topic. When thinking about "${q.slice(0,28)}", I consider several factors:\n\n• **Context matters**: The environment and circumstances shape outcomes\n• **Nuance is key**: Simple answers rarely capture complexity\n• **Actionability**: The best insights lead to clear next steps\n\nI'm happy to expand on any of these points or explore a different angle entirely!`,
];

function addMessage(role, content, animate = true) {
  const welcome = messagesEl.querySelector('.welcome-screen');
  if (welcome) welcome.remove();

  const msg = document.createElement('div');
  msg.className = `msg ${role}`;
  const initials = role === 'user' ? 'U' : '';
  msg.innerHTML = `
    <div class="msg-avatar">${initials}</div>
    <div class="msg-content"></div>
  `;

  const contentEl = msg.querySelector('.msg-content');
  messagesEl.appendChild(msg);
  messagesEl.scrollTop = messagesEl.scrollHeight;

  if (animate && role === 'ai') {
    // Typewriter effect
    const formatted = formatContent(content);
    let i = 0;
    const raw = content;
    contentEl.innerHTML = '';
    const typeInterval = setInterval(() => {
      i += 3;
      contentEl.innerHTML = formatContent(raw.slice(0, i));
      messagesEl.scrollTop = messagesEl.scrollHeight;
      if (i >= raw.length) clearInterval(typeInterval);
    }, 18);
  } else {
    contentEl.innerHTML = formatContent(content);
  }

  return msg;
}

function formatContent(text) {
  return text
    .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br/>');
}

function showTyping() {
  const msg = document.createElement('div');
  msg.className = 'msg ai';
  msg.id = 'typingIndicator';
  msg.innerHTML = `
    <div class="msg-avatar"></div>
    <div class="msg-content">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  messagesEl.appendChild(msg);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function removeTyping() {
  document.getElementById('typingIndicator')?.remove();
}

function sendMessage(text) {
  if (!text.trim()) return;
  addMessage('user', text, false);
  userInput.value = '';
  userInput.style.height = 'auto';

  // Save to session
  chatSessions[currentSession].msgs.push({ role: 'user', content: text });
  if (chatSessions[currentSession].msgs.length === 1) {
    chatSessions[currentSession].title = text.slice(0, 32) + (text.length > 32 ? '...' : '');
    renderHistory();
  }

  showTyping();

  const delay = 800 + Math.random() * 1000;
  setTimeout(() => {
    removeTyping();
    const response = RESPONSES[Math.floor(Math.random() * RESPONSES.length)](text);
    addMessage('ai', response);
    chatSessions[currentSession].msgs.push({ role: 'ai', content: response });
  }, delay);
}

function renderHistory() {
  chatHistory.innerHTML = '<div class="hist-label">RECENT</div>';
  chatSessions.forEach((s, i) => {
    const item = document.createElement('div');
    item.className = 'hist-item' + (i === currentSession ? ' active' : '');
    item.textContent = s.title;
    item.addEventListener('click', () => loadSession(i));
    chatHistory.appendChild(item);
  });
}

function loadSession(idx) {
  currentSession = idx;
  messagesEl.innerHTML = '';
  const session = chatSessions[idx];
  if (session.msgs.length === 0) {
    showWelcome();
  } else {
    session.msgs.forEach(m => addMessage(m.role, m.content, false));
  }
  renderHistory();
}

function showWelcome() {
  messagesEl.innerHTML = `
    <div class="welcome-screen">
      <div class="welcome-orb"></div>
      <h2>How can I help you today?</h2>
      <p>Ask me anything — I'm your AI assistant.</p>
      <div class="suggestion-grid">
        <button class="sugg-btn">✍️ Write a short story about space exploration</button>
        <button class="sugg-btn">🔢 Explain quantum computing simply</button>
        <button class="sugg-btn">🎨 Give me 5 creative business ideas</button>
        <button class="sugg-btn">📝 Help me write a professional email</button>
      </div>
    </div>`;
  attachSuggestions();
}

function attachSuggestions() {
  document.querySelectorAll('.sugg-btn').forEach(btn => {
    btn.addEventListener('click', () => sendMessage(btn.textContent.slice(3)));
  });
}

sendBtn.addEventListener('click', () => sendMessage(userInput.value));
userInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(userInput.value); }
});
userInput.addEventListener('input', () => {
  userInput.style.height = 'auto';
  userInput.style.height = Math.min(userInput.scrollHeight, 160) + 'px';
});

document.getElementById('newChatBtn').addEventListener('click', () => {
  chatSessions.push({ id: ++historyCounter, title: 'New Chat', msgs: [] });
  currentSession = chatSessions.length - 1;
  showWelcome();
  renderHistory();
});

document.getElementById('clearBtn').addEventListener('click', () => {
  chatSessions[currentSession].msgs = [];
  chatSessions[currentSession].title = 'New Chat';
  showWelcome();
  renderHistory();
});

attachSuggestions();
renderHistory();
