import { cfUrl } from '../filters/cfUrl.js';

/**
 *
 * @param {string | Date} date
 * @param {Array<{url: string;page:{date: Date;inputPath: string;};}>} posts
 */
export function adventCandle( date, posts ) {
	const candleDate = getDateAsString( date );
	const plDate = toPlDate( date );
	const post = posts.find( ( { page } ) => {
		const postDate = getDateAsString( page.date );

		return postDate === candleDate;
	} );

	if ( post === undefined ) {
		return `<span>${ plDate }</span>`;
	}

	return `<a href="${ cfUrl( post.url ) }">${ plDate }</a>`;
}

/**
 *
 * @param {string | Date} rawDate
 * @returns {string}
 */
function getDateAsString( rawDate ) {
	const dateAsString = typeof rawDate === 'string' ? rawDate : rawDate.toISOString();
	const [ date ] = dateAsString.split( 'T' );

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
