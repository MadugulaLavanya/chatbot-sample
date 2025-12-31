# AI Chatbot (Gemini & Groq)

A premium, ChatGPT-inspired UI for interacting with Gemini and Llama models.

## 🚀 Getting Started

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

### 2. Install Dependencies
Open your terminal in the project directory and run:
```bash
npm install
```

### 3. Configure API Keys
Create a file named `.env` in the root directory (one has been created for you) and add your API keys:
```env
VITE_GOOGLE_API_KEY=your_gemini_key_here
VITE_GROQ_API_KEY=your_groq_key_here
```

### 4. Run the Development Server
Start the local server by running:
```bash
npm run dev
```
By default, the app will be available at [http://localhost:5173/](http://localhost:5173/).

## 🎨 Features
- **ChatGPT UI**: Dark mode, sidebar, and centered chat layout.
- **Multi-Model**: Switch between Gemini 1.5 Pro and Llama 3.3 70b.
- **Framer Motion**: Smooth animations for messages and UI transitions.
- **Lucide Icons**: Clean, modern iconography.

## 🛠️ Built With
- React
- Vite
- Framer Motion
- Lucide React
- Google Generative AI SDK
- Groq Cloud API
