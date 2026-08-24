import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import { ArrowLeftIcon, ArrowRightIcon } from '@phosphor-icons/react/dist/ssr'
import { type SyntheticEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldLabel,
	FieldTitle,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { formatCurrencyMask } from '@/utils/currency'

export interface FormStepProps {
	id: string
	icon: PhosphorIcon
	title: string
	question: string
	inputProps: React.ComponentProps<typeof Input> & {
		prefix?: string
		suffix?: string
	}
	submitButtonProps?: { label: string; emojiIcon?: string }
}

interface ActionsProps {
	onBack: () => void
	onNext: (value: string) => void
	hideBackButton?: boolean
}

export default function FormStep({
	icon: Icon,
	title,
	question,
	inputProps,
	submitButtonProps,
	hideBackButton,
	onBack,
	onNext,
}: FormStepProps & ActionsProps) {
	const [value, setValue] = useState('')

	const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
		e.preventDefault()
		if (!value) return
		onNext(value)
	}

	const { prefix, suffix, onChange, className, ...restInputProps } = inputProps

	return (
		<div className='bg-card rounded-2xl p-6 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.12)] border border-border sm:p-8'>
			<div className='bg-primary mb-4 flex h-15 w-15 items-center justify-center rounded-xl'>
				<Icon size={32} className='text-primary-foreground' />
			</div>

			<form onSubmit={handleSubmit} className='flex flex-col gap-4'>
				<Field>
					<FieldLabel className='mb-2 flex w-full flex-col items-start gap-1'>
						<FieldDescription className='text-primary m-0 text-xs font-semibold tracking-widest uppercase'>
							{title}
						</FieldDescription>
						<FieldTitle className='text-foreground mt-1 w-full text-left text-xl leading-snug font-semibold sm:text-2xl'>
							{question}
						</FieldTitle>
					</FieldLabel>

					<FieldContent>
						<div className='relative flex items-center w-full'>
							{prefix && (
								<span className='absolute left-3 text-muted-foreground text-sm font-medium'>
									{prefix}
								</span>
							)}

							<Input
								{...restInputProps}
								autoFocus
								style={{
									paddingLeft: prefix ? '2.5rem' : undefined,
									paddingRight: suffix ? '3.5rem' : undefined,
								}}
								className={`w-full ${className || ''}`}
								value={value}
								placeholder='ex.: 5.000,00'
								onChange={(e) => {
									const isCurrency = prefix === 'R$'
									const v = e.target.value
									setValue(isCurrency ? formatCurrencyMask(v) : v)
									if (onChange) {
										onChange(e)
									}
								}}
							/>

							{suffix && (
								<span className='absolute right-3 text-muted-foreground text-sm font-medium'>
									{suffix}
								</span>
							)}
						</div>
					</FieldContent>
				</Field>

				<div className='mt-2 flex flex-col gap-3 sm:flex-row sm:gap-6'>
					{!hideBackButton && (
						<Button
							type='button'
							variant='ghost'
							className='order-2 flex-1 justify-center rounded-xl py-3 sm:order-1'
							onClick={onBack}
						>
							<ArrowLeftIcon size={16} />
							Voltar
						</Button>
					)}
					<Button
						type='submit'
						variant='default'
						className='order-1 flex-1 sm:order-2'
						disabled={!value}
					>
						{submitButtonProps?.label ?? 'Próximo'}
						{submitButtonProps?.emojiIcon ? (
							<span>{submitButtonProps.emojiIcon}</span>
						) : (
							<ArrowRightIcon size={16} />
						)}
					</Button>
				</div>
			</form>
		</div>
	)
}
