import { ChatEducator } from '@/components/features/Chat/ChatEducator'
import { useInsight } from '@/hooks/useInsight'
import { Content } from './Content'
import { ErrorInsight } from './Error'

interface Props {
	simulationId: string
}

function Skeleton() {
	return (
		<div className='space-y-3 animate-pulse'>
			<div className='h-4 bg-skeleton-base rounded w-1/2' />
			<div className='h-3 bg-skeleton-base rounded' />
			<div className='h-3 bg-skeleton-base rounded w-5/6' />
			<div className='h-3 bg-skeleton-base rounded w-4/6' />
			<div className='mt-4 space-y-2'>
				<div className='h-3 bg-skeleton-base rounded' />
				<div className='h-3 bg-skeleton-base rounded' />
				<div className='h-3 bg-skeleton-base rounded w-3/4' />
			</div>
		</div>
	)
}

export function AIInsightsCard({ simulationId }: Props) {
	const { insight, isLoading, error, fetchInsight } = useInsight(simulationId)
	return (
		<div className='bg-card order-2 rounded-2xl p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.12)] border border-border lg:order-1 lg:col-span-2'>
			<div className='mb-3 flex items-center gap-1.5'>
				<span>✨</span>
				<span className='text-primary text-xs font-semibold tracking-widest uppercase'>
					Insight Financeiro Personalizado
				</span>
			</div>
			{isLoading && <Skeleton />}
			{!isLoading && error && (
				<ErrorInsight message={error} onRetry={() => fetchInsight(simulationId)} />
			)}
			{!isLoading && insight && (
				<>
					<Content insight={insight} />
					<ChatEducator simulationId={simulationId} />
				</>
			)}
		</div>
	)
}
