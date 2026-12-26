import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Invoices from '../../src/screens/Invoices'
import apiInvoiceService from '../../src/services/apiInvoiceService'

// The effect of the screen depends on t: unlike the global mock, keep the same function between renders
jest.mock('react-i18next', () => {
	const t = (str) => str
	return { useTranslation: () => ({ t }) }
})
jest.mock('../../src/services/apiInvoiceService', () => ({ __esModule: true, default: { getInvoices: jest.fn() } }))

const renderScreen = () =>
	render(
		<MemoryRouter>
			<Invoices />
		</MemoryRouter>
	)

describe('Invoices screen', () => {
	afterEach(() => jest.restoreAllMocks())

	test('shows zero totals without invoices', async () => {
		apiInvoiceService.getInvoices.mockResolvedValue([])
		renderScreen()
		expect(await screen.findByText('invoices.count: 0')).toBeInTheDocument()
		expect(screen.queryByText('label.loading')).not.toBeInTheDocument()
	})

	test('shows an error instead of loading forever', async () => {
		jest.spyOn(console, 'error').mockImplementation(() => {})
		apiInvoiceService.getInvoices.mockRejectedValue(new Error('Axios Invoices error'))
		renderScreen()
		expect(await screen.findByRole('alert')).toHaveTextContent('error.loading')
		expect(screen.queryByText('label.loading')).not.toBeInTheDocument()
		expect(screen.queryByText(/invoices.count/)).not.toBeInTheDocument()
		expect(console.error).toHaveBeenCalled()
	})

	test('disables the arrows at both ends of the years', async () => {
		apiInvoiceService.getInvoices.mockResolvedValue([])
		renderScreen()
		await screen.findByText('invoices.count: 0')
		const previous = screen.getByRole('button', { name: '<' })
		const next = screen.getByRole('button', { name: '>' })
		expect(next).toBeDisabled()
		expect(previous).toBeEnabled()

		const firstYear = new Date().getFullYear() - 9
		fireEvent.change(screen.getByLabelText('label.year'), { target: { value: String(firstYear) } })
		expect(previous).toBeDisabled()
		expect(next).toBeEnabled()
		await screen.findByText('invoices.count: 0')
	})

	test('does not show the previous totals while another period loads', async () => {
		apiInvoiceService.getInvoices.mockResolvedValueOnce([]).mockReturnValueOnce(new Promise(() => {}))
		renderScreen()
		await screen.findByText('invoices.count: 0')
		fireEvent.click(screen.getByRole('button', { name: '<' }))
		expect(screen.getByText('label.loading')).toBeInTheDocument()
		expect(screen.queryByText(/invoices.count/)).not.toBeInTheDocument()
	})

	test('ignores a late response for a period no longer selected', async () => {
		let resolveFirst
		apiInvoiceService.getInvoices.mockReturnValueOnce(new Promise((resolve) => (resolveFirst = resolve))).mockResolvedValue([])
		renderScreen()
		fireEvent.click(screen.getByRole('button', { name: '<' }))
		await screen.findByText('invoices.count: 0')
		resolveFirst([{ id: 1, status: 1, ref: 'FA1', url: '/invoice/1', ht: 1, ttc: 1, thirdPartyName: 'Late', dateValidation: '', totalHt: '', totalTtc: '' }])
		await new Promise((resolve) => setTimeout(resolve, 0))
		expect(screen.queryByText('Late')).not.toBeInTheDocument()
	})
})
