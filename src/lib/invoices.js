const YEARS_COUNT = 10

/**
 * Years that can be selected, most recent first.
 * @param {Date} today
 * @returns {number[]}
 */
export const getSelectableYears = (today) => Array.from({ length: YEARS_COUNT }, (_, i) => today.getFullYear() - i)

/**
 * Period before or after the given one.
 * @param {{type: 'year'|'month', year: number, month: number}} period
 * @param {number} offset Number of years or months, negative to go back
 * @returns {{type: 'year'|'month', year: number, month: number}}
 */
export const shiftPeriod = ({ type, year, month }, offset) => {
	if (type === 'year') {
		return { type, year: year + offset, month }
	}
	const date = new Date(year, month - 1 + offset, 1)
	return { type, year: date.getFullYear(), month: date.getMonth() + 1 }
}

/**
 * Whether the period is within the selectable years and has already started.
 * @param {{type: 'year'|'month', year: number, month: number}} period
 * @param {Date} today
 * @returns {boolean}
 */
export const isPeriodAvailable = ({ type, year, month }, today) => {
	if (!getSelectableYears(today).includes(year)) {
		return false
	}
	return type === 'year' || year < today.getFullYear() || month <= today.getMonth() + 1
}

/**
 * Whether there is a selectable period before the given one.
 * Unlike the next one it may be in the future: the selects can give a future month, and it must be possible to go back.
 * @param {{type: 'year'|'month', year: number, month: number}} period
 * @param {Date} today
 * @returns {boolean}
 */
export const hasPreviousPeriod = (period, today) => getSelectableYears(today).includes(shiftPeriod(period, -1).year)

/**
 * Count and amounts of a list of invoices, all zero when it is empty.
 * @param {{status: number, ht: number, ttc: number}[]} invoices
 * @returns {{count: number, ht: number, htPaid: number, ttc: number}}
 */
export const getInvoiceTotals = (invoices) => ({
	count: invoices.length,
	ht: invoices.reduce((sum, invoice) => sum + invoice.ht, 0),
	htPaid: invoices.filter((invoice) => invoice.status === 2).reduce((sum, invoice) => sum + invoice.ht, 0),
	ttc: invoices.reduce((sum, invoice) => sum + invoice.ttc, 0),
})
