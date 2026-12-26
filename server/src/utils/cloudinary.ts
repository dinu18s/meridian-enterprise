import { v2 as cloudinary } from 'cloudinary';
import { env, hasCloudinary } from '../config/env';

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

export interface UploadResult {
  url: string;
  publicId?: string;
  mode: 'cloudinary' | 'demo';
}

/**
 * Uploads a base64 image or returns a validated remote URL.
 * When Cloudinary credentials are absent, runs in safe demo mode.
 */
export async function uploadProductImage(
  imageInput: string,
  folder = 'meridian/products'
): Promise<UploadResult> {
  if (hasCloudinary && imageInput.startsWith('data:image/')) {
    const result = await cloudinary.uploader.upload(imageInput, {
      folder,
      transformation: [{ width: 1200, crop: 'limit', quality: 'auto' }],
    });
    return {
      url: result.secure_url,
      publicId: result.public_id,
      mode: 'cloudinary',
    };
  }

  return {
    url: imageInput,
    mode: 'demo',
  };
}
