import { Request } from "express";
import multer, { FileFilterCallback } from "multer";
import path from "path";
import fs from "fs/promises";
import { logger } from "../../utils/logger";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";
import pLimit from "p-limit";
import { Readable } from "stream";

// Constants
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/svg+xml",
  "image/webp",
  "application/octet-stream",
]);
const ALLOWED_FILE_EXTENSIONS = /\.(jpg|jpeg|png|svg|webp)$/i;
const STORAGE_PATH = path.join(process.cwd(), "public");
const UPLOAD_PATH = path.join(STORAGE_PATH, "uploads");
const DOCUMENT_PATH = path.join(STORAGE_PATH, "documents");
const MAX_CONCURRENT_UPLOADS = 5;

// Image processing configurations with quality settings
const IMAGE_CONFIGS = {
  thumbnail: {
    width: 150,
    height: 150,
    quality: { jpeg: 75, png: 80, webp: 70 }
  },
  medium: {
    width: 800,
    height: 800,
    quality: { jpeg: 85, png: 90, webp: 80 }
  },
  original: {
    width: 1920,
    height: 1080,
    quality: { jpeg: 90, png: 95, webp: 85 }
  },
};

// Compression settings for different use cases
const COMPRESSION_SETTINGS = {
  mobile: {
    preferWebP: true,
    generateSizes: ['thumbnail', 'medium'],
    defaultQuality: { jpeg: 80, png: 85, webp: 75 }
  },
  web: {
    preferWebP: true,
    generateSizes: ['thumbnail', 'medium', 'original'],
    defaultQuality: { jpeg: 85, png: 90, webp: 80 }
  }
};

// Function to detect image type from buffer
const detectImageType = (buffer: Buffer): string | null => {
  // Check for PNG
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }
  // Check for JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // Check for WebP
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  // Check for SVG (text-based format)
  const possibleSvg = buffer.toString("ascii", 0, 100).toLowerCase();
  if (possibleSvg.includes("<svg") || possibleSvg.includes("<?xml")) {
    return "image/svg+xml";
  }
  return null;
};

// Initialize upload directories
const initializeUploadDirs = async () => {
  try {
    // Ensure the main upload directories exist
    await fs.mkdir(UPLOAD_PATH, { recursive: true });
    await fs.mkdir(DOCUMENT_PATH, { recursive: true });

    // Create subdirectories for different sizes
    for (const size of Object.keys(IMAGE_CONFIGS)) {
      await fs.mkdir(path.join(UPLOAD_PATH, size), { recursive: true });
    }

    logger.info("Upload directories initialized successfully");
  } catch (error) {
    logger.error("Failed to initialize upload directories:", error);
    throw error;
  }
};

// Initialize on startup
initializeUploadDirs().catch((err) => {
  logger.error("Critical error during initialization:", err);
  process.exit(1);
});

// File filter function with enhanced validation
const fileFilter = (
  req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback,
) => {
  try {
    // Check mime type
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(
        new Error(
          `Invalid file type: ${file.mimetype}. Only JPEG, JPG, PNG, WebP, and SVG are allowed`,
        ),
      );
      return;
    }

    // Check file extension
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_FILE_EXTENSIONS.test(ext)) {
      cb(
        new Error(
          `Invalid file extension: ${ext}. Only .jpg, .jpeg, .png, .webp, and .svg are allowed`,
        ),
      );
      return;
    }

    // Additional validation can be added here
    cb(null, true);
  } catch (error) {
    logger.error("Error in file filter:", error);
    cb(new Error("Error processing file"));
  }
};

// Optimized Sharp configuration
sharp.cache(false); // Disable sharp cache to reduce memory usage
sharp.concurrency(5); // Control CPU usage per Sharp instance

// Multer configuration using memory storage
export const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

// Helper function to get optimal format and quality
const getOptimalFormat = (originalMimeType: string, size: string = 'original') => {
  const config = IMAGE_CONFIGS[size as keyof typeof IMAGE_CONFIGS];

  // For thumbnails and small images, prefer WebP for better compression
  if (size === 'thumbnail') {
    return {
      format: 'webp',
      extension: 'webp',
      quality: config.quality.webp
    };
  }

  // For medium size, use WebP for photos, keep PNG for graphics
  if (size === 'medium') {
    if (originalMimeType === 'image/png') {
      return {
        format: 'png',
        extension: 'png',
        quality: config.quality.png
      };
    }
    return {
      format: 'webp',
      extension: 'webp',
      quality: config.quality.webp
    };
  }

  // For original size, preserve format but optimize
  switch (originalMimeType) {
    case 'image/jpeg':
    case 'image/jpg':
      return {
        format: 'jpeg',
        extension: 'jpg',
        quality: config.quality.jpeg
      };
    case 'image/png':
      return {
        format: 'png',
        extension: 'png',
        quality: config.quality.png
      };
    case 'image/webp':
      return {
        format: 'webp',
        extension: 'webp',
        quality: config.quality.webp
      };
    default:
      return {
        format: 'jpeg',
        extension: 'jpg',
        quality: config.quality.jpeg
      };
  }
};

// Optimized file processing function with multiple sizes
const processFile = async (
  fileBuffer: Buffer,
  documentType: string,
  originalMimeType: string,
  generateMultipleSizes: boolean = true
): Promise<string | Record<string, string>> => {
  try {
    // Detect actual file type if it's octet-stream
    let mimeType = originalMimeType;
    if (originalMimeType === "application/octet-stream") {
      const detectedType = detectImageType(fileBuffer);
      if (!detectedType) {
        throw new Error("Invalid or unsupported image format");
      }
      mimeType = detectedType;
    }

    // SVGs don't need processing - handle them separately
    if (mimeType === "image/svg+xml") {
      const date = new Date();
      const filename = `${uuidv4()}.svg`;
      const relativePath = path.join(
        String(date.getFullYear()),
        String(date.getMonth() + 1).padStart(2, "0"),
        documentType,
        filename,
      );
      const fullPath = path.join(DOCUMENT_PATH, relativePath);
      await fs.mkdir(path.dirname(fullPath), { recursive: true });
      await fs.writeFile(fullPath, fileBuffer);
      return `/documents/${relativePath}`;
    }

    // Generate multiple sizes if requested
    if (generateMultipleSizes) {
      const results: Record<string, string> = {};
      const date = new Date();
      const baseDir = path.join(
        String(date.getFullYear()),
        String(date.getMonth() + 1).padStart(2, "0"),
        documentType,
      );

      // Process each size
      for (const [sizeName, config] of Object.entries(IMAGE_CONFIGS)) {
        const formatInfo = getOptimalFormat(mimeType, sizeName);
        const filename = `${uuidv4()}-${sizeName}.${formatInfo.extension}`;
        const relativePath = path.join(baseDir, filename);
        const fullPath = path.join(DOCUMENT_PATH, relativePath);

        // Create directory structure if it doesn't exist
        await fs.mkdir(path.dirname(fullPath), { recursive: true });

        // Process image with Sharp
        let sharpInstance = sharp(fileBuffer)
          .resize(config.width, config.height, {
            fit: "inside",
            withoutEnlargement: true,
          });

        // Apply format-specific compression
        switch (formatInfo.format) {
          case 'jpeg':
            sharpInstance = sharpInstance.jpeg({
              quality: formatInfo.quality,
              progressive: true,
              mozjpeg: true
            });
            break;
          case 'png':
            sharpInstance = sharpInstance.png({
              quality: formatInfo.quality,
              compressionLevel: 9,
              progressive: true
            });
            break;
          case 'webp':
            sharpInstance = sharpInstance.webp({
              quality: formatInfo.quality,
              effort: 6
            });
            break;
        }

        const processedImage = await sharpInstance.toBuffer();
        await fs.writeFile(fullPath, processedImage);

        results[sizeName] = `/documents/${relativePath}`;
      }

      return results;
    } else {
      // Single size processing (backward compatibility)
      const date = new Date();
      const formatInfo = getOptimalFormat(mimeType, 'original');
      const filename = `${uuidv4()}.${formatInfo.extension}`;
      const relativePath = path.join(
        String(date.getFullYear()),
        String(date.getMonth() + 1).padStart(2, "0"),
        documentType,
        filename,
      );
      const fullPath = path.join(DOCUMENT_PATH, relativePath);

      // Create directory structure if it doesn't exist
      await fs.mkdir(path.dirname(fullPath), { recursive: true });

      // Process image with Sharp
      let sharpInstance = sharp(fileBuffer);

      // Apply format-specific compression
      switch (formatInfo.format) {
        case 'jpeg':
          sharpInstance = sharpInstance.jpeg({
            quality: formatInfo.quality,
            progressive: true,
            mozjpeg: true
          });
          break;
        case 'png':
          sharpInstance = sharpInstance.png({
            quality: formatInfo.quality,
            compressionLevel: 9,
            progressive: true
          });
          break;
        case 'webp':
          sharpInstance = sharpInstance.webp({
            quality: formatInfo.quality,
            effort: 6
          });
          break;
      }

      const processedImage = await sharpInstance.toBuffer();
      await fs.writeFile(fullPath, processedImage);

      return `/documents/${relativePath}`;
    }
  } catch (error) {
    logger.error("Error processing file:", error);
    throw error;
  }
};

// Process multiple files with concurrency control
export const processFiles = async (
  files: Array<{ buffer: Buffer; mimetype: string }>,
  documentType: string,
  generateMultipleSizes: boolean = true
): Promise<Array<string | Record<string, string>>> => {
  // Create concurrency limiter
  const limit = pLimit(MAX_CONCURRENT_UPLOADS);

  // Map files to limited concurrent promises
  const uploadPromises = files.map((file) =>
    limit(() => processFile(file.buffer, documentType, file.mimetype, generateMultipleSizes)),
  );

  // Execute all promises with concurrency limit
  return Promise.all(uploadPromises);
};

// Backward compatibility function for single size processing
export const processFilesSingle = async (
  files: Array<{ buffer: Buffer; mimetype: string }>,
  documentType: string,
): Promise<string[]> => {
  const results = await processFiles(files, documentType, false);
  return results as string[];
};

// Stream upload for large files - updated implementation
export const streamUploadFile = async (
  file: Express.Multer.File,
  documentType: string,
  generateMultipleSizes: boolean = false
): Promise<string | Record<string, string>> => {
  try {
    // Use the main processFile function for consistency
    const result = await processFile(file.buffer, documentType, file.mimetype, generateMultipleSizes);
    return result;
  } catch (error: any) {
    logger.error("Error in stream upload:", error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

// Generate versions of an image at different sizes
export const generateImageVersions = async (
  sourcePath: string,
  filename: string,
): Promise<Record<string, string>> => {
  try {
    const results: Record<string, string> = {};
    const fullSourcePath = path.join(DOCUMENT_PATH, sourcePath);

    // Process for each configured size
    for (const [size, dimensions] of Object.entries(IMAGE_CONFIGS)) {
      const targetFilename = `${path.parse(filename).name}-${size}${path.parse(filename).ext}`;
      const targetPath = path.join(UPLOAD_PATH, size, targetFilename);

      await sharp(fullSourcePath)
        .resize(dimensions.width, dimensions.height, {
          fit: "inside",
          withoutEnlargement: true,
        })
        .toFile(targetPath);

      results[size] = `/uploads/${size}/${targetFilename}`;
    }

    return results;
  } catch (error) {
    logger.error("Error generating image versions:", error);
    throw error;
  }
};
