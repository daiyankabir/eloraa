'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ImageUploadProps {
  images: { id: string; url: string; sortOrder: number }[]
  onUpload: (images: { url: string; publicId: string }[]) => void
  onDelete: (id: string) => void
  onReorder: (oldIndex: number, newIndex: number) => void
  uploading: boolean
  maxImages?: number
}

interface SignedUploadParams {
  timestamp: number
  folder: string
  signature: string
  apiKey: string
  cloudName: string
}

export function buildCloudinaryUploadFormData(file: File, params: SignedUploadParams) {
  const formData = new FormData()
  formData.append('timestamp', String(params.timestamp))
  formData.append('folder', params.folder)
  formData.append('signature', params.signature)
  formData.append('api_key', params.apiKey)
  formData.append('file', file)
  return formData
}

export function ImageUpload({
  images,
  onUpload,
  onDelete,
  onReorder,
  uploading,
  maxImages = 10,
}: ImageUploadProps) {
  const [previews, setPreviews] = useState<string[]>([])
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({})
  const [uploadError, setUploadError] = useState<string | null>(null)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    setUploadError(null)

    if (images.length + acceptedFiles.length > maxImages) {
      setUploadError(`Maximum ${maxImages} images allowed`)
      return
    }

    // Create previews immediately
    const newPreviews = acceptedFiles.map((file) => URL.createObjectURL(file))
    setPreviews((prev) => [...prev, ...newPreviews])

    // Upload each file
    for (let i = 0; i < acceptedFiles.length; i++) {
      const file = acceptedFiles[i]
      const previewUrl = newPreviews[i]
      
      try {
        // Get signed upload params
        const paramsRes = await fetch('/api/admin/upload/sign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
        const params = await paramsRes.json() as SignedUploadParams & { error?: string }

        if (!paramsRes.ok) throw new Error(params.error || 'Failed to get upload params')
        if (!params.apiKey || !params.cloudName) {
          throw new Error('Cloudinary upload configuration is incomplete')
        }

        // Upload to Cloudinary
        const formData = buildCloudinaryUploadFormData(file, params)

        // Track progress
        const xhr = new XMLHttpRequest()
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress = Math.round((e.loaded / e.total) * 100)
            setUploadProgress((prev) => ({ ...prev, [previewUrl]: progress }))
          }
        })

        const uploadResult = await new Promise<{ url: string; publicId: string }>((resolve, reject) => {
          xhr.addEventListener('load', () => {
            let result: {
              secure_url?: string
              public_id?: string
              error?: { message?: string }
            }

            try {
              result = JSON.parse(xhr.responseText)
            } catch {
              reject(new Error(`Cloudinary returned an invalid response (HTTP ${xhr.status})`))
              return
            }

            if (
              xhr.status >= 200 &&
              xhr.status < 300 &&
              result.secure_url &&
              result.public_id
            ) {
              resolve({ url: result.secure_url, publicId: result.public_id })
              return
            }

            reject(new Error(
              result.error?.message || `Cloudinary upload failed (HTTP ${xhr.status})`
            ))
          })
          xhr.addEventListener('error', () => reject(new Error('Network error while uploading to Cloudinary')))
          xhr.open('POST', `https://api.cloudinary.com/v1_1/${params.cloudName}/image/upload`)
          xhr.send(formData)
        })

        onUpload([uploadResult])
      } catch (error) {
        console.error('Upload failed:', error)
        // Remove preview on failure
        setPreviews((prev) => prev.filter((p) => p !== previewUrl))
        const message = error instanceof Error ? error.message : 'Unexpected upload error'
        setUploadError(`Failed to upload ${file.name}: ${message}`)
      }
    }

    setPreviews([])
    setUploadProgress({})
  }, [images.length, maxImages, onUpload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxSize: 5 * 1024 * 1024, // 5MB
    maxFiles: maxImages - images.length,
    disabled: uploading || images.length >= maxImages,
  })

  const handleDelete = (id: string) => {
    onDelete(id)
  }

  return (
    <div className="space-y-4">
      {uploadError && (
        <p role="alert" className="text-sm text-destructive">
          {uploadError}
        </p>
      )}

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={cn(
          'relative rounded-lg border-2 border-dashed p-8 text-center transition-colors',
          isDragActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50',
          uploading && 'opacity-50 pointer-events-none'
        )}
        role="button"
        tabIndex={0}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-lg font-medium mb-1">
          {isDragActive ? 'Drop images here...' : 'Drag & drop images here, or click to select'}
        </p>
        <p className="text-sm text-muted-foreground">
          JPG, PNG, WebP · Max 5MB each · Up to {maxImages} images
        </p>
        {images.length >= maxImages && (
          <p className="text-sm text-yellow-600 mt-2">Maximum images reached</p>
        )}
      </div>

      {/* Upload Progress */}
      {Object.keys(uploadProgress).length > 0 && (
        <div className="space-y-2">
          {Object.entries(uploadProgress).map(([previewUrl, progress]) => (
            <div key={previewUrl} className="flex items-center gap-3 p-3 bg-muted rounded-lg">
              <div className="w-12 h-12 rounded-lg bg-background flex-shrink-0 overflow-hidden">
                <img src={previewUrl} alt="Uploading" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between text-sm">
                  <span>Uploading...</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden mt-1">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            </div>
          ))}
        </div>
      )}

      {/* Image Grid */}
      {(images.length > 0 || previews.length > 0) && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {/* Existing images with drag handle */}
          <div
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3"
            role="list"
            aria-label="Product images"
          >
            {images.map((image, index) => (
              <div key={image.id} className="relative group" role="listitem">
                <div className="aspect-square rounded-lg overflow-hidden bg-muted">
                  <img src={image.url} alt={`Image ${index + 1}`} className="w-full h-full object-cover" />
                  {index === 0 && (
                    <span className="absolute top-1 left-1 bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded">Main</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(image.id)}
                  className="absolute top-1 right-1 p-1 rounded-full bg-destructive/90 text-destructive-foreground opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive"
                  aria-label={`Delete image ${index + 1}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
            
            {/* Previews for uploading images */}
            {previews.map((preview, index) => (
              <div key={preview} className="relative" role="listitem">
                <div className="aspect-square rounded-lg overflow-hidden bg-muted">
                  <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-full object-cover" />
                </div>
                {uploadProgress[preview] !== undefined && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                    <Loader2 className="w-6 h-6 text-white animate-spin" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  )
}