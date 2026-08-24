export function formatCurrencyMask(value: string): string {
	const digits = value.replace(/\D/g, '')
	if (!digits) return ''
	const number = parseInt(digits, 10) / 100
	return number.toLocaleString('pt-BR', {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2,
	})
}
export function parseCurrency(value: string): number {
	if (!value) return 0
	const cleaned = value
		.replace(/R\$\s?/g, '')
		.replace(/\./g, '')
		.replace(',', '.')
		.trim()
	const n = parseFloat(cleaned)
	return Number.isNaN(n) ? 0 : n
}
export function formatBRL(n: number) {
	return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
