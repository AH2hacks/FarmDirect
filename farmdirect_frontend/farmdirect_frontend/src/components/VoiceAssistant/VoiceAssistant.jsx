import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import {
    scoreIntent, extractEntities, detectSentiment,
    ConversationContext, preprocessText,
} from './nluEngine';
import KNOWLEDGE_BASE, { NAV_COMMANDS, SUGGESTED_QUESTIONS } from './knowledgeBase';
import './VoiceAssistant.css';

// Speech language codes
const SPEECH_LANG_MAP = {
    en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', ta: 'ta-IN', te: 'te-IN', pa: 'pa-IN',
};

// ────────────── ADVANCED AI ENGINE ──────────────
const conversationCtx = new ConversationContext(12);

function findBestAnswer(query) {
    const q = preprocessText(query);
    if (!q || q.length < 2) return null;

    // 1) Check navigation commands first
    for (const cmd of NAV_COMMANDS) {
        for (const pattern of cmd.patterns) {
            if (q.includes(pattern) || pattern.includes(q)) {
                return { type: 'navigate', route: cmd.route, label: cmd.label };
            }
        }
    }

    // 2) Extract entities & sentiment
    const entities = extractEntities(query);
    const sentiment = detectSentiment(query);

    // 3) Score every knowledge base entry
    let bestMatch = null;
    let bestScore = 0;
    const scored = [];

    for (const entry of KNOWLEDGE_BASE) {
        const score = scoreIntent(query, entry.keywords);
        scored.push({ entry, score });
        if (score > bestScore) {
            bestScore = score;
            bestMatch = entry;
        }
    }

    // 4) Check for follow-up questions — use context
    if (bestScore < 8 && conversationCtx.isFollowUp(query) && conversationCtx.lastIntent) {
        const lastEntry = KNOWLEDGE_BASE.find(e => e.intent === conversationCtx.lastIntent);
        if (lastEntry) {
            bestMatch = lastEntry;
            bestScore = 10;
        }
    }

    // 5) Build response
    if (bestScore >= 5 && bestMatch) {
        conversationCtx.addTurn('user', query, bestMatch.intent, entities);
        let responseText = bestMatch.answer;

        // Personalize with entity info
        if (entities.crops.length > 0 && !responseText.includes(entities.crops[0])) {
            responseText += `\n\n💡 I noticed you mentioned **${entities.crops[0]}**. Want specific info about ${entities.crops[0]} farming?`;
        }
        if (entities.regions.length > 0 && !responseText.includes(entities.regions[0])) {
            responseText += `\n\n📍 For **${entities.regions[0]}** region, local conditions may vary. Check Market Insights for region-specific data!`;
        }

        // Sentiment-aware prefix
        if (sentiment === 'negative' && bestMatch.category !== 'social') {
            responseText = "I understand your concern. Let me help! 💚\n\n" + responseText;
        }

        // Add contextual follow-up suggestions
        const relatedTopics = KNOWLEDGE_BASE
            .filter(e => e.category === bestMatch.category && e.intent !== bestMatch.intent)
            .slice(0, 2);
        if (relatedTopics.length > 0) {
            responseText += '\n\n💬 **Related topics:** ' + relatedTopics.map(t => `"${t.keywords[0]}"`).join(', ');
        }

        conversationCtx.addTurn('assistant', responseText);
        return { type: 'answer', text: responseText };
    }

    // 6) Intelligent fallback with helpful suggestions
    conversationCtx.addTurn('user', query, null, entities);

    let fallbackText = `I'm not sure I fully understood "${query}", but I'm always learning! 🤖\n\nHere's what I can help with:\n\n`;
    fallbackText += '🌾 **Farming** — Crop guides, organic farming, pest control, irrigation\n';
    fallbackText += '💰 **Market** — AI pricing, demand forecast, MSP rates\n';
    fallbackText += '📦 **Platform** — Products, orders, cart, payments, logistics\n';
    fallbackText += '🏛️ **Schemes** — PM-KISAN, PMFBY, KCC, and 30+ more\n';
    fallbackText += '🌍 **Export** — International trade guidance\n';
    fallbackText += '🔧 **Troubleshooting** — Technical help\n\n';
    fallbackText += '💡 Try asking:\n• "How do I add a product?"\n• "Wheat farming guide"\n• "Government schemes for farmers"\n• "Best irrigation practices"';

    if (entities.crops.length > 0) {
        fallbackText = `I see you're asking about **${entities.crops[0]}**! Try asking:\n• "${entities.crops[0]} farming guide"\n• "Best price for ${entities.crops[0]}"\n• "How to grow ${entities.crops[0]}"`;
    }

    conversationCtx.addTurn('assistant', fallbackText);
    return { type: 'fallback', text: fallbackText };
}


// ────────────── COMPONENT ──────────────
export default function VoiceAssistant() {
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('chat');
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [listening, setListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [voiceFeedback, setVoiceFeedback] = useState('');
    const [supported, setSupported] = useState(true);

    const recognitionRef = useRef(null);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const handleSubmitRef = useRef(null);
    const navigate = useNavigate();
    const { language } = useLanguage();

    // Initialize welcome message
    useEffect(() => {
        const hour = new Date().getHours();
        const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
        setMessages([{
            role: 'assistant',
            text: `${greeting}! 👋 I'm your **FarmDirect AI Assistant** — powered by advanced natural language understanding.\n\nI can answer questions about:\n• 🌾 Farming, crops, soil, irrigation, pest control\n• 💰 Market prices, AI forecasting, MSP rates\n• 📦 Products, orders, payments, logistics\n• 🏛️ 32+ Government schemes\n• 🌍 Export guidance & much more!\n\nJust ask me anything in plain English — I understand natural language! 🤖`,
            timestamp: new Date()
        }]);
    }, []);

    // Auto-scroll chat
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isTyping]);

    // Core submit handler
    const processQuery = useCallback((query) => {
        if (!query || query.trim().length === 0) return;
        const trimmed = query.trim();

        setMessages(prev => [...prev, { role: 'user', text: trimmed, timestamp: new Date() }]);
        setInputText('');
        setIsTyping(true);
        setTranscript('');

        // Typing delay proportional to answer length (feels realistic)
        const delay = 600 + Math.random() * 800;
        setTimeout(() => {
            const result = findBestAnswer(trimmed);

            if (result && result.type === 'navigate') {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    text: `✅ Navigating to **${result.label}**...`,
                    timestamp: new Date()
                }]);
                setIsTyping(false);
                speakText(`Navigating to ${result.label}`);
                setTimeout(() => {
                    navigate(result.route);
                    setIsOpen(false);
                }, 1200);
            } else if (result) {
                setMessages(prev => [...prev, {
                    role: 'assistant',
                    text: result.text,
                    timestamp: new Date()
                }]);
                setIsTyping(false);
            }
        }, delay);
    }, [navigate]);

    useEffect(() => {
        handleSubmitRef.current = processQuery;
    }, [processQuery]);

    // Speech synthesis
    const speakText = useCallback((text) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const clean = text.replace(/[*#_\n]/g, ' ').replace(/\s+/g, ' ').substring(0, 200);
            const utterance = new SpeechSynthesisUtterance(clean);
            utterance.lang = SPEECH_LANG_MAP[language] || 'en-IN';
            utterance.rate = 1;
            utterance.pitch = 1;
            window.speechSynthesis.speak(utterance);
        }
    }, [language]);

    // Speech recognition setup
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) { setSupported(false); return; }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 3;

        recognition.onresult = (event) => {
            let interim = '', finalResult = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const r = event.results[i][0].transcript;
                if (event.results[i].isFinal) finalResult += r;
                else interim += r;
            }
            setTranscript(finalResult || interim);
            if (finalResult && handleSubmitRef.current) {
                handleSubmitRef.current(finalResult.trim());
            }
        };

        recognition.onerror = (event) => {
            if (event.error === 'not-allowed') setVoiceFeedback('⚠️ Microphone access denied. Enable in browser settings.');
            else if (event.error === 'no-speech') setVoiceFeedback('🔇 No speech detected. Try again.');
            else setVoiceFeedback('❌ Error: ' + event.error);
            setListening(false);
        };

        recognition.onend = () => setListening(false);
        recognitionRef.current = recognition;
    }, []);

    useEffect(() => {
        if (recognitionRef.current) recognitionRef.current.lang = SPEECH_LANG_MAP[language] || 'en-IN';
    }, [language]);

    const toggleListening = useCallback(() => {
        if (!supported) { setVoiceFeedback('Voice recognition not supported'); return; }
        if (listening) { recognitionRef.current?.stop(); setListening(false); }
        else {
            setTranscript(''); setVoiceFeedback('');
            try { recognitionRef.current?.start(); setListening(true); }
            catch { setVoiceFeedback('❌ Could not start voice recognition'); }
        }
    }, [supported, listening]);

    const togglePanel = useCallback(() => {
        if (isOpen) {
            if (listening) { recognitionRef.current?.stop(); setListening(false); }
            setIsOpen(false);
        } else {
            setIsOpen(true);
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [isOpen, listening]);

    const handleTextSubmit = useCallback(() => {
        if (inputText.trim()) processQuery(inputText.trim());
    }, [inputText, processQuery]);

    const handleKeyDown = useCallback((e) => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleTextSubmit(); }
    }, [handleTextSubmit]);

    const formatMessage = useCallback((text) => {
        if (!text) return '';
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br/>')
            .replace(/• /g, '&bull; ');
    }, []);

    return (
        <>
            {/* Floating Action Button */}
            <div
                className={`assistant-fab ${isOpen ? 'open' : ''} ${listening ? 'listening' : ''}`}
                onClick={togglePanel}
                title="FarmDirect AI Assistant"
                id="ai-assistant-fab"
            >
                <span className="fab-icon">{isOpen ? '✕' : '💬'}</span>
            </div>

            {/* Assistant Panel */}
            {isOpen && (
                <div className="assistant-panel" id="ai-assistant-panel">
                    {/* Header */}
                    <div className="assistant-header">
                        <div className="assistant-header-info">
                            <div className="assistant-avatar">🤖</div>
                            <div>
                                <h3>FarmDirect AI</h3>
                                <span className="assistant-status">● Online — NLU Engine Active</span>
                            </div>
                        </div>
                        <div className="assistant-header-actions">
                            <button
                                className="header-btn"
                                onClick={() => setActiveTab(prev => prev === 'chat' ? 'voice' : 'chat')}
                                title={activeTab === 'chat' ? 'Switch to Voice' : 'Switch to Chat'}
                            >
                                {activeTab === 'chat' ? '🎤' : '💬'}
                            </button>
                            <button className="header-btn close-btn" onClick={togglePanel}>✕</button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="assistant-tabs">
                        <button className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}>
                            💬 Chat
                        </button>
                        <button className={`tab-btn ${activeTab === 'voice' ? 'active' : ''}`} onClick={() => setActiveTab('voice')}>
                            🎤 Voice
                        </button>
                    </div>

                    {/* ─── Chat Mode ─── */}
                    {activeTab === 'chat' && (
                        <>
                            <div className="assistant-messages">
                                {messages.map((msg, i) => (
                                    <div key={i} className={`message ${msg.role}`}>
                                        {msg.role === 'assistant' && <div className="msg-avatar">🤖</div>}
                                        <div className={`msg-bubble ${msg.role}`}>
                                            <div
                                                className="msg-content"
                                                dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }}
                                            />
                                            <span className="msg-time">
                                                {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                    </div>
                                ))}

                                {isTyping && (
                                    <div className="message assistant">
                                        <div className="msg-avatar">🤖</div>
                                        <div className="msg-bubble assistant typing-bubble">
                                            <div className="typing-dots">
                                                <span></span><span></span><span></span>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div ref={messagesEndRef} />
                            </div>

                            {/* Suggested Questions */}
                            {messages.length <= 2 && (
                                <div className="suggested-questions">
                                    {SUGGESTED_QUESTIONS.map((q, i) => (
                                        <button key={i} className="suggest-chip" onClick={() => processQuery(q.text)}>
                                            {q.emoji} {q.text}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Input Area */}
                            <div className="assistant-input-area">
                                <input
                                    ref={inputRef}
                                    type="text"
                                    className="assistant-input"
                                    placeholder="Ask me anything — farming, prices, schemes..."
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    disabled={isTyping}
                                    id="ai-chat-input"
                                />
                                <button
                                    className="send-btn"
                                    onClick={handleTextSubmit}
                                    disabled={!inputText.trim() || isTyping}
                                    id="ai-send-btn"
                                >
                                    ➤
                                </button>
                            </div>
                        </>
                    )}

                    {/* ─── Voice Mode ─── */}
                    {activeTab === 'voice' && (
                        <div className="voice-mode">
                            <div className={`voice-indicator ${listening ? 'active' : ''}`}>
                                <div className="pulse-ring"></div>
                                <div className="pulse-ring delay-1"></div>
                                <div className="pulse-ring delay-2"></div>
                                <button
                                    className={`voice-mic-btn ${listening ? 'recording' : ''}`}
                                    onClick={toggleListening}
                                    id="voice-mic-btn"
                                >
                                    {listening ? '⏹️' : '🎤'}
                                </button>
                            </div>

                            <p className="voice-status-text">
                                {listening ? '🔴 Listening...' : 'Tap the mic to speak'}
                            </p>

                            {transcript && (
                                <div className="voice-transcript-box">
                                    <span className="transcript-label">You said:</span>
                                    <p className="transcript-text">"{transcript}"</p>
                                </div>
                            )}

                            {voiceFeedback && (
                                <div className="voice-feedback-box">
                                    <p>{voiceFeedback}</p>
                                </div>
                            )}

                            {messages.length > 1 && (
                                <div className="voice-last-response">
                                    <div className="msg-avatar small">🤖</div>
                                    <div
                                        className="voice-response-text"
                                        dangerouslySetInnerHTML={{
                                            __html: formatMessage(messages[messages.length - 1].text)
                                        }}
                                    />
                                </div>
                            )}

                            <div className="voice-quick-actions">
                                <p className="quick-title">Quick Commands</p>
                                <div className="quick-chips">
                                    {['Dashboard', 'Products', 'Market Insights', 'Payments', 'Tutorials', 'Schemes'].map((cmd) => (
                                        <button key={cmd} className="quick-chip" onClick={() => processQuery(cmd)}>
                                            {cmd}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </>
    );
}
