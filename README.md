# ✨ Lumina AI — Gemini-Powered Chatbot
 
<div align="center">
![Lumina AI Banner](https://img.shields.io/badge/Lumina%20AI-v1.0.0-6366f1?style=for-the-badge&logoColor=white)
![Gemini](https://img.shields.io/badge/Google%20Gemini-2.0%20Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Vanilla JS](https://img.shields.io/badge/Vanilla%20JS-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)
 
**A production-quality AI chatbot with a premium dark UI, built with HTML, CSS, and Vanilla JavaScript.**
 
[Live Demo](#deployment) · [Report Bug](https://github.com/YOUR_USERNAME/lumina-ai/issues) · [Request Feature](https://github.com/YOUR_USERNAME/lumina-ai/issues)
 
</div>
---
 
## 🖼️ Screenshots
 
> _Add your screenshots here after running the project._
 
| Welcome Screen | Chat in Action | Settings Modal |
|:---:|:---:|:---:|
| `screenshot-welcome.png` | `screenshot-chat.png` | `screenshot-settings.png` |
 
---
 
## 🚀 Features
 
- **🤖 Gemini 2.0 Flash Integration** — Powered by Google's latest and fastest AI model
- **💬 Full Chat History** — All conversations saved in `localStorage`, grouped by date
- **📝 Markdown Rendering** — Headings, bold, italic, lists, tables, blockquotes, links
- **💻 Syntax Highlighted Code Blocks** — 12+ languages via Highlight.js with copy button
- **📋 Copy AI Response** — One-click copy for any AI message
- **🔄 Multi-Session Chats** — Create, switch, rename, and delete conversations
- **⛔ Stop Generation** — Cancel AI response mid-stream
- **⌨️ Keyboard Shortcuts** — `Enter` to send, `Shift+Enter` for newline, `Ctrl+K` new chat, `Ctrl+B` sidebar
- **📱 Fully Responsive** — Mobile, tablet, and desktop layouts
- **🔒 API Key Management** — Stored securely in browser `localStorage` only
- **🌑 Premium Dark Theme** — Glassmorphism, gradient accents, smooth animations
- **✨ Suggestion Chips** — Quick-start prompts on the welcome screen
- **🔔 Toast Notifications** — Visual feedback for actions and errors
- **♿ Accessible** — ARIA labels, semantic HTML, keyboard navigable
---
 
## 🛠️ Tech Stack
 
| Technology | Usage |
|---|---|
| **HTML5** | Semantic structure, ARIA accessibility |
| **CSS3** | Custom properties, glassmorphism, CSS animations |
| **Vanilla JS (ES6+)** | All logic, API calls, state management |
| **Google Gemini API** | AI response generation |
| **Highlight.js** | Syntax highlighting for code blocks |
| **Google Fonts** | Syne (display) + DM Sans (body) |
| **localStorage** | Chat history & API key persistence |
 
---
 
## 📁 Project Structure
 
```
AI-Chatbot/
├── index.html          # Main HTML — app shell & all markup
├── style.css           # All styles — themes, animations, components
├── script.js           # All logic — state, API, rendering, events
├── config.js           # API key & app configuration
├── README.md           # This file
└── assets/
    ├── logo.svg        # App logo (animated gradient star)
    ├── send.svg        # Send button icon
    └── favicon.png     # Browser tab icon
```
 
---
 
## ⚡ Quick Start
 
### 1. Clone the repository
 
```bash
git clone https://github.com/YOUR_USERNAME/lumina-ai.git
cd lumina-ai
```
 
### 2. Get a Gemini API Key
 
1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy your key
### 3. Add your API key
 
**Option A — Via the UI (recommended):**
Open `index.html` in a browser, click **Settings** in the sidebar, paste your key, and save.
 
**Option B — Via `config.js`:**
```js
// config.js
const CONFIG = {
  API_KEY: "YOUR_ACTUAL_API_KEY_HERE",
  // ...
};
```
 
### 4. Run the app
 
Simply open `index.html` in your browser — no build step required!
 
```bash
# Or use a local server (recommended to avoid CORS issues):
npx serve .
# or
python3 -m http.server 3000
```
 
Then visit `http://localhost:3000`.
 
---
 
## 🌐 Deployment
 
### GitHub Pages
 
```bash
# 1. Push to GitHub (see Git Commands below)
# 2. Go to your repo → Settings → Pages
# 3. Source: Deploy from a branch → main → / (root)
# 4. Your site: https://YOUR_USERNAME.github.io/lumina-ai
```
 
### Netlify
 
```bash
# Option A: Drag & drop the project folder at netlify.com/drop
# Option B: Connect your GitHub repo in the Netlify dashboard
# Build command: (none needed — static site)
# Publish directory: . (root)
```
 
### Vercel
 
```bash
npm i -g vercel
vercel
# Follow prompts — Vercel auto-detects static sites
```
 
> **⚠️ Security note:** Before deploying, make sure your API key is not hardcoded in `config.js`. Use the Settings modal to enter it at runtime, or use environment variables / a serverless proxy for production.
 
---
 
## 🖥️ Git Commands
 
```bash
git init
git add .
git commit -m "feat: initial commit — Lumina AI chatbot"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/lumina-ai.git
git push -u origin main
```
 
---
 
## ⌨️ Keyboard Shortcuts
 
| Shortcut | Action |
|---|---|
| `Enter` | Send message |
| `Shift + Enter` | Insert new line |
| `Ctrl / ⌘ + K` | New conversation |
| `Ctrl / ⌘ + B` | Toggle sidebar |
| `Escape` | Close modal |
 
---
 
## 🔮 Future Improvements
 
- [ ] Image input support (Gemini Vision)
- [ ] Export conversations as PDF / Markdown
- [ ] Custom AI personas / system prompts per chat
- [ ] Voice input with Web Speech API
- [ ] Serverless API proxy (hide key from frontend)
- [ ] PWA support (offline, installable)
- [ ] Dark / light theme toggle
- [ ] Search through chat history
- [ ] Pinned / starred messages
- [ ] Streaming token output (real-time word-by-word)
---
 
## 📄 License
 
Distributed under the MIT License. See `LICENSE` for more information.
 
---
 
## 🙏 Acknowledgements
 
- [Google Gemini API](https://ai.google.dev/) — AI model
- [Highlight.js](https://highlightjs.org/) — Syntax highlighting
- [Google Fonts](https://fonts.google.com/) — Syne & DM Sans typography
- Inspired by [ChatGPT](https://chat.openai.com), [Claude](https://claude.ai), and [Perplexity](https://perplexity.ai)
---
 
<div align="center">
Built with ❤️ by [Your Name](https://github.com/YOUR_USERNAME)
 
⭐ Star this repo if you found it helpful!
 
</div>
