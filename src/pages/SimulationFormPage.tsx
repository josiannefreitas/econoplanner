import SimulationForm from '@/components/features/Simulation/Form'
import { SimulationHero } from '@/components/features/Simulation/Hero'

export default function SimulationFormPage() {
	return (
		<main className='mx-auto max-w-xl px-4 py10 sm:py-14'>
			<SimulationHero />
			<SimulationForm />
		</main>
	)
}
