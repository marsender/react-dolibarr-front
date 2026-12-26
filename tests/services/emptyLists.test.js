import api from '../../src/services/apiService'
import apiInvoiceService from '../../src/services/apiInvoiceService'
import apiThirdPartyService from '../../src/services/apiThirdPartyService'

const httpError = (status, data) => Object.assign(new Error('Request failed'), { code: 'ERR_BAD_REQUEST', response: { status, data } })
const emptyList = (reason) => httpError(404, { error: { code: 404, message: `Not Found: ${reason}` } })

describe('Empty lists', () => {
	beforeEach(() => api.setToken('token'))
	afterEach(() => {
		jest.restoreAllMocks()
		api.setToken('')
	})

	test.each(['No third parties found', 'Thirdparties not found'])('a Dolibarr 404 "%s" gives an empty list', async (reason) => {
		jest.spyOn(api, 'get').mockRejectedValue(emptyList(reason))
		await expect(apiThirdPartyService.getThirdParties()).resolves.toEqual([])
		await expect(apiInvoiceService.getInvoices({ type: 'year', year: 2026 })).resolves.toEqual([])
	})

	test.each([
		['404 of a web server', httpError(404, '<html>Not Found</html>')],
		['404 of an unknown Dolibarr route', httpError(404, { error: { code: 404, message: 'Not Found' } })],
		['Dolibarr 503', httpError(503, { error: { code: 503 } })],
		['network error', new Error('Network Error')],
	])('%s is still an error', async (_, error) => {
		jest.spyOn(api, 'get').mockRejectedValue(error)
		await expect(apiThirdPartyService.getThirdParties()).rejects.toThrow('Axios ThirdParties error')
	})
})
