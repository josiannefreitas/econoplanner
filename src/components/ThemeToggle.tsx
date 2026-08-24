'use client'

import { MoonIcon, SunIcon } from '@phosphor-icons/react'
import { useTheme } from './theme-provider'
import { Toggle } from './ui/toggle'

export function ThemeToggle() {
	const { theme, setTheme } = useTheme()

	const toggleTheme = () => {
		setTheme(theme === 'light' ? 'dark' : 'light')
	}

	return (
		<Toggle onClick={toggleTheme}>
			{(theme === 'dark') ? <MoonIcon className='w-5 h-5' /> : <SunIcon className='w-5 h-5' />}
		</Toggle>
	)
}
