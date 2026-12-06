import { Loader2 } from 'lucide-react'

export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
      <div className="text-center">
        <div className="relative w-16 h-16 mx-auto mb-6">
          <Loader2 className="w-full h-full text-primary animate-spin" />
          <div className="absolute inset-0 w-full h-full border-4 border-primary border-t-transparent rounded-full animate-spin reverse" />
        </div>
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  )
}