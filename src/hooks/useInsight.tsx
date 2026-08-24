import { useCallback, useEffect, useRef, useState } from 'react'
import { buildAIPrompt } from '@/data/aiPrompt'
import { getInsight, type InsightData } from '@/services/aiService'
import { useSimulationStorage } from './useSimulationStorage'

export function useInsight(id: string) {
	const [insight, setInsight] = useState<InsightData | null>(() => {
		try {
			const raw = localStorage.getItem('simulation-data')
			if (!raw) return null
			const arr = JSON.parse(raw)
			const found = arr.find((r: any) => r.id === id)
			return found?.insight || null
		} catch {
			return null
		}
	})
	const [isLoading, setIsLoading] = useState(false)
	const [error, setError] = useState<string | null>(null)
	const { getFormData, saveInsight } = useSimulationStorage()
	const isPending = useRef(false)

	const fetchInsight = useCallback(
		async (simulationId: string) => {
			const sim = getFormData(simulationId)
			if (!sim) {
				setError('Simulação não encontrada.')
				return null
			}
			if (sim.insight) {
				setInsight(sim.insight)
				return sim.insight
			}

			if (isPending.current) return null
			isPending.current = true
			setIsLoading(true)
			setError(null)
			try {
				const prompt = buildAIPrompt(sim)
				const data = await getInsight(prompt, sim)
				setInsight(data)
				saveInsight(simulationId, data)
				return data
			} catch {
				setError('Erro ao gerar diagnóstico. Tente novamente.')
				return null
			} finally {
				isPending.current = false
				setIsLoading(false)
			}
		},
		[getFormData, saveInsight],
	)

	useEffect(() => {
		if (insight || isLoading || isPending.current || error) return
		fetchInsight(id)
	}, [id, insight, isLoading, error, fetchInsight])

	return { insight, isLoading, error, fetchInsight }
}
