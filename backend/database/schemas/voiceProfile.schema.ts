import mongoose, { Schema, Document } from 'mongoose';

export interface IVoiceProfile extends Document {
  userId: mongoose.Types.ObjectId;
  voiceSignature: string; // Encrypted voice biometric data
  voiceCommands: {
    command: string;
    frequency: number;
    lastUsed: Date;
  }[];
  preferences: {
    language: string;
    speechRate: number;
    volume: number;
    voiceGender: 'male' | 'female' | 'neutral';
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const VoiceProfileSchema: Schema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  voiceSignature: {
    type: String,
    required: true,
    select: false // Don't include in regular queries for security
  },
  voiceCommands: [{
    command: {
      type: String,
      required: true
    },
    frequency: {
      type: Number,
      default: 1
    },
    lastUsed: {
      type: Date,
      default: Date.now
    }
  }],
  preferences: {
    language: {
      type: String,
      default: 'en-US'
    },
    speechRate: {
      type: Number,
      default: 1.0,
      min: 0.5,
      max: 2.0
    },
    volume: {
      type: Number,
      default: 0.8,
      min: 0.0,
      max: 1.0
    },
    voiceGender: {
      type: String,
      enum: ['male', 'female', 'neutral'],
      default: 'neutral'
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
VoiceProfileSchema.index({ userId: 1 });
VoiceProfileSchema.index({ 'voiceCommands.command': 1 });

export default mongoose.model<IVoiceProfile>('VoiceProfile', VoiceProfileSchema);
