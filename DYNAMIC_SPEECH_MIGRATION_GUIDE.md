# Dynamic Speech Recognition Migration Guide

This guide outlines how to migrate from the current static command system to dynamic speech recognition while maintaining backward compatibility.

## Current Architecture

The voice recognition system is now structured to support multiple processing modes:

### Processing Modes
- **Static Mode** (Current): Uses predefined command patterns
- **Dynamic Mode** (Future): Uses AI/ML for natural language understanding
- **Hybrid Mode** (Recommended): Combines both approaches

## Migration Strategy

### Phase 1: Preparation (Current)
✅ **Completed:**
- Enhanced voice recognition service with mode support
- Created interfaces for dynamic processors
- Added configuration options for future processors
- Implemented hybrid processing architecture

### Phase 2: Dynamic Processor Integration (Next Steps)

#### 2.1 Choose a Dynamic Processing Approach

**Option A: TensorFlow.js (Client-side)**
```typescript
import { NLPVoiceProcessor } from '../types/dynamicVoice.types';

class TensorFlowVoiceProcessor implements NLPVoiceProcessor {
  async loadModel(modelUrl: string): Promise<boolean> {
    // Load TensorFlow.js model for intent classification
  }
  
  async processCommand(transcript: string, confidence: number, context: VoiceSecurityContext): Promise<VoiceCommandResponse> {
    // Use loaded model to classify intent and extract entities
  }
}
```

**Option B: Cloud-based (OpenAI, Google, etc.)**
```typescript
import { CloudVoiceProcessor } from '../types/dynamicVoice.types';

class OpenAIVoiceProcessor implements CloudVoiceProcessor {
  async processWithCloud(transcript: string, context: DynamicProcessingContext): Promise<DynamicProcessingResult> {
    // Send to OpenAI API for natural language understanding
  }
}
```

**Option C: Hybrid Local + Cloud**
```typescript
class HybridVoiceProcessor implements DynamicVoiceProcessor {
  constructor(
    private localProcessor: NLPVoiceProcessor,
    private cloudProcessor: CloudVoiceProcessor
  ) {}
  
  async processCommand(transcript: string, confidence: number, context: VoiceSecurityContext): Promise<VoiceCommandResponse> {
    // Try local first, fallback to cloud if needed
  }
}
```

#### 2.2 Implementation Steps

1. **Install Dependencies**
```bash
# For TensorFlow.js approach
npm install @tensorflow/tfjs @tensorflow/tfjs-node

# For OpenAI approach
npm install openai

# For Google Cloud approach
npm install @google-cloud/speech @google-cloud/language
```

2. **Create Dynamic Processor**
```typescript
// Example: OpenAI-based processor
import { DynamicVoiceProcessor, DynamicProcessorConfig } from '../types/dynamicVoice.types';

export class OpenAIVoiceProcessor implements DynamicVoiceProcessor {
  private config: DynamicProcessorConfig;
  private openai: any; // OpenAI client
  
  constructor(config: DynamicProcessorConfig) {
    this.config = config;
    // Initialize OpenAI client
  }
  
  async processCommand(transcript: string, confidence: number, context: VoiceSecurityContext): Promise<VoiceCommandResponse> {
    try {
      const prompt = this.buildPrompt(transcript, context);
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.3,
      });
      
      return this.parseOpenAIResponse(response, transcript);
    } catch (error) {
      return {
        success: false,
        message: 'Dynamic processing failed',
        feedback: {
          type: 'error',
          message: 'Could not understand the command',
          shouldSpeak: true,
        },
      };
    }
  }
  
  private buildPrompt(transcript: string, context: VoiceSecurityContext): string {
    return `
      Analyze this voice command and return a JSON response with the intent and parameters:
      Command: "${transcript}"
      
      Available actions: navigate, search, fill_form, click_button, help, cancel
      Available routes: /, /dashboard, /products, /cart, /settings
      
      Return format:
      {
        "action": "navigate|search|fill_form|click_button|help|cancel",
        "target": "target_name",
        "route": "/route_path",
        "parameters": {}
      }
    `;
  }
}
```

3. **Configure Voice Service for Dynamic Processing**
```typescript
import { voiceRecognitionService } from '../services/voiceRecognition.service';
import { OpenAIVoiceProcessor } from '../services/openaiVoiceProcessor';

// Initialize dynamic processor
const dynamicProcessor = new OpenAIVoiceProcessor({
  confidenceThreshold: 0.8,
  enableContextualUnderstanding: true,
  enableIntentLearning: false,
  enableEntityExtraction: true,
  batchSize: 1,
  maxProcessingTime: 3000,
  fallbackToStatic: true,
  staticProcessorWeight: 0.3,
});

// Configure voice service for hybrid mode
voiceRecognitionService.setCommandProcessing({
  enabled: true,
  autoExecute: false,
  mode: 'hybrid', // Try static first, fallback to dynamic
  dynamicProcessor: dynamicProcessor,
});
```

### Phase 3: Training and Optimization

#### 3.1 Convert Static Commands to Training Data
```typescript
import { VoiceMigrationUtils } from '../types/dynamicVoice.types';

const migrationUtils: VoiceMigrationUtils = {
  convertStaticToTrainingData(staticMappings) {
    const trainingData = [];
    
    for (const [key, mapping] of staticMappings) {
      trainingData.push({
        command: key,
        intent: mapping.intent,
        examples: mapping.patterns,
        metadata: {
          difficulty: 'easy',
          category: mapping.intent.action,
          tags: ['static', 'predefined'],
        },
      });
    }
    
    return trainingData;
  },
};
```

#### 3.2 Performance Monitoring
```typescript
import { ProcessorPerformanceMonitor } from '../types/dynamicVoice.types';

const performanceMonitor: ProcessorPerformanceMonitor = {
  trackProcessing(transcript, processingTime, success, confidence) {
    // Log metrics for analysis
    console.log({
      transcript,
      processingTime,
      success,
      confidence,
      timestamp: new Date(),
    });
  },
  
  getStatistics() {
    // Return aggregated performance data
  },
  
  getOptimizationRecommendations() {
    // Analyze performance and suggest improvements
  },
};
```

## Configuration Examples

### Development Configuration
```typescript
const devConfig = {
  mode: 'static', // Use static commands for development
  enableCommandProcessing: true,
  autoExecute: false,
};
```

### Production Configuration
```typescript
const prodConfig = {
  mode: 'hybrid', // Best of both worlds
  enableCommandProcessing: true,
  autoExecute: false,
  dynamicProcessor: new OpenAIVoiceProcessor({
    confidenceThreshold: 0.8,
    enableContextualUnderstanding: true,
    maxProcessingTime: 2000,
    fallbackToStatic: true,
  }),
};
```

### High-Performance Configuration
```typescript
const highPerfConfig = {
  mode: 'dynamic', // Full dynamic processing
  enableCommandProcessing: true,
  autoExecute: true, // Auto-execute high-confidence commands
  dynamicProcessor: new TensorFlowVoiceProcessor({
    confidenceThreshold: 0.9,
    enableContextualUnderstanding: true,
    enableIntentLearning: true,
    maxProcessingTime: 1000,
  }),
};
```

## Testing Dynamic Processors

### Unit Tests
```typescript
describe('Dynamic Voice Processor', () => {
  let processor: DynamicVoiceProcessor;
  
  beforeEach(() => {
    processor = new OpenAIVoiceProcessor(testConfig);
  });
  
  test('should process natural language commands', async () => {
    const result = await processor.processCommand(
      'I want to buy some shoes',
      0.9,
      mockSecurityContext
    );
    
    expect(result.success).toBe(true);
    expect(result.action?.action).toBe('search');
    expect(result.action?.parameters?.query).toBe('shoes');
  });
});
```

### Integration Tests
```typescript
describe('Hybrid Processing', () => {
  test('should fallback from static to dynamic', async () => {
    // Configure hybrid mode
    voiceRecognitionService.setCommandProcessing({
      mode: 'hybrid',
      dynamicProcessor: mockDynamicProcessor,
    });
    
    // Test with command not in static mappings
    const result = await voiceRecognitionService.processVoiceCommand(
      'find me a red jacket in size medium',
      0.8
    );
    
    // Should succeed via dynamic processor
    expect(result).toBeDefined();
  });
});
```

## Migration Checklist

### ✅ Phase 1: Foundation (Completed)
- [x] Enhanced voice recognition service architecture
- [x] Added processing mode support (static/dynamic/hybrid)
- [x] Created dynamic processor interfaces
- [x] Implemented configuration system
- [x] Added backward compatibility

### 🔄 Phase 2: Implementation (Next Steps)
- [ ] Choose dynamic processing approach (TensorFlow.js/Cloud/Hybrid)
- [ ] Implement dynamic processor class
- [ ] Add API integration (if using cloud services)
- [ ] Create training data from static commands
- [ ] Implement performance monitoring

### 🔄 Phase 3: Optimization (Future)
- [ ] Train custom models for domain-specific commands
- [ ] Implement contextual understanding
- [ ] Add intent learning capabilities
- [ ] Optimize for performance and accuracy
- [ ] Add multi-language support

## Best Practices

1. **Start with Hybrid Mode**: Provides best user experience during transition
2. **Monitor Performance**: Track accuracy and response times
3. **Gradual Migration**: Move commands from static to dynamic incrementally
4. **Fallback Strategy**: Always have static commands as backup
5. **User Feedback**: Collect user feedback on command recognition accuracy

## Troubleshooting

### Common Issues
1. **High Latency**: Use local processing or optimize cloud calls
2. **Low Accuracy**: Improve training data or adjust confidence thresholds
3. **API Costs**: Implement caching and request optimization
4. **Offline Support**: Use TensorFlow.js for offline capabilities

This migration guide ensures a smooth transition to dynamic speech recognition while maintaining the reliability of the current static command system.
