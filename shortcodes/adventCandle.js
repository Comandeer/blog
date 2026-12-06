import { DateTime } from 'luxon';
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
		const postDate = normalizeDate( page.date );
		const diff = postDate.diff( normalizedDate, [ 'days' ] );

		return Math.floor( diff.days ) === 0;
	} );

	if ( post === undefined ) {
		return `<span>${ plDate }</span>`;
	}

	return `<a href="${ cfUrl( post.url ) }">${ plDate }</a>`;
}

/**
 *
 * @param {string | Date} date
 * @returns {DateTime}
 */
function normalizeDate( date ) {
	if ( typeof date === 'string' ) {
		return DateTime.fromISO( date, {
			setZone: 'Europe/Warsaw'
		} );
	}

	return DateTime.fromJSDate( date, {
		zone: 'Europe/Warsaw'
	} );
}

/**
 * @param {DateTime} date
 */
function toPlDate( date ) {
	return date.setLocale( 'pl' ).toLocaleString( {
		day: 'numeric',
		month: 'long'
	} );
}
