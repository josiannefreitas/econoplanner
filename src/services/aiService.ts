import { buildAIPrompt } from '@/data/aiPrompt'
import type {
	ChatMessage,
	SimulationRecord,
} from '@/hooks/useSimulationStorage'
import { parseCurrency } from '@/utils/currency'
import { calcMonthlySavings, calcNeededMonthly } from '@/utils/simulation'

export interface InsightData {
	feasibility: {
		status: 'viable' | 'needs_adjustment' | 'unfeasible'
		content: string
	}
	diagnosis: { content: string }
	suggestions: { items: string[] }
	extraIncome: { items: string[] }
	investment: { items: string[] }
	motivation: { content: string }
}

const API_KEY = (import.meta as any).env?.VITE_GEMINI_API_KEY as
	| string
	| undefined
const MODEL = 'gemini-flash-latest'
const URL = API_KEY
	? `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`
	: ''

async function callGemini(prompt: string) {
	if (!API_KEY) throw new Error('No API key')
	const res = await fetch(URL, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
	})
	if (!res.ok) throw new Error(`Gemini error ${res.status}`)
	const json = await res.json()
	return json.candidates?.[0]?.content?.parts?.[0]?.text as string
}

function cleanJSON(text: string) {
	return text.replace(/```json|```/g, '').trim()
}

function generateMockInsight(simulation: SimulationRecord): InsightData {
	const savings = calcMonthlySavings(simulation)
	const needed = calcNeededMonthly(
		simulation.goalAmount,
		simulation.goalDeadline,
	)
	const balance = savings - needed
	const income = parseCurrency(simulation.income)
	const expenses = parseCurrency(simulation.expenses)
	const debts = parseCurrency(simulation.debts)
	const comprometimento = income > 0 ? ((expenses + debts) / income) * 100 : 0

	let status: InsightData['feasibility']['status'] = 'viable'
	if (balance < 0) {
		status = Math.abs(balance) <= needed * 0.2 ? 'needs_adjustment' : 'unfeasible'
	}

	const goal = simulation.goalName || 'sua meta'

	return {
		feasibility: {
			status,
			content:
				status === 'viable'
					? `Sua meta ${goal} é viável! Você precisa de ${needed.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} por mês e tem ${savings.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} disponível. Sobrarão ${balance.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} após reservar para a meta em ${simulation.goalDeadline} meses.`
					: status === 'needs_adjustment'
						? `Quase lá! Para ${goal} faltam ${Math.abs(balance).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} por mês. Você precisa de ${needed.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}, mas tem ${savings.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}. Com pequenos ajustes no prazo ou gastos, fica viável.`
						: `No prazo de ${simulation.goalDeadline} meses, ${goal} fica desafiadora. Você precisa de ${needed.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} mas tem ${savings.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} (diferença de ${Math.abs(balance).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}). Considere aumentar prazo ou renda.`,
		},
		diagnosis: {
			content: `Sua renda é ${income.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}. Você compromete ${comprometimento.toFixed(0)}% com custos fixos (${expenses.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}) e dívidas (${debts.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}). ${comprometimento < 50 ? 'Excelente controle! Você está abaixo dos 50% recomendados para necessidades.' : comprometimento < 70 ? 'Atenção: mais de 50% da renda está comprometida. Tente reduzir para ter mais respiro.' : 'Alerta: mais de 70% comprometido. Priorize renegociar dívidas e cortar gastos não essenciais.'} Seu saldo livre é ${savings.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.`,
		},
		suggestions: {
			items: [
				'Aplique a regra 50/30/20: 50% necessidades, 30% desejos, 20% metas.',
				'Revise assinaturas: streaming, apps e academia que não usa.',
				'Negocie contas fixas: internet, energia e plano de celular.',
				'Crie um dia sem gastos por semana para treinar disciplina.',
			],
		},
		extraIncome: {
			items: [
				'Venda itens parados: roupas, eletrônicos e livros no OLX/Enjoei.',
				'Freela com suas habilidades: design, texto, aulas, no 99freelas.',
				'Renda com tempo livre: motorista app ou pet sitter nos fins de semana.',
			],
		},
		investment: {
			items: [
				'Para prazo curto (<12m): CDB 100% CDI com liquidez diária ou Tesouro Selic.',
				'Para médio prazo: Tesouro IPCA+ para proteger da inflação.',
				'Automatize: programe transferência no dia que recebe para não gastar.',
			],
		},
		motivation: {
			content: `${goal} é totalmente possível com consistência! Você já deu o passo mais importante: planejar. Separe o valor da meta assim que receber, como se fosse uma conta. Em ${simulation.goalDeadline} meses você vai olhar pra trás com orgulho. Vamos juntos?`,
		},
	}
}

export async function getInsight(
	prompt: string,
	simulation: SimulationRecord,
): Promise<InsightData> {
	if (API_KEY) {
		try {
			const raw = await callGemini(prompt)
			const cleaned = cleanJSON(raw)
			const parsed = JSON.parse(cleaned) as InsightData
			if (parsed.feasibility && parsed.diagnosis) return parsed
		} catch (e) {
			console.warn('Gemini failed, using mock', e)
		}
	}
	// fallback mock
	await new Promise((r) => setTimeout(r, 1200))
	return generateMockInsight(simulation)
}

export async function getChatResponse(
	question: string,
	simulation: SimulationRecord,
	history: ChatMessage[],
): Promise<string> {
	const context = `Você é o Educador Financeiro Planej.ai. Dados: Renda ${simulation.income}, Gastos ${simulation.expenses}, Dívidas ${simulation.debts}, Meta ${simulation.goalName} de ${simulation.goalAmount} em ${simulation.goalDeadline} meses. Histórico: ${history
		.slice(-4)
		.map((m) => `${m.role}: ${m.content}`)
		.join(
			' | ',
		)}. Pergunta atual: ${question}. Responda em pt-BR, curto, prático, citando valores reais da simulação quando útil.`

	if (API_KEY) {
		try {
			const raw = await callGemini(context)
			return raw.replace(/```/g, '').trim()
		} catch {}
	}

	await new Promise((r) => setTimeout(r, 900))
	const q = question.toLowerCase()
	if (q.includes('invest') || q.includes('onde')) {
		return `Para sua meta ${simulation.goalName} de ${simulation.goalAmount} em ${simulation.goalDeadline} meses, eu deixaria o dinheiro em Tesouro Selic ou CDB 100% CDI com liquidez diária. Você precisa guardar ${calcNeededMonthly(simulation.goalAmount, simulation.goalDeadline).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} por mês. Automatize no dia do salário!`
	}
	if (q.includes('econom') || q.includes('gastar') || q.includes('cortar')) {
		return `Você tem ${calcMonthlySavings(simulation).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} livres. Tente: 1) listar 3 gastos que não te trazem felicidade e cortar, 2) negociar internet e celular, 3) fazer desafio dos 30 dias sem delivery. Isso pode liberar mais 10-15% fácil.`
	}
	if (q.includes('prazo') || q.includes('tempo') || q.includes('meses')) {
		const needed = calcNeededMonthly(
			simulation.goalAmount,
			simulation.goalDeadline,
		)
		const savings = calcMonthlySavings(simulation)
		if (savings > 0) {
			const realMonths = Math.ceil(parseCurrency(simulation.goalAmount) / savings)
			return `No seu ritmo atual de ${savings.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}/mês, você atinge ${simulation.goalName} em cerca de ${realMonths} meses. Para fazer em ${simulation.goalDeadline} meses, precisaria de ${needed.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}. Que tal ajustar para ${realMonths} meses e ficar tranquilo?`
		}
		return `Seu saldo está negativo, então prazo atual não fecha. Primeiro ajuste renda ou gastos para ter saldo positivo, depois recalcule.`
	}
	return `Boa pergunta! Considerando sua renda de ${simulation.income} e meta ${simulation.goalName} de ${simulation.goalAmount}, o ponto chave é consistência. Você já tem ${calcMonthlySavings(simulation).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} livres. Foque em guardar assim que receber, antes de gastar. Quer que eu detalhe um plano de 3 passos?`
}

export { buildAIPrompt }
