import { createBrowserRouter } from 'react-router-dom'
import { RootLayout } from './components/layout/RootLayout'
import { HistoryPage } from './pages/HistoryPage'
import SimulationFormPage from './pages/SimulationFormPage'
import { SimulationResultsPage } from './pages/SimulationResultsPage'

export const router = createBrowserRouter([
	{
		element: <RootLayout />,
		children: [
			{
				path: '/',
				element: <SimulationFormPage />,
			},
			{
				path: '/result/:id',
				element: <SimulationResultsPage />,
			},
			{
				path: '/history',
				element: <HistoryPage />,
			},
		],
	},
])
