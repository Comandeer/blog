import htmlmin from 'html-minifier';

export async function embedShortCode( src ) {
	const serviceName = getServiceName( src );

	const embedElement = `<div>
		<embed- src="${ src }">
			<p class="embed-fallback"><a href="${ src }" rel="noreferrer noopener">Przejdź bezpośrednio do osadzonej treści${ serviceName }</a></p>
		</embed->
	</div>`;

	return htmlmin.minify( embedElement, {
		collapseWhitespace: true
	} );
}

function getServiceName( url ) {
	if ( url.startsWith( 'https://codepen.io' ) ) {
		return ' na CodePenie.';
	}

	if ( url.startsWith( 'https://jsfiddle.net' ) ) {
		return ' na JSFiddle.';
	}

	if ( url.startsWith( 'https://giphy.com' ) ) {
		return ' na Giphy.';
	}

	if ( url.startsWith( 'https://www.youtube.com' ) ) {
		return ' na YouTubie.';
	}

	return '';
}
