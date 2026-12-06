import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export interface UploadResult {
  url: string
  publicId: string
  width: number
  height: number
  format: string
}

export async function getSignedUploadParams(folder = 'eloraa/products') {
  const timestamp = Math.round(Date.now() / 1000)
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary upload is not configured')
  }

  const paramsToSign = {
    timestamp,
    folder,
  }

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret)

  return {
    ...paramsToSign,
    signature,
    apiKey,
    cloudName,
  }
}

export async function uploadImage(
  file: string,
  options: { folder?: string; publicId?: string; transformation?: any } = {}
): Promise<UploadResult> {
  const result = await cloudinary.uploader.upload(file, {
    folder: options.folder || 'eloraa/products',
    public_id: options.publicId,
    transformation: options.transformation || [
      { width: 1200, height: 1200, crop: 'limit', quality: 'auto' },
      { fetch_format: 'auto' },
    ],
    resource_type: 'image',
  })

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
  }
}

export async function uploadImageBuffer(
  buffer: Buffer,
  options: { folder?: string; publicId?: string; transformation?: any } = {}
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || 'eloraa/products',
        public_id: options.publicId,
        transformation: options.transformation || [
          { width: 1200, height: 1200, crop: 'limit', quality: 'auto' },
          { fetch_format: 'auto' },
        ],
        resource_type: 'image',
      },
      (error, result) => {
        if (error) reject(error)
        else if (result) {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height,
            format: result.format,
          })
        } else {
          reject(new Error('Upload failed'))
        }
      }
    )
    uploadStream.end(buffer)
  })
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId)
}

export async function deleteImages(publicIds: string[]): Promise<void> {
  await Promise.all(publicIds.map((id) => deleteImage(id)))
}

export function getOptimizedUrl(publicId: string, options: { width?: number; height?: number; quality?: number } = {}) {
  return cloudinary.url(publicId, {
    fetch_format: 'auto',
    quality: options.quality || 'auto',
    width: options.width,
    height: options.height,
    crop: options.width || options.height ? 'fill' : undefined,
    gravity: 'auto',
  })
}

export { cloudinary }