import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';

@Injectable()
export class StorageService {
  private readonly s3Client: S3Client;
  private readonly bucket: string;
  private readonly cloudfrontUrl: string;

  constructor(private configService: ConfigService) {
    const r2 = this.configService.get('storage.r2');
    const cloudfront = this.configService.get('storage.cloudfront');

    this.s3Client = new S3Client({
      region: 'auto',
      endpoint: r2?.endpoint,
      credentials: {
        accessKeyId: r2?.accessKeyId || '',
        secretAccessKey: r2?.secretAccessKey || '',
      },
      forcePathStyle: true,
    });

    this.bucket = r2?.bucket || 'osen-assets';
    this.cloudfrontUrl = cloudfront?.url?.replace(/\/$/, '') || '';
  }

  private validateFile(file: Express.Multer.File): void {
    const uploadConfig = this.configService.get('storage.upload');
    const maxSize = uploadConfig?.maxSize || 5 * 1024 * 1024; // 5MB
    const allowedTypes = uploadConfig?.allowedMimeTypes || [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/svg+xml',
    ];

    if (file.size > maxSize) {
      throw new BadRequestException(
        `File size exceeds maximum allowed (${maxSize / 1024 / 1024}MB)`,
      );
    }

    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Invalid file type. Allowed: ${allowedTypes.join(', ')}`,
      );
    }
  }

  private getExtension(mimetype: string): string {
    const map: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
      'image/svg+xml': 'svg',
    };
    return map[mimetype] || 'bin';
  }

  async uploadLogo(
    file: Express.Multer.File,
    folder: string,
    prefix?: string,
  ): Promise<string> {
    this.validateFile(file);

    const ext = this.getExtension(file.mimetype);
    const key = prefix
      ? `${folder}/${prefix}-${Date.now()}.${ext}`
      : `${folder}/${Date.now()}.${ext}`;

    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    return this.cloudfrontUrl ? `${this.cloudfrontUrl}/${key}` : key;
  }

  async deleteByUrl(url: string): Promise<void> {
    if (!this.cloudfrontUrl) {
      const key = url.replace(/^https?:\/\/[^/]+\//, '');
      await this.deleteByKey(key);
      return;
    }
    const key = url.startsWith(this.cloudfrontUrl)
      ? url.replace(`${this.cloudfrontUrl}/`, '')
      : url.replace(/^https?:\/\/[^/]+\//, '');
    await this.deleteByKey(key);
  }

  async deleteByKey(key: string): Promise<void> {
    await this.s3Client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
  }
}
