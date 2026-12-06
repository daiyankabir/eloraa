/** @jest-environment jsdom */

import { fireEvent, render, screen } from '@testing-library/react'
import {
  buildCloudinaryUploadFormData,
  ImageUpload,
} from '@/components/admin/image-upload'

describe('ImageUpload', () => {
  it("uses Cloudinary's required api_key field for signed uploads", () => {
    const file = new File(['image'], 'product.webp', { type: 'image/webp' })
    const formData = buildCloudinaryUploadFormData(file, {
      timestamp: 123,
      folder: 'eloraa/products',
      signature: 'signed',
      apiKey: 'cloudinary-api-key',
      cloudName: 'cloud-name',
    })

    expect(formData.get('api_key')).toBe('cloudinary-api-key')
    expect(formData.get('apiKey')).toBeNull()
    expect(formData.get('timestamp')).toBe('123')
  })

  it('opens the file picker when the dropzone is clicked', () => {
    const { container } = render(
      <ImageUpload
        images={[]}
        onUpload={jest.fn()}
        onDelete={jest.fn()}
        onReorder={jest.fn()}
        uploading={false}
      />
    )
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]')
    if (!fileInput) throw new Error('Expected the dropzone file input to exist')
    const clickFileInput = jest.spyOn(fileInput, 'click')

    fireEvent.click(screen.getByRole('button', {
      name: /Drag & drop images here, or click to select/,
    }))

    expect(clickFileInput).toHaveBeenCalled()
  })
})
