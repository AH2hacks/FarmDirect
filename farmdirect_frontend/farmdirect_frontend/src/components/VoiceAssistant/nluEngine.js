/**
 * FarmDirect Advanced NLU Engine
 * ─────────────────────────────────
 * Features:
 *   • Fuzzy string matching (Levenshtein)
 *   • Simple stemming for English
 *   • Intent classification with confidence scoring
 *   • Entity extraction (crops, regions, numbers)
 *   • Synonym expansion
 *   • Sentiment detection
 *   • Conversation context memory
 *   • Dynamic response generation
 */

// ─── STOP WORDS ───
const STOP_WORDS = new Set([
    'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he', 'she', 'it', 'they', 'them',
    'a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'shall', 'should',
    'can', 'could', 'may', 'might', 'must', 'to', 'of', 'in', 'for', 'on', 'with',
    'at', 'by', 'from', 'as', 'into', 'about', 'between', 'through', 'during',
    'before', 'after', 'above', 'below', 'up', 'down', 'out', 'off', 'over', 'under',
    'again', 'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why',
    'how', 'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other', 'some',
    'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
    'just', 'also', 'this', 'that', 'these', 'those', 'but', 'and', 'or', 'if',
    'because', 'while', 'although', 'though', 'since', 'until', 'unless', 'what',
    'which', 'who', 'whom', 'whose', 'please', 'want', 'need', 'like', 'tell',
    'know', 'get', 'give', 'show', 'make', 'let', 'help', 'ask', 'think',
]);

// ─── SIMPLE STEMMER ───
function stem(word) {
    let w = word.toLowerCase();
    if (w.length < 4) return w;
    // Remove common suffixes
    const suffixes = ['ation', 'ment', 'ness', 'ible', 'able', 'ting', 'ling', 'ally', 'ical', 'ious', 'eous', 'ful', 'ing', 'ion', 'ity', 'ive', 'ous', 'ure', 'ise', 'ize', 'fy', 'ly', 'ed', 'er', 'es', 'al', 'en', 's'];
    for (const s of suffixes) {
        if (w.length > s.length + 2 && w.endsWith(s)) {
            return w.slice(0, -s.length);
        }
    }
    return w;
}

// ─── LEVENSHTEIN DISTANCE ───
function levenshtein(a, b) {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = [];
    for (let i = 0; i <= b.length; i++) matrix[i] = [i];
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
            const cost = b[i - 1] === a[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + cost
            );
        }
    }
    return matrix[b.length][a.length];
}

function fuzzyMatch(input, target, threshold = 0.75) {
    const a = input.toLowerCase();
    const b = target.toLowerCase();
    if (a === b) return 1.0;
    if (a.includes(b) || b.includes(a)) return 0.9;
    const dist = levenshtein(a, b);
    const maxLen = Math.max(a.length, b.length);
    const sim = 1 - dist / maxLen;
    return sim >= threshold ? sim : 0;
}

// ─── SYNONYM MAP ───
const SYNONYMS = {
    'price': ['cost', 'rate', 'charge', 'pricing', 'value', 'worth', 'amount', 'fare', 'fee', 'money'],
    'sell': ['selling', 'sale', 'list', 'listing', 'put up', 'offer', 'vend', 'market', 'trade'],
    'buy': ['buying', 'purchase', 'purchasing', 'order', 'ordering', 'acquire', 'get', 'shop', 'procure'],
    'product': ['produce', 'item', 'crop', 'harvest', 'goods', 'commodity', 'stock', 'listing', 'merchandise'],
    'register': ['signup', 'sign up', 'create account', 'join', 'enroll', 'enlist', 'registration', 'new account'],
    'login': ['log in', 'sign in', 'signin', 'authenticate', 'access', 'enter', 'open account'],
    'payment': ['pay', 'paying', 'transaction', 'money', 'earning', 'income', 'revenue', 'funds', 'payout', 'withdraw'],
    'delivery': ['deliver', 'shipping', 'ship', 'transport', 'logistics', 'dispatch', 'courier', 'send', 'freight'],
    'weather': ['climate', 'rain', 'rainfall', 'temperature', 'forecast', 'sunny', 'cloudy', 'monsoon', 'storm', 'humidity'],
    'scheme': ['subsidy', 'government program', 'policy', 'yojana', 'sarkari', 'welfare', 'benefit', 'grant', 'aid'],
    'organic': ['natural', 'chemical free', 'bio', 'green', 'sustainable', 'eco-friendly', 'pesticide free'],
    'help': ['assist', 'support', 'guide', 'guidance', 'advise', 'advice', 'resolve', 'fix', 'solution', 'answer'],
    'tutorial': ['video', 'learn', 'learning', 'course', 'training', 'education', 'how to', 'guide', 'lesson', 'class'],
    'export': ['international', 'global', 'foreign', 'overseas', 'abroad', 'ship abroad', 'trade internationally'],
    'farm': ['farming', 'agriculture', 'agricultural', 'cultivation', 'field', 'land', 'crop', 'ranch', 'harvest'],
    'dashboard': ['home', 'main page', 'control panel', 'overview', 'homepage', 'main screen', 'my page'],
    'cart': ['basket', 'bag', 'shopping cart', 'trolley', 'checkout'],
    'market': ['marketplace', 'bazaar', 'mandi', 'store', 'shop', 'market place'],
    'forecast': ['prediction', 'predict', 'future', 'trend', 'projection', 'outlook', 'estimate', 'anticipate'],
    'ai': ['artificial intelligence', 'machine learning', 'smart', 'intelligent', 'automated', 'bot', 'robot'],
    'soil': ['land', 'earth', 'ground', 'dirt', 'terrain', 'loam'],
    'pest': ['insect', 'bug', 'disease', 'infection', 'infestation', 'blight', 'fungus', 'worm', 'mite'],
    'seed': ['seeds', 'seedling', 'sapling', 'plant', 'planting', 'sowing', 'sow'],
    'water': ['irrigation', 'irrigate', 'watering', 'moisture', 'hydration', 'drip', 'sprinkler'],
    'fertilizer': ['manure', 'compost', 'nutrient', 'feed', 'fertiliser', 'urea', 'npk', 'dap'],
    'animal': ['livestock', 'cattle', 'cow', 'buffalo', 'goat', 'poultry', 'chicken', 'pig', 'sheep', 'dairy animal'],
    'profit': ['income', 'earning', 'revenue', 'gain', 'return', 'margin', 'benefit'],
    'problem': ['issue', 'error', 'trouble', 'difficulty', 'challenge', 'concern', 'bug', 'glitch', 'fault'],
    'good': ['great', 'excellent', 'amazing', 'awesome', 'wonderful', 'fantastic', 'superb', 'nice', 'best'],
    'bad': ['poor', 'terrible', 'worst', 'awful', 'horrible', 'wrong', 'negative', 'inferior'],
};

function expandSynonyms(text) {
    const lower = text.toLowerCase();
    const expanded = new Set(lower.split(/\s+/));
    for (const [key, syns] of Object.entries(SYNONYMS)) {
        if (lower.includes(key)) {
            syns.forEach(s => expanded.add(s));
        }
        for (const syn of syns) {
            if (lower.includes(syn)) {
                expanded.add(key);
                break;
            }
        }
    }
    return [...expanded].join(' ');
}

// ─── ENTITY EXTRACTION ───
const CROP_ENTITIES = [
    'wheat', 'rice', 'corn', 'maize', 'millet', 'bajra', 'jowar', 'ragi', 'barley', 'oats',
    'tomato', 'tomatoes', 'potato', 'potatoes', 'onion', 'onions', 'carrot', 'carrots',
    'spinach', 'palak', 'cauliflower', 'cabbage', 'brinjal', 'eggplant', 'okra', 'bhindi', 'ladyfinger',
    'peas', 'beans', 'capsicum', 'pepper', 'chilli', 'chili', 'garlic', 'ginger',
    'apple', 'apples', 'banana', 'bananas', 'mango', 'mangoes', 'orange', 'oranges', 'grapes',
    'papaya', 'watermelon', 'pomegranate', 'guava', 'lemon', 'lime', 'coconut', 'pineapple',
    'sugarcane', 'cotton', 'jute', 'tea', 'coffee', 'rubber', 'tobacco',
    'turmeric', 'haldi', 'cumin', 'jeera', 'coriander', 'dhaniya', 'mustard', 'saffron', 'cardamom',
    'soybean', 'groundnut', 'peanut', 'sunflower', 'sesame', 'linseed', 'castor',
    'chickpea', 'chana', 'lentil', 'masoor', 'moong', 'urad', 'arhar', 'toor', 'pigeon pea',
    'mushroom', 'strawberry', 'kiwi', 'avocado', 'cherry', 'peach', 'plum', 'apricot', 'fig',
    'cashew', 'almond', 'walnut', 'dates',
];

const REGION_ENTITIES = [
    'maharashtra', 'punjab', 'haryana', 'uttar pradesh', 'up', 'madhya pradesh', 'mp',
    'rajasthan', 'gujarat', 'karnataka', 'tamil nadu', 'tn', 'andhra pradesh', 'ap',
    'telangana', 'kerala', 'west bengal', 'wb', 'bihar', 'odisha', 'orissa',
    'assam', 'jharkhand', 'chhattisgarh', 'uttarakhand', 'himachal pradesh', 'hp',
    'goa', 'manipur', 'meghalaya', 'mizoram', 'nagaland', 'sikkim', 'tripura',
    'arunachal pradesh', 'delhi', 'mumbai', 'kolkata', 'chennai', 'bengaluru', 'bangalore',
    'hyderabad', 'pune', 'ahmedabad', 'jaipur', 'lucknow', 'patna', 'bhopal', 'chandigarh',
    'india', 'north india', 'south india', 'east india', 'west india', 'central india',
];

const SEASON_ENTITIES = [
    'kharif', 'rabi', 'zaid', 'summer', 'winter', 'monsoon', 'spring', 'autumn',
    'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august',
    'september', 'october', 'november', 'december',
];

export function extractEntities(text) {
    const lower = text.toLowerCase();
    const entities = { crops: [], regions: [], seasons: [], numbers: [] };

    for (const crop of CROP_ENTITIES) {
        if (lower.includes(crop)) entities.crops.push(crop);
    }
    for (const region of REGION_ENTITIES) {
        if (lower.includes(region)) entities.regions.push(region);
    }
    for (const season of SEASON_ENTITIES) {
        if (lower.includes(season)) entities.seasons.push(season);
    }
    const nums = text.match(/\d+(\.\d+)?/g);
    if (nums) entities.numbers = nums.map(Number);

    return entities;
}

// ─── SENTIMENT DETECTION ───
const POSITIVE_WORDS = ['good', 'great', 'excellent', 'amazing', 'awesome', 'wonderful', 'fantastic', 'love', 'happy', 'thank', 'thanks', 'helpful', 'nice', 'perfect', 'best', 'beautiful', 'superb', 'brilliant', 'outstanding'];
const NEGATIVE_WORDS = ['bad', 'terrible', 'worst', 'awful', 'horrible', 'hate', 'angry', 'frustrated', 'annoyed', 'useless', 'poor', 'wrong', 'broken', 'fail', 'failed', 'error', 'problem', 'issue', 'bug', 'slow', 'ugly', 'disappointing', 'sad', 'unhappy', 'worried', 'confused'];

export function detectSentiment(text) {
    const lower = text.toLowerCase();
    const words = lower.split(/\s+/);
    let pos = 0, neg = 0;
    for (const w of words) {
        if (POSITIVE_WORDS.includes(w)) pos++;
        if (NEGATIVE_WORDS.includes(w)) neg++;
    }
    if (pos > neg) return 'positive';
    if (neg > pos) return 'negative';
    return 'neutral';
}

// ─── CONVERSATION CONTEXT ───
export class ConversationContext {
    constructor(maxHistory = 10) {
        this.history = [];
        this.maxHistory = maxHistory;
        this.lastIntent = null;
        this.lastEntities = {};
        this.userName = null;
        this.userRole = null;
        this.topicsDiscussed = new Set();
    }

    addTurn(role, text, intent = null, entities = null) {
        this.history.push({ role, text, intent, entities, timestamp: Date.now() });
        if (this.history.length > this.maxHistory) this.history.shift();
        if (intent) {
            this.lastIntent = intent;
            this.topicsDiscussed.add(intent);
        }
        if (entities) {
            this.lastEntities = { ...this.lastEntities, ...entities };
        }
    }

    getLastUserMessage() {
        for (let i = this.history.length - 1; i >= 0; i--) {
            if (this.history[i].role === 'user') return this.history[i];
        }
        return null;
    }

    getRecentTopics() {
        return [...this.topicsDiscussed].slice(-5);
    }

    isFollowUp(text) {
        const lower = text.toLowerCase().trim();
        const followUpPatterns = [
            'tell me more', 'more about', 'what else', 'anything else',
            'elaborate', 'explain more', 'details', 'go on', 'continue',
            'and', 'also', 'what about', 'how about', 'more info',
            'yes', 'yeah', 'yep', 'sure', 'ok', 'okay', 'right',
            'can you explain', 'why', 'how', 'when', 'where',
        ];
        return followUpPatterns.some(p => lower.includes(p)) || lower.split(/\s+/).length <= 3;
    }
}

// ─── PREPROCESS TEXT ───
export function preprocessText(text) {
    let cleaned = text.toLowerCase().trim();
    // Remove punctuation except apostrophes
    cleaned = cleaned.replace(/[^\w\s']/g, ' ');
    // Normalize whitespace
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    return cleaned;
}

export function tokenize(text) {
    return preprocessText(text).split(/\s+/).filter(w => w.length > 0);
}

export function removeStopWords(tokens) {
    return tokens.filter(t => !STOP_WORDS.has(t) && t.length > 1);
}

export function getStemmedTokens(text) {
    const tokens = tokenize(text);
    const meaningful = removeStopWords(tokens);
    return meaningful.map(stem);
}

// ─── INTENT SCORING ENGINE ───
export function scoreIntent(userText, intentKeywords, intentSynonyms = []) {
    const expanded = expandSynonyms(userText);
    const userStemmed = getStemmedTokens(expanded);
    const userTokens = tokenize(expanded);
    const userLower = preprocessText(userText);

    let score = 0;
    const allKeywords = [...intentKeywords, ...intentSynonyms];

    for (const keyword of allKeywords) {
        const kwLower = keyword.toLowerCase();

        // Exact phrase match — highest score
        if (userLower.includes(kwLower)) {
            score += kwLower.split(' ').length * 15;
            continue;
        }

        // Stemmed match
        const kwStemmed = getStemmedTokens(kwLower);
        let stemMatch = 0;
        for (const ks of kwStemmed) {
            for (const us of userStemmed) {
                if (us === ks) { stemMatch++; break; }
                const fz = fuzzyMatch(us, ks, 0.78);
                if (fz > 0) { stemMatch += fz * 0.8; break; }
            }
        }
        if (kwStemmed.length > 0) {
            score += (stemMatch / kwStemmed.length) * 8;
        }

        // Individual word fuzzy matching
        const kwWords = kwLower.split(/\s+/);
        for (const kw of kwWords) {
            if (kw.length < 3) continue;
            for (const ut of userTokens) {
                if (ut.length < 3) continue;
                const fz = fuzzyMatch(ut, kw, 0.75);
                if (fz > 0.85) { score += 4; break; }
                else if (fz > 0) { score += 2; break; }
            }
        }
    }

    return score;
}

// Export utilities
export { SYNONYMS, CROP_ENTITIES, REGION_ENTITIES, SEASON_ENTITIES, fuzzyMatch, stem, expandSynonyms };
