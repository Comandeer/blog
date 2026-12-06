/**
 *
 * @param {string} url
 * @returns {string}
 */
export function cfUrl( url ) {
	return url.replace( /index\.html$/, '' ).replace( /\.html$/, '' );
}
