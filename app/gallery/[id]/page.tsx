import GalleryPage from '@/components/pages/GalleryPage'

export const dynamic = 'force-dynamic'

interface PageProps {
  params: Promise<{
    id: string
  }>
}

export default async function Page({ params }: PageProps) {
  const { id } = await params
  return <GalleryPage userId={id} />
}
