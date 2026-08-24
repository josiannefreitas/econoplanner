import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { type SimulationFormData, simulationFormSteps } from '@/data/simulation'
import { useSimulationStorage } from '@/hooks/useSimulationStorage'
import FormStep from './FormStep'
import StepProgress from './Progress'

export default function SimulationForm() {
	const [currentIndex, setCurrentIndex] = useState(0)
	const [formData, setFormData] = useState<SimulationFormData>(
		{} as SimulationFormData,
	)

	const { saveFormData } = useSimulationStorage()
	const navigate = useNavigate()

	const totalSteps = simulationFormSteps.length
	const currentStep = simulationFormSteps[currentIndex]

	const handleNext = (value: string) => {
		const updated = { ...formData, [currentStep.id]: value }
		setFormData(updated)

		if (currentIndex + 1 > totalSteps - 1) {
			const id = saveFormData(updated)
			navigate(`/result/${id}`)
			return
		}

		setCurrentIndex((p) => p + 1)
	}

	const handlePrev = () => {
		if (currentIndex === 0) return
		setCurrentIndex((p) => p - 1)
	}

	return (
		<>
			<StepProgress currentStep={currentIndex + 1} totalSteps={totalSteps} />

			<FormStep
				key={currentStep.id}
				{...currentStep}
				hideBackButton={currentIndex === 0}
				onBack={handlePrev}
				onNext={handleNext}
			/>
		</>
	)
}
