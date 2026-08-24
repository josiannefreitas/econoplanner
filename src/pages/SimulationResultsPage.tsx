import {
	BankIcon,
	CalendarIcon,
	CreditCardIcon,
	PiggyBankIcon,
	TargetIcon,
	WalletIcon,
} from '@phosphor-icons/react/dist/ssr'
import { useNavigate, useParams } from 'react-router-dom'
import { AIInsightsCard } from '@/components/features/Insights/AIInsightCard'
import { Card } from '@/components/features/SimulationResults/Card'
import { PageHero } from '@/components/PageHero'
import { Button } from '@/components/ui/button'
import { useSimulationStorage } from '@/hooks/useSimulationStorage'
import { formatBRL } from '@/utils/currency'
import { calcMonthlySavings } from '@/utils/simulation'

export function SimulationResultsPage() {
	const { id } = useParams<{ id: string }>()
	const navigate = useNavigate()
	const { getFormData } = useSimulationStorage()
	const data = id ? getFormData(id) : null

	if (!data) {
		return (
			<main className='mx-auto max-w-6xl px-4 py-10'>
				<p>Simulação não encontrada.</p>
				<Button variant='default' className='mt-4' onClick={() => navigate('/')}>
					Nova Simulação
				</Button>
			</main>
		)
	}

	const monthlySavings = calcMonthlySavings(data)

	return (
		<main className='mx-auto max-w-6xl px-4 py-10 sm:py-14'>
			<PageHero
				title='Resultado da sua simulação'
				subtitle='Com base no seu perfil financeiro e objetivos.'
			/>

			<div className='mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3'>
				<Card
					icon={TargetIcon}
					label='Custo da Meta'
					value={data.goalAmount ? `R$ ${data.goalAmount}` : data.goalAmount}
					subtitle={data.goalName}
				/>
				<Card
					icon={CalendarIcon}
					label='Prazo'
					value={`${data.goalDeadline} meses`}
					subtitle='Prazo para atingir a meta'
				/>
				<Card
					variant='primary'
					icon={PiggyBankIcon}
					label='Economia mensal'
					value={formatBRL(monthlySavings)}
					subtitle='Sobra mensal disponível'
				/>
			</div>

			<div className='grid gap-6 lg:grid-cols-3'>
				<AIInsightsCard simulationId={data.id} />

				<div className='order-1 flex flex-col gap-6 lg:order-2'>
					<Card
						icon={WalletIcon}
						label='Renda mensal'
						value={data.income ? `R$ ${data.income}` : ''}
						subtitle='Renda total bruta por mês'
					/>
					<Card
						icon={CreditCardIcon}
						label='Custos Fixos de Vida'
						value={data.expenses ? `R$ ${data.expenses}` : ''}
						subtitle='Gastos essenciais por mês'
					/>
					<Card
						icon={BankIcon}
						label='Dívidas / Parcelas'
						value={data.debts ? `R$ ${data.debts}` : ''}
						subtitle='Valor comprometido mensal'
					/>

					<div className='flex flex-col gap-2'>
						<Button variant='secondary' onClick={() => navigate('/')}>
							Nova Simulação
						</Button>
						<Button variant='ghost' onClick={() => navigate('/history')}>
							Ver Histórico
						</Button>
					</div>
				</div>
			</div>
		</main>
	)
}
