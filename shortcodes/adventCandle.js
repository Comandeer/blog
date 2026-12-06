import { cfUrl } from '../filters/cfUrl.js';

/**
 *
 * @param {string | Date} date
 * @param {Array<{url: string;page:{date: Date;};}>} posts
 */
export function adventCandle( date, posts ) {
	const normalizedDate = normalizeDate( date );
	const plDate = toPlDate( normalizedDate );
	const post = posts.find( ( { page } ) => {
		return isSameDate( page.date, normalizedDate );
	} );

	if ( post === undefined ) {
		return `<span>${ plDate }</span>`;
	}

	return `<a href="${ cfUrl( post.url ) }">${ plDate }</a>`;
}

/**
 *
 * @param {Date} date1
 * @param {Date} date2
 */
function isSameDate( date1, date2 ) {
	return date1.getUTCFullYear() === date2.getUTCFullYear() &&
		date1.getUTCMonth() === date2.getUTCMonth() &&
		date1.getUTCDate() === date2.getUTCDate();
}

/**
 *
 * @param {string | Date} date
 * @returns {Date}
 */
function normalizeDate( date ) {
	if ( typeof date === 'string' ) {
		return new Date( Date.parse( date ) );
	}

	return date;
}

/**
 * @param {Date} date
 */
function toPlDate( date ) {
	const formatter = new Intl.DateTimeFormat( 'pl', {
		day: 'numeric',
		month: 'long'
	} );

	return formatter.format( date );
}
