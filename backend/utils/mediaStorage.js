import { randomUUID } from 'crypto';
import { readFile, unlink } from 'fs/promises';
import path from 'path';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { v2 as cloudinary } from 'cloudinary';

const mediaBucket = process.env.MEDIA_BUCKET;
const mediaCdnUrl = process.env.MEDIA_CDN_URL?.replace(/\/+$/, '');
const awsRegion = process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || 'ap-south-1';

const hasS3MediaStorage = Boolean(mediaBucket);
const hasCloudinaryStorage = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
);

const s3 = hasS3MediaStorage ? new S3Client({ region: awsRegion }) : null;

const publicS3Url = (key) => {
  if (mediaCdnUrl) return `${mediaCdnUrl}/${key}`;
  return `https://${mediaBucket}.s3.${awsRegion}.amazonaws.com/${key}`;
};

const mediaKey = (file, index) => {
  const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
  return `products/${new Date().toISOString().slice(0, 10)}/${randomUUID()}-${index}${ext}`;
};

const removeTempFile = async (file) => {
  if (!file?.path) return;
  await unlink(file.path).catch(() => null);
};

const uploadToS3 = async (file, index) => {
  const key = mediaKey(file, index);
  const body = await readFile(file.path);

  await s3.send(
    new PutObjectCommand({
      Bucket: mediaBucket,
      Key: key,
      Body: body,
      ContentType: file.mimetype || 'image/jpeg',
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );

  await removeTempFile(file);

  return {
    url: publicS3Url(key),
    publicId: key,
    sortOrder: index,
  };
};

const uploadToCloudinary = async (file, index) => {
  const result = await cloudinary.uploader.upload(file.path, {
    resource_type: 'image',
  });

  await removeTempFile(file);

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    sortOrder: index,
  };
};

export const uploadMediaFiles = async (files = []) => {
  if (!files.length) return [];

  if (hasS3MediaStorage) {
    return Promise.all(files.map(uploadToS3));
  }

  if (hasCloudinaryStorage) {
    return Promise.all(files.map(uploadToCloudinary));
  }

  await Promise.all(files.map(removeTempFile));
  throw new Error(
    'Media storage is not configured. Set MEDIA_BUCKET for AWS uploads or Cloudinary credentials.'
  );
};
