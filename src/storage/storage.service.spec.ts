import {
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassThrough } from 'stream';
import { v2 as cloudinary } from 'cloudinary';
import { StorageService } from './storage.service';
import { StorageController } from './storage.controller';
import { imageUploadMulterOptions } from './multer.config';

jest.mock('cloudinary', () => ({
  v2: {
    config: jest.fn(),
    uploader: {
      upload_stream: jest.fn(),
    },
  },
}));

function makeConfigService(values: Record<string, string | undefined>): ConfigService {
  return {
    get: jest.fn((key: string) => values[key]),
  } as unknown as ConfigService;
}

function makeMulterFile(overrides: Partial<Express.Multer.File> = {}): Express.Multer.File {
  return {
    fieldname: 'file',
    originalname: 'cover.png',
    encoding: '7bit',
    mimetype: 'image/png',
    size: 12,
    buffer: Buffer.from('fake-png-bin'),
    stream: new PassThrough(),
    destination: '',
    filename: '',
    path: '',
    ...overrides,
  };
}

describe('StorageService (Cloudinary only)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('uploads in-memory file buffer to Cloudinary and returns secure_url', async () => {
    const config = makeConfigService({
      CLOUDINARY_CLOUD_NAME: 'dzay0a7sl',
      CLOUDINARY_API_KEY: 'key',
      CLOUDINARY_API_SECRET: 'secret',
    });
    const service = new StorageService(config);

    const uploadStreamMock = cloudinary.uploader.upload_stream as jest.Mock;
    uploadStreamMock.mockImplementation((_options, cb) => {
      const stream = new PassThrough();
      stream.on('finish', () => {
        cb(undefined, {
          secure_url:
            'https://res.cloudinary.com/dzay0a7sl/image/upload/v1/apearix/blogs/sample.webp',
          public_id: 'apearix/blogs/sample',
        });
      });
      return stream;
    });

    const result = await service.uploadImageResponse(makeMulterFile(), 'blogs');

    expect(uploadStreamMock).toHaveBeenCalledWith(
      { folder: 'apearix/blogs', resource_type: 'auto' },
      expect.any(Function),
    );
    expect(result).toEqual({
      success: true,
      url: 'https://res.cloudinary.com/dzay0a7sl/image/upload/v1/apearix/blogs/sample.webp',
      filename: 'apearix/blogs/sample',
    });
  });

  it('throws InternalServerErrorException when Cloudinary credentials are missing (no disk fallback)', async () => {
    const config = makeConfigService({});
    const service = new StorageService(config);

    await expect(service.uploadFile(makeMulterFile(), 'blogs')).rejects.toThrow(
      InternalServerErrorException,
    );
    expect(cloudinary.uploader.upload_stream).not.toHaveBeenCalled();
  });

  it('throws InternalServerErrorException when Cloudinary upload fails (no disk fallback)', async () => {
    const config = makeConfigService({
      CLOUDINARY_URL: 'cloudinary://key:secret@dzay0a7sl',
    });
    const service = new StorageService(config);

    const uploadStreamMock = cloudinary.uploader.upload_stream as jest.Mock;
    uploadStreamMock.mockImplementation((_options, cb) => {
      const stream = new PassThrough();
      stream.on('finish', () => {
        cb(new Error('Network timeout'), undefined);
      });
      return stream;
    });

    await expect(service.uploadFile(makeMulterFile(), 'products')).rejects.toThrow(
      InternalServerErrorException,
    );
  });

  it('throws BadRequestException when no file or empty buffer is provided', async () => {
    const config = makeConfigService({
      CLOUDINARY_CLOUD_NAME: 'dzay0a7sl',
      CLOUDINARY_API_KEY: 'key',
      CLOUDINARY_API_SECRET: 'secret',
    });
    const service = new StorageService(config);

    await expect(service.uploadImageResponse(undefined, 'blogs')).rejects.toThrow(
      BadRequestException,
    );
    await expect(
      service.uploadFile(makeMulterFile({ buffer: Buffer.alloc(0) }), 'blogs'),
    ).rejects.toThrow(BadRequestException);
  });
});

describe('StorageController & imageUploadMulterOptions', () => {
  it('validates allowed Cloudinary folders on StorageController', async () => {
    const uploadImageResponse = jest.fn().mockResolvedValue({
      success: true,
      url: 'https://res.cloudinary.com/dzay0a7sl/image/upload/v1/apearix/editor/img.webp',
      filename: 'apearix/editor/img',
    });
    const controller = new StorageController({
      uploadImageResponse,
    } as unknown as StorageService);

    const file = makeMulterFile();
    const res = await controller.uploadMedia(file, 'editor');
    expect(res.url).toContain('https://res.cloudinary.com/');
    expect(uploadImageResponse).toHaveBeenCalledWith(file, 'editor');

    expect(() => controller.uploadMedia(file, '../etc')).toThrow(
      BadRequestException,
    );
  });

  it('rejects non-image MIME types in shared Multer options', () => {
    const opts = imageUploadMulterOptions();
    const cb = jest.fn();
    opts.fileFilter?.({} as never, { mimetype: 'application/pdf' } as never, cb);
    expect(cb).toHaveBeenCalledWith(expect.any(BadRequestException), false);
  });
});
