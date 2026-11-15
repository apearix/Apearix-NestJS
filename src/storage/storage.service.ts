import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

export interface UploadedMediaResult {
  url: string;
  filename: string;
}

export interface UploadedImageResponse extends UploadedMediaResult {
  success: true;
}

/**
 * Normalizes a relative media folder into a clean Cloudinary folder path under `apearix/`.
 */
function normalizeCloudinaryFolder(folder: string): string {
  const cleaned = folder.trim().replace(/^\/+|\/+$/g, '');
  if (!cleaned || cleaned === 'apearix') {
    return 'apearix';
  }
  return cleaned.startsWith('apearix/') ? cleaned : `apearix/${cleaned}`;
}

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private isCloudinaryReady = false;

  constructor(private readonly config: ConfigService) {
    const cloudName = this.config.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.config.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.config.get<string>('CLOUDINARY_API_SECRET');
    const cloudinaryUrl = this.config.get<string>('CLOUDINARY_URL');

    if (cloudName && apiKey && apiSecret) {
      cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
      });
      this.isCloudinaryReady = true;
      this.logger.log(`Cloudinary initialized with cloud_name: ${cloudName}`);
    } else if (cloudinaryUrl) {
      process.env.CLOUDINARY_URL = cloudinaryUrl;
      cloudinary.config(true);
      this.isCloudinaryReady = true;
      this.logger.log('Cloudinary initialized via CLOUDINARY_URL');
    } else {
      this.logger.error(
        'Cloudinary credentials are not provided or incomplete. All media uploads require Cloudinary.',
      );
    }
  }

  /**
   * Streams an in-memory Multer file buffer directly to Cloudinary and returns its secure HTTPS URL.
   */
  async uploadFile(
    file: Express.Multer.File,
    folder = 'apearix',
  ): Promise<UploadedMediaResult> {
    if (!this.isCloudinaryReady) {
      throw new InternalServerErrorException(
        'Cloudinary storage is not configured on the server.',
      );
    }
    if (!file?.buffer?.length) {
      throw new BadRequestException(
        'Uploaded file buffer is missing or empty.',
      );
    }

    const targetFolder = normalizeCloudinaryFolder(folder);

    try {
      const uploadResult = await new Promise<UploadApiResponse>(
        (resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: targetFolder,
              resource_type: 'auto',
            },
            (error, result) => {
              if (error) {
                return reject(
                  new Error(error.message || 'Cloudinary upload error'),
                );
              }
              if (!result) {
                return reject(new Error('Cloudinary returned empty result'));
              }
              resolve(result);
            },
          );
          uploadStream.end(file.buffer);
        },
      );

      return {
        url: uploadResult.secure_url,
        filename: uploadResult.public_id,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      this.logger.error(`Cloudinary upload failed: ${message}`);
      throw new InternalServerErrorException(
        `Failed to upload media to Cloudinary: ${message}`,
      );
    }
  }

  /**
   * Validates an uploaded image file and uploads it to the given Cloudinary folder.
   */
  async uploadImageResponse(
    file: Express.Multer.File | undefined,
    folder: string,
  ): Promise<UploadedImageResponse> {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    const result = await this.uploadFile(file, folder);
    return {
      success: true,
      url: result.url,
      filename: result.filename,
    };
  }
}
