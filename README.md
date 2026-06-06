# ✨ Lumina AI — A Modern AI Conversational Platform

<div align="center">

Lumina AI
Google Gemini
JavaScript
MIT License

### An elegant, production-inspired AI chatbot built with modern web technologies.

A premium conversational interface featuring intelligent AI interactions, refined glassmorphic design, persistent chat history, syntax-highlighted code rendering, and a seamless user experience.

Live Demo • Documentation • Report Issues • Request Features

</div>

---

## 📖 Overview

Lumina AI is a sophisticated browser-based conversational assistant designed to combine the power of modern artificial intelligence with a refined and immersive user interface.

Built entirely with HTML5, CSS3, and Vanilla JavaScript, the project demonstrates how a lightweight frontend application can deliver a rich AI experience without relying on heavy frameworks.

The application integrates with Google Gemini 2.0 Flash, enabling users to engage in intelligent conversations, generate code, brainstorm ideas, solve technical problems, and explore complex concepts through a clean and intuitive interface.

Its architecture emphasizes simplicity, maintainability, responsiveness, and modern design principles, making it an excellent foundation for both educational and production-oriented AI applications.

---

# ✨ Key Features

### 🤖 Advanced AI Integration
- Powered by Google Gemini 2.0 Flash
- Context-aware conversational responses
- Fast and intelligent text generation

### 💬 Persistent Conversation Management
- Multiple independent chat sessions
- Automatic local storage persistence
- Create, switch, and delete conversations

### 💻 Rich Code Experience
- Syntax highlighting with Highlight.js
- Support for numerous programming languages
- One-click code copying

### 📝 Markdown Rendering
Supports:

- Headings
- Bold & Italics
- Lists
- Blockquotes
- Tables
- Inline Code
- Multi-line Code Blocks
- Hyperlinks

### 🎨 Premium User Interface
- Modern glassmorphism aesthetics
- Smooth transitions and animations
- Responsive layouts for all devices
- Elegant gradient accents
- Carefully designed typography

### ⚡ Productivity Features
- Keyboard shortcuts
- Instant message copying
- Suggestion chips
- Toast notifications
- Auto-resizing text input
- Cancel response generation

### 🔒 Privacy First
- API keys stored locally
- No external database required
- No server-side storage
- Fully client-side architecture

---

# 🛠 Technology Stack

| Technology | Purpose |
|------------|----------|
| HTML5 | Semantic structure |
| CSS3 | Glassmorphism, animations, responsive design |
| Vanilla JavaScript (ES6+) | Application logic and state management |
| Google Gemini API | AI response generation |
| Highlight.js | Syntax highlighting |
| Google Fonts | Premium typography |
| LocalStorage | Conversation persistence |

---

# 📂 Project Structure

text Lumina-AI/ │ ├── index.html ├── style.css ├── script.js ├── config.js ├── README.md │ └── assets/     ├── logo.svg     ├── favicon.png     └── screenshots/ 

---

# 🚀 Getting Started

## 1. Clone the Repository

bash git clone https://github.com/YOUR_USERNAME/lumina-ai.git cd lumina-ai 

---

## 2. Obtain a Gemini API Key

1. Visit:

https://aistudio.google.com/app/apikey

2. Sign in with your Google account.

3. Generate a new API key.

4. Copy the generated key.

---

## 3. Configure the Application

### Option A (Recommended)

Launch the application and open the Settings panel.

Paste your API key and save it securely within your browser.

### Option B

Edit config.js:

javascript const CONFIG = {     API_KEY: "YOUR_API_KEY_HERE" }; 

---

## 4. Run Locally

Simply open:

text index.html 

or use a local development server:

bash npx serve .  # or  python3 -m http.server 3000 

Then visit:

text http://localhost:3000 

---

# 🌐 Deployment

## GitHub Pages

bash git init git add . git commit -m "Initial release" git branch -M main git remote add origin https://github.com/YOUR_USERNAME/lumina-ai.git git push -u origin main 

Enable GitHub Pages:

Repository → Settings → Pages → Deploy from Branch → main

---

## Netlify

- Drag and drop the project folder

or

- Connect your GitHub repository

No build process is required.

---

## Vercel

bash npm install -g vercel vercel 

Vercel automatically detects the project as a static website.

---

# ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|---------|
| Enter | Send Message |
| Shift + Enter | New Line |
| Ctrl / ⌘ + K | New Chat |
| Ctrl / ⌘ + B | Toggle Sidebar |
| Escape | Close Dialog |

---

# 🔮 Planned Enhancements

- Image understanding (Gemini Vision)
- Voice interaction
- PDF and Markdown export
- Real-time streaming responses
- AI personas
- Conversation search
- Pinned messages
- Progressive Web App support
- Serverless API proxy
- Multi-theme support

---

# 🏗 Design Philosophy

Lumina AI was created with the belief that artificial intelligence interfaces should be both powerful and elegant. Rather than overwhelming users with complexity, the application focuses on clarity, responsiveness, and thoughtful interaction design.

The project serves as both a practical AI assistant and a demonstration of modern frontend engineering practices, showcasing API integration, state management, responsive layouts, and premium user experience design.

---

# 📜 License

This project is distributed under the MIT License.

You are free to use, modify, and distribute the software in accordance with the terms of the license.

---

<div align="center">

## Built with ❤️ by Siddhesh Sudhir Deshmukh

If you found this project useful, consider giving it a ⭐ on GitHub.

"Design is intelligence made visible. Artificial intelligence should feel the same."

</div
