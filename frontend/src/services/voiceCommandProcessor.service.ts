import {
  VoiceCommand,
  VoiceIntent,
  VoiceAction,
  VoiceCommandMapping,
  VoiceNavigationCommand,
  VoiceFormCommand,
  VoiceButtonCommand,
  VoiceCommandResponse,
  VoiceSecurityContext,
  VoiceError,
  VoiceErrorCode,
} from '../types/voice.types';

export class VoiceCommandProcessor {
  private static instance: VoiceCommandProcessor;
  private commandMappings: Map<string, VoiceCommandMapping> = new Map();
  private navigationCommands: Map<string, VoiceNavigationCommand> = new Map();
  private formCommands: Map<string, VoiceFormCommand> = new Map();
  private buttonCommands: Map<string, VoiceButtonCommand> = new Map();

  private constructor() {
    this.initializeDefaultCommands();
  }

  static getInstance(): VoiceCommandProcessor {
    if (!VoiceCommandProcessor.instance) {
      VoiceCommandProcessor.instance = new VoiceCommandProcessor();
    }
    return VoiceCommandProcessor.instance;
  }

  /**
   * Process a voice command and return the appropriate action
   */
  async processCommand(
    transcript: string,
    confidence: number,
    securityContext: VoiceSecurityContext
  ): Promise<VoiceCommandResponse> {
    try {
      // Normalize the transcript
      const normalizedTranscript = this.normalizeTranscript(transcript);

      // Find matching command
      const intent = this.parseIntent(normalizedTranscript);

      if (!intent) {
        return {
          success: false,
          message: 'Command not recognized',
          feedback: {
            type: 'error',
            message:
              'Sorry, I didn\'t understand that command. Try saying "help" for available commands.',
            shouldSpeak: true,
          },
        };
      }

      // Create voice command object
      const command: VoiceCommand = {
        id: this.generateCommandId(),
        command: transcript,
        intent,
        confidence,
        timestamp: new Date(),
        userId: securityContext.userId,
        deviceFingerprint: securityContext.deviceFingerprint,
      };

      // Validate security
      const securityValidation = this.validateSecurity(
        command,
        securityContext
      );
      if (!securityValidation.isValid) {
        return {
          success: false,
          message: 'Security validation failed',
          securityWarning: securityValidation.reason,
          feedback: {
            type: 'error',
            message: 'This command requires additional authentication.',
            shouldSpeak: true,
          },
        };
      }

      // Execute the command
      const response = await this.executeCommand(command);

      // Log the command (integrate with existing logging system)
      this.logCommand(command, response, securityContext);

      return response;
    } catch (error) {
      console.error('Error processing voice command:', error);
      return {
        success: false,
        message: 'Failed to process command',
        feedback: {
          type: 'error',
          message: 'Sorry, there was an error processing your command.',
          shouldSpeak: true,
        },
      };
    }
  }

  /**
   * Parse intent from normalized transcript
   */
  private parseIntent(transcript: string): VoiceIntent | null {
    console.log(`Parsing intent for: "${transcript}"`);

    // Check for exact matches first (static commands)
    for (const [key, mapping] of this.commandMappings) {
      for (const pattern of mapping.patterns) {
        if (this.matchesPattern(transcript, pattern)) {
          console.log(
            `Found exact match for pattern: "${pattern}" -> ${mapping.intent.action}`
          );
          return mapping.intent;
        }
      }
    }

    // Check for partial matches and extract parameters (dynamic commands)
    const complexIntent = this.parseComplexIntent(transcript);
    if (complexIntent) {
      console.log(`Found complex intent: ${complexIntent.action}`);
      return complexIntent;
    }

    console.log(`No intent found for: "${transcript}"`);
    return null;
  }

  /**
   * Parse complex intents with parameters
   */
  private parseComplexIntent(transcript: string): VoiceIntent | null {
    // Navigation commands
    const navMatch = this.parseNavigationCommand(transcript);
    if (navMatch) return navMatch;

    // Form filling commands
    const formMatch = this.parseFormCommand(transcript);
    if (formMatch) return formMatch;

    // Button click commands
    const buttonMatch = this.parseButtonCommand(transcript);
    if (buttonMatch) return buttonMatch;

    // Search commands
    const searchMatch = this.parseSearchCommand(transcript);
    if (searchMatch) return searchMatch;

    return null;
  }

  /**
   * Parse navigation commands
   */
  private parseNavigationCommand(transcript: string): VoiceIntent | null {
    const navPatterns = [
      /go to (.*)/i,
      /navigate to (.*)/i,
      /open (.*)/i,
      /show me (.*)/i,
      /take me to (.*)/i,
    ];

    for (const pattern of navPatterns) {
      const match = transcript.match(pattern);
      if (match) {
        const target = match[1].toLowerCase().trim();
        const route = this.mapTargetToRoute(target);

        if (route) {
          return {
            action: VoiceAction.NAVIGATE,
            target,
            route,
            parameters: { target },
          };
        }
      }
    }

    return null;
  }

  /**
   * Parse form filling commands
   */
  private parseFormCommand(transcript: string): VoiceIntent | null {
    const formPatterns = [
      /fill (.*) with (.*)/i,
      /enter (.*) in (.*)/i,
      /set (.*) to (.*)/i,
      /type (.*) in (.*)/i,
    ];

    for (const pattern of formPatterns) {
      const match = transcript.match(pattern);
      if (match) {
        return {
          action: VoiceAction.FILL_FORM,
          parameters: {
            field: match[2] || match[1],
            value: match[1] || match[2],
          },
        };
      }
    }

    return null;
  }

  /**
   * Parse button click commands
   */
  private parseButtonCommand(transcript: string): VoiceIntent | null {
    const buttonPatterns = [
      /click (.*)/i,
      /press (.*)/i,
      /tap (.*)/i,
      /select (.*)/i,
      /(.*) button/i,
    ];

    for (const pattern of buttonPatterns) {
      const match = transcript.match(pattern);
      if (match) {
        return {
          action: VoiceAction.CLICK_BUTTON,
          target: match[1].toLowerCase().trim(),
          parameters: { buttonText: match[1] },
        };
      }
    }

    return null;
  }

  /**
   * Parse search commands
   */
  private parseSearchCommand(transcript: string): VoiceIntent | null {
    const searchPatterns = [
      /search for (.*)/i,
      /find (.*)/i,
      /look for (.*)/i,
      /search (.*)/i,
    ];

    for (const pattern of searchPatterns) {
      const match = transcript.match(pattern);
      if (match) {
        return {
          action: VoiceAction.SEARCH,
          parameters: { query: match[1] },
        };
      }
    }

    return null;
  }

  /**
   * Execute the parsed command
   */
  private async executeCommand(
    command: VoiceCommand
  ): Promise<VoiceCommandResponse> {
    const { intent } = command;

    switch (intent.action) {
      case VoiceAction.NAVIGATE:
        return this.executeNavigation(intent);

      case VoiceAction.FILL_FORM:
        return this.executeFormFill(intent);

      case VoiceAction.CLICK_BUTTON:
        return this.executeButtonClick(intent);

      case VoiceAction.SEARCH:
        return this.executeSearch(intent);

      case VoiceAction.HELP:
        return this.executeHelp();

      default:
        return {
          success: false,
          message: 'Unknown command action',
          feedback: {
            type: 'error',
            message: "I don't know how to execute that command.",
            shouldSpeak: true,
          },
        };
    }
  }

  /**
   * Execute navigation command
   */
  private executeNavigation(intent: VoiceIntent): VoiceCommandResponse {
    if (!intent.route) {
      return {
        success: false,
        message: 'Invalid navigation route',
        feedback: {
          type: 'error',
          message: "I couldn't find that page.",
          shouldSpeak: true,
        },
      };
    }

    // Use React Router for navigation
    window.history.pushState({}, '', intent.route);
    window.dispatchEvent(new PopStateEvent('popstate'));

    return {
      success: true,
      message: `Navigated to ${intent.target}`,
      action: intent,
      feedback: {
        type: 'success',
        message: `Opening ${intent.target}`,
        shouldSpeak: true,
      },
    };
  }

  /**
   * Execute form filling
   */
  private executeFormFill(intent: VoiceIntent): VoiceCommandResponse {
    const { field, value } = intent.parameters || {};

    if (!field || !value) {
      return {
        success: false,
        message: 'Missing field or value for form filling',
        feedback: {
          type: 'error',
          message: 'Please specify both the field and value.',
          shouldSpeak: true,
        },
      };
    }

    // Find and fill the form field
    const fieldElement = this.findFormField(field);
    if (fieldElement) {
      fieldElement.value = value;
      fieldElement.dispatchEvent(new Event('input', { bubbles: true }));
      fieldElement.dispatchEvent(new Event('change', { bubbles: true }));

      return {
        success: true,
        message: `Filled ${field} with ${value}`,
        action: intent,
        feedback: {
          type: 'success',
          message: `Entered ${value} in ${field}`,
          shouldSpeak: true,
        },
      };
    }

    return {
      success: false,
      message: 'Field not found',
      feedback: {
        type: 'error',
        message: `I couldn't find the ${field} field.`,
        shouldSpeak: true,
      },
    };
  }

  /**
   * Execute button click
   */
  private executeButtonClick(intent: VoiceIntent): VoiceCommandResponse {
    const buttonText = intent.parameters?.buttonText || intent.target;

    if (!buttonText) {
      return {
        success: false,
        message: 'No button specified',
        feedback: {
          type: 'error',
          message: 'Please specify which button to click.',
          shouldSpeak: true,
        },
      };
    }

    const button = this.findButton(buttonText);
    if (button) {
      button.click();

      return {
        success: true,
        message: `Clicked ${buttonText} button`,
        action: intent,
        feedback: {
          type: 'success',
          message: `Clicked ${buttonText}`,
          shouldSpeak: true,
        },
      };
    }

    return {
      success: false,
      message: 'Button not found',
      feedback: {
        type: 'error',
        message: `I couldn't find the ${buttonText} button.`,
        shouldSpeak: true,
      },
    };
  }

  /**
   * Execute search command
   */
  private executeSearch(intent: VoiceIntent): VoiceCommandResponse {
    const query = intent.parameters?.query;

    if (!query) {
      return {
        success: false,
        message: 'No search query provided',
        feedback: {
          type: 'error',
          message: 'Please specify what to search for.',
          shouldSpeak: true,
        },
      };
    }

    // Find search input and perform search
    const searchInput = this.findSearchInput();
    if (searchInput) {
      searchInput.value = query;
      searchInput.dispatchEvent(new Event('input', { bubbles: true }));

      // Try to submit the search
      const searchForm = searchInput.closest('form');
      if (searchForm) {
        searchForm.dispatchEvent(new Event('submit', { bubbles: true }));
      }

      return {
        success: true,
        message: `Searching for ${query}`,
        action: intent,
        feedback: {
          type: 'success',
          message: `Searching for ${query}`,
          shouldSpeak: true,
        },
      };
    }

    return {
      success: false,
      message: 'Search input not found',
      feedback: {
        type: 'error',
        message: "I couldn't find the search box.",
        shouldSpeak: true,
      },
    };
  }

  /**
   * Execute help command
   */
  private executeHelp(): VoiceCommandResponse {
    const helpMessage = `Available voice commands:
    - "Go to [page]" - Navigate to a page
    - "Fill [field] with [value]" - Fill form fields
    - "Click [button]" - Click buttons
    - "Search for [query]" - Search content
    - "Help" - Show this help message`;

    return {
      success: true,
      message: 'Help information provided',
      feedback: {
        type: 'info',
        message: helpMessage,
        shouldSpeak: true,
        duration: 10000,
      },
    };
  }

  // Helper methods for DOM manipulation
  private findFormField(
    fieldName: string
  ): HTMLInputElement | HTMLTextAreaElement | null {
    const selectors = [
      `input[name*="${fieldName}" i]`,
      `input[placeholder*="${fieldName}" i]`,
      `input[aria-label*="${fieldName}" i]`,
      `textarea[name*="${fieldName}" i]`,
      `textarea[placeholder*="${fieldName}" i]`,
      `textarea[aria-label*="${fieldName}" i]`,
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector) as
        | HTMLInputElement
        | HTMLTextAreaElement;
      if (element) return element;
    }

    return null;
  }

  private findButton(
    buttonText: string
  ): HTMLButtonElement | HTMLInputElement | null {
    const selectors = [
      `button:contains("${buttonText}")`,
      `input[type="button"][value*="${buttonText}" i]`,
      `input[type="submit"][value*="${buttonText}" i]`,
      `button[aria-label*="${buttonText}" i]`,
      `[role="button"]:contains("${buttonText}")`,
    ];

    // Custom contains selector implementation
    const buttons = document.querySelectorAll(
      'button, input[type="button"], input[type="submit"], [role="button"]'
    );
    for (const button of buttons) {
      const text =
        button.textContent?.toLowerCase() ||
        button.getAttribute('value')?.toLowerCase() ||
        '';
      if (text.includes(buttonText.toLowerCase())) {
        return button as HTMLButtonElement | HTMLInputElement;
      }
    }

    return null;
  }

  private findSearchInput(): HTMLInputElement | null {
    const selectors = [
      'input[type="search"]',
      'input[name*="search" i]',
      'input[placeholder*="search" i]',
      'input[aria-label*="search" i]',
      '.search-input input',
      '#search input',
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector) as HTMLInputElement;
      if (element) return element;
    }

    return null;
  }

  // Utility methods
  private normalizeTranscript(transcript: string): string {
    return transcript
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, '');
  }

  private matchesPattern(transcript: string, pattern: string): boolean {
    const normalizedTranscript = transcript.toLowerCase().trim();
    const normalizedPattern = pattern.toLowerCase().trim();

    // Exact match
    if (normalizedTranscript === normalizedPattern) {
      return true;
    }

    // Check if transcript contains the pattern (for partial matches)
    if (normalizedTranscript.includes(normalizedPattern)) {
      return true;
    }

    // Check if pattern words are all present in transcript (order doesn't matter)
    const patternWords = normalizedPattern.split(/\s+/);
    const transcriptWords = normalizedTranscript.split(/\s+/);

    const allWordsPresent = patternWords.every((word) =>
      transcriptWords.some(
        (tWord) =>
          tWord.includes(word) ||
          word.includes(tWord) ||
          this.isSimilarWord(word, tWord)
      )
    );

    if (allWordsPresent && patternWords.length >= 2) {
      return true;
    }

    return false;
  }

  /**
   * Check if two words are similar (basic similarity check)
   */
  private isSimilarWord(word1: string, word2: string): boolean {
    // Handle common variations
    const variations: Record<string, string[]> = {
      go: ['navigate', 'move', 'take'],
      show: ['display', 'view', 'open'],
      home: ['homepage', 'main'],
      cart: ['basket', 'shopping'],
      products: ['items', 'catalog'],
      settings: ['preferences', 'config'],
    };

    for (const [key, values] of Object.entries(variations)) {
      if (
        (word1 === key && values.includes(word2)) ||
        (word2 === key && values.includes(word1))
      ) {
        return true;
      }
    }

    return false;
  }

  private mapTargetToRoute(target: string): string | null {
    const routeMap: Record<string, string> = {
      home: '/',
      dashboard: '/dashboard',
      profile: '/profile',
      settings: '/settings',
      products: '/products',
      cart: '/cart',
      checkout: '/checkout',
      orders: '/orders',
      login: '/login',
      register: '/register',
      about: '/about',
      contact: '/contact',
      help: '/help',
    };

    return routeMap[target] || null;
  }

  private validateSecurity(
    command: VoiceCommand,
    context: VoiceSecurityContext
  ): { isValid: boolean; reason?: string } {
    // Basic security validation
    if (!context.isVoiceEnabled) {
      return { isValid: false, reason: 'Voice commands are disabled' };
    }

    if (context.riskScore > 70) {
      return { isValid: false, reason: 'High security risk detected' };
    }

    // Check if command requires authentication
    const mapping = this.getCommandMapping(command.intent.action);
    if (mapping?.requiredAuth && !context.userId) {
      return {
        isValid: false,
        reason: 'Authentication required for this command',
      };
    }

    return { isValid: true };
  }

  private getCommandMapping(action: VoiceAction): VoiceCommandMapping | null {
    for (const [key, mapping] of this.commandMappings) {
      if (mapping.intent.action === action) {
        return mapping;
      }
    }
    return null;
  }

  private generateCommandId(): string {
    return `voice_cmd_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private logCommand(
    command: VoiceCommand,
    response: VoiceCommandResponse,
    context: VoiceSecurityContext
  ): void {
    // This will integrate with your existing logging system
    console.log('Voice command executed:', {
      command: command.command,
      intent: command.intent,
      success: response.success,
      userId: context.userId,
      deviceFingerprint: context.deviceFingerprint,
      timestamp: command.timestamp,
    });
  }

  private initializeDefaultCommands(): void {
    // Initialize basic command mappings
    this.commandMappings.set('help', {
      patterns: [
        'help',
        'what can you do',
        'commands',
        'voice commands',
        'show help',
      ],
      intent: { action: VoiceAction.HELP },
      examples: ['help', 'what can you do', 'show commands'],
    });

    this.commandMappings.set('cancel', {
      patterns: ['cancel', 'stop', 'never mind', 'abort', 'stop listening'],
      intent: { action: VoiceAction.CANCEL },
      examples: ['cancel', 'stop', 'never mind'],
    });

    // Navigation commands
    this.commandMappings.set('navigate_home', {
      patterns: [
        'go home',
        'go to home',
        'navigate home',
        'home page',
        'take me home',
      ],
      intent: { action: VoiceAction.NAVIGATE, route: '/', target: 'home' },
      examples: ['go home', 'navigate home', 'take me home'],
    });

    this.commandMappings.set('navigate_dashboard', {
      patterns: [
        'go to dashboard',
        'open dashboard',
        'show dashboard',
        'dashboard',
      ],
      intent: {
        action: VoiceAction.NAVIGATE,
        route: '/dashboard',
        target: 'dashboard',
      },
      examples: ['go to dashboard', 'open dashboard'],
    });

    this.commandMappings.set('navigate_products', {
      patterns: [
        'show products',
        'go to products',
        'open products',
        'view products',
        'products page',
      ],
      intent: {
        action: VoiceAction.NAVIGATE,
        route: '/products',
        target: 'products',
      },
      examples: ['show products', 'go to products'],
    });

    this.commandMappings.set('navigate_cart', {
      patterns: [
        'show cart',
        'view cart',
        'open cart',
        'go to cart',
        'shopping cart',
      ],
      intent: { action: VoiceAction.NAVIGATE, route: '/cart', target: 'cart' },
      examples: ['show cart', 'view cart', 'open cart'],
    });

    this.commandMappings.set('navigate_settings', {
      patterns: [
        'go to settings',
        'open settings',
        'show settings',
        'settings page',
      ],
      intent: {
        action: VoiceAction.NAVIGATE,
        route: '/settings',
        target: 'settings',
      },
      examples: ['go to settings', 'open settings'],
    });

    // Search commands
    this.commandMappings.set('search', {
      patterns: ['search', 'find', 'look for', 'search for'],
      intent: { action: VoiceAction.SEARCH },
      examples: ['search for laptops', 'find shoes', 'look for phones'],
    });

    // Form interaction commands
    this.commandMappings.set('submit_form', {
      patterns: ['submit', 'submit form', 'send form', 'save form'],
      intent: { action: VoiceAction.SUBMIT },
      examples: ['submit', 'submit form', 'save form'],
    });

    // Button click commands
    this.commandMappings.set('click_login', {
      patterns: ['login', 'log in', 'sign in', 'click login'],
      intent: { action: VoiceAction.CLICK_BUTTON, target: 'login' },
      examples: ['login', 'sign in', 'click login'],
    });

    this.commandMappings.set('click_logout', {
      patterns: ['logout', 'log out', 'sign out', 'click logout'],
      intent: { action: VoiceAction.CLICK_BUTTON, target: 'logout' },
      examples: ['logout', 'sign out', 'click logout'],
    });
  }
}

export const voiceCommandProcessor = VoiceCommandProcessor.getInstance();

// Export additional utility functions
export const VoiceCommandUtils = {
  normalizeTranscript: (transcript: string): string => {
    return transcript
      .toLowerCase()
      .trim()
      .replace(/[^\w\s]/g, '');
  },

  extractParameters: (
    transcript: string,
    pattern: RegExp
  ): Record<string, string> => {
    const match = transcript.match(pattern);
    if (!match) return {};

    const params: Record<string, string> = {};
    match.slice(1).forEach((value, index) => {
      params[`param${index + 1}`] = value;
    });

    return params;
  },

  findElementByText: (text: string, tagName?: string): Element | null => {
    const xpath = tagName
      ? `//${tagName}[contains(translate(text(), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '${text.toLowerCase()}')]`
      : `//*[contains(translate(text(), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '${text.toLowerCase()}')]`;

    const result = document.evaluate(
      xpath,
      document,
      null,
      XPathResult.FIRST_ORDERED_NODE_TYPE,
      null
    );
    return result.singleNodeValue as Element;
  },
};
