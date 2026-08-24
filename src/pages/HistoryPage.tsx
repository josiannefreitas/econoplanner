import {
	CalendarIcon,
	ClockIcon,
	EyeIcon,
	TrashIcon,
	WalletIcon,
} from '@phosphor-icons/react/dist/ssr'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHero } from '@/components/PageHero'
import { Button } from '@/components/ui/button'
import {
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Card as ShadcnCard,
} from '@/components/ui/card'
import { useSimulationStorage } from '@/hooks/useSimulationStorage'
import { formatBRL, parseCurrency } from '@/utils/currency'
import { calcMonthlySavings } from '@/utils/simulation'

function formatDateBR(iso: string) {
	try {
		return new Date(iso).toLocaleDateString('pt-BR', {
			day: '2-digit',
			month: 'short',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
		})
	} catch {
		return iso
	}
}

export function HistoryPage() {
	const { getAll, deleteSimulation } = useSimulationStorage()
	const [records, setRecords] = useState(() => getAll())
	const [confirmId, setConfirmId] = useState<string | null>(null)
	const navigate = useNavigate()

	const handleDelete = (id: string) => {
		deleteSimulation(id)
		setRecords(getAll())
		setConfirmId(null)
	}

	const totalSaved = records.length

	return (
		<main className='mx-auto max-w-6xl px-4 py-10 sm:py-14'>
			<PageHero
				title='Histórico de Simulações'
				subtitle={`Você tem ${totalSaved} simulação(ões) salva(s) • Clique em Ver detalhes para revisitar com insights já gerados`}
			/>

			{records.length === 0 ? (
				<ShadcnCard className='text-center py-12 shadow-sm border-dashed'>
					<CardContent className='flex flex-col items-center pb-0'>
						<div className='mx-auto h-16 w-16 rounded-2xl bg-secondary-button flex items-center justify-center mb-4'>
							<ClockIcon
								size={32}
								weight='regular'
								className='text-muted-foreground'
							/>
						</div>
						<CardTitle>Nenhuma simulação ainda</CardTitle>
						<CardDescription className='mt-1 text-sm'>
							Faça sua primeira simulação e veja o histórico aqui.
						</CardDescription>
						<Button variant='default' className='mt-6' onClick={() => navigate('/')}>
							Nova Simulação
						</Button>
					</CardContent>
				</ShadcnCard>
			) : (
				<div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
					{records.map((rec) => {
						const status = rec.insight?.feasibility.status
						const badge =
							status === 'viable'
								? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/20'
								: status === 'needs_adjustment'
									? 'bg-amber-500/15 text-amber-600 border-amber-500/20'
									: status === 'unfeasible'
										? 'bg-red-500/15 text-red-600 border-red-500/20'
										: 'bg-secondary-button text-muted-foreground border-border'

						return (
							<ShadcnCard
								key={rec.id}
								className='shadow-[4px_4px_18px_0px_rgba(0,0,0,0.08)] hover:shadow-[4px_8px_24px_0px_rgba(0,0,0,0.12)] transition-shadow'
							>
								<CardHeader className='pb-2'>
									<CardTitle className='flex items-center gap-2 mb-1'>
										<span className='truncate'>{rec.goalName || 'Meta sem nome'}</span>
										{status && (
											<span
												className={`text-[10px] px-2 py-0.5 rounded-full border font-bold uppercase ${badge}`}
											>
												{status === 'viable'
													? 'viável'
													: status === 'needs_adjustment'
														? 'ajustes'
														: 'desafiador'}
											</span>
										)}
									</CardTitle>

									<CardDescription className='flex flex-wrap gap-2 text-xs'>
										<span className='inline-flex items-center gap-1'>
											<WalletIcon size={14} weight='regular' />{' '}
											{formatBRL(parseCurrency(rec.goalAmount))}
										</span>
										<span className='inline-flex items-center gap-1'>
											<CalendarIcon size={14} weight='regular' /> {rec.goalDeadline}m
										</span>
										<span className='inline-flex items-center gap-1'>
											<ClockIcon size={14} weight='regular' />{' '}
											{formatDateBR(rec.createdAt)}
										</span>
									</CardDescription>
								</CardHeader>

								<CardContent>
									<div className='grid grid-cols-3 gap-2 text-[11px] mb-5'>
										<div className='bg-secondary-button rounded-lg p-2 border border-border'>
											<div className='text-muted-foreground'>Renda</div>
											<div className='font-semibold'>
												{formatBRL(parseCurrency(rec.income))}
											</div>
										</div>
										<div className='bg-secondary-button rounded-lg p-2 border border-border'>
											<div className='text-muted-foreground'>Fixos</div>
											<div className='font-semibold'>
												{formatBRL(parseCurrency(rec.expenses))}
											</div>
										</div>
										<div className='bg-primary/10 rounded-lg p-2 border border-primary/20'>
											<div className='text-primary'>Sobra</div>
											<div className='font-bold text-primary'>
												{formatBRL(calcMonthlySavings(rec))}
											</div>
										</div>
									</div>

									<div className='flex gap-2'>
										<Button
											variant='default'
											onClick={() => navigate(`/resultado/${rec.id}`)}
											className='flex-1 py-2.5 text-sm'
										>
											<EyeIcon />
											Ver detalhes
										</Button>
										<Button
											variant='secondary'
											onClick={() => setConfirmId(rec.id)}
											className='px-4 py-2.5'
										>
											<TrashIcon />
										</Button>
									</div>

									{confirmId === rec.id && (
										<div className='mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-between gap-3 animate-in fade-in zoom-in-95 duration-200'>
											<span className='text-xs text-red-600 font-medium'>
												Excluir mesmo?
											</span>
											<div className='flex gap-2'>
												<Button
													onClick={() => setConfirmId(null)}
													className='text-xs px-3 py-1 rounded-full bg-card border border-border hover:bg-muted transition-colors'
												>
													Cancelar
												</Button>
												<Button
													onClick={() => handleDelete(rec.id)}
													className='text-xs px-3 py-1 rounded-full bg-red-500 text-white font-bold hover:bg-red-600 transition-colors'
												>
													Excluir
												</Button>
											</div>
										</div>
									)}
								</CardContent>
							</ShadcnCard>
						)
					})}
				</div>
			)}
		</main>
	)
}
