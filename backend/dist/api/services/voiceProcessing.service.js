"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VoiceProcessingService = void 0;
const voiceProfile_schema_1 = __importDefault(require("../../database/schemas/voiceProfile.schema"));
const logger_1 = require("../../utils/logger");
// Free NLP libraries
const compromise = require('compromise');
const natural = require('natural');
const Sentiment = require('sentiment');
class VoiceProcessingService {
    constructor() {
        // Initialize free NLP tools
        this.sentiment = new Sentiment();
        this.stemmer = natural.PorterStemmer;
    }
    /**
     * Process voice command and extract intent
     */
    processVoiceCommand(transcript, userId) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Extract intent using FREE NLP
                const intentAnalysis = yield this.extractIntent(transcript);
                // Update user voice profile
                yield this.updateVoiceProfile(userId, transcript);
                return {
                    transcript,
                    intent: intentAnalysis.intent,
                    entities: intentAnalysis.entities,
                    confidence: intentAnalysis.confidence,
                };
            }
            catch (error) {
                logger_1.logger.error('Voice processing error:', error);
                throw new Error('Failed to process voice command');
            }
        });
    }
    /**
     * Extract intent from text using FREE NLP libraries
     */
    extractIntent(text) {
        return __awaiter(this, void 0, void 0, function* () {
            const doc = compromise(text);
            const lowerText = text.toLowerCase();
            // Extract intent using pattern matching
            const intent = this.determineIntent(lowerText);
            // Extract entities using compromise.js
            const entities = this.extractEntities(doc, lowerText);
            // Calculate confidence based on pattern matching
            const confidence = this.calculateConfidence(lowerText, intent);
            return {
                intent,
                entities,
                confidence,
            };
        });
    }
    /**
     * Determine intent using pattern matching (FREE)
     */
    determineIntent(text) {
        // Navigation intents
        if (text.includes('go to') ||
            text.includes('navigate') ||
            text.includes('open') ||
            text.includes('show me')) {
            return 'navigate';
        }
        // Search intents
        if (text.includes('search') ||
            text.includes('find') ||
            text.includes('look for')) {
            return 'search';
        }
        // Cart intents
        if (text.includes('add to cart') ||
            text.includes('buy') ||
            text.includes('purchase') ||
            text.includes('add')) {
            return 'add_to_cart';
        }
        // Checkout intents
        if (text.includes('checkout') ||
            text.includes('pay') ||
            text.includes('order now') ||
            text.includes('complete order')) {
            return 'checkout';
        }
        // View intents
        if (text.includes('view cart') ||
            text.includes('show cart') ||
            text.includes('my cart')) {
            return 'view_cart';
        }
        if (text.includes('view orders') ||
            text.includes('my orders') ||
            text.includes('order history')) {
            return 'view_orders';
        }
        // Help intents
        if (text.includes('help') ||
            text.includes('what can') ||
            text.includes('commands')) {
            return 'help';
        }
        return 'unknown';
    }
    /**
     * Extract entities using compromise.js (FREE)
     */
    extractEntities(doc, text) {
        const entities = [];
        // Extract products (nouns)
        const products = doc.nouns().out('array');
        products.forEach((product) => {
            if (product.length > 2) {
                // Filter out short words
                entities.push({ type: 'product', value: product });
            }
        });
        // Extract numbers (quantities)
        const numbers = doc.numbers().out('array');
        numbers.forEach((number) => {
            entities.push({ type: 'quantity', value: number });
        });
        // Extract page names
        const pageKeywords = [
            'dashboard',
            'products',
            'orders',
            'customers',
            'reports',
            'profile',
            'inventory',
            'home',
        ];
        pageKeywords.forEach((page) => {
            if (text.includes(page)) {
                entities.push({ type: 'page', value: page });
            }
        });
        // Extract search terms
        if (text.includes('search for')) {
            const searchTerm = text.replace(/.*search for\s+/i, '').trim();
            if (searchTerm) {
                entities.push({ type: 'search_term', value: searchTerm });
            }
        }
        return entities;
    }
    /**
     * Calculate confidence score (FREE)
     */
    calculateConfidence(text, intent) {
        if (intent === 'unknown')
            return 0.3;
        // Base confidence for recognized intents
        let confidence = 0.7;
        // Boost confidence for longer, more specific commands
        if (text.length > 10)
            confidence += 0.1;
        if (text.length > 20)
            confidence += 0.1;
        // Boost confidence for specific keywords
        const specificKeywords = [
            'navigate to',
            'search for',
            'add to cart',
            'checkout',
            'view cart',
        ];
        if (specificKeywords.some((keyword) => text.includes(keyword))) {
            confidence += 0.1;
        }
        return Math.min(confidence, 0.95);
    }
    /**
     * Update user voice profile with new command
     */
    updateVoiceProfile(userId, command) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                yield voiceProfile_schema_1.default.findOneAndUpdate({ userId }, {
                    $push: {
                        voiceCommands: {
                            command,
                            frequency: 1,
                            lastUsed: new Date(),
                        },
                    },
                }, { upsert: true });
            }
            catch (error) {
                logger_1.logger.error('Failed to update voice profile:', error);
            }
        });
    }
    /**
     * Generate speech from text
     */
    textToSpeech(text, voiceSettings) {
        return __awaiter(this, void 0, void 0, function* () {
            // Return message indicating client-side implementation
            return {
                message: 'Text-to-speech handled by browser SpeechSynthesis API on client side',
            };
        });
    }
    /**
     * Train voice profile (Simplified for free version)
     */
    trainVoiceProfile(userId, voiceCommands) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                // Store common voice patterns for the user
                yield voiceProfile_schema_1.default.findOneAndUpdate({ userId }, {
                    $set: {
                        voiceCommands: voiceCommands.map((command) => ({
                            command,
                            frequency: 1,
                            lastUsed: new Date(),
                        })),
                    },
                }, { upsert: true });
            }
            catch (error) {
                logger_1.logger.error('Failed to train voice profile:', error);
            }
        });
    }
}
exports.VoiceProcessingService = VoiceProcessingService;
exports.default = new VoiceProcessingService();
