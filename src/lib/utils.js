/**
 * Strips HTML tags from a string.
 * @param {string} html The HTML string to strip.
 * @returns {string} The text content without HTML tags.
 */
export const stripHtml = (html) => {
	if (typeof DOMParser === 'undefined' || !html) return html || ''
	const doc = new DOMParser().parseFromString(html, 'text/html')
	return doc.body.textContent || ''
}

/**
 * Dolibarr answers some list requests with a 404 when the list is empty (e.g. "No third parties found").
 * The reason after "Not Found: " tells it from the 404 of an unknown API route, a web server or a proxy.
 * @param {object} error The axios error of a list request.
 * @returns {boolean} True when the error means an empty list.
 */
export const isEmptyListError = (error) => error.response?.status === 404 && /^Not Found: ./.test(error.response.data?.error?.message)
