import {
	PaperPlaneRightIcon,
	RobotIcon,
	UserCircleIcon,
} from '@phosphor-icons/react/dist/ssr'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input' // Adicionado o Input do Shadcn
import {
	type ChatMessage,
	useSimulationStorage,
} from '@/hooks/useSimulationStorage'
import { getChatResponse } from '@/services/aiService'

interface Props {
	simulationId: string
}

export function ChatEducator({ simulationId }: Props) {
	const { getFormData, addChatMessage } = useSimulationStorage()
	const [input, setInput] = useState('')
	const [loading, setLoading] = useState(false)
	const [messages, setMessages] = useState<ChatMessage[]>(
		() => getFormData(simulationId)?.chatHistory || [],
	)
	const bottomRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (messages.length >= 0 || loading !== undefined) {
			bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
		}
	}, [messages, loading])

	const refresh = () => {
		const rec = getFormData(simulationId)
		if (rec?.chatHistory) setMessages(rec.chatHistory)
	}

	const handleSend = async () => {
		if (!input.trim() || loading) return
		const sim = getFormData(simulationId)
		if (!sim) return
		const userMsg: ChatMessage = {
			role: 'user',
			content: input.trim(),
			timestamp: new Date().toISOString(),
		}
		addChatMessage(simulationId, userMsg)
		refresh()
		setMessages((prev) => [...prev, userMsg])
		setInput('')
		setLoading(true)
		try {
			const answer = await getChatResponse(userMsg.content, sim, [
				...messages,
				userMsg,
			])
			const botMsg: ChatMessage = {
				role: 'assistant',
				content: answer,
				timestamp: new Date().toISOString(),
			}
			addChatMessage(simulationId, botMsg)
			setMessages((prev) => [...prev, botMsg])
		} catch {
			const errMsg: ChatMessage = {
				role: 'assistant',
				content: 'Desculpe, tive um problema. Tente novamente.',
				timestamp: new Date().toISOString(),
			}
			addChatMessage(simulationId, errMsg)
			setMessages((prev) => [...prev, errMsg])
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className='mt-8 border-t border-border pt-6'>
			<h4 className='font-semibold text-sm flex items-center gap-2 mb-4'>
				<RobotIcon size={20} weight='fill' className='text-primary' />
				Converse com o Educador Financeiro
			</h4>

			<div className='bg-secondary-button/50 rounded-2xl border border-border p-4 max-h-80 overflow-y-auto space-y-3'>
				{messages.length === 0 && (
					<p className='text-xs text-muted-foreground text-center py-4'>
						Faça uma pergunta sobre sua simulação. Ex: "Como economizar mais?"
					</p>
				)}

				{messages.map((m, i) => (
					<div
						// biome-ignore lint/suspicious/noArrayIndexKey: <explanation>
						key={i}
						className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
					>
						{m.role === 'assistant' && (
							<div className='h-6 w-6 rounded-full bg-primary flex items-center justify-center shrink-0'>
								<RobotIcon
									size={14}
									weight='fill'
									className='text-primary-foreground'
								/>
							</div>
						)}

						<div
							className={`max-w-[80%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${m.role === 'user' ? 'bg-primary text-primary-foreground rounded-br-sm' : 'bg-card border border-border rounded-bl-sm'}`}
						>
							{m.content}
						</div>

						{/* Avatar do User */}
						{m.role === 'user' && (
							<div className='h-6 w-6 rounded-full bg-secondary-button border border-border flex items-center justify-center shrink-0'>
								<UserCircleIcon size={14} weight='fill' className='text-foreground' />
							</div>
						)}
					</div>
				))}

				{loading && (
					<div className='flex gap-2 items-center text-xs text-muted-foreground'>
						<div className='h-6 w-6 rounded-full bg-primary/20 animate-pulse' />
						Educador está pensando...
					</div>
				)}
				<div ref={bottomRef} />
			</div>

			<div className='flex gap-2 mt-3'>
				{/* Substituído para usar o Input do Shadcn */}
				<Input
					value={input}
					onChange={(e) => setInput(e.target.value)}
					onKeyDown={(e) => e.key === 'Enter' && handleSend()}
					placeholder='Pergunte ao Educador Financeiro...'
					className='flex-1 h-auto py-3'
				/>
				<Button
					variant='default'
					onClick={handleSend}
					disabled={loading || !input.trim()}
					className='px-5'
				>
					<PaperPlaneRightIcon />
					Enviar
				</Button>
			</div>
			<p className='text-[10px] text-muted-foreground mt-2'>
				Histórico salvo localmente • {messages.length} mensagens
			</p>
		</div>
	)
}
