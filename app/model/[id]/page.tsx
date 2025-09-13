import ModelDetailPage from '@/components/pages/ModelDetailPage'

export const dynamic = 'force-dynamic'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <ModelDetailPage modelId={id} />
}
