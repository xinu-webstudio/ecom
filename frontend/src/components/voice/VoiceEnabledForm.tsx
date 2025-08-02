import React, { useState, useRef, useEffect } from 'react';
import {
  useVoiceRecognition,
  useTextToSpeech,
} from '../../hooks/useVoiceRecognition';
import { toast } from 'react-toastify';

interface VoiceEnabledFormProps {
  fields: Array<{
    name: string;
    label: string;
    type: 'text' | 'email' | 'number' | 'textarea';
    required?: boolean;
    placeholder?: string;
  }>;
  onSubmit: (data: Record<string, any>) => void;
  initialData?: Record<string, any>;
}

export const VoiceEnabledForm: React.FC<VoiceEnabledFormProps> = ({
  fields,
  onSubmit,
  initialData = {},
}) => {
  const [formData, setFormData] = useState<Record<string, any>>(initialData);
  const [activeField, setActiveField] = useState<string | null>(null);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0);

  const inputRefs = useRef<
    Record<string, HTMLInputElement | HTMLTextAreaElement>
  >({});

  const {
    transcript,
    confidence,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useVoiceRecognition({
    continuous: false,
    interimResults: false,
  });

  const { speak, isSpeaking } = useTextToSpeech();

  useEffect(() => {
    if (transcript && confidence > 0.7 && activeField) {
      handleVoiceInput(transcript);
      resetTranscript();
    }
  }, [transcript, confidence, activeField]);

  const handleVoiceInput = (input: string) => {
    if (!activeField) return;

    const field = fields.find((f) => f.name === activeField);
    if (!field) return;

    let processedInput = input.trim();

    // Process input based on field type
    switch (field.type) {
      case 'email':
        processedInput = processEmailInput(input);
        break;
      case 'number':
        processedInput = processNumberInput(input);
        break;
      default:
        processedInput = input;
    }

    setFormData((prev) => ({
      ...prev,
      [activeField]: processedInput,
    }));

    // Focus the input to show the value
    const inputElement = inputRefs.current[activeField];
    if (inputElement) {
      inputElement.value = processedInput;
      inputElement.focus();
    }

    speak(`Field ${field.label} updated with: ${processedInput}`);

    if (isVoiceMode) {
      // Auto-advance to next field in voice mode
      setTimeout(() => {
        moveToNextField();
      }, 1500);
    }
  };

  const processEmailInput = (input: string): string => {
    // Convert spoken email to text
    return input
      .toLowerCase()
      .replace(/\s+at\s+/g, '@')
      .replace(/\s+dot\s+/g, '.')
      .replace(/\s+/g, '');
  };

  const processNumberInput = (input: string): string => {
    // Extract numbers from spoken input
    const numberWords: Record<string, string> = {
      zero: '0',
      one: '1',
      two: '2',
      three: '3',
      four: '4',
      five: '5',
      six: '6',
      seven: '7',
      eight: '8',
      nine: '9',
    };

    let result = input.toLowerCase();
    Object.entries(numberWords).forEach(([word, digit]) => {
      result = result.replace(new RegExp(word, 'g'), digit);
    });

    return result.replace(/[^\d]/g, '');
  };

  const startVoiceMode = () => {
    setIsVoiceMode(true);
    setCurrentFieldIndex(0);
    const firstField = fields[0];
    if (firstField) {
      setActiveField(firstField.name);
      speak(`Voice mode activated. Please provide ${firstField.label}`);
      setTimeout(() => {
        startListening();
      }, 2000);
    }
  };

  const stopVoiceMode = () => {
    setIsVoiceMode(false);
    setActiveField(null);
    stopListening();
    speak('Voice mode deactivated');
  };

  const moveToNextField = () => {
    const nextIndex = currentFieldIndex + 1;
    if (nextIndex < fields.length) {
      setCurrentFieldIndex(nextIndex);
      const nextField = fields[nextIndex];
      setActiveField(nextField.name);
      speak(`Next field: ${nextField.label}`);
      setTimeout(() => {
        startListening();
      }, 1500);
    } else {
      // All fields completed
      speak(
        'All fields completed. You can now submit the form or make changes.'
      );
      setIsVoiceMode(false);
      setActiveField(null);
    }
  };

  const moveToPreviousField = () => {
    const prevIndex = currentFieldIndex - 1;
    if (prevIndex >= 0) {
      setCurrentFieldIndex(prevIndex);
      const prevField = fields[prevIndex];
      setActiveField(prevField.name);
      speak(`Previous field: ${prevField.label}`);
      setTimeout(() => {
        startListening();
      }, 1500);
    }
  };

  const startFieldVoiceInput = (fieldName: string) => {
    setActiveField(fieldName);
    const field = fields.find((f) => f.name === fieldName);
    if (field) {
      speak(`Please provide ${field.label}`);
      setTimeout(() => {
        startListening();
      }, 1500);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    const missingFields = fields
      .filter((field) => field.required && !formData[field.name])
      .map((field) => field.label);

    if (missingFields.length > 0) {
      const message = `Please fill in required fields: ${missingFields.join(', ')}`;
      toast.error(message);
      speak(message);
      return;
    }

    onSubmit(formData);
    speak('Form submitted successfully');
  };

  const handleInputChange = (fieldName: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  if (!isSupported) {
    return (
      <div className="voice-form-error">
        <p>Voice input is not supported in this browser.</p>
        <form onSubmit={handleSubmit}>
          {fields.map((field) => (
            <div key={field.name} className="form-field">
              <label>
                {field.label} {field.required && '*'}
              </label>
              {field.type === 'textarea' ? (
                <textarea
                  placeholder={field.placeholder}
                  value={formData[field.name] || ''}
                  onChange={(e) =>
                    handleInputChange(field.name, e.target.value)
                  }
                  required={field.required}
                />
              ) : (
                <input
                  type={field.type}
                  placeholder={field.placeholder}
                  value={formData[field.name] || ''}
                  onChange={(e) =>
                    handleInputChange(field.name, e.target.value)
                  }
                  required={field.required}
                />
              )}
            </div>
          ))}
          <button type="submit">Submit</button>
        </form>
      </div>
    );
  }

  return (
    <div className="voice-enabled-form">
      <div className="voice-controls">
        {!isVoiceMode ? (
          <button
            onClick={startVoiceMode}
            className="start-voice-btn"
            disabled={isSpeaking}
          >
            🎤 Start Voice Mode
          </button>
        ) : (
          <div className="voice-mode-controls">
            <button onClick={stopVoiceMode} className="stop-voice-btn">
              ❌ Stop Voice Mode
            </button>
            <button
              onClick={moveToPreviousField}
              disabled={currentFieldIndex === 0}
              className="prev-field-btn"
            >
              ⬅️ Previous Field
            </button>
            <button
              onClick={moveToNextField}
              disabled={currentFieldIndex >= fields.length - 1}
              className="next-field-btn"
            >
              ➡️ Next Field
            </button>
          </div>
        )}
      </div>

      {isVoiceMode && (
        <div className="voice-status">
          <p>Voice Mode Active - Field: {fields[currentFieldIndex]?.label}</p>
          {isListening && <p className="listening">🎤 Listening...</p>}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {fields.map((field, index) => (
          <div
            key={field.name}
            className={`form-field ${activeField === field.name ? 'active' : ''}`}
          >
            <label>
              {field.label} {field.required && '*'}
              {!isVoiceMode && (
                <button
                  type="button"
                  onClick={() => startFieldVoiceInput(field.name)}
                  className="field-voice-btn"
                  disabled={isListening || isSpeaking}
                >
                  🎤
                </button>
              )}
            </label>

            {field.type === 'textarea' ? (
              <textarea
                ref={(el) => {
                  if (el) inputRefs.current[field.name] = el;
                }}
                placeholder={field.placeholder}
                value={formData[field.name] || ''}
                onChange={(e) => handleInputChange(field.name, e.target.value)}
                required={field.required}
                className={activeField === field.name ? 'voice-active' : ''}
              />
            ) : (
              <input
                ref={(el) => {
                  if (el) inputRefs.current[field.name] = el;
                }}
                type={field.type}
                placeholder={field.placeholder}
                value={formData[field.name] || ''}
                onChange={(e) => handleInputChange(field.name, e.target.value)}
                required={field.required}
                className={activeField === field.name ? 'voice-active' : ''}
              />
            )}
          </div>
        ))}

        <button type="submit" className="submit-btn">
          Submit Form
        </button>
      </form>

      <style>{`
        .voice-enabled-form {
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }

        .voice-controls {
          margin-bottom: 20px;
          text-align: center;
        }

        .voice-mode-controls {
          display: flex;
          gap: 10px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .voice-status {
          background: #e3f2fd;
          padding: 10px;
          border-radius: 5px;
          margin-bottom: 20px;
          text-align: center;
        }

        .listening {
          color: #4CAF50;
          font-weight: bold;
        }

        .form-field {
          margin-bottom: 20px;
          position: relative;
        }

        .form-field.active {
          border: 2px solid #4CAF50;
          padding: 10px;
          border-radius: 5px;
          background: #f0f8f0;
        }

        .form-field label {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 5px;
          font-weight: bold;
        }

        .field-voice-btn {
          background: #2196F3;
          color: white;
          border: none;
          padding: 5px 10px;
          border-radius: 3px;
          cursor: pointer;
          font-size: 12px;
        }

        .form-field input,
        .form-field textarea {
          width: 100%;
          padding: 10px;
          border: 1px solid #ddd;
          border-radius: 5px;
          font-size: 16px;
        }

        .form-field input.voice-active,
        .form-field textarea.voice-active {
          border-color: #4CAF50;
          box-shadow: 0 0 5px rgba(76, 175, 80, 0.3);
        }

        .submit-btn {
          background: #4CAF50;
          color: white;
          padding: 12px 24px;
          border: none;
          border-radius: 5px;
          font-size: 16px;
          cursor: pointer;
          width: 100%;
        }

        .submit-btn:hover {
          background: #45a049;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};
