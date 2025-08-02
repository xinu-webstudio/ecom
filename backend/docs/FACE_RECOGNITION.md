# Face Recognition Service Documentation

This document describes the implementation of facial recognition using face-api.js as an alternative to the original facial recognition service.

## Overview

The project now includes two facial recognition implementations:

1. **Original Service** (`facialRecognition.service.ts`) - Basic hash-based implementation
2. **ML Service** (`FacialRecognition-faceapi.service.ts`) - Advanced ML-based implementation using face-api.js

## Face-API.js Service Features

### Core Capabilities
- **Real Face Detection**: Uses SSD MobileNet v1 for accurate face detection
- **Facial Landmarks**: 68-point facial landmark detection
- **Face Descriptors**: 128-dimensional face embeddings for recognition
- **Age & Gender Detection**: Optional demographic analysis
- **Expression Recognition**: Emotion detection capabilities
- **Quality Validation**: Comprehensive face quality checks
- **Liveness Detection**: Basic anti-spoofing measures

### Technical Specifications
- **Models Used**:
  - SSD MobileNet v1 (face detection)
  - Face Landmark 68 Net (landmark detection)
  - Face Recognition Net (face embeddings)
  - Age Gender Net (demographic analysis)
  - Face Expression Net (emotion recognition)

- **Performance**:
  - Confidence threshold: 0.5 (configurable)
  - Matching distance threshold: 0.6 (configurable)
  - Image processing: 640x480 resolution
  - Storage: JSON file-based descriptor storage

## Setup Instructions

### 1. Install Dependencies
The required packages are already installed:
```bash
npm install face-api.js canvas sharp
```

### 2. Download Models
Run the setup script to download face-api.js models:
```bash
node scripts/setup-face-models.js
```

This will create:
- `./models/` directory with all required model files
- `./data/` directory for storing face descriptors

### 3. Initialize Service
The service auto-initializes on startup. You can also manually initialize:
```typescript
import { mlFaceService } from './api/services/FacialRecognition-faceapi.service';
await mlFaceService.initialize();
```

## API Endpoints

### Base URL: `/api/v1/en/face-recognition`

#### 1. Enroll Face (ML Service)
```http
POST /enroll/ml
Content-Type: multipart/form-data

Body:
- userId: string (required)
- image: file (required, max 5MB)
```

**Response:**
```json
{
  "success": true,
  "message": "Face registered successfully"
}
```

#### 2. Authenticate Face (ML Service)
```http
POST /authenticate/ml
Content-Type: multipart/form-data

Body:
- image: file (required, max 5MB)
```

**Response:**
```json
{
  "success": true,
  "userId": "user123",
  "confidence": 85,
  "message": "Face authenticated successfully"
}
```

#### 3. Get Service Statistics
```http
GET /stats
```

**Response:**
```json
{
  "success": true,
  "data": {
    "mlService": {
      "totalUsers": 5,
      "totalDescriptors": 12,
      "isInitialized": true
    },
    "originalService": {
      "isInitialized": true
    }
  }
}
```

#### 4. Delete User Face Data
```http
DELETE /user/:userId
```

**Response:**
```json
{
  "success": true,
  "message": "User face data deleted successfully",
  "deleted": true
}
```

#### 5. Update Matching Threshold
```http
PUT /threshold
Content-Type: application/json

Body:
{
  "threshold": 0.7
}
```

## Usage Examples

### Frontend Integration
```javascript
// Enroll user face
const enrollFace = async (userId, imageFile) => {
  const formData = new FormData();
  formData.append('userId', userId);
  formData.append('image', imageFile);

  const response = await fetch('/api/v1/en/face-recognition/enroll/ml', {
    method: 'POST',
    body: formData
  });

  return response.json();
};

// Authenticate user
const authenticateFace = async (imageFile) => {
  const formData = new FormData();
  formData.append('image', imageFile);

  const response = await fetch('/api/v1/en/face-recognition/authenticate/ml', {
    method: 'POST',
    body: formData
  });

  return response.json();
};
```

### Backend Service Usage
```typescript
import { mlFaceService } from './api/services/FacialRecognition-faceapi.service';

// Register a user's face
const result = await mlFaceService.registerUserFace(userId, imageBuffer);

// Authenticate a user
const authResult = await mlFaceService.authenticateUser(imageBuffer);

// Get service statistics
const stats = mlFaceService.getStats();
```

## Quality Requirements

### Image Requirements
- **Format**: JPEG, PNG, WebP
- **Size**: Maximum 5MB
- **Resolution**: Minimum 640x480 recommended
- **Face Size**: Minimum 100x100 pixels
- **Orientation**: Face should be upright (max 15° tilt)
- **Quality**: Clear, well-lit images

### Face Quality Checks
- Detection confidence > 0.5
- Face size validation
- Eye landmark detection
- Face orientation check
- Basic liveness detection

## Configuration

### Environment Variables
```env
# Optional: Custom model path
FACE_MODELS_PATH=./models

# Optional: Custom data storage path
FACE_DATA_PATH=./data
```

### Service Configuration
```typescript
// Update matching threshold (0-1, lower = stricter)
mlFaceService.updateThreshold(0.7);

// Get current configuration
const stats = mlFaceService.getStats();
```

## Testing

### Run Test Script
```bash
node scripts/test-face-api.js
```

### Manual Testing
1. Place a test image at `./public/uploads/sample-face.jpg`
2. Run the test script
3. Check console output for results

## Troubleshooting

### Common Issues

1. **Models not loading**
   - Ensure models are downloaded: `node scripts/setup-face-models.js`
   - Check models directory exists and contains files

2. **Canvas/Sharp errors**
   - Reinstall native dependencies: `npm rebuild`
   - Check Node.js version compatibility

3. **Memory issues**
   - Reduce image size before processing
   - Implement image preprocessing

4. **Low accuracy**
   - Ensure good quality images
   - Adjust confidence threshold
   - Use multiple face samples per user

### Performance Optimization
- Use image preprocessing (Sharp)
- Implement caching for descriptors
- Consider batch processing for multiple faces
- Monitor memory usage with large datasets

## Security Considerations

- Face descriptors are stored locally (not biometric data)
- Implement rate limiting for API endpoints
- Validate image file types and sizes
- Consider encryption for stored descriptors
- Implement proper authentication for management endpoints

## Migration from Original Service

The new ML service is designed to work alongside the original service. You can:

1. Use both services simultaneously
2. Gradually migrate users to the ML service
3. Compare results between services
4. Fall back to original service if needed

Both services use the same API pattern for easy migration.
