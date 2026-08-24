import { ArrowsClockwiseIcon } from '@phosphor-icons/react/dist/ssr'
import { Button } from '@/components/ui/button'

interface Props {
	message: string
	onRetry: () => void
}
export function ErrorInsight({ message, onRetry }: Props) {
	return (
		<div className='flex h-full flex-col items-center justify-center gap-3 p-6 text-center'>
			<p className='text-sm text-red-500'>⚠️ {message}</p>
			<Button variant='default' onClick={onRetry} className='px-6'>
				<ArrowsClockwiseIcon />
				Tentar novamente
			</Button>
		</div>
	)
}
