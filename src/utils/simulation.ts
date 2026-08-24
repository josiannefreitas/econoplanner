import type { SimulationFormData } from '@/data/simulation'
import { parseCurrency } from './currency'

export function calcMonthlySavings(data: SimulationFormData) {
	return (
		parseCurrency(data.income) -
		parseCurrency(data.expenses) -
		parseCurrency(data.debts)
	)
}
export function calcNeededMonthly(goalAmount: string, goalDeadline: string) {
	const amt = parseCurrency(goalAmount)
	const months = parseInt(goalDeadline, 10) || 0
	return months > 0 ? amt / months : 0
}
export function formatDateBR(iso: string) {
	try {
		return new Date(iso).toLocaleDateString('pt-BR', {
			day: '2-digit',
			month: 'short',
			year: 'numeric',
		})
	} catch {
		return iso
	}
}
