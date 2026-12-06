---
layout: post
title:  "Wieniec adwentowy"
description: "W tym roku postanowiłem nieco mniej zaszaleć w grudniu i stworzyć wieniec adwentowy!"
author: Comandeer
date: 2026-12-06T18:25:00+0100
tags:
    - adwent-2026
comments: true
permalink: /wieniec-adwentowy.html
---

W tamtym roku miałem szalony pomysł: stworzyć [kalendarz adwentowy](https://blog.comandeer.pl/kategorie/adwent-2025/) na blogu. W tym roku jestem mniej ambitny i wystarczy mi w zupełności [wieniec](https://blog.comandeer.pl/kategorie/adwent-2026).<!--more-->

## Pomysł

24 artykuły w 24 dni z rzędu to jednak mocno ekstremalne wyzwanie. Zwłaszcza, jeśli nie ma się czasu, żeby przygotować cokolwiek wcześniej i trzeba rzeźbić na bieżąco. Dlatego w tym roku postanowiłem podejść do tematu mniej ambitnie. Na całe szczęście tradycja adwentowa zna również mniej ambitne formy oczekiwania, takie jak [wieniec adwentowy](https://pl.wikipedia.org/wiki/Wieniec_adwentowy). Zamiast odliczać każdy dzień, odlicza się cztery niedziele przed Bożym Narodzeniem.

To jednak oznacza, że zgodnie z prawidłami powinienem zacząć tegoroczny cykl adwentowy tydzień temu… Na całe szczęście to mój blog i mogę ustalić dowolne zasady. Zatem: 3 pierwsze wpisy pojawią się w trzy niedziele przed świętami, a ostatni – 24 grudnia. I mam nadzieję kontynuować tę tradycję również w przyszłych latach.

## Wieniec adwentowy

Przystąpiłem więc do pracy i stworzyłem _jakże uroczy_ wieniec adwentowy:

{% include 'embed' src="https://codepen.io/editor/Comandeer/pen/01a24897-1553-7d91-9a80-67c49a533430" %}

Sam wieniec to zwykła [lista uporządkowana](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/ol) w HTML-u:

```html
<wreath->
	<ol role="list">
		<li><a href="#">6 grudnia</a></li>
		<li><span>13 grudnia</span></li>
		<li><span>20 grudnia</span></li>
		<li><span>24 grudnia</span></li>
	</ol>
</wreath->
```

Elementy listy zawierają albo linki do już opublikowanych wpisów, albo elementy `span` z datą, gdy dany wpis ma się ukazać. Dodatkowo cała lista opakowana jest [niestandardowym elementem](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements) `wreath-`. Istnieje on tylko i wyłącznie na potrzeby stylowania – bo [nie chciało mi się używać `div`a](https://blog.comandeer.pl/w-gaszczu-jednakowosci).

Warto też zauważyć, że lista ma atrybut `[role]` ustawiony na [`list`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/list_role). Co prawda listy w HTML-u mają domyślnie tę rolę, ale [Safari pomija listy bez punktorów w swoim drzewku dostępności](https://gerardkcohen.me/writing/2017/voiceover-list-style-type.html). Dodanie roli wprost informuje Safari, że nasza dziwna lista to wciąż lista.

Wieniec występuje w dwóch formach: gdy kontener ma szerokość 45 i więcej znaków, wyświetlany jest wieniec. W innym wypadku – wyświetlana jest prosta lista istniejących wpisów.

{% figure "../../images/wieniec-adwentowy/wieniec.png" "Zielony okrąg z czterema fioletowymi świeczkami z białymi knotami rozmieszczonymi równo wokół okręgu, obok nich podane daty; świeczka z datą 6 grudnia jest zapalona." "Wieniec adwentowy w pełnej okazałości" %}

{% figure "../../images/wieniec-adwentowy/prosty.png" "Lista dat w grudniu; przy dacie 6 grudnia wyświetlane jest emoji świeczki, przy pozostałych – przesypującej się klepsydry." "Uproszczona forma wieńca adwentowego" %}

Przełączanie między tymi dwoma wersjami wieńca zrobiłem przy pomocy [kontenerów](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries). Z elementu `body` zrobiłem kontener, do którego wsadziłem element `wreath-` z wieńcem. W CSS-ie dodałem dwie wersje stylów – dla kontenera węższego niż 45 [znaków](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/length#ch) oraz takiego szerokiego na 45 i więcej znaków:

```css
body {
	container: wreath-container / inline-size;

	@container ( inline-size < 45ch ) {
		/* […] */
	}

	@container ( inline-size >= 45ch ) {
		/* […] */
	}
}
```

{% note %}Do zapisu wszystkich stylów stosuję [zagnieżdżanie w CSS-ie](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Nesting). Używam także [logicznego CSS-a](https://gwd.comandeer.pl/css/#logiczne-wlasciwosci).{% endnote %}

Wersja dla małych kontenerów jest niezwykle prosta:

```css
wreath- {
	ol {
		list-style-type: '⏳'; /* 1 */

		li:has(a) { /* 3 */
			list-style-type: '🕯️'; /* 2 */
		}
	}
}
```

Tak, to całe style. Ustawiam `⏳` jako niestandardowy [punktor](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/list-style-type) dla wszystkich elementów listy (1). Następnie nadpisuję go zapaloną świeczką (2) dla wszystkich tych elementów listy, które [zawierają w sobie linki](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:has) (3).

Pełnoprawna wersja wieńca ma zdecydowanie więcej CSS-a. Nie będę przez niego dogłębnie przechodził, bo w dużej mierze to sporo powtarzalnych obliczeń i pozycjonowania świeczek w odpowiednich miejscach wieńca. Jednym z ciekawszych rozwiązań jest za to na pewno zastosowanie [jednostek `cqi` oraz `cqb`](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Values_and_units/Numeric_data_types#container_units) do ustalenia liniowego i blokowego rozmiaru wieńca:

```css
ol {
	inline-size: 90cqi;
	max-block-size: 100cqb;
}
```

Świeczki to [wypozycjonowane absolutnie](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Positioning) elementy `li` z nadanymi wymiarami oraz kolorem tła. Knoty do nich dodane są przy pomocy [pseudoelementu `::before`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::before). Natomiast płomień zapalonej świeczki to [pseudoelement `::after`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::after) dodany wyłącznie do tych elementów listy, które zawierają linki (`li:has(a)`). Dodatkowo płomień delikatnie się porusza dzięki [animacji CSS](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Animations/Using), ale tylko wówczas, gdy w systemie nie jest włączone [ograniczenie ruchu](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion):

```css
@keyframes --flame-flicker {
	0% {
		transform: scale(1) rotate(-2deg);
	}
	50% {
		transform: scale(1.08, 0.94) rotate(2deg);
	}
	100% {
		transform: scale(0.96, 1.05) rotate(-1deg);
	}
}

li:has(a)::after {
	@media (prefers-reduced-motion: no-preference) {
		animation: --flame-flicker 1.2s infinite alternate ease-in-out;
	}
}
```

W stylach wykorzystuję też sporo [zmiennych](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties). A że używam ich do obliczeń, to dodatkowo rejestruję je przy pomocy [reguły `@property`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@property), by przeglądarka wiedziała, z jakim typem zmiennej ma do czynienia:

```css
@property --wreath-thickness {
	syntax: "<length> | <percentage>";
	inherits: true;
	initial-value: 1px;
}
@property --wreath-color {
	syntax: "<color>";
	inherits: true;
	initial-value: #000;
}
```

Zbierając to wszystko do kupy, dostajemy najbardziej przeinżynierowany wieniec adwentowy tego roku. Co prawda wciąż można go nieco poprawić (zwłaszcza jeśli chodzi o kontrasty kolorów), ale na ten moment jest _akceptowalnie_.

Zatem zapraszam do wspólnej świątecznej zabawy 🎄.
