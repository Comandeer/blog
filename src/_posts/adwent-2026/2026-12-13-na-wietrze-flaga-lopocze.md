---
layout: post
title:  "Na wietrze flaga łopocze"
description: "Obecnie powstaje coraz więcej standardów sieciowych i coraz więcej z nich korzysta z techniki feature flags."
author: Comandeer
date: 2026-12-13T17:00:00+0100
tags:
    - adwent-2026
    - standardy-sieciowe
comments: true
permalink: /na-wietrze-flaga-lopocze.html
---

Obecnie propozycje standardów sieciowych pojawiają się zdecydowanie częściej niż kiedyś. Choć nie wszystkie ostatecznie takimi standardami zostają, to prawie wszystkie prędzej czy później zawitają w jakiejś formie w co najmniej jednej przeglądarce. Ostatecznie taki obecnie jest proces standaryzacji: jeśli chcemy przyklepać standard, musimy najpierw [pokazać, że faktycznie działa](https://whatwg.org/stages#stage2). I coraz częściej w trakcie tego procesu wykorzystuje się tzw. <i lang="en">feature flags</i>.

<!--more-->

## Po co standardom flagi?

<i lang="en">Feature flags</i> (dla uproszczenia będę je nazywał dalej po prostu flagami) to – za [Wikipedią](https://en.wikipedia.org/wiki/Feature_toggle) – technika, w której:

> <span lang="en">A condition within the code enables or disables a [feature](https://en.wikipedia.org/wiki/Software_feature) during [runtime](https://en.wikipedia.org/wiki/Runtime_(program_lifecycle_phase)).</span>
>
> [Warunek w kodzie włącza lub wyłącza część funkcji w trakcie działania programu.]

Dzięki temu można wypuścić produkt, w którym znajdą się także niedokończone rzeczy, skrzętnie ukryte i domyślnie wyłączone. Niemniej osoby, które chcą takie nowości przetestować, mają możliwość ich włączenia. [W przeglądarkach tego typu flagi istnieją od zawsze](https://developer.chrome.com/docs/web-platform/chrome-flags).

W przypadku standardów sieciowych flagi przydają się na dwa sposoby. Pierwszy z nich jest oczywisty: eksperymentalna implementacja standardu jest niedokończona i może działać niepoprawnie, zatem nie jest domyślnie włączona. Drugi z nich jest związany z podstawową zasadą rozwoju Sieci: [<q lang="en">don't break the Web</q> (nie psuj Sieci)](https://developer.mozilla.org/en-US/docs/Learn_web_development/Getting_started/Web_standards/The_web_standards_model#dont_break_the_web). Jeśli jakaś zmiana jest konieczna, a równocześnie może zepsuć już istniejące strony, najczęściej dodaje się taką flagę. Tym sposobem nowe strony mogą używać nowego standardu, podczas gdy stare będą wciąż działać bez zmian.

Przyjrzyjmy się zatem, jak flagi pozwalają nie psuć Sieci.

## Skalowanie tekstu

Skalowanie tekstu na stronach WWW to temat rzeka. W największym skrócie, istnieją dwa podstawowe sposoby na to:

* [przybliżanie całej strony](https://support.mozilla.org/en-US/kb/font-size-and-zoom-increase-size-of-web-pages#w_zoom-in-and-out-of-a-website) – tekst skaluje się razem z całą resztą strony,
* [zmiana wielkości fonta w ustawieniach przeglądarki lub systemu](https://support.mozilla.org/en-US/kb/font-size-and-zoom-increase-size-of-web-pages#w_set-a-default-zoom-level-for-all-websites) – zmienia się tylko rozmiar samego tekstu oraz tych elementów, których rozmiary są określone w jednostkach zależnych od rozmiaru tekstu (jak np. [`rem`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length#rem)).

[Na urządzeniach mobilnych często zmiana wielkości fontu w ustawieniach systemu jest ignorowana](https://matuzo.at/blog/2026/text-scaling-meta-tag). A że dzieje się tak od praktycznie zawsze, spora część stron również jest projektowana bez oglądania się na systemową wielkość fontu. Tym samym nagła zmiana tego zachowania mogłaby wysadzić sporą część Sieci. A że Sieci psuć nie wolno, trzeba było znaleźć rozwiązanie. Tak powstała flaga w postaci [elementu `meta[name=text-scale]`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/text-scale):

```html
<meta name="text-scale" content="scale">
```

Po dodaniu tego elementu domyślna wielkość fontu na stronie zostanie przeskalowana zgodnie z ustawieniami na urządzeniu. Jeśli projektujemy w oparciu o [zasady ekstremalnego RWD](https://www.smashingmagazine.com/2025/02/taking-rwd-to-the-extreme/), to… nasza praca jest już skończona. Jeśli jednak nie, jest szansa, że strona właśnie wybuchła. Zatem wypada potestować, zanim wypuści się stronę z tą flagą na produkcję.

## Stylowalny `select`

Od lat największą bolączką osób parających się webdevem jest [ograniczona możliwość stylowania formularzy](https://2026.stateofhtml.com/en-US/features/forms/#forms_pain_points). Na szczęście dzięki [inicjatywie Open UI](https://open-ui.org/) powoli się to zmienia. Jednym z jej wynalazków jest [stylowalny `select`](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Forms/Customizable_select)!

Jak dotąd element `select` dzielnie opierał się większości prób zmiany wyglądu. Równocześnie, z uwagi na to, że składa się z wielu części (rozwijane menu, przycisk do jego otwierania, itd.), do których nie ma dostępu z zewnątrz, trzeba było coś wykombinować. I wykombinowano: żeby móc stylować `select`, należy mu nadać odpowiednią wartość [właściwości CSS `appearance`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/appearance):

```css
select, ::picker(select) {
	appearance: base-select;
}
```

W powyższym kodzie nadaliśmy ten styl zarówno samemu elementowi `select`, jak i jego rozwijanemu menu (`::picker()`). To sprawiło, że nasz `select` może teraz zawierać kod HTML:

```html
<select>
	<button> <!-- 1 -->
		<selectedcontent></selectedcontent> <!-- 2 -->
	</button>

	<div>
		<option value="1">
			<svg aria-hidden="true">[…]</svg> <!-- 3 -->
			<span>Option #1</span>
		</option>
		<option value="2">
			<svg aria-hidden="true">[…]</svg>
			<span>Option #2</span>
		</option>
	</div>
</select>
```

Element `button` (1) to przycisk służący do otwierania `select`a. W jego środku znajduje się specjalny element `selectedcontent` (2), który wyświetla nazwę obecnie wybranej opcji. Same opcje z kolei mogą zawierać choćby ikony SVG (3).

Co ciekawe, w przeglądarkach nie obsługujących niestandardowych elementów `select`, całość powinna się wyświetlić jak standardowy `select`. Tym samym zasada <q>nie psuj Sieci</q> jest wciąż zachowana.

## Tryb ścisły w JS

Obecnie rozwój JS-a jest dość przewidywalny: co roku, w okolicach czerwca, dostajemy nową wersję języka. A że mamy 2026, to mamy też [ECMAScript 2026](https://262.ecma-international.org/17.0/index.html) (ES2026). Nie zawsze tak jednak było. W zamierzchłych czasach rozwój języka utknął na wersji ES3. Gdy w końcu postanowiono to zmienić w formie ES4, proponowane zmiany okazały się na tyle duże, że cały projekt upadł. Ostatecznie powstało ES5 – [10 lat po poprzedniej wersji](https://en.wikipedia.org/wiki/ECMAScript_version_history#Versions). Na następną dużą wersję, ES6/ES2015, przyszło nam czekać kolejne 6 lat. Ale potem już poszło z górki i od 2015 mamy nowego JS-a co roku.

ES5 nie był aż tak dużym przeskokiem jak ES4, niemniej część nowości była niekompatybilna z ES3. Dlatego wprowadzono tzw. [<i lang="en">strict mode</i> (tryb ścisły)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode). Żeby go włączyć, należało użyć tzw. <i lang="en">pragma</i> (dyrektywy):

```javascript
'use strict'; // na początku całego kodu

function fn() {
	'use strict'; // wewnątrz funkcji – ogranicza tryb ścisły tylko do jej wnętrza
}
```

Tryb ścisły wprowadzał kilka zmian, takich jak:

* przypisywanie wartości do niezadeklarowanej zmiennej wywali błąd, zamiast stworzyć zmienną globalną:

  ```javascript
  oops = 1; // właśnie stworzyliśmy window.oops

  ( function() {
  	'use strict';

  	noOops = 1; // ReferenceError
  }() );
  ```

* `this` w funkcjach domyślnie już nie wskazuje na `window`, jeśli nie wywołamy funkcji w kontekście obiektu:

  ```javascript
  ( function() {
  	console.log( this ); // window
  }() );

  ( function() {
  	'use strict';

  	console.log( this ); // undefined
  }() );
  ```

* [konstrukcja `with`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/with) przestała istnieć:

  ```javascript
  const obj = { a: 1 };

  ( function() {
  	with ( obj ) {
  		console.log( a ); // 1
  	}
  }() );

  ( function() {
  	'use strict';

  	with ( obj ) { // SyntaxError
  		console.log( a );
  	}
  }() );
  ```

Niemniej dyrektywa okazała się dość problematycznym rozwiązaniem. Z jednej strony była dość upierdliwa (trzeba było pamiętać o jej dodawaniu). Z drugiej – otwierała drogę do dodawania [kolejnych trybów w JS-ie](https://news.ycombinator.com/item?id=9186246). Ostatecznie żaden inny nie powstał, a i sama dyrektywa została niejako wmontowana w język. Obecnie tryb ścisły jest włączany automatycznie wewnątrz [modułów ES](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules).

## IE i tryb dziwactw

Jestem stary na tyle, żeby pamiętać jeszcze czasy [Internet Explorera](https://pl.wikipedia.org/wiki/Internet_Explorer). Wtedy też pojawiła się jedna z pierwszych flag w standardach, o ile nie pierwsza. Bardzo stare przeglądarki, pokroju [Netscape Navigatora 4](https://en.wikipedia.org/wiki/Netscape_Navigator) czy Internet Explorera 5, renderowały strony niezgodnie z ówczesnymi standardami sieciowymi. A że były to najpopularniejsze przeglądarki swoich czasów, strony były dostosowane do ich dziwactw. Niemniej silny [ruch wokół standardów sieciowych](https://www.webstandards.org/) sprawił, że nowe strony o wiele bardziej trzymały się zasad. I pojawił się problem: jak pogodzić stare strony, działające niezgodnie ze standardami, z tymi, które już są pisane na ich podstawie?

Tak narodziły się [różne tryby renderowania stron](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Quirks_mode_and_standards_mode): <i lang="en">quirks mode</i> (tryb dziwactw) oraz <i lang="en">standards mode</i> (tryb standardów, obecnie zwany <i lang="en">no-quirks mode</i> – trybem bez dziwactw). Przełączać między nimi można było się przy pomocy [`DOCTYPE`](https://developer.mozilla.org/en-US/docs/Glossary/Doctype). Jeśli kod strony nie zaczyna się od tej preambuły, przeglądarka renderuje ją w trybie dziwactw. Jeśli natomiast `DOCTYPE` jest, przeglądarka używa trybu standardów. I tak jest [do dzisiaj.](https://html.spec.whatwg.org/multipage/syntax.html#the-doctype) `DOCTYPE` trzeba dodawać na początek każdej strony, mimo że [wiedza o tym, _czemu_ należy to robić, już dawno zaginęła](https://www.webkrytyk.pl/2025/12/31/100-lat-czyli-sentymentalna-podroz-w-przeszlosc/#:~:text=Dalej%20z%20kolei,%2C%20co%20robi.).

I tak mamy szczęście, bo przed erą HTML5 [preambuła była zdecydowanie bardziej skomplikowana](https://www.w3.org/TR/html4/struct/global.html#h-7.2):

```html
<!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01//EN" "http://www.w3.org/TR/html4/strict.dtd">
```

I pomyśleć, że kiedyś człowiek pisał to z pamięci…

## I stała się responsywność…

Jest jeszcze jedna flaga, o której nie sposób nie wspomnieć. Zwłaszcza, że tak naprawdę stała się fundamentem współczesnej Sieci. Mowa o [`meta[name=viewport]`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport). Po raz pierwszy zawitała ona na iPhone'a gdzieś w okolicach 2007, a jej zadaniem było [dostosowanie strony do małego wyświetlacza telefonu](https://www.htmhell.dev/adventcalendar/2026/8/). To były czasy, gdy Sieć była tworzona z myślą o desktopach. Wynalezienie tego elementu przez Apple tak naprawdę umożliwiło [powstanie RWD w 2010](https://alistapart.com/article/responsive-web-design/). Nic zatem dziwnego, że pozostałe przeglądarki skopiowały to rozwiązanie i obecnie niemal każda strona WWW ma w swoim kodzie magiczny fragment:

```html
<meta name="viewport" content="width=device-width,initial-scale=1">
```

Bez niego strona nie dostosowuje się do ekranu urządzeń mobilnych.

Co ciekawe, do dzisiaj tak naprawdę nie ma oficjalnego standardu! Co prawda [odpowiednia specyfikacja powstaje](https://drafts.csswg.org/css-viewport), ale wciąż jest pełna dziur i niespójności.

## Morze flag

To oczywiście nie wszystkie flagi, które znaleźć można w standardach sieciowych. Na honorową wzmiankę zasługują choćby [responsywne ramki](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/frame-sizing). Co więcej, myślę, że przy obecnym tempie rozwoju standardów sieciowych flag będzie tylko przybywać. Z jednej strony to bardzo dobrze, bo można eksperymentować bez psucia Sieci. Z drugiej… cóż, możemy skończyć w świecie, w którym standardy będą coraz gorszej jakości albo nigdy nie opuszczą etapu bycia eksperymentami. W końcu i tak każdy z nich będzie ukryty za flagą.

Niemniej fakt, że flagi towarzyszyły nam od zarania Sieci i jak dotąd działają, pozwala z pewną dozą optymizmu patrzeć w przyszłość. Nie zostaje zatem nic innego, jak życzyć Nam wszystkim przyjemnego eksperymentowania!
