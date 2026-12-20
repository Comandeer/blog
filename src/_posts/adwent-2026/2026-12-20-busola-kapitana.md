---
layout: post
title:  "Busola kapitana"
description: "Dzięki Navigation API już nie trzeba grzebać w historii, gdy tworzy się SPA."
author: Comandeer
date: 2026-12-20T18:38:00+0100
tags:
    - adwent-2026
    - standardy-sieciowe
comments: true
permalink: /busola-kapitana.html
---

[<i lang="en">Single-Page Applications</i> (Jednostronnicowe Aplikacje; SPA)](https://developer.mozilla.org/en-US/docs/Glossary/SPA) przez lata miały problem z pewną rzeczą: sensownym zarządzaniem aktualizacją adresu strony. Od teraz stało się to o wiele przyjemniejsze, dzięki [Navigation API](https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API), które w tym roku weszło do [Baseline'u](https://blog.comandeer.pl/rownajac-w-dol).

<!--more-->

## Stary sposób

W najstarszych czasach historią przeglądania zarządzało się przy pomocy… [ukrytej ramki](https://codinginparadise.org/weblog/2005/08/ajax-tutorial-tale-of-two-iframes-or.html). Działo się tak, ponieważ zmiana adresu strony wyświetlanej w ramce powoduje dodanie nowego wpisu do historii przeglądania. A to oznacza, że przycisk Wstecz w przeglądarce się uaktywni.

Potem przyszło HTML5 ze swoim [History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API). Dzięki niemu można było dodać nowy wpis w historii w ~~sensowny~~ sensowniejszy sposób – przy pomocy [metody `history.pushState()`](https://developer.mozilla.org/en-US/docs/Web/API/History/pushState):

```javascript
history.pushState( {}, '', '/nowy-URL' );
```

Pierwszy argument to obiekt stanu, który będzie powiązany z nowym wpisem w historii. Drugi argument jest [niewykorzystywany do niczego](https://html.spec.whatwg.org/multipage/nav-history-apis.html#dom-history-pushstate-dev):

><p lang="en">The second parameter exists for historical reasons, and cannot be omitted; passing the empty string is traditional.</p>
>
>[Drugi parametr istnieje z powodów historycznych i nie może być pominięty; tradycyjnie przekazuje się tutaj pusty ciąg tekstowy.]

Natomiast trzeci argument to URL strony w historii. Wywołanie tej metody dodaje nowy wpis do historii przeglądania oraz aktualizuje adres w przeglądarce. Do tego dochodzi [zdarzenie `popstate`](https://developer.mozilla.org/en-US/docs/Web/API/Window/popstate_event), które się odpala, gdy kliknięty zostanie przycisk Wstecz/Do przodu w przeglądarce.

Niemniej to API rozwiązuje wyłącznie problem samego aktualizowania historii. Sami musimy zadbać o to, by wykrywać, kiedy ma zostać zaktualizowana. A to znaczy, że trzeba nasłuchiwać na kliknięcia wszystkich linków, na wysłania formularzy itd. No i nie oszukujmy się – kształt tego API jest co najmniej _kwestionalny_.

## Navigation API

Dlatego też powstało [Navigation API](https://developer.mozilla.org/en-US/docs/Web/API/Navigation_API). Pomysł jest bardzo prosty: zamiast API do modyfikowania historii, dostarczyć API do śledzenia wszelkich nawigacji na stronie. Nawigacja w tym kontekście to wszystkie rzeczy, które prowadzą do zmiany adresu w przeglądarce. Przykładem nawigacji jest kliknięcie w link do innej strony, ale też wysłanie formularza, kliknięcie przycisku Wstecz w przeglądarce czy nawet wykorzystanie [`window.location`](https://developer.mozilla.org/en-US/docs/Web/API/Window/location) w JS-ie.

## Zdarzenie `navigate`

Centralnym elementem nowego API jest [zdarzenie `navigate`](https://developer.mozilla.org/en-US/docs/Web/API/Navigation/navigate_event) zachodzące na [obiekcie `navigation`](https://developer.mozilla.org/en-US/docs/Web/API/Navigation). Odpala się zawsze, gdy zachodzi jakakolwiek nawigacja na stronie. Handler tego zdarzenia pozwala [przechwycić nawigację](https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/intercept) i np. wczytać stronę asynchronicznie przy pomocy JS-a. Najprostszy przykład może wyglądać następująco:

```javascript
navigation.addEventListener( 'navigate', ( evt ) => { // 1
	const { pathname: page } = new URL( evt.destination.url ); // 2

	evt.intercept( { // 3
		async handler() { // 4
			return renderPage( page ); // 5
		}
	} );
} );
```

Przypinamy handler do zdarzenia (1). Następnie z [własności  `evt.destination.url`](https://developer.mozilla.org/en-US/docs/Web/API/NavigationDestination/url) pobieramy URL strony, do której następuje nawigacja (2). Przechwytujemy nawigację (3) przy pomocy [handlera](https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/intercept#handler) (4), w którym renderujemy stronę (5).

### Pomijanie nawigacji przy przechwytywaniu

Niemniej zdarzenie `navigate` odpala się dla wszystkich nawigacji, co oznacza, że także dla tych, których _nie_ powinno się przechwytywać. Do takich nawigacji należą m.in. przejścia na inne [originy](https://developer.mozilla.org/en-US/docs/Glossary/Origin), próby ściągnięcia plików przy pomocy [`a[download]`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/a#download) czy zmiana samego hasha (więc przewinięcie danej strony w inne miejsce). Na szczęście wszystkie te trzy sytuacje można wykryć:

```javascript
navigation.addEventListener( 'navigate', ( evt ) => {
	if ( !evt.canIntercept || evt.downloadRequest || evt.hashChange ) { // 1
		return; // 2
	}

	// […]
} );
```

Jeśli jedna z tych trzech sytuacji wystąpi (1), po prostu wychodzimy z handlera zdarzenia (2). [Własność `evt.canIntercept`](https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/canIntercept) pokazuje, czy daną nawigację można przechwycić, [własność `evt.downloadRequest`](https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/downloadRequest) zawiera ścieżkę do ściąganego pliku, a [własność `evt.hashChange`](https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/hashChange) – wskazuje, czy dana nawigacja zmienia jedynie hash.

### Obsługa formularzy

Żeby obsłużyć formularze, można z kolei użyć [własności `evt.formData`](https://developer.mozilla.org/en-US/docs/Web/API/NavigateEvent/formData), która zawiera dane z formularza w formie [obiektu `FormData`](https://developer.mozilla.org/en-US/docs/Web/API/FormData):

```javascript
navigation.addEventListener( 'navigate', ( evt ) => {
	// […]

	evt.intercept( {
		async intercept() {
			if ( evt.formData ) {
				handleForm( evt.formData );
			}
		}
	} );
} );
```

Własność ta będzie zapełniona tylko w przypadku formularzy wysłanych metodą `POST`. W przypadku bowiem formularzy wysyłanych metodą `GET`, dane zostaną dodane do adresu i odbędzie się "zwyczajna" nawigacja.

### Dodatkowe czynności przed nawigacją

W trakcie przechwytywania nawigacji można także robić rzeczy, zanim zmieni się adres w przeglądarce. Jest to przydatne, gdy np. chcemy sprawdzić, czy osoba korzystające ze strony ma uprawnienia do przejścia do panelu administracyjnego. Jeśli nie ma, możemy ją przekierować do formularza logowania:

```javascript
navigation.addEventListener( 'navigate', ( evt ) => {
	// […]

	evt.intercept( { // 1
		async precommitHandler( controller ) { // 2
			controller.redirect( '/zaloguj-sie' ); // 3

			controller.addHandler( async () => { // 4
				await renderLoginForm();
			} );
		}
	} );
} );

```

W trakcie przechwytywania zdarzenia (1) dodajemy metodę `precommitHandler()` (2). W jej wnętrzu mamy dostęp do [kontrolera](https://developer.mozilla.org/en-US/docs/Web/API/NavigationPrecommitController), który pozwala [przekierować na nowy adres](https://developer.mozilla.org/en-US/docs/Web/API/NavigationPrecommitController/redirect) (3) oraz [dodać handlera](https://developer.mozilla.org/en-US/docs/Web/API/NavigationPrecommitController/addHandler) do tego przekierowania (4). Dzięki temu zarówno adres w przeglądarce będzie poprawny (`/zaloguj-sie`), jak i wyświetli się formularz logowania.

Warto przy tym zauważyć, że `precommitHandler()` jest niezależny od `handler()`a. Jeśli przekażemy do `evt.intercept()` obydwie własności, `handler()` wykona się dla **oryginalnie** podanego adresu. Dlatego strony wymagające logowania prawdopodobnie będą musiały być obsługiwane osobno:

```javascript
navigation.addEventListener( 'navigate', ( evt ) => {
	// […]

	const { pathname: page } = new URL( evt.destination.url );

	if ( page === '/admin' ) { // 1
		evt.intercept( {
			async precommitHandler( controller ) {
				controller.redirect( '/zaloguj-sie' ); // 2

				controller.addHandler( async () => {
					await renderLoginForm();
				} );
			}
		} );

		return; // 3
	}

	evt.intercept( { // 4
		async handler() {
			await renderPage( page );
		}
	} );
} );
```

Najpierw sprawdzamy, czy nawigacja następuje do strony `/admin` (1). Jeśli tak, przekierowujemy do formularza logowania (2), po czym wychodzimy z obsługi zdarzenia `navigate` (3). W innym wypadku nawigacja zostaje przechwycona przez standardowy handler (4).

### Przemierzanie historii

Warto też zwrócić uwagę na metody obiektu `navigation`, które pozwalają przemieszczać się po historii przeglądarki oraz ją modyfikować. Metody [`navigation.back()`](https://developer.mozilla.org/en-US/docs/Web/API/Navigation/back) i [`navigation.forward()`](https://developer.mozilla.org/en-US/docs/Web/API/Navigation/forward) przechodzą odpowiednio w tył i w przód historii. Z kolei [metoda `navigation.navigate()`](https://developer.mozilla.org/en-US/docs/Web/API/Navigation/navigate) pozwala przejść pod wybrany adres. Od swoich odpowiedników w starszych API różnią się tym, że zwracają obiekt zawierający dwie obietnice:

* `commited` – zostaje rozwiązana, gdy adres w przeglądarce się zmienił, a do historii został już dodany nowy wpis, ale sama nawigacja wciąż nie została zakończona (odpowiednik `precommitHandler()`),
* `finished` – zostaje rozwiązana, gdy nawigacja jest w pełni zakończona (odpowiednik `handler()`).

Dodatkowo [metoda `navigation.entries()`](https://developer.mozilla.org/en-US/docs/Web/API/Navigation/entries) zwraca tablicę ze wszystkimi wpisami w historii. Haczyk polega na tym, że nie wszystkie wpisy w historii są dostępne z poziomu tego API. Przykładowo, jeśli ktoś trafi na stronę z innego originu, nie będzie po tym śladu.

### Piaskownica

Przygotowałem prostą piaskownicę, w której można pobawić się Navigation API:

{% include 'embed' src="https://codepen.io/editor/Comandeer/pen/01a29463-45f9-70c7-97ec-7641fb8e5332" %}

Umieściłem w niej większość sposobów nawigacji:

* standarowe menu z linkami do innych podstron,
* link do zewnętrznej strony,
* link do innego miejsca na tej samej stronie,
* przyciski symulujące nawigację przy pomocy JS-a,
* link do ściągnięcia pliku,
* formularz do wysłania.

W konsoli wyświetlane są informacje o tym, w jaki sposób została obsłużona nawigacja.

## Czy to ma sens?

Oczywiście nie byłbym sobą, gdybym był w pełni zadowolony z nowego API. W obecnym kształcie nie jest w stanie np. wykryć nawigacji spoza tego samego originu. Być może przeniesienie tego API na poziom Service Workera pozwoliłoby wykrywać wszystkie nawigacje z i do strony. Ale zdaję sobie sprawę, że to mogłoby być koszmarem z perspektywy prywatności (pozwalałoby śledzić, skąd dana osoba przychodzi).

Z drugiej strony: wraz z pojawieniem się [view transitions pomiędzy stronami w ramach tego samego originu](https://developer.chrome.com/docs/web-platform/view-transitions/cross-document) nie ma już niemal żadnych powodów, by wciąż tworzyć SPA. Te przydają się w naprawdę mocno specyficznych przypadkach. W zdecydowanej większości lepiej będzie stworzyć Multi-Page Application (Wielostronnicową Aplikację, MPA). A tym samym: ominąć potrzebę korzystania z Navigation API.

Niemniej jeśli już tworzy się SPA, to Navigation API w końcu jest przyjemnym sposobem na zarządzanie historią oraz adresem w pasku przeglądarki.
