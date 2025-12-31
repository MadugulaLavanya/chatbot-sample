import React, { useState, useRef, useEffect } from 'react';
import { Plus, Send, User, Bot, ChevronDown, Brain, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenerativeAI } from "@google/generative-ai";

// Model Configurations
const MODELS = [
  { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70b', provider: 'groq', icon: <Cpu size={16} />, color: '#f59e0b' },
];

const App = () => {
  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState(MODELS[0]);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `Hello! I am ${MODELS[0].name}. How can I assist you today?` }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModelMenuOpen, setIsModelMenuOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await callModelAPI(selectedModel, [...messages, userMessage]);
      setMessages(prev => [...prev, { role: 'assistant', content: result }]);
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `⚠️ API Error: ${error.message}\n\nPlease check the browser console for more details.`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const callModelAPI = async (model, chatHistory) => {
    const envKey = `VITE_${model.provider.toUpperCase()}_API_KEY`;
    const rawKey = import.meta.env[envKey];
    const apiKey = rawKey ? rawKey.trim() : null;

    console.log(`[Chat] Calling ${model.name} (${model.provider})`);

    // Demo Mode Logic
    if (!apiKey || apiKey.includes('your_')) {
      console.warn(`[Chat] No API key found for ${model.provider} (Key: ${envKey})`);
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(`(Demo Mode: ${model.name})\n\nAPI key not detected. Please add a valid key for ${model.provider} to your .env file and restart the server.`);
        }, 1500);
      });
    }

    switch (model.provider) {
      case 'google': {
        const genAI = new GoogleGenerativeAI(apiKey);
        const geminiModel = genAI.getGenerativeModel({ model: model.id });
        const lastMsg = chatHistory[chatHistory.length - 1].content;
        const history = chatHistory.slice(0, -1).map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }],
        }));

        const chat = geminiModel.startChat({ history });
        const result = await chat.sendMessage(lastMsg);
        return result.response.text();
      }

      case 'groq': {
        // Groq uses OpenAI-compatible format
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: model.id,
            messages: chatHistory.map(m => ({ role: m.role, content: m.content })),
          })
        });
        const data = await response.json();
        if (data.error) throw new Error(data.error.message);
        return data.choices[0].message.content;
      }

      default:
        throw new Error('Unsupported provider');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const selectModel = (model) => {
    setSelectedModel(model);
    setIsModelMenuOpen(false);
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <button className="new-chat-btn" onClick={() => setMessages([{ role: 'assistant', content: `Hello! I am ${selectedModel.name}. How can I assist you today?` }])}>
          <Plus size={16} />
          New Chat
        </button>
        <div className="history-list">
          <div className="history-item">Yesterday's Analysis</div>
          <div className="history-item">Quantum Physics Query</div>
          <div className="history-item">Creative Writing Project</div>
          <div className="history-item">Model Comparison Test</div>
        </div>
        <div style={{ marginTop: 'auto', padding: '10px', fontSize: '10px', color: '#555', borderTop: '1px solid #222' }}>
          MULTI-LLM CORE v2.0
        </div>
      </aside>

      {/* Main Chat */}
      <main className="main-chat">
        <header className="chat-header">
          <div className="model-selector-wrapper">
            <button className="model-selector-btn" onClick={() => setIsModelMenuOpen(!isModelMenuOpen)}>
              <span className="current-model-name">ChatGPT <span className="model-badge" style={{ background: selectedModel.color }}>{selectedModel.name}</span></span>
              <ChevronDown size={14} className={isModelMenuOpen ? 'rotate-180' : ''} />
            </button>

            <AnimatePresence>
              {isModelMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="model-dropdown"
                >
                  {MODELS.map(m => (
                    <div
                      key={m.id}
                      className={`model-option ${selectedModel.id === m.id ? 'active' : ''}`}
                      onClick={() => selectModel(m)}
                    >
                      <div className="model-option-icon" style={{ color: m.color }}>{m.icon}</div>
                      <div className="model-option-info">
                        <div className="model-option-name">{m.name}</div>
                        <div className="model-option-provider">{m.provider}</div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        <div className="messages-container">
          <AnimatePresence>
            {messages.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="message-wrapper"
              >
                <div className="message-content">
                  <div className={`avatar ${msg.role === 'user' ? 'user-avatar' : 'bot-avatar'}`} style={{ backgroundColor: msg.role === 'assistant' ? selectedModel.color : '' }}>
                    {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                  </div>
                  <div className="message-text">
                    {msg.content}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isLoading && (
            <div className="message-wrapper">
              <div className="message-content">
                <div className="avatar bot-avatar" style={{ backgroundColor: selectedModel.color }}>
                  <Bot size={18} />
                </div>
                <div className="message-text">
                  <div className="typing-dots">
                    <span>.</span><span>.</span><span>.</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-container">
          <div className="input-box-wrapper">
            <textarea
              className="text-input"
              placeholder={`Message ${selectedModel.name}...`}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              className="send-btn"
              style={{ backgroundColor: input.trim() ? selectedModel.color : '' }}
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
            >
              <Send size={16} />
            </button>
          </div>
          <div className="footer-note">
            {selectedModel.name} can make mistakes. Consider checking important information.
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
