import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import './VoiceAssistant.css';

// ────────────── KNOWLEDGE BASE ──────────────
const KNOWLEDGE_BASE = [
    // About FarmDirect
    {
        keywords: ['what is farmdirect', 'about farmdirect', 'tell me about', 'what does farmdirect do', 'what is this platform', 'what is this website', 'about this platform'],
        answer: 'FarmDirect is an AI-powered agricultural marketplace that connects farmers directly with buyers — eliminating middlemen. We provide real-time market insights, AI demand forecasting, logistics support, digital payments, and multilingual support in 6+ Indian languages. Our mission is to ensure farmers get fair prices for their produce.'
    },

    {
        keywords: ['who created', 'who made', 'who built', 'developer', 'team behind'],
        answer: 'FarmDirect was developed as an innovative agricultural technology platform to bridge the gap between farmers and buyers using artificial intelligence and modern web technologies.'
    },

    // Registration & Accounts
    {
        keywords: ['how to register', 'how to sign up', 'create account', 'registration', 'sign up', 'join farmdirect'],
        answer: 'To register on FarmDirect:\n\n🌾 **As a Farmer:** Click "Register as Farmer" on the homepage → Fill in your name, phone, email, location, farm size, and password → Submit to create your account.\n\n🛒 **As a Buyer:** Click "Register as Buyer" → Enter company details, contact info, business type, and password → Start purchasing directly from farmers.\n\nRegistration is completely FREE!'
    },

    {
        keywords: ['farmer register', 'register as farmer', 'farmer account', 'farmer sign up'],
        answer: 'To register as a farmer:\n1. Go to the homepage and click "Register as Farmer"\n2. Fill in your full name, phone number, and email\n3. Add your farm location and farm size\n4. Set a strong password\n5. Click "Create Farmer Account"\n\n✅ You\'ll get FREE access to AI pricing tools, market insights, logistics support, and direct buyer connections!'
    },

    {
        keywords: ['buyer register', 'register as buyer', 'buyer account', 'buyer sign up', 'how to buy'],
        answer: 'To register as a buyer:\n1. Click "Register as Buyer" on the homepage\n2. Enter your company name and contact person\n3. Select your business type (Wholesaler, Retailer, Exporter, or Direct Consumer)\n4. Add your email, phone, and password\n5. Click "Create Buyer Account"\n\n✅ You\'ll get access to fresh produce listings, direct farmer connections, and competitive prices!'
    },

    // Login
    {
        keywords: ['how to login', 'login', 'sign in', 'cant login', 'login problem', 'forgot password'],
        answer: 'To login to FarmDirect:\n1. Click "Login" on the homepage or navbar\n2. Enter your registered email and password\n3. Click "Login" to access your dashboard\n\n🔐 You can also sign in with Google for quick access.\n\n**Forgot your password?** Click "Forgot password?" on the login page to reset it via email.'
    },

    // Dashboard
    {
        keywords: ['dashboard', 'my dashboard', 'farmer dashboard', 'what can i do on dashboard'],
        answer: 'Your **Farmer Dashboard** is your command center! Here you can:\n\n📊 **Overview:** See total sales, active listings, pending orders, and your rating\n📦 **My Products:** Add, edit, or delete your product listings\n📈 **Market Insights:** Get AI-powered price suggestions and demand forecasts\n🚛 **Logistics:** Request pickups and track deliveries\n📚 **Tutorials:** Watch farming technique videos\n🏛️ **Govt Schemes:** Explore government subsidies and programs\n💳 **Payments:** Track earnings and manage payment methods\n🌍 **Export Guidance:** Get AI analysis for export opportunities'
    },

    {
        keywords: ['buyer dashboard', 'consumer dashboard', 'shopping'],
        answer: 'The **Buyer Dashboard** lets you:\n\n🛒 **Marketplace:** Browse and search fresh produce from verified farmers\n📦 **My Orders:** Track your order history and status\n🛒 **Cart:** Add items to cart and place orders\n🔍 **Search & Filter:** Find specific products by name, category, or price\n\nYou can sort products by newest, price low-to-high, or price high-to-low.'
    },

    // Products
    {
        keywords: ['how to add product', 'add product', 'list product', 'sell product', 'add item', 'how to sell'],
        answer: 'To add a product on FarmDirect:\n1. Go to your Dashboard → "My Products"\n2. Click "Add Product"\n3. Fill in the product details:\n   • Product name and emoji icon\n   • Category (Vegetables, Fruits, Grains, Dairy, Spices, Pulses, etc.)\n   • Price per unit (₹)\n   • Available quantity and unit\n   • Description\n   • Mark as Organic if applicable\n4. Click "Save" to publish your listing\n\n💡 Tip: Our AI can help suggest optimal pricing based on market data!'
    },

    {
        keywords: ['edit product', 'update product', 'change price', 'modify listing'],
        answer: 'To edit a product:\n1. Go to Dashboard → "My Products"\n2. Find the product you want to edit\n3. Click the "Edit" button (✏️)\n4. Update any details — name, price, quantity, description\n5. Click "Update Product" to save changes\n\nYou can also delete a product by clicking the "Delete" button.'
    },

    // Market Insights & AI
    {
        keywords: ['market insights', 'market price', 'price analysis', 'ai price', 'price suggestion', 'what price should i sell', 'crop price'],
        answer: 'Our **AI Market Insights** feature provides:\n\n📊 **Real-time Prices:** Current market rates for your crops\n🤖 **AI Price Suggestion:** Recommended selling price based on market trends, demand, and location\n📈 **Demand Forecast:** 7-day demand prediction — know when demand will rise\n🌤️ **Weather Info:** Live weather data with farming advisories\n\nTo use it: Go to Market Insights → Select your crop → Get instant AI analysis!\n\nThe AI considers historical data, regional demand, seasonality, and competitor pricing.'
    },

    {
        keywords: ['demand forecast', 'forecast', 'future demand', 'when to sell'],
        answer: 'The **AI Demand Forecast** predicts future market demand for your crops:\n\n📈 **Rising Demand:** Prices likely to increase — consider holding stock\n📉 **Declining Demand:** Sell soon before prices drop\n📊 **Stable:** Market is balanced — sell at current prices\n\nOur forecast uses machine learning trained on historical pricing, seasonal patterns, and regional data. Check it daily for best results!'
    },

    // Logistics
    {
        keywords: ['logistics', 'delivery', 'transport', 'shipping', 'pickup', 'how to ship', 'track delivery', 'track order'],
        answer: 'FarmDirect\'s **Logistics & Delivery** system helps you:\n\n🚛 **Request Pickup:** Specify your product, pickup location, and preferred date\n🏢 **Choose Transport:** Select from verified transport providers with cost estimates\n📍 **Track Shipments:** Real-time tracking from farm to buyer\n💰 **Cost Estimates:** Get route-based cost and ETA before confirming\n\nTo request pickup: Go to Logistics → Fill in the pickup form → Select a provider → Confirm!'
    },

    // Payments
    {
        keywords: ['payment', 'how to get paid', 'earnings', 'money', 'upi', 'bank transfer', 'withdraw', 'payment method'],
        answer: 'FarmDirect supports **secure digital payments:**\n\n💳 **UPI Payment:** Pay or receive via UPI ID or QR code\n🏦 **Bank Transfer:** Direct NEFT/RTGS bank account transfers\n📊 **Payment Summary:** Track your earnings, completion rate, and payment history\n\n**To withdraw earnings:**\n1. Go to Payments → Choose UPI or Bank Transfer\n2. Enter your UPI ID or bank account details\n3. Click Withdraw\n\nAll transactions are secure and transparent. Farmers receive payments directly after successful delivery!'
    },

    // Tutorials
    {
        keywords: ['tutorials', 'how to learn', 'video', 'farming techniques', 'learning', 'organic farming tutorial'],
        answer: 'Our **Tutorials** section offers video guides on:\n\n🌱 **Farming Techniques:** Modern cultivation methods, crop rotation, water management\n🌿 **Organic Farming:** Chemical-free practices, composting, natural pest control\n💼 **Business & Exports:** Pricing strategies, market analysis, export procedures\n📱 **Platform Guide:** How to use FarmDirect features effectively\n\nFilter by category (Farming, Organic, Business, Platform) and difficulty level (Beginner, Intermediate, Advanced). Click "Watch Now" to start learning!'
    },

    // Government Schemes
    {
        keywords: ['government scheme', 'scheme', 'subsidy', 'pm kisan', 'crop insurance', 'government help', 'sarkari yojana'],
        answer: 'FarmDirect shows you **Government Schemes** you can benefit from:\n\n🏛️ Browse schemes like PM-KISAN, Crop Insurance (PMFBY), Soil Health Card, and more\n📋 Check **Eligibility** criteria for each scheme\n✅ See **Benefits** including subsidies, insurance coverage, and financial support\n🔗 Click **Learn More** for detailed information and application links\n\nSchemes are regularly updated to keep you informed about the latest government programs for farmers.'
    },

    // Export Guidance
    {
        keywords: ['export', 'export guidance', 'international market', 'how to export', 'export crops'],
        answer: 'Our **AI Export Guidance** helps you explore international markets:\n\n🌍 Select a crop for AI export analysis\n📊 Get **Export Readiness Score** — how ready your produce is for export\n🏆 See **Top Export Markets** for your crop\n📜 Required **Certifications** (FSSAI, APEDA, etc.)\n💰 **Estimated Export Prices** vs domestic\n📈 Current **Export Demand** level (High/Medium/Low)\n\nOur AI provides actionable tips on documentation, quality standards, and pricing for international buyers.'
    },

    // AI Features
    {
        keywords: ['ai features', 'artificial intelligence', 'ai', 'machine learning', 'smart features'],
        answer: 'FarmDirect uses **cutting-edge AI** across the platform:\n\n🤖 **AI Price Suggestion:** Machine learning recommends optimal selling prices\n📈 **Demand Forecasting:** Predictive models forecast 7-day crop demand\n🔄 **Smart Matching:** AI matches farmers with the best buyers\n🌤️ **Weather Advisory:** AI-generated farming tips based on weather\n🌍 **Export Analysis:** AI evaluates export potential for your crops\n🗣️ **Voice + Chat Assistant:** AI-powered assistant (that\'s me!) to help you navigate\n🌐 **Multilingual Support:** Platform in 6+ Indian languages'
    },

    // Voice Assistant
    {
        keywords: ['voice assistant', 'voice command', 'voice', 'how to use voice', 'speech'],
        answer: 'The **Voice Assistant** lets you navigate FarmDirect hands-free!\n\n🎤 Click the microphone icon → Speak a command → Get navigated automatically\n\n**Supported commands:**\n• "Dashboard" → Goes to your dashboard\n• "My Products" → Opens product listings\n• "Market Insights" → Shows market analysis\n• "Logistics" → Opens delivery management\n• "Payments" → Goes to payments page\n• "Tutorials" → Opens learning center\n\nThe assistant supports English and Hindi voice commands!'
    },

    // Language
    {
        keywords: ['language', 'change language', 'hindi', 'punjabi', 'marathi', 'tamil', 'telugu', 'multilingual'],
        answer: 'FarmDirect supports **6 Indian languages:**\n\n🇬🇧 English\n🇮🇳 Hindi (हिन्दी)\n🇮🇳 Marathi (मराठी)\n🇮🇳 Tamil (தமிழ்)\n🇮🇳 Telugu (తెలుగు)\n🇮🇳 Punjabi (ਪੰਜਾਬੀ)\n\nTo change language: Click the language selector in the top navigation bar and choose your preferred language. The entire platform UI will update instantly!'
    },

    // Security & Privacy
    {
        keywords: ['security', 'safe', 'privacy', 'data protection', 'trust', 'verified', 'is it safe'],
        answer: 'FarmDirect takes **security** seriously:\n\n🔐 **Firebase Authentication:** Secure login with email/password or Google\n🛡️ **Verified Farmers:** Rigorous verification and rating system\n💳 **Secure Payments:** Encrypted UPI and bank transfers\n🔒 **Data Privacy:** Your personal information is protected\n⭐ **Trust Score:** Rating system builds trust between farmers and buyers\n\nAll API communications are encrypted and your financial data is never shared with third parties.'
    },

    // Pricing
    {
        keywords: ['pricing', 'cost', 'fees', 'free', 'charges', 'how much', 'subscription'],
        answer: 'FarmDirect is **FREE for farmers!** 🎉\n\n✅ Free registration\n✅ Free product listing\n✅ Free AI price suggestions\n✅ Free market insights\n✅ Free logistics booking\n✅ Free export guidance\n\nThere are no hidden fees or subscription charges. Our mission is to empower farmers with technology at zero cost.'
    },

    // Who is it for
    {
        keywords: ['who is it for', 'target audience', 'who can use', 'users'],
        answer: 'FarmDirect serves the entire agricultural value chain:\n\n👨‍🌾 **Farmers:** List produce, get fair prices, access AI insights\n🏪 **Retailers:** Source fresh produce directly at competitive prices\n🏢 **Wholesalers:** Bulk purchasing with reliable supply chains\n🏨 **Institutions:** Hotels, restaurants, hospitals — quality delivery on schedule\n📦 **Exporters:** Access premium Indian produce for international markets'
    },

    // Orders
    {
        keywords: ['order', 'how to order', 'place order', 'order status', 'my orders'],
        answer: 'To **place an order** as a buyer:\n1. Browse products in the Marketplace\n2. Click "Add to Cart" on items you want\n3. Review your cart and adjust quantities\n4. Click "Place Order" to confirm\n\nTrack your orders in "My Orders" section. Order statuses include:\n📋 Ordered → ✅ Confirmed → 🚛 In Transit → ✅ Delivered'
    },

    // Profile
    {
        keywords: ['profile', 'update profile', 'edit profile', 'change name', 'change email', 'account settings'],
        answer: 'To manage your **Profile:**\n1. Click on your avatar/name in the navbar\n2. Select "Settings" / "Profile"\n3. Update your personal info — name, email, phone, region, address\n4. Change your language preference\n5. Click "Update Profile" to save\n\nYour profile shows your account info, member since date, and role (Farmer/Buyer).'
    },

    // Contact & Support
    {
        keywords: ['contact', 'support', 'help', 'customer service', 'reach out', 'complaint'],
        answer: 'Need help? Here\'s how to reach us:\n\n💬 **AI Chat:** You\'re already using it! Ask me any question\n📧 **Email:** Contact us through the footer links\n🌐 **Help Center:** Visit our Help Center for FAQs\n📱 **Community:** Join our community forum\n\nYou can also check our Privacy Policy, Terms of Service, and Cookie Policy in the footer.'
    },

    // Technical
    {
        keywords: ['tech stack', 'technology', 'built with', 'framework'],
        answer: 'FarmDirect is built with modern technologies:\n\n⚛️ **Frontend:** React.js with Vite\n🐍 **Backend:** Python Flask REST API\n🗄️ **Database:** Supabase (PostgreSQL)\n🔐 **Auth:** Firebase Authentication\n🤖 **AI/ML:** Custom-trained price and demand models\n🌤️ **Weather:** OpenWeatherMap API integration\n🌐 **i18n:** 6-language support system'
    },

    // Greetings & Small Talk
    {
        keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'namaste'],
        answer: 'Hello! 👋 Welcome to FarmDirect AI Assistant!\n\nI\'m here to help you with anything about our platform. You can ask me about:\n• How to register or login\n• Listing and selling products\n• Market prices and AI insights\n• Logistics and delivery\n• Payments and earnings\n• Government schemes\n• And much more!\n\nHow can I help you today?'
    },

    {
        keywords: ['thank', 'thanks', 'thank you', 'dhanyavaad', 'shukriya'],
        answer: 'You\'re welcome! 😊 Happy to help! If you have any more questions about FarmDirect, don\'t hesitate to ask. I\'m here 24/7 to assist you! 🌾'
    },

    {
        keywords: ['bye', 'goodbye', 'see you', 'quit', 'exit'],
        answer: 'Goodbye! 👋 Thank you for using FarmDirect. Wishing you a great harvest and successful sales! 🌾🚀 Come back anytime you need help.'
    },

    // Weather
    {
        keywords: ['weather', 'weather forecast', 'rain', 'temperature today'],
        answer: 'You can check **live weather data** in the Market Insights section!\n\n🌤️ Go to Dashboard → Market Insights → Weather Info\n\nYou\'ll see:\n• Current temperature\n• Humidity levels\n• Wind speed\n• Rainfall predictions\n• 🌾 AI-generated farming advisory based on weather conditions\n\nOur weather data comes from OpenWeatherMap API for accurate, real-time information.'
    },

    // Organic
    {
        keywords: ['organic', 'organic farming', 'organic product', 'chemical free'],
        answer: 'FarmDirect supports **Organic Farming!** 🌿\n\n• When listing a product, toggle "Organic Product" to mark it as organic\n• Organic products get a special badge visible to buyers\n• Watch our Organic Farming tutorials for best practices\n• Organic produce often commands premium prices in the market\n\nOur AI can also suggest optimal pricing for organic vs conventional produce.'
    },

    // Admin
    {
        keywords: ['admin', 'admin panel', 'administrator'],
        answer: 'The **Admin Panel** (for administrators only) provides:\n\n📊 Dashboard with platform-wide statistics\n👥 User Management — view all farmers and buyers\n💰 Transaction monitoring\n🖥️ System Health status\n\nAdmin access is restricted to authorized personnel only.'
    },

    // Troubleshooting
    {
        keywords: ['not working', 'error', 'bug', 'issue', 'problem', 'cant access', 'page not loading'],
        answer: 'Having trouble? Try these steps:\n\n1. **Refresh the page** (Ctrl+R or F5)\n2. **Clear browser cache** (Ctrl+Shift+Delete)\n3. **Check internet connection**\n4. **Try a different browser** (Chrome recommended)\n5. **Make sure you\'re logged in** for dashboard features\n\nIf the problem persists, check:\n• Are you using the correct email/password?\n• Is the backend server running?\n• Check the browser console (F12) for error messages\n\nStill stuck? Use the Contact Us option in the footer.'
    },

    // Mobile
    {
        keywords: ['mobile', 'phone', 'app', 'android', 'ios', 'responsive'],
        answer: 'FarmDirect is **fully responsive** and works great on mobile devices! 📱\n\nSimply open your mobile browser and visit the FarmDirect URL. The interface automatically adapts to your screen size.\n\n• Navigation collapses into a hamburger menu\n• All features work on mobile including voice assistant\n• Touch-friendly buttons and inputs\n\nNo separate app download needed — just use your browser!'
    },
];

// Navigation commands
const NAV_COMMANDS = [
    { patterns: ['go to dashboard', 'open dashboard', 'navigate to dashboard'], route: '/farmer/dashboard', label: 'Dashboard' },
    { patterns: ['go to products', 'my products', 'show products', 'open products'], route: '/farmer/products', label: 'Products' },
    { patterns: ['go to market', 'market insights', 'open market', 'show market'], route: '/farmer/market-insights', label: 'Market Insights' },
    { patterns: ['go to logistics', 'open logistics', 'show logistics'], route: '/farmer/logistics', label: 'Logistics' },
    { patterns: ['go to tutorials', 'open tutorials', 'show tutorials'], route: '/farmer/tutorials', label: 'Tutorials' },
    { patterns: ['go to schemes', 'government scheme', 'open schemes'], route: '/farmer/schemes', label: 'Government Schemes' },
    { patterns: ['go to payments', 'open payments', 'show payments'], route: '/farmer/payments', label: 'Payments' },
    { patterns: ['go to export', 'export guidance', 'open export'], route: '/farmer/export-guidance', label: 'Export Guidance' },
    { patterns: ['go to login', 'open login', 'sign in page'], route: '/login', label: 'Login' },
    { patterns: ['go to register', 'open register', 'sign up page'], route: '/farmer/register', label: 'Registration' },
    { patterns: ['go to profile', 'open profile', 'my profile', 'open settings', 'account settings'], route: '/profile', label: 'Profile' },
    { patterns: ['go to marketplace', 'open marketplace', 'open shop', 'browse products'], route: '/consumer/dashboard', label: 'Marketplace' },
];

// Speech language codes
const SPEECH_LANG_MAP = {
    en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', ta: 'ta-IN', te: 'te-IN', pa: 'pa-IN',
};

// ────────────── AI ENGINE ──────────────
function findBestAnswer(query) {
    const q = query.toLowerCase().trim();
    if (!q || q.length < 2) return null;

    // Check navigation commands first
    for (const cmd of NAV_COMMANDS) {
        for (const pattern of cmd.patterns) {
            if (q.includes(pattern)) {
                return { type: 'navigate', route: cmd.route, label: cmd.label };
            }
        }
    }

    // Score each knowledge base entry
    let bestMatch = null;
    let bestScore = 0;

    for (const entry of KNOWLEDGE_BASE) {
        let score = 0;
        for (const keyword of entry.keywords) {
            if (q.includes(keyword)) {
                // Full phrase match — bonus based on length
                score += keyword.split(' ').length * 10;
            } else {
                // Partial word matching
                const words = keyword.split(' ');
                for (const word of words) {
                    if (word.length > 3 && q.includes(word)) {
                        score += 3;
                    }
                }
            }
        }

        // Also check user query words against keywords
        const queryWords = q.split(/\s+/);
        for (const qWord of queryWords) {
            if (qWord.length > 2) {
                for (const keyword of entry.keywords) {
                    if (keyword.includes(qWord)) {
                        score += 2;
                    }
                }
            }
        }

        if (score > bestScore) {
            bestScore = score;
            bestMatch = entry;
        }
    }

    if (bestScore >= 5 && bestMatch) {
        return { type: 'answer', text: bestMatch.answer };
    }

    return {
        type: 'fallback',
        text: `I'm not sure about that, but I can help you with:\n\n• **Registration & Login** — How to join FarmDirect\n• **Products** — Adding and managing listings\n• **Market Insights** — AI price suggestions & forecasts\n• **Logistics** — Shipping and delivery\n• **Payments** — Earnings and withdrawals\n• **Tutorials** — Learning resources\n• **Government Schemes** — Subsidies & programs\n• **Export Guidance** — International market access\n\nTry asking something like "How do I add a product?" or "Tell me about market insights"`
    };
}

// Suggested questions
const SUGGESTED_QUESTIONS = [
    { emoji: '🌾', text: 'What is FarmDirect?' },
    { emoji: '📦', text: 'How do I add a product?' },
    { emoji: '💰', text: 'How do I get paid?' },
    { emoji: '📊', text: 'Tell me about Market Insights' },
    { emoji: '🚛', text: 'How does logistics work?' },
    { emoji: '🏛️', text: 'Government schemes for farmers' },
    { emoji: '🌍', text: 'How to export crops?' },
    { emoji: '🆓', text: 'Is the platform free?' },
];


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
        setMessages([{
            role: 'assistant',
            text: 'Hello! 👋 I\'m your **FarmDirect AI Assistant**. Ask me anything about the platform — from registration to selling products, market insights, payments, and more!\n\nYou can also type **"go to dashboard"** to navigate directly.',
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

        // Add user message
        setMessages(prev => [...prev, { role: 'user', text: trimmed, timestamp: new Date() }]);
        setInputText('');
        setIsTyping(true);
        setTranscript('');

        // Simulate AI thinking delay
        const delay = 500 + Math.random() * 700;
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

    // Keep ref in sync so speech recognition can always call latest version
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

    // Speech recognition setup — runs once, uses ref for callback
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setSupported(false);
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 3;

        recognition.onresult = (event) => {
            let interim = '';
            let finalResult = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const r = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalResult += r;
                } else {
                    interim += r;
                }
            }
            setTranscript(finalResult || interim);
            if (finalResult && handleSubmitRef.current) {
                handleSubmitRef.current(finalResult.trim());
            }
        };

        recognition.onerror = (event) => {
            if (event.error === 'not-allowed') {
                setVoiceFeedback('⚠️ Microphone access denied. Please enable it in browser settings.');
            } else if (event.error === 'no-speech') {
                setVoiceFeedback('🔇 No speech detected. Try again.');
            } else {
                setVoiceFeedback('❌ Error: ' + event.error);
            }
            setListening(false);
        };

        recognition.onend = () => {
            setListening(false);
        };

        recognitionRef.current = recognition;
    }, []);

    // Update speech recognition language
    useEffect(() => {
        if (recognitionRef.current) {
            recognitionRef.current.lang = SPEECH_LANG_MAP[language] || 'en-IN';
        }
    }, [language]);

    // Toggle voice listening
    const toggleListening = useCallback(() => {
        if (!supported) {
            setVoiceFeedback('Voice recognition not supported in this browser');
            return;
        }
        if (listening) {
            recognitionRef.current?.stop();
            setListening(false);
        } else {
            setTranscript('');
            setVoiceFeedback('');
            try {
                recognitionRef.current?.start();
                setListening(true);
            } catch (err) {
                console.error('Failed to start recognition:', err);
                setVoiceFeedback('❌ Could not start voice recognition');
            }
        }
    }, [supported, listening]);

    // Toggle panel open/close
    const togglePanel = useCallback(() => {
        if (isOpen) {
            if (listening) {
                recognitionRef.current?.stop();
                setListening(false);
            }
            setIsOpen(false);
        } else {
            setIsOpen(true);
            setTimeout(() => inputRef.current?.focus(), 300);
        }
    }, [isOpen, listening]);

    // Handle text input submit
    const handleTextSubmit = useCallback(() => {
        if (inputText.trim()) {
            processQuery(inputText.trim());
        }
    }, [inputText, processQuery]);

    // Handle Enter key
    const handleKeyDown = useCallback((e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleTextSubmit();
        }
    }, [handleTextSubmit]);

    // Format markdown-like text to HTML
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
                                <span className="assistant-status">● Online</span>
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
                        <button
                            className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
                            onClick={() => setActiveTab('chat')}
                        >
                            💬 Chat
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'voice' ? 'active' : ''}`}
                            onClick={() => setActiveTab('voice')}
                        >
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
                                        <button
                                            key={i}
                                            className="suggest-chip"
                                            onClick={() => processQuery(q.text)}
                                        >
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
                                    placeholder="Ask me anything about FarmDirect..."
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

                            {/* Last AI response in voice mode */}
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
                                    {['Dashboard', 'Products', 'Market Insights', 'Payments', 'Tutorials'].map((cmd) => (
                                        <button
                                            key={cmd}
                                            className="quick-chip"
                                            onClick={() => processQuery(cmd)}
                                        >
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
