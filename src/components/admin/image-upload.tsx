'use client'

import { useCallback, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, X, Loader2, Image as ImageIcon, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface ImageUploadProps {
  images: { id: string; url: string; sortOrder: number }[]
  onUpload: (images: { url: string; publicId: string }[]) => void
  onDelete: (id: string) => void
  onReorder: (oldIndex: number, newIndex: number) => void
  uploading: boolean
  maxImages?: number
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
  const fileInputRef = useRef<HTMLInputElement>(null)

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (images.length + acceptedFiles.length > maxImages) {
      alert(`Maximum ${maxImages} images allowed`)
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
        const params = await paramsRes.json()

        if (!paramsRes.ok) throw new Error(params.error || 'Failed to get upload params')

        // Upload to Cloudinary
        const formData = new FormData()
        Object.entries(params).forEach(([key, value]) => {
          formData.append(key, value as string)
        })
        formData.append('file', file)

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
            if (xhr.status >= 200 && xhr.status < 300) {
              const result = JSON.parse(xhr.responseText)
              resolve({ url: result.secure_url, publicId: result.public_id })
            } else {
              reject(new Error('Upload failed'))
            }
          })
          xhr.addEventListener('error', () => reject(new Error('Upload failed')))
          xhr.open('POST', `https://api.cloudinary.com/v1_1/${params.cloudName}/image/upload`)
          xhr.send(formData)
        })

        onUpload([uploadResult])
      } catch (error) {
        console.error('Upload failed:', error)
        // Remove preview on failure
        setPreviews((prev) => prev.filter((p) => p !== previewUrl))
        alert(`Failed to upload ${file.name}`)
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) onDrop(Array.from(e.target.files))
  }

  const handleDelete = (id: string) => {
    onDelete(id)
  }

  return (
    <div className="space-y-4">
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
        onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
      >
        <input {...getInputProps()} ref={fileInputRef} />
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

      {/* Hidden file input for click-to-select */}
      <input
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
        id="file-upload"
        disabled={uploading || images.length >= maxImages}
      />
    </div>
  )
}