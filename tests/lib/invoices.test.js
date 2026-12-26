import { getInvoiceTotals, getSelectableYears, hasPreviousPeriod, isPeriodAvailable, shiftPeriod } from '../../src/lib/invoices'

const today = new Date(2026, 9, 15)

describe('getSelectableYears', () => {
	test('lists the last ten years, most recent first', () => {
		const years = getSelectableYears(today)
		expect(years).toHaveLength(10)
		expect(years[0]).toBe(2026)
		expect(years[9]).toBe(2017)
	})
})

describe('shiftPeriod', () => {
	test.each([
		[{ type: 'year', year: 2026, month: 3 }, -1, { type: 'year', year: 2025, month: 3 }],
		[{ type: 'month', year: 2026, month: 1 }, -1, { type: 'month', year: 2025, month: 12 }],
		[{ type: 'month', year: 2025, month: 12 }, 1, { type: 'month', year: 2026, month: 1 }],
	])('%o shifted by %i', (period, offset, expected) => {
		expect(shiftPeriod(period, offset)).toEqual(expected)
	})
})

describe('isPeriodAvailable', () => {
	test.each([
		['year', 2026, 12, true],
		['year', 2027, 1, false],
		['year', 2017, 1, true],
		['year', 2016, 12, false],
		['month', 2026, 10, true],
		['month', 2026, 11, false],
		['month', 2025, 12, true],
		['month', 2027, 1, false],
		['month', 2017, 1, true],
		['month', 2016, 12, false],
	])('%s %i-%i: %s', (type, year, month, expected) => {
		expect(isPeriodAvailable({ type, year, month }, today)).toBe(expected)
	})
})

describe('hasPreviousPeriod', () => {
	test.each([
		['year', 2018, 1, true],
		['year', 2017, 12, false],
		['month', 2017, 2, true],
		['month', 2017, 1, false],
		['month', 2026, 12, true],
	])('%s %i-%i: %s', (type, year, month, expected) => {
		expect(hasPreviousPeriod({ type, year, month }, today)).toBe(expected)
	})
})

describe('getInvoiceTotals', () => {
	test('is all zero without invoices', () => {
		expect(getInvoiceTotals([])).toEqual({ count: 0, ht: 0, htPaid: 0, ttc: 0 })
	})

	test('counts only closed invoices as paid', () => {
		const invoices = [
			{ status: 2, ht: 100, ttc: 120 },
			{ status: 1, ht: 50, ttc: 60 },
		]
		expect(getInvoiceTotals(invoices)).toEqual({ count: 2, ht: 150, htPaid: 100, ttc: 180 })
	})
})
