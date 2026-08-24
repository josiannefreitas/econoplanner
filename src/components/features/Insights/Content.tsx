import type { PropsWithChildren } from 'react'
import type { InsightData } from '@/services/aiService'

function Paragraph({ children }: PropsWithChildren) {
	return (
		<p className='text-muted-foreground text-sm leading-relaxed'>{children}</p>
	)
}
function SectionTitle({ children }: PropsWithChildren) {
	return (
		<h3 className='text-foreground mt-5 mb-1.5 text-sm font-semibold'>
			{children}
		</h3>
	)
}
function OrderedList({ items }: { items: string[] }) {
	return (
		<ol className='text-muted-foreground ml-6 list-decimal text-sm leading-relaxed space-y-1'>
			{items.map((it, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
				<li key={i} className='pl-1'>
					{it}
				</li>
			))}
		</ol>
	)
}

const statusStyles = {
	viable: {
		label: 'Meta viável no prazo',
		className:
			'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
	},
	needs_adjustment: {
		label: 'Ajuste necessário',
		className:
			'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
	},
	unfeasible: {
		label: 'Meta desafiadora',
		className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
	},
}

export function Content({ insight }: { insight: InsightData }) {
	const status = statusStyles[insight.feasibility.status]
	return (
		<div className='lg:max-h-105 lg:overflow-y-auto lg:pr-2 space-y-1'>
			<section className='flex flex-col gap-2'>
				<div className='flex flex-col items-start gap-2 sm:flex-row'>
					<span className='text-foreground text-sm font-semibold'>
						🎯 Viabilidade da Meta
					</span>
					{status && (
						<span
							className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${status.className}`}
						>
							{status.label}
						</span>
					)}
				</div>
				<Paragraph>{insight.feasibility.content}</Paragraph>
			</section>
			<section>
				<SectionTitle>💰 Diagnóstico Financeiro</SectionTitle>
				<Paragraph>{insight.diagnosis.content}</Paragraph>
			</section>
			<section>
				<SectionTitle>📋 Sugestões Práticas</SectionTitle>
				<OrderedList items={insight.suggestions.items} />
			</section>
			<section>
				<SectionTitle>💡 Como Aumentar sua Renda</SectionTitle>
				<OrderedList items={insight.extraIncome.items} />
			</section>
			<section>
				<SectionTitle>🏦 Sugestões de Investimento</SectionTitle>
				<OrderedList items={insight.investment.items} />
			</section>
			<section>
				<SectionTitle>🚀 Mensagem Final</SectionTitle>
				<Paragraph>{insight.motivation.content}</Paragraph>
			</section>
		</div>
	)
}
