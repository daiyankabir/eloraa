import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'
import { getSignedUploadParams } from '@/lib/cloudinary'

export async function POST() {
  const session = await auth()
  
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const cloudinaryConfig = [
    ['CLOUDINARY_CLOUD_NAME', process.env.CLOUDINARY_CLOUD_NAME],
    ['CLOUDINARY_API_KEY', process.env.CLOUDINARY_API_KEY],
    ['CLOUDINARY_API_SECRET', process.env.CLOUDINARY_API_SECRET],
  ]
  const missing = cloudinaryConfig
    .filter(([, value]) => !value)
    .map(([name]) => name)

  if (missing.length > 0) {
    return NextResponse.json(
      { error: `Cloudinary upload is not configured. Missing: ${missing.join(', ')}` },
      { status: 500 }
    )
  }

  return NextResponse.json(await getSignedUploadParams())
}