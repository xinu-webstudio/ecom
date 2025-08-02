// Example usage of the new image processing system

import { Router, Request, Response } from "express";
import { upload } from "./multer";
import { processFilesMiddleware, processMultiSizeFiles } from "./fileHandler";
import { isAuthenticated } from "../middlewares/auth.middleware";

const router = Router();

// Example 1: Single size processing (backward compatible)
router.post(
  "/upload-single",
  isAuthenticated,
  upload.any(),
  processFilesMiddleware,
  (req: Request, res: Response) => {
    res.json({
      message: "Files uploaded successfully (single size)",
      data: req.body,
    });
  }
);

// Example 2: Single-size processing (formerly multi-size)
router.post(
  "/upload-single-size",
  isAuthenticated,
  upload.any(),
  processMultiSizeFiles,
  (req: Request, res: Response) => {
    res.json({
      message: "Files uploaded successfully (single-size)",
      data: req.body,
      info: {
        note: "Images are now processed as single optimized files",
        structure: {
          original: "Single optimized image - best quality for web/mobile",
        },
      },
    });
  }
);

// Example 3: Get image info endpoint
router.get("/image-formats-info", (req: Request, res: Response) => {
  res.json({
    supportedFormats: ["JPEG", "PNG", "WebP", "SVG"],
    compressionSettings: {
      thumbnail: {
        size: "150x150",
        quality: { jpeg: 75, png: 80, webp: 70 },
        useCase: "Lists, previews, mobile thumbnails",
      },
      medium: {
        size: "800x800",
        quality: { jpeg: 85, png: 90, webp: 80 },
        useCase: "Mobile displays, medium-sized images",
      },
      original: {
        size: "1920x1080 (max)",
        quality: { jpeg: 90, png: 95, webp: 85 },
        useCase: "Web/desktop, high-quality displays",
      },
    },
    optimizations: [
      "Format-specific compression (JPEG vs PNG vs WebP)",
      "Progressive JPEG for better perceived loading",
      "WebP format for modern browsers with better compression",
      "Automatic format detection and conversion",
      "Concurrent processing with rate limiting",
    ],
  });
});

export default router;

/*
USAGE EXAMPLES:

1. For existing routes (backward compatible):
   - Keep using processFilesMiddleware
   - Will get single optimized image per upload
   - Better compression than before but same API

2. For routes using processMultiSizeFiles:
   - Now also returns single optimized images
   - Multi-size processing has been disabled
   - All routes now use single-size processing for consistency

3. Response format for multi-size:
   {
     "image": {
       "thumbnail": "/documents/2024/01/product/uuid-thumbnail.webp",
       "medium": "/documents/2024/01/product/uuid-medium.webp", 
       "original": "/documents/2024/01/product/uuid-original.jpg"
     }
   }

4. Mobile app can choose appropriate size:
   - Use thumbnail for list views
   - Use medium for detail views
   - Use original for zoom/full-screen
*/
