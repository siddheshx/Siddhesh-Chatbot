/**
 * Lumina AI — script.js
 * Production-ready, fully-debugged application logic.
 * Sections:
 *   1. State
 *   2. DOM References
 *   3. Utility Helpers
 *   4. Toast Notifications
 *   5. Theme
 *   6. Markdown Renderer
 *   7. Session Management
 *   8. Session Sidebar Rendering
 *   9. Chat Rendering
 *  10. API — Send Message
 *  11. Export
 *  12. Settings Modal
 *  13. Rename Modal
 *  14. Event Listeners
 *  15. Init
 */
 
'use strict';
 
/* ═══════════════════════════════════════════════
   1. STATE
══════════════════════════════════════════════════ */
const State = {
  sessions:       {},        // { [id]: Session }
  activeId:       null,      // Currently active session ID
  isGenerating:   false,
  abortController: null,
  renameTargetId: null,      // ID of session being renamed
  settings: {
    apiKey:       '',
    model:        CONFIG.MODEL,
    systemPrompt: CONFIG.DEFAULT_SYSTEM_PROMPT,
  },
};
 
/** @typedef {{ id:string, name:string, createdAt:number, messages: Message[] }} Session */
/** @typedef {{ role:'user'|'assistant', content:string, timestamp:number }} Message */
 
/* ═══════════════════════════════════════════════
   2. DOM REFERENCES
══════════════════════════════════════════════════ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
 
const DOM = {
  // Layout
  sidebar:          $('#sidebar'),
  sidebarOverlay:   $('#sidebar-overlay'),
  main:             $('#main'),
 
  // Sidebar
  btnNewChat:       $('#btn-new-chat'),
  searchInput:      $('#search-input'),
  sessionsList:     $('#sessions-list'),
 
  // Topbar
  btnSidebarToggle: $('#btn-sidebar-toggle'),
  chatTitleDisplay: $('#chat-title-display'),
  btnExport:        $('#btn-export'),
  exportDropdown:   $('#export-dropdown'),
  btnClearChat:     $('#btn-clear-chat'),
 
  // Chat
  chatContainer:    $('#chat-container'),
  welcomeScreen:    $('#welcome-screen'),
  btnScrollBottom:  $('#btn-scroll-bottom'),
 
  // Input
  userInput:        $('#user-input'),
  btnSend:          $('#btn-send'),
  btnStop:          $('#btn-stop'),
 
  // Settings modal
  settingsModal:    $('#settings-modal'),
  btnSettings:      $('#btn-settings'),
  btnCloseSettings: $('#btn-close-settings'),
  btnCancelSettings:$('#btn-cancel-settings'),
  btnSaveSettings:  $('#btn-save-settings'),
  settingsApiKey:   $('#settings-api-key'),
  btnToggleKeyVis:  $('#btn-toggle-key-visibility'),
  settingsModel:    $('#settings-model'),
  settingsSystemPrompt: $('#settings-system-prompt'),
 
  // Rename modal
  renameModal:      $('#rename-modal'),
  renameInput:      $('#rename-input'),
  btnCloseRename:   $('#btn-close-rename'),
  btnCancelRename:  $('#btn-cancel-rename'),
  btnConfirmRename: $('#btn-confirm-rename'),
 
  // Theme
  btnTheme:         $('#btn-theme'),
 
  // Toast
  toastContainer:   $('#toast-container'),
};
 
/* ═══════════════════════════════════════════════
   3. UTILITY HELPERS
══════════════════════════════════════════════════ */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}
 
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
 
function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
 
function formatDateGroup(ts) {
  const d = new Date(ts);
  const now = new Date();
  const diff = now - d;
  const DAY = 86400000;
  if (diff < DAY && d.getDate() === now.getDate()) return 'Today';
  if (diff < 2 * DAY) return 'Yesterday';
  if (diff < 7 * DAY) return 'This Week';
  if (diff < 30 * DAY) return 'This Month';
  return d.toLocaleString('default', { month: 'long', year: 'numeric' });
}
 
function copyToClipboard(text) {
  return navigator.clipboard.writeText(text);
}
 
function download(filename, content, mimeType = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: mimeType }));
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
 
/* Storage helpers */
function saveToStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
}
 
function loadFromStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (_) { return fallback; }
}
 
/* ═══════════════════════════════════════════════
   4. TOAST NOTIFICATIONS
══════════════════════════════════════════════════ */
function showToast(message, type = 'info', duration = 3000) {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon"></span><span>${escapeHtml(message)}</span>`;
  DOM.toastContainer.appendChild(toast);
 
  const remove = () => {
    toast.classList.add('toast-out');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  };
 
  const timer = setTimeout(remove, duration);
  toast.addEventListener('click', () => { clearTimeout(timer); remove(); });
}
 
/* ═══════════════════════════════════════════════
   5. THEME
══════════════════════════════════════════════════ */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  saveToStorage(CONFIG.STORAGE_KEYS.THEME, theme);
 
  // Swap Highlight.js stylesheet
  const hlTheme = $('#hljs-theme');
  if (hlTheme) {
    hlTheme.href = theme === 'light'
      ? 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-light.min.css'
      : 'https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/atom-one-dark.min.css';
  }
}
 
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}
 
/* ═══════════════════════════════════════════════
   6. MARKDOWN RENDERER
══════════════════════════════════════════════════ */
 
/**
 * Convert a markdown string to safe HTML.
 * Strategy:
 *   a) Extract code blocks first → replace with placeholders
 *   b) Parse inline/block markdown
 *   c) Re-inject highlighted code blocks
 */
function renderMarkdown(raw) {
  if (!raw) return '';
 
  const codeBlocks = [];
 
  // a) Extract triple-backtick code blocks
  let processed = raw.replace(/```([^\n]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push({ lang: lang.trim(), code: code.trimEnd() });
    return `\x00CODE_BLOCK_${idx}\x00`;
  });
 
  // b) Extract inline code (to protect from further processing)
  const inlineCodes = [];
  processed = processed.replace(/`([^`\n]+)`/g, (_, code) => {
    const idx = inlineCodes.length;
    inlineCodes.push(escapeHtml(code));
    return `\x00INLINE_${idx}\x00`;
  });
 
  // c) Escape HTML in remaining text (but restore placeholders after)
  processed = escapeHtml(processed);
 
  // Restore placeholders (escapeHtml will have encoded \x00 — we use a safe delimiter)
  // Actually \x00 is not affected by escapeHtml since we only escape &<>"' — safe.
  // But escapeHtml encodes the content; let's rebuild step by step without escaping placeholders:
  // Re-do: escape per-line, skip placeholder lines
  // Simpler: do the whole thing fresh without the placeholder approach on the escaping step.
  // REVISED approach below is cleaner and correct.
 
  // Reset — proper pipeline:
  return renderMarkdownClean(raw);
}
 
function renderMarkdownClean(raw) {
  if (!raw) return '';
 
  const codeBlocks = [];  // { lang, code }
  const inlineCodes = []; // raw strings
 
  // 1. Extract fenced code blocks
  let text = raw.replace(/```([^\n]*)\n?([\s\S]*?)```/g, (_, lang, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push({ lang: lang.trim().toLowerCase(), code: code.trimEnd() });
    return `\uE000CB${idx}\uE001`;
  });
 
  // 2. Extract inline code
  text = text.replace(/`([^`\n]+)`/g, (_, code) => {
    const idx = inlineCodes.length;
    inlineCodes.push(code);
    return `\uE000IC${idx}\uE001`;
  });
 
  // 3. Escape HTML in non-code text
  text = escapeHtml(text);
 
  // 4. Block-level transforms
  const lines = text.split('\n');
  const out = [];
  let i = 0;
 
  while (i < lines.length) {
    const line = lines[i];
 
    // --- Code block placeholder
    const cbMatch = line.trim().match(/^\uE000CB(\d+)\uE001$/);
    if (cbMatch) {
      const { lang, code } = codeBlocks[+cbMatch[1]];
      out.push(buildCodeBlock(lang, code));
      i++;
      continue;
    }
 
    // --- Heading
    const hMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      out.push(`<h${level}>${applyInline(hMatch[2], inlineCodes)}</h${level}>`);
      i++;
      continue;
    }
 
    // --- Horizontal rule
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(line.trim())) {
      out.push('<hr>');
      i++;
      continue;
    }
 
    // --- Blockquote
    if (line.startsWith('&gt;')) {
      const bqLines = [];
      while (i < lines.length && lines[i].startsWith('&gt;')) {
        bqLines.push(lines[i].replace(/^&gt;\s?/, ''));
        i++;
      }
      out.push(`<blockquote>${applyInline(bqLines.join('\n'), inlineCodes)}</blockquote>`);
      continue;
    }
 
    // --- Unordered list
    if (/^[-*+]\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*+]\s/.test(lines[i])) {
        items.push(`<li>${applyInline(lines[i].replace(/^[-*+]\s/, ''), inlineCodes)}</li>`);
        i++;
      }
      out.push(`<ul>${items.join('')}</ul>`);
      continue;
    }
 
    // --- Ordered list
    if (/^\d+\.\s/.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(`<li>${applyInline(lines[i].replace(/^\d+\.\s/, ''), inlineCodes)}</li>`);
        i++;
      }
      out.push(`<ol>${items.join('')}</ol>`);
      continue;
    }
 
    // --- Table
    if (line.includes('|') && i + 1 < lines.length && /^\|?[\s\-:]+\|/.test(lines[i + 1])) {
      const tableLines = [];
      while (i < lines.length && lines[i].includes('|')) {
        tableLines.push(lines[i]);
        i++;
      }
      out.push(buildTable(tableLines, inlineCodes));
      continue;
    }
 
    // --- Empty line → paragraph break
    if (line.trim() === '') {
      out.push('');
      i++;
      continue;
    }
 
    // --- Paragraph
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,6}\s|[-*+]\s|\d+\.\s|&gt;|\uE000CB)/.test(lines[i]) &&
      !lines[i].includes('|')
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    if (paraLines.length) {
      out.push(`<p>${applyInline(paraLines.join('<br>'), inlineCodes)}</p>`);
    }
  }
 
  // 5. Collapse multiple blank lines
  const html = out.filter((l, idx, arr) => !(l === '' && arr[idx - 1] === '')).join('\n');
 
  // Wrap in markdown class
  return `<div class="md">${html}</div>`;
}
 
/** Apply inline markdown: bold, italic, links, inline code placeholders */
function applyInline(text, inlineCodes) {
  // Restore inline code placeholders
  text = text.replace(/\uE000IC(\d+)\uE001/g, (_, idx) =>
    `<code>${escapeHtml(inlineCodes[+idx])}</code>`
  );
 
  // Bold + italic: ***text***
  text = text.replace(/\*{3}(.+?)\*{3}/g, '<strong><em>$1</em></strong>');
  // Bold: **text** or __text__
  text = text.replace(/\*{2}(.+?)\*{2}/g, '<strong>$1</strong>');
  text = text.replace(/_{2}(.+?)_{2}/g, '<strong>$1</strong>');
  // Italic: *text* or _text_
  text = text.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
  text = text.replace(/_([^_\n]+)_/g, '<em>$1</em>');
  // Strikethrough: ~~text~~
  text = text.replace(/~{2}(.+?)~{2}/g, '<del>$1</del>');
 
  // Links: [text](url)  — correct regex, no corruption
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
  );
 
  return text;
}
 
function buildCodeBlock(lang, rawCode) {
  let highlighted = '';
  const displayLang = lang || 'plaintext';
 
  if (window.hljs) {
    try {
      highlighted = lang
        ? hljs.highlight(rawCode, { language: lang, ignoreIllegals: true }).value
        : hljs.highlightAuto(rawCode).value;
    } catch (_) {
      highlighted = escapeHtml(rawCode);
    }
  } else {
    highlighted = escapeHtml(rawCode);
  }
 
  return `
<div class="code-block">
  <div class="code-block-header">
    <span class="code-lang">${escapeHtml(displayLang)}</span>
    <button class="btn-copy-code" data-code="${escapeHtml(rawCode)}" aria-label="Copy code">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      Copy
    </button>
  </div>
  <pre><code class="hljs language-${escapeHtml(displayLang)}">${highlighted}</code></pre>
</div>`.trim();
}
 
function buildTable(lines, inlineCodes) {
  const rows = lines.map(l =>
    l.split('|')
     .map(c => c.trim())
     .filter((_, i, a) => i > 0 && i < a.length - 1 || a[0] !== '')
  );
 
  // Remove separator row (row[1] typically contains ----)
  const headerCells = rows[0] || [];
  const bodyRows    = rows.slice(2);
 
  const thead = headerCells.map(c => `<th>${applyInline(c, inlineCodes)}</th>`).join('');
  const tbody = bodyRows.map(row =>
    '<tr>' + row.map(c => `<td>${applyInline(c || '', inlineCodes)}</td>`).join('') + '</tr>'
  ).join('');
 
  return `<div class="table-wrapper"><table><thead><tr>${thead}</tr></thead><tbody>${tbody}</tbody></table></div>`;
}
 
/* ═══════════════════════════════════════════════
   7. SESSION MANAGEMENT
══════════════════════════════════════════════════ */
function createSession() {
  const id = uid();
  const session = {
    id,
    name: 'New Chat',
    createdAt: Date.now(),
    messages: [],
  };
  State.sessions[id] = session;
  return session;
}
 
function setActiveSession(id) {
  State.activeId = id;
  saveToStorage(CONFIG.STORAGE_KEYS.ACTIVE_ID, id);
  saveSessions();
  renderSessionsList();
  renderChat();
  updateTopbarTitle();
}
 
function deleteSession(id) {
  delete State.sessions[id];
 
  // If deleted the active one, switch to another or create new
  if (State.activeId === id) {
    const remaining = Object.keys(State.sessions);
    if (remaining.length > 0) {
      setActiveSession(remaining[remaining.length - 1]);
    } else {
      const newSession = createSession();
      setActiveSession(newSession.id);
    }
  }
  saveSessions();
  renderSessionsList();
}
 
function clearActiveChat() {
  const session = activeSession();
  if (!session) return;
  session.messages = [];
  session.name = 'New Chat';
  saveSessions();
  renderChat();
  updateTopbarTitle();
  renderSessionsList();
}
 
function renameSession(id, name) {
  if (!State.sessions[id]) return;
  State.sessions[id].name = name.trim() || 'Untitled';
  saveSessions();
  renderSessionsList();
  if (id === State.activeId) updateTopbarTitle();
}
 
function activeSession() {
  return State.sessions[State.activeId] || null;
}
 
function saveSessions() {
  saveToStorage(CONFIG.STORAGE_KEYS.SESSIONS, State.sessions);
}
 
function loadSessions() {
  const stored = loadFromStorage(CONFIG.STORAGE_KEYS.SESSIONS, {});
  State.sessions = stored;
  State.activeId = loadFromStorage(CONFIG.STORAGE_KEYS.ACTIVE_ID, null);
 
  // Validate
  if (State.activeId && !State.sessions[State.activeId]) {
    State.activeId = null;
  }
 
  if (Object.keys(State.sessions).length === 0) {
    const s = createSession();
    State.activeId = s.id;
    saveSessions();
    saveToStorage(CONFIG.STORAGE_KEYS.ACTIVE_ID, s.id);
  }
 
  if (!State.activeId) {
    const ids = Object.keys(State.sessions);
    State.activeId = ids[ids.length - 1];
  }
}
 
function autoNameSession(session) {
  if (session.name !== 'New Chat') return;
  const firstUserMsg = session.messages.find(m => m.role === 'user');
  if (!firstUserMsg) return;
  const snippet = firstUserMsg.content.trim().slice(0, 50);
  session.name = snippet.length < firstUserMsg.content.trim().length ? snippet + '…' : snippet;
}
 
/* ═══════════════════════════════════════════════
   8. SESSION SIDEBAR RENDERING
══════════════════════════════════════════════════ */
function renderSessionsList(filterQuery = '') {
  const query = filterQuery.toLowerCase().trim();
  const sessions = Object.values(State.sessions).sort((a, b) => b.createdAt - a.createdAt);
  const filtered = query ? sessions.filter(s => s.name.toLowerCase().includes(query)) : sessions;
 
  if (filtered.length === 0) {
    DOM.sessionsList.innerHTML = `
      <div class="sessions-empty">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        <span>${query ? 'No results found' : 'No conversations yet'}</span>
      </div>`;
    return;
  }
 
  // Group by date
  const groups = {};
  filtered.forEach(s => {
    const label = formatDateGroup(s.createdAt);
    if (!groups[label]) groups[label] = [];
    groups[label].push(s);
  });
 
  let html = '';
  for (const [label, group] of Object.entries(groups)) {
    html += `<div class="session-group-label">${escapeHtml(label)}</div>`;
    group.forEach(s => {
      const isActive = s.id === State.activeId;
      html += `
<div class="session-item ${isActive ? 'active' : ''}" data-id="${escapeHtml(s.id)}" role="button" tabindex="0" aria-current="${isActive ? 'page' : 'false'}">
  <svg class="session-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
  </svg>
  <span class="session-name">${escapeHtml(s.name)}</span>
  <div class="session-actions">
    <button class="session-action-btn btn-rename-session" data-id="${escapeHtml(s.id)}" aria-label="Rename chat" title="Rename">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
    </button>
    <button class="session-action-btn danger btn-delete-session" data-id="${escapeHtml(s.id)}" aria-label="Delete chat" title="Delete">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
    </button>
  </div>
</div>`;
    });
  }
 
  DOM.sessionsList.innerHTML = html;
}
 
/* ═══════════════════════════════════════════════
   9. CHAT RENDERING
══════════════════════════════════════════════════ */
function renderChat() {
  const session = activeSession();
 
  // Remove all non-welcome children first
  const toRemove = $$('.message, .typing-message', DOM.chatContainer);
  toRemove.forEach(el => el.remove());
 
  if (!session || session.messages.length === 0) {
    DOM.welcomeScreen.style.display = '';
    return;
  }
 
  DOM.welcomeScreen.style.display = 'none';
 
  session.messages.forEach(msg => {
    DOM.chatContainer.appendChild(buildMessageEl(msg));
  });
 
  scrollToBottom(true);
}
 
function buildMessageEl(msg) {
  const isUser = msg.role === 'user';
  const wrapper = document.createElement('div');
  wrapper.className = `message ${isUser ? 'user' : 'ai'}`;
  wrapper.dataset.timestamp = msg.timestamp;
 
  const avatar = isUser ? 'U' : '✦';
  const bubbleContent = isUser
    ? `<p>${escapeHtml(msg.content)}</p>`
    : renderMarkdownClean(msg.content);
 
  wrapper.innerHTML = `
    <div class="message-avatar" aria-hidden="true">${avatar}</div>
    <div class="message-content">
      <div class="message-bubble">${bubbleContent}</div>
      <div class="message-footer">
        <span class="msg-time" style="font-size:0.72rem;color:var(--text-muted)">${formatTime(msg.timestamp)}</span>
        <button class="msg-action-btn btn-copy-msg" aria-label="Copy message">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          Copy
        </button>
      </div>
    </div>`;
 
  // Attach copy button listener
  const copyBtn = wrapper.querySelector('.btn-copy-msg');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      copyToClipboard(msg.content)
        .then(() => showToast('Copied to clipboard', 'success'))
        .catch(() => showToast('Copy failed', 'error'));
    });
  }
 
  // Attach code copy buttons
  wrapper.querySelectorAll('.btn-copy-code').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.code || '';
      copyToClipboard(code)
        .then(() => {
          const prev = btn.innerHTML;
          btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg> Copied!`;
          setTimeout(() => { btn.innerHTML = prev; }, 2000);
        })
        .catch(() => showToast('Copy failed', 'error'));
    });
  });
 
  // Re-highlight code with hljs if available
  if (window.hljs) {
    wrapper.querySelectorAll('pre code').forEach(el => {
      hljs.highlightElement(el);
    });
  }
 
  return wrapper;
}
 
function appendMessage(msg) {
  const session = activeSession();
  if (!session) return;
 
  if (DOM.welcomeScreen.style.display !== 'none') {
    DOM.welcomeScreen.style.display = 'none';
  }
 
  const el = buildMessageEl(msg);
  DOM.chatContainer.appendChild(el);
  scrollToBottom();
  return el;
}
 
function showTypingIndicator() {
  const el = document.createElement('div');
  el.className = 'message ai typing-message';
  el.innerHTML = `
    <div class="message-avatar" aria-hidden="true">✦</div>
    <div class="message-content">
      <div class="message-bubble">
        <div class="typing-indicator" aria-label="AI is typing">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    </div>`;
  DOM.chatContainer.appendChild(el);
  scrollToBottom();
  return el;
}
 
function removeTypingIndicator() {
  $$('.typing-message', DOM.chatContainer).forEach(el => el.remove());
}
 
function scrollToBottom(instant = false) {
  DOM.chatContainer.scrollTo({
    top: DOM.chatContainer.scrollHeight,
    behavior: instant ? 'instant' : 'smooth',
  });
}
 
function updateTopbarTitle() {
  const session = activeSession();
  DOM.chatTitleDisplay.textContent = session ? session.name : CONFIG.APP_NAME;
}
 
/* ═══════════════════════════════════════════════
   10. API — SEND MESSAGE
══════════════════════════════════════════════════ */
async function sendMessage() {
  const content = DOM.userInput.value.trim();
  if (!content || State.isGenerating) return;
 
  const apiKey = State.settings.apiKey || loadFromStorage(CONFIG.STORAGE_KEYS.API_KEY, '');
  if (!apiKey) {
    showToast('Please set your OpenRouter API key in Settings.', 'warning', 5000);
    openSettings();
    return;
  }
 
  // Get or create active session
  let session = activeSession();
  if (!session) {
    session = createSession();
    setActiveSession(session.id);
  }
 
  // User message
  const userMsg = { role: 'user', content, timestamp: Date.now() };
  session.messages.push(userMsg);
  appendMessage(userMsg);
 
  // Clear input
  DOM.userInput.value = '';
  autoResizeTextarea();
  setGenerating(true);
 
  const typingEl = showTypingIndicator();
 
  // Build messages for API (limit context window)
  const history = session.messages
    .slice(-CONFIG.MAX_HISTORY_LENGTH)
    .map(m => ({ role: m.role, content: m.content }));
 
  State.abortController = new AbortController();
 
  try {
    const response = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer':  window.location.href,
        'X-Title':       CONFIG.APP_NAME,
      },
      body: JSON.stringify({
        model:    State.settings.model || CONFIG.MODEL,
        messages: [
          { role: 'system', content: State.settings.systemPrompt || CONFIG.DEFAULT_SYSTEM_PROMPT },
          ...history,
        ],
        max_tokens: 4096,
        temperature: 0.7,
      }),
      signal: State.abortController.signal,
    });
 
    if (!response.ok) {
      let errMsg = `API error ${response.status}`;
      try {
        const errData = await response.json();
        errMsg = errData?.error?.message || errData?.message || errMsg;
      } catch (_) {}
 
      if (response.status === 401) errMsg = 'Invalid API key. Please check your key in Settings.';
      if (response.status === 429) errMsg = 'Rate limit reached. Please wait a moment.';
      if (response.status === 402) errMsg = 'Insufficient credits. Check your OpenRouter account.';
 
      throw new Error(errMsg);
    }
 
    const data = await response.json();
    const aiContent = data?.choices?.[0]?.message?.content;
 
    if (!aiContent) throw new Error('Empty response from API.');
 
    removeTypingIndicator();
 
    const aiMsg = { role: 'assistant', content: aiContent, timestamp: Date.now() };
    session.messages.push(aiMsg);
    appendMessage(aiMsg);
 
    // Auto-name session after first exchange
    autoNameSession(session);
    saveSessions();
    renderSessionsList();
    updateTopbarTitle();
 
  } catch (err) {
    removeTypingIndicator();
 
    if (err.name === 'AbortError') {
      showToast('Generation stopped.', 'info');
      // If we have a partial (we don't in non-streaming), just save current
      saveSessions();
    } else {
      showToast(err.message || 'Something went wrong.', 'error', 6000);
      console.error('[Lumina AI] API Error:', err);
    }
  } finally {
    setGenerating(false);
    State.abortController = null;
  }
}
 
function setGenerating(val) {
  State.isGenerating = val;
  DOM.btnSend.hidden  = val;
  DOM.btnStop.hidden  = !val;
  DOM.userInput.disabled = val;
  if (!val) {
    DOM.btnSend.disabled = DOM.userInput.value.trim() === '';
    DOM.userInput.focus();
  }
}
 
function stopGeneration() {
  if (State.abortController) {
    State.abortController.abort();
  }
}
 
/* ═══════════════════════════════════════════════
   11. EXPORT
══════════════════════════════════════════════════ */
function exportChat(format) {
  const session = activeSession();
  if (!session || session.messages.length === 0) {
    showToast('Nothing to export yet.', 'warning');
    return;
  }
 
  const name = session.name.replace(/[^a-z0-9_\- ]/gi, '_').replace(/\s+/g, '_').toLowerCase();
  const ts   = new Date().toISOString().split('T')[0];
  const filename = `lumina-${name}-${ts}`;
 
  if (format === 'txt') {
    const txt = session.messages.map(m =>
      `[${m.role.toUpperCase()}] ${formatTime(m.timestamp)}\n${m.content}`
    ).join('\n\n---\n\n');
    download(`${filename}.txt`, txt, 'text/plain');
 
  } else if (format === 'md') {
    const md = `# ${session.name}\n\n_Exported from Lumina AI on ${new Date().toLocaleString()}_\n\n---\n\n` +
      session.messages.map(m =>
        `### ${m.role === 'user' ? '👤 You' : '✦ Lumina AI'} — ${formatTime(m.timestamp)}\n\n${m.content}`
      ).join('\n\n---\n\n');
    download(`${filename}.md`, md, 'text/markdown');
 
  } else if (format === 'json') {
    const json = JSON.stringify({ session, exportedAt: new Date().toISOString() }, null, 2);
    download(`${filename}.json`, json, 'application/json');
  }
 
  showToast(`Exported as ${format.toUpperCase()}`, 'success');
  closeExportDropdown();
}
 
function openExportDropdown() {
  DOM.exportDropdown.hidden = false;
}
 
function closeExportDropdown() {
  DOM.exportDropdown.hidden = true;
}
 
function toggleExportDropdown() {
  DOM.exportDropdown.hidden ? openExportDropdown() : closeExportDropdown();
}
 
/* ═══════════════════════════════════════════════
   12. SETTINGS MODAL
══════════════════════════════════════════════════ */
function openSettings() {
  const saved = loadFromStorage(CONFIG.STORAGE_KEYS.API_KEY, '');
  DOM.settingsApiKey.value        = State.settings.apiKey || saved;
  DOM.settingsModel.value         = State.settings.model || CONFIG.MODEL;
  DOM.settingsSystemPrompt.value  = State.settings.systemPrompt || CONFIG.DEFAULT_SYSTEM_PROMPT;
  DOM.settingsModal.hidden = false;
  DOM.settingsApiKey.focus();
}
 
function closeSettings() {
  DOM.settingsModal.hidden = true;
}
 
function saveSettings() {
  const apiKey       = DOM.settingsApiKey.value.trim();
  const model        = DOM.settingsModel.value;
  const systemPrompt = DOM.settingsSystemPrompt.value.trim();
 
  State.settings.apiKey       = apiKey;
  State.settings.model        = model || CONFIG.MODEL;
  State.settings.systemPrompt = systemPrompt || CONFIG.DEFAULT_SYSTEM_PROMPT;
 
  // Also update CONFIG for consistency
  CONFIG.MODEL = State.settings.model;
 
  if (apiKey) {
    saveToStorage(CONFIG.STORAGE_KEYS.API_KEY, apiKey);
  }
 
  closeSettings();
  showToast('Settings saved!', 'success');
}
 
function loadSettings() {
  const savedKey = loadFromStorage(CONFIG.STORAGE_KEYS.API_KEY, '');
  State.settings.apiKey       = savedKey || CONFIG.API_KEY;
  State.settings.model        = CONFIG.MODEL;
  State.settings.systemPrompt = CONFIG.DEFAULT_SYSTEM_PROMPT;
}
 
/* ═══════════════════════════════════════════════
   13. RENAME MODAL
══════════════════════════════════════════════════ */
function openRenameModal(id) {
  State.renameTargetId = id;
  DOM.renameInput.value = State.sessions[id]?.name || '';
  DOM.renameModal.hidden = false;
  DOM.renameInput.focus();
  DOM.renameInput.select();
}
 
function closeRenameModal() {
  DOM.renameModal.hidden = true;
  State.renameTargetId = null;
}
 
function confirmRename() {
  if (!State.renameTargetId) return;
  const name = DOM.renameInput.value.trim();
  if (name) {
    renameSession(State.renameTargetId, name);
    showToast('Chat renamed', 'success');
  }
  closeRenameModal();
}
 
/* ═══════════════════════════════════════════════
   14. SIDEBAR TOGGLE
══════════════════════════════════════════════════ */
const isMobile = () => window.innerWidth <= 768;
 
function openSidebar() {
  if (isMobile()) {
    DOM.sidebar.classList.add('mobile-open');
    DOM.sidebarOverlay.classList.add('active');
    DOM.btnSidebarToggle.setAttribute('aria-expanded', 'true');
  } else {
    DOM.sidebar.classList.remove('collapsed');
    DOM.btnSidebarToggle.setAttribute('aria-expanded', 'true');
  }
}
 
function closeSidebar() {
  if (isMobile()) {
    DOM.sidebar.classList.remove('mobile-open');
    DOM.sidebarOverlay.classList.remove('active');
    DOM.btnSidebarToggle.setAttribute('aria-expanded', 'false');
  } else {
    DOM.sidebar.classList.add('collapsed');
    DOM.btnSidebarToggle.setAttribute('aria-expanded', 'false');
  }
}
 
function toggleSidebar() {
  if (isMobile()) {
    DOM.sidebar.classList.contains('mobile-open') ? closeSidebar() : openSidebar();
  } else {
    DOM.sidebar.classList.contains('collapsed') ? openSidebar() : closeSidebar();
  }
}
 
/* ═══════════════════════════════════════════════
   14b. AUTO-RESIZE TEXTAREA
══════════════════════════════════════════════════ */
function autoResizeTextarea() {
  const ta = DOM.userInput;
  ta.style.height = 'auto';
  const maxH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--input-max-h')) || 180;
  ta.style.height = Math.min(ta.scrollHeight, maxH) + 'px';
}
 
/* ═══════════════════════════════════════════════
   14c. SCROLL-TO-BOTTOM BUTTON VISIBILITY
══════════════════════════════════════════════════ */
function updateScrollBtnVisibility() {
  const { scrollTop, scrollHeight, clientHeight } = DOM.chatContainer;
  const nearBottom = scrollHeight - scrollTop - clientHeight < 120;
  DOM.btnScrollBottom.hidden = nearBottom;
}
 
/* ═══════════════════════════════════════════════
   15. EVENT LISTENERS
══════════════════════════════════════════════════ */
function initEventListeners() {
 
  // ── New chat ──────────────────────────────────
  DOM.btnNewChat.addEventListener('click', () => {
    const s = createSession();
    setActiveSession(s.id);
    saveSessions();
    if (isMobile()) closeSidebar();
    DOM.userInput.focus();
  });
 
  // ── Sidebar toggle ────────────────────────────
  DOM.btnSidebarToggle.addEventListener('click', toggleSidebar);
  DOM.sidebarOverlay.addEventListener('click', closeSidebar);
 
  // ── Session list — delegated clicks ──────────
  DOM.sessionsList.addEventListener('click', e => {
    const renameBtn = e.target.closest('.btn-rename-session');
    const deleteBtn = e.target.closest('.btn-delete-session');
    const item      = e.target.closest('.session-item');
 
    if (renameBtn) {
      e.stopPropagation();
      openRenameModal(renameBtn.dataset.id);
      return;
    }
 
    if (deleteBtn) {
      e.stopPropagation();
      deleteSession(deleteBtn.dataset.id);
      return;
    }
 
    if (item) {
      setActiveSession(item.dataset.id);
      if (isMobile()) closeSidebar();
    }
  });
 
  // Keyboard navigation in sessions list
  DOM.sessionsList.addEventListener('keydown', e => {
    const item = e.target.closest('.session-item');
    if (item && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setActiveSession(item.dataset.id);
    }
  });
 
  // ── Search ───────────────────────────────────
  DOM.searchInput.addEventListener('input', () => {
    renderSessionsList(DOM.searchInput.value);
  });
 
  // ── Theme toggle ─────────────────────────────
  DOM.btnTheme.addEventListener('click', toggleTheme);
 
  // ── Settings ─────────────────────────────────
  DOM.btnSettings.addEventListener('click', openSettings);
  DOM.btnCloseSettings.addEventListener('click', closeSettings);
  DOM.btnCancelSettings.addEventListener('click', closeSettings);
  DOM.btnSaveSettings.addEventListener('click', saveSettings);
 
  DOM.settingsModal.addEventListener('click', e => {
    if (e.target === DOM.settingsModal) closeSettings();
  });
 
  // Toggle API key visibility
  DOM.btnToggleKeyVis.addEventListener('click', () => {
    const isPassword = DOM.settingsApiKey.type === 'password';
    DOM.settingsApiKey.type = isPassword ? 'text' : 'password';
    DOM.btnToggleKeyVis.querySelector('.icon-eye').style.display     = isPassword ? 'none'  : '';
    DOM.btnToggleKeyVis.querySelector('.icon-eye-off').style.display = isPassword ? '' : 'none';
  });
 
  // Settings: save on Enter
  DOM.settingsApiKey.addEventListener('keydown', e => {
    if (e.key === 'Enter') saveSettings();
  });
 
  // ── Rename modal ──────────────────────────────
  DOM.btnCloseRename.addEventListener('click', closeRenameModal);
  DOM.btnCancelRename.addEventListener('click', closeRenameModal);
  DOM.btnConfirmRename.addEventListener('click', confirmRename);
 
  DOM.renameModal.addEventListener('click', e => {
    if (e.target === DOM.renameModal) closeRenameModal();
  });
 
  DOM.renameInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') confirmRename();
    if (e.key === 'Escape') closeRenameModal();
  });
 
  // ── Export ────────────────────────────────────
  DOM.btnExport.addEventListener('click', e => {
    e.stopPropagation();
    toggleExportDropdown();
  });
 
  DOM.exportDropdown.addEventListener('click', e => {
    const btn = e.target.closest('.export-option');
    if (btn) exportChat(btn.dataset.format);
  });
 
  // Close dropdown on outside click
  document.addEventListener('click', e => {
    if (!DOM.exportDropdown.hidden &&
        !DOM.exportDropdown.contains(e.target) &&
        e.target !== DOM.btnExport) {
      closeExportDropdown();
    }
  });
 
  // ── Clear chat ────────────────────────────────
  DOM.btnClearChat.addEventListener('click', () => {
    if (!activeSession() || activeSession().messages.length === 0) return;
    if (confirm('Clear all messages in this conversation?')) clearActiveChat();
  });
 
  // ── Suggestion chips ──────────────────────────
  DOM.chatContainer.addEventListener('click', e => {
    const chip = e.target.closest('.chip');
    if (chip) {
      DOM.userInput.value = chip.dataset.prompt || chip.textContent.trim();
      autoResizeTextarea();
      DOM.btnSend.disabled = false;
      DOM.userInput.focus();
    }
  });
 
  // ── Input textarea ────────────────────────────
  DOM.userInput.addEventListener('input', () => {
    autoResizeTextarea();
    DOM.btnSend.disabled = DOM.userInput.value.trim() === '';
  });
 
  DOM.userInput.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!DOM.btnSend.disabled && !State.isGenerating) sendMessage();
    }
  });
 
  // ── Send / Stop ───────────────────────────────
  DOM.btnSend.addEventListener('click', sendMessage);
  DOM.btnStop.addEventListener('click', stopGeneration);
 
  // ── Scroll to bottom button ───────────────────
  DOM.btnScrollBottom.addEventListener('click', () => scrollToBottom());
  DOM.chatContainer.addEventListener('scroll', updateScrollBtnVisibility, { passive: true });
 
  // ── Global keyboard shortcuts ─────────────────
  document.addEventListener('keydown', e => {
    const ctrlOrCmd = e.ctrlKey || e.metaKey;
 
    if (ctrlOrCmd && e.key === 'k') {
      e.preventDefault();
      const s = createSession();
      setActiveSession(s.id);
      saveSessions();
      DOM.userInput.focus();
    }
 
    if (ctrlOrCmd && e.key === 'b') {
      e.preventDefault();
      toggleSidebar();
    }
 
    if (e.key === 'Escape') {
      if (!DOM.settingsModal.hidden) closeSettings();
      if (!DOM.renameModal.hidden)   closeRenameModal();
      if (!DOM.exportDropdown.hidden) closeExportDropdown();
    }
  });
 
  // ── Window resize ─────────────────────────────
  window.addEventListener('resize', () => {
    if (!isMobile()) {
      DOM.sidebar.classList.remove('mobile-open');
      DOM.sidebarOverlay.classList.remove('active');
    }
  });
}
 
/* ═══════════════════════════════════════════════
   16. INIT
══════════════════════════════════════════════════ */
function init() {
  // Load theme
  const savedTheme = loadFromStorage(CONFIG.STORAGE_KEYS.THEME, 'dark');
  applyTheme(savedTheme);
 
  // Load settings
  loadSettings();
 
  // Load sessions
  loadSessions();
 
  // Wire events
  initEventListeners();
 
  // Render
  renderSessionsList();
  renderChat();
  updateTopbarTitle();
 
  // Focus input
  DOM.userInput.focus();
 
  // Highlight.js
  if (window.hljs) {
    hljs.configure({ ignoreUndetectedLanguage: true });
  }
 
  console.info(`%c✦ ${CONFIG.APP_NAME} v${CONFIG.APP_VERSION} loaded`, 'color:#6366f1;font-weight:bold;font-size:13px');
}
 
// Wait for DOM + hljs
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
