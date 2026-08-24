import type { SimulationFormData } from '@/data/simulation'
import type { InsightData } from '@/services/aiService'

export type ChatMessage = {
	role: 'user' | 'assistant'
	content: string
	timestamp: string
}
export type SimulationRecord = SimulationFormData & {
	id: string
	createdAt: string
	insight?: InsightData
	chatHistory?: ChatMessage[]
}

const KEY = 'simulation-data'

export function useSimulationStorage() {
	const saveFormData = (formData: SimulationFormData) => {
		const id = crypto.randomUUID()
		const record: SimulationRecord = {
			...formData,
			id,
			createdAt: new Date().toISOString(),
		}
		const storage = localStorage.getItem(KEY)
		const saved = storage ? (JSON.parse(storage) as SimulationRecord[]) : []
		localStorage.setItem(KEY, JSON.stringify([...saved, record]))
		return id
	}

	const getFormData = (id: string): SimulationRecord | null => {
		const storage = localStorage.getItem(KEY)
		if (!storage) return null
		const saved = JSON.parse(storage) as SimulationRecord[]
		return saved.find((r) => r.id === id) || null
	}

	const getAll = (): SimulationRecord[] => {
		const storage = localStorage.getItem(KEY)
		if (!storage) return []
		const saved = JSON.parse(storage) as SimulationRecord[]
		return saved.sort(
			(a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
		)
	}

	const deleteSimulation = (id: string) => {
		const storage = localStorage.getItem(KEY)
		if (!storage) return
		const saved = JSON.parse(storage) as SimulationRecord[]
		localStorage.setItem(KEY, JSON.stringify(saved.filter((r) => r.id !== id)))
	}

	const updateSimulation = (id: string, data: Partial<SimulationRecord>) => {
		const storage = localStorage.getItem(KEY)
		if (!storage) return
		const saved = JSON.parse(storage) as SimulationRecord[]
		const updated = saved.map((r) => (r.id === id ? { ...r, ...data } : r))
		localStorage.setItem(KEY, JSON.stringify(updated))
	}

	const saveInsight = (id: string, insight: InsightData) => {
		updateSimulation(id, { insight })
	}

	const addChatMessage = (id: string, message: ChatMessage) => {
		const rec = getFormData(id)
		if (!rec) return
		const history = rec.chatHistory || []
		updateSimulation(id, { chatHistory: [...history, message] })
	}

	return {
		saveFormData,
		getFormData,
		getAll,
		deleteSimulation,
		updateSimulation,
		saveInsight,
		addChatMessage,
	}
}
