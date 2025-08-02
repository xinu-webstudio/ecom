import VoiceProfile from '../../database/schemas/voiceProfile.schema';
import { logger } from '../../utils/logger';
// Free NLP libraries
const compromise = require('compromise');
const natural = require('natural');
const Sentiment = require('sentiment');

export class VoiceProcessingService {
  private sentiment: any;
  private stemmer: any;

  constructor() {
    // Initialize free NLP tools
    this.sentiment = new Sentiment();
    this.stemmer = natural.PorterStemmer;
  }

  /**
   * Process voice command and extract intent
   */
  async processVoiceCommand(
    transcript: string,
    userId: string
  ): Promise<{
    transcript: string;
    intent: string;
    entities: any[];
    confidence: number;
  }> {
    try {
      // Extract intent using FREE NLP
      const intentAnalysis = await this.extractIntent(transcript);

      // Update user voice profile
      await this.updateVoiceProfile(userId, transcript);

      return {
        transcript,
        intent: intentAnalysis.intent,
        entities: intentAnalysis.entities,
        confidence: intentAnalysis.confidence,
      };
    } catch (error) {
      logger.error('Voice processing error:', error);
      throw new Error('Failed to process voice command');
    }
  }

  /**
   * Extract intent from text using FREE NLP libraries
   */
  private async extractIntent(text: string): Promise<{
    intent: string;
    entities: any[];
    confidence: number;
  }> {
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
  }

  /**
   * Determine intent using pattern matching (FREE)
   */
  private determineIntent(text: string): string {
    // Navigation intents
    if (
      text.includes('go to') ||
      text.includes('navigate') ||
      text.includes('open') ||
      text.includes('show me')
    ) {
      return 'navigate';
    }

    // Search intents
    if (
      text.includes('search') ||
      text.includes('find') ||
      text.includes('look for')
    ) {
      return 'search';
    }

    // Cart intents
    if (
      text.includes('add to cart') ||
      text.includes('buy') ||
      text.includes('purchase') ||
      text.includes('add')
    ) {
      return 'add_to_cart';
    }

    // Checkout intents
    if (
      text.includes('checkout') ||
      text.includes('pay') ||
      text.includes('order now') ||
      text.includes('complete order')
    ) {
      return 'checkout';
    }

    // View intents
    if (
      text.includes('view cart') ||
      text.includes('show cart') ||
      text.includes('my cart')
    ) {
      return 'view_cart';
    }

    if (
      text.includes('view orders') ||
      text.includes('my orders') ||
      text.includes('order history')
    ) {
      return 'view_orders';
    }

    // Help intents
    if (
      text.includes('help') ||
      text.includes('what can') ||
      text.includes('commands')
    ) {
      return 'help';
    }

    return 'unknown';
  }

  /**
   * Extract entities using compromise.js (FREE)
   */
  private extractEntities(doc: any, text: string): any[] {
    const entities = [];

    // Extract products (nouns)
    const products = doc.nouns().out('array');
    products.forEach((product: string) => {
      if (product.length > 2) {
        // Filter out short words
        entities.push({ type: 'product', value: product });
      }
    });

    // Extract numbers (quantities)
    const numbers = doc.numbers().out('array');
    numbers.forEach((number: string) => {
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
  private calculateConfidence(text: string, intent: string): number {
    if (intent === 'unknown') return 0.3;

    // Base confidence for recognized intents
    let confidence = 0.7;

    // Boost confidence for longer, more specific commands
    if (text.length > 10) confidence += 0.1;
    if (text.length > 20) confidence += 0.1;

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
  private async updateVoiceProfile(
    userId: string,
    command: string
  ): Promise<void> {
    try {
      await VoiceProfile.findOneAndUpdate(
        { userId },
        {
          $push: {
            voiceCommands: {
              command,
              frequency: 1,
              lastUsed: new Date(),
            },
          },
        },
        { upsert: true }
      );
    } catch (error) {
      logger.error('Failed to update voice profile:', error);
    }
  }

  /**
   * Generate speech from text
   */
  async textToSpeech(
    text: string,
    voiceSettings?: {
      language?: string;
      gender?: string;
      rate?: number;
    }
  ): Promise<{ message: string }> {
    // Return message indicating client-side implementation
    return {
      message:
        'Text-to-speech handled by browser SpeechSynthesis API on client side',
    };
  }

  /**
   * Train voice profile (Simplified for free version)
   */
  async trainVoiceProfile(
    userId: string,
    voiceCommands: string[]
  ): Promise<void> {
    try {
      // Store common voice patterns for the user
      await VoiceProfile.findOneAndUpdate(
        { userId },
        {
          $set: {
            voiceCommands: voiceCommands.map((command) => ({
              command,
              frequency: 1,
              lastUsed: new Date(),
            })),
          },
        },
        { upsert: true }
      );
    } catch (error) {
      logger.error('Failed to train voice profile:', error);
    }
  }
}

export default new VoiceProcessingService();
