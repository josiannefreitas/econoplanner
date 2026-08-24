import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import {
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Card as ShadcnCard,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface Props {
	icon: PhosphorIcon
	label: string
	value: string
	subtitle: string
	variant?: 'default' | 'primary'
}

const variants = {
	default: {
		card: 'bg-card',
		accent: 'text-primary',
		value: 'text-foreground',
		subtitle: 'text-muted-foreground',
	},
	primary: {
		card: 'bg-primary border-primary',
		accent: 'text-primary-foreground',
		value: 'text-primary-foreground',
		subtitle: 'text-primary-foreground/70',
	},
}

export function Card({
	icon: Icon,
	label,
	value,
	subtitle,
	variant = 'default',
}: Props) {
	const s = variants[variant]

	return (
		<ShadcnCard
			className={cn('gap-3 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.12)]', s.card)}
		>
			<CardHeader className='flex flex-row items-center gap-2 space-y-0 pb-0'>
				<Icon size={16} className={s.accent} weight='bold' />
				<CardTitle
					className={cn(
						'm-0 text-xs font-semibold tracking-widest uppercase',
						s.accent,
					)}
				>
					{label}
				</CardTitle>
			</CardHeader>

			<CardContent>
				<p className={cn('text-2xl font-semibold wrap-break-word', s.value)}>
					{value}
				</p>

				<CardDescription className={cn('mt-1', s.subtitle)}>
					{subtitle}
				</CardDescription>
			</CardContent>
		</ShadcnCard>
	)
}
