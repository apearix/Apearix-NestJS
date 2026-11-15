import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { memoryStorage } from 'multer';

const ALLOWED_IMAGE_MIME_REGEX = /\/(jpg|jpeg|png|gif|webp|svg\+xml)$/;

/**
 * Shared Multer configuration that buffers uploaded image files in memory
 * for direct streaming to Cloudinary.
 */
export function imageUploadMulterOptions(
  maxSizeBytes = 5 * 1024 * 1024,
): MulterOptions {
  return {
    storage: memoryStorage(),
    fileFilter: (
      _req: unknown,
      file: { mimetype?: string },
      callback: (error: Error | null, acceptFile: boolean) => void,
    ) => {
      if (!file?.mimetype || !ALLOWED_IMAGE_MIME_REGEX.test(file.mimetype)) {
        return callback(
          new BadRequestException('Only image files are allowed!'),
          false,
        );
      }
      callback(null, true);
    },
    limits: { fileSize: maxSizeBytes },
  };
}
