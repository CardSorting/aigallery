import ModelDetailPage from '@/components/pages/ModelDetailPage'

export const dynamic = 'force-dynamic'

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <ModelDetailPage modelSlug={slug} />
}
