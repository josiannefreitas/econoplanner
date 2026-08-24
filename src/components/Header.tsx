import {
	ClockIcon,
	TrendUpIcon,
	WalletIcon,
} from '@phosphor-icons/react/dist/ssr'
import { useNavigate } from 'react-router-dom'
import { ThemeToggle } from './ThemeToggle'
import { Button } from './ui/button'

export default function Header() {
	const navigate = useNavigate()

	return (
		<header className='border-b border-border px-6 py-3'>
			<nav className='flex items-center justify-between'>
				<div className='flex items-center gap-2'>
					<div className='bg-primary flex h-9 w-9 items-center justify-center rounded-full'>
						<WalletIcon size={20} className='text-primary-foreground' />
					</div>
				</div>
				<span className='text-lg'>
					<span className='text-muted-foreground font-medium'>econo</span>
					<span className='font-extrabold'>planner</span>
				</span>

				<div className='flex items-center gap-1'>
					<Button variant='secondary' onClick={() => void navigate('/')}>
						<TrendUpIcon />
						<span className='hidden md:inline'>Nova simulação</span>
					</Button>

					<Button variant='ghost' onClick={() => void navigate('/history')}>
						<ClockIcon />
						<span className='hidden md:inline'>Histórico</span>
					</Button>

					<ThemeToggle />
				</div>
			</nav>
		</header>
	)
}
