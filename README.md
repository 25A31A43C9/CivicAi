# CivicAI 🏛️🤖

> **"Explore Technology. Understand Society. Build a Better Future."**

**CivicAI** is an educational AI chatbot built for college technical events, hackathons, and classroom seminars on **Civic Technologies**. It allows students and organizers to explore how artificial intelligence, IoT sensors, and open data solve public, community, and municipal problems.

---

## 🌟 5 Core Civic Technology Areas

1. 🏛️ **Government & Public Services**: Digital identity, single sign-on, automated municipal grievance redressal, paperless welfare, open government data portals.
2. 🏙️ **Smart Cities & Urban Management**: Intelligent traffic management, adaptive signals, smart street lighting, digital twins for urban planning, and integrated transit tracking.
3. 🌱 **Environment & Sustainability**: IoT-enabled smart waste bins, hyper-local air quality sensor networks, acoustic leak detection, and urban heat island mapping.
4. 🚨 **Public Safety & Emergency Services**: Early warning disaster alert systems, emergency first-responder drones, crowdsourced CPR volunteer dispatch, and flood inundation modeling.
5. 👥 **Citizen Participation & Community**: Digital participatory budgeting, 311 pothole reporting, accessible civic tech for people with disabilities, and grassroots mutual aid networks.

---

## 🎲 Mystery Chit Feature

Designed specifically for technical speech competitions:
- Click the **🎲 Mystery Chit** button to randomly select from a curated list of **25+ Civic Technology topics**.
- Instantly presents:
  - **Topic Name**
  - **Short 2-sentence explanation**
  - **3–4 structured speaking points** formatted for a **2–3 minute student speech**.
- Options to click **"Write 2-Min Speech with AI"** or **"Project Blueprint"** to auto-generate sample speeches or project specifications directly in chat.

---

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 18+ (or 20+)
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### 2. Configure Environment Variables
Copy `.env.example` or create `.env.local`:
```bash
GEMINI_API_KEY="your_api_key_here"
```

### 3. Install & Run
```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📂 Project Structure

```
civic-ai/
├── app/
│   ├── page.tsx            # Next.js App Router root page
│   ├── layout.tsx          # HTML metadata & font definitions
│   ├── globals.css         # Global Tailwind styles
│   └── api/
│       └── chat/
│           └── route.ts    # Secure server-side Gemini 3.8 Flash route
│
├── src/
│   ├── App.tsx             # Main CivicAI application UI
│   ├── components/
│   │   ├── CategoryButtons.tsx  # 5 civic category starter buttons
│   │   ├── ChatInput.tsx        # Responsive input with Enter/Shift+Enter
│   │   ├── ChatMessage.tsx      # Markdown-rendered user & AI bubbles
│   │   └── MysteryChitModal.tsx # 2-3 minute speech chit picker dialog
│   ├── data/
│   │   └── topics.ts       # 25+ curated speech topics across 5 categories
│   └── types.ts            # TypeScript interfaces
│
├── server.ts               # Express server with Vite middleware + /api/chat
├── .env.local              # Local environment variables (server-only)
├── package.json            # Dependencies & build scripts
└── README.md               # Documentation
```

---

## 🛡️ Security & Model Architecture

- **Server-Side API Key**: The Google Gemini API key is never exposed to the client-side bundle. All inference calls go through the server endpoint (`/api/chat`).
- **Official SDK**: Built using `@google/genai` with `gemini-3.8-flash`.
- **System Instruction**: Explicitly tuned to explain concepts in simple English, provide concrete examples, support student project ideas, and generate natural 2–3 minute speeches while remaining neutral and avoiding invented statistics.
