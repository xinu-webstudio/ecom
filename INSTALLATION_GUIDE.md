# Voice-Interactive E-commerce Application - Installation Guide

## Prerequisites

- Node.js 18+ and npm/yarn
- MongoDB 4.4+
- Redis 6.0+
- Azure Cognitive Services account
- OpenAI API account

## Backend Dependencies Installation

Navigate to the backend directory and install the required packages:

```bash
cd backend

# Core AI and Voice Processing Dependencies
npm install @azure/cognitiveservices-speech-sdk
npm install openai
npm install face-api.js
npm install canvas
npm install @google-cloud/speech
npm install aws-sdk

# Additional Backend Dependencies
npm install multer-gridfs-storage
npm install gridfs-stream
npm install rate-limiter-flexible
npm install crypto-js
npm install node-cron
npm install compression

# Development Dependencies
npm install --save-dev @types/canvas
npm install --save-dev @types/multer-gridfs-storage
```

## Frontend Dependencies Installation

Navigate to the frontend directory and install the required packages:

```bash
cd frontend

# Voice and Facial Recognition Dependencies
npm install @azure/cognitiveservices-speech-sdk
npm install face-api.js
npm install react-speech-kit
npm install recordrtc

# Additional Frontend Dependencies
npm install react-webcam
npm install react-voice-recorder
npm install web-speech-api
npm install @types/dom-speech-recognition

# UI and Utility Dependencies
npm install react-hotkeys-hook
npm install react-use-gesture
npm install framer-motion
```

## Environment Configuration

1. Copy the environment template:
```bash
cp backend/.env.example backend/.env
```

2. Configure your API keys and settings in `backend/.env`:

### Required API Keys:
- **Azure Speech Services**: Get from Azure Portal → Cognitive Services → Speech
- **OpenAI API**: Get from OpenAI Platform → API Keys
- **MongoDB URI**: Your MongoDB connection string
- **Redis URL**: Your Redis connection string

### Azure Cognitive Services Setup:
1. Create an Azure account
2. Create a Speech Service resource
3. Copy the key and region to your .env file
4. Optionally create a Face API resource for enhanced facial recognition

### OpenAI Setup:
1. Create an OpenAI account
2. Generate an API key
3. Add to your .env file

## Database Setup

1. Start MongoDB and Redis services
2. Run database migrations (if any):
```bash
cd backend
npm run migrate
```

## Face-api.js Models Setup

Download the required face recognition models:

```bash
# Create models directory in backend
mkdir -p backend/models

# Download face-api.js models (you'll need to download these manually)
# Place the following files in backend/models/:
# - tiny_face_detector_model-weights_manifest.json
# - tiny_face_detector_model-shard1
# - face_landmark_68_model-weights_manifest.json
# - face_landmark_68_model-shard1
# - face_recognition_model-weights_manifest.json
# - face_recognition_model-shard1
```

## Development Setup

1. Start the backend server:
```bash
cd backend
npm run dev
```

2. Start the frontend development server:
```bash
cd frontend
npm run dev
```

## Production Deployment

### Backend Production Build:
```bash
cd backend
npm run build
npm start
```

### Frontend Production Build:
```bash
cd frontend
npm run build
```

## Security Considerations

1. **Biometric Data Encryption**: Ensure `BIOMETRIC_ENCRYPTION_KEY` is a strong 32-character key
2. **HTTPS**: Always use HTTPS in production for biometric data transmission
3. **Rate Limiting**: Configure appropriate rate limits for voice/facial recognition endpoints
4. **Data Retention**: Set appropriate retention policies for biometric data
5. **CORS**: Configure CORS properly for your domain

## Testing

Run the test suites:

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## Browser Compatibility

### Voice Recognition Support:
- Chrome 25+
- Firefox 44+
- Safari 14.1+
- Edge 79+

### Camera Access Support:
- Chrome 21+
- Firefox 17+
- Safari 11+
- Edge 12+

## Troubleshooting

### Common Issues:

1. **Microphone Access Denied**:
   - Ensure HTTPS is used
   - Check browser permissions
   - Test with different browsers

2. **Camera Access Issues**:
   - Verify camera permissions
   - Check if camera is being used by other applications
   - Test camera functionality in browser

3. **Azure Speech Service Errors**:
   - Verify API key and region
   - Check quota limits
   - Ensure network connectivity

4. **Face Recognition Not Working**:
   - Verify face-api.js models are properly loaded
   - Check lighting conditions
   - Ensure face is clearly visible

5. **Performance Issues**:
   - Optimize image sizes for facial recognition
   - Implement proper caching
   - Consider using CDN for model files

## Performance Optimization

1. **Voice Recognition**:
   - Use appropriate confidence thresholds
   - Implement voice activity detection
   - Cache frequently used voice commands

2. **Facial Recognition**:
   - Optimize image quality vs. processing speed
   - Use appropriate face detection thresholds
   - Implement face template caching

3. **General**:
   - Enable compression
   - Use Redis for session management
   - Implement proper error handling and retries

## Monitoring and Logging

Set up monitoring for:
- Voice recognition accuracy
- Facial recognition success rates
- API response times
- Error rates
- User engagement metrics

## Support

For technical support or questions:
1. Check the troubleshooting section
2. Review API documentation
3. Check browser console for errors
4. Verify environment configuration
