---
layout: post
title:  "Hybrydowa ankieta"
description: "Custom Elements w połączeniu z ElementInternals pozwalają tworzyć niestandardowe pola formualarza. Czy jednak warto to robić?"
author: Comandeer
date: 2026-12-24T20:36:00+0100
tags:
    - adwent-2026
    - standardy-sieciowe
comments: true
permalink: /hybrydowa-ankieta.html
---

Nowe wersje HTML-a dostarczają dość sporo [różnych typów pól formularza](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input#input_types), a także [sukcesywnie naprawiają problemy ze stylowaniem formularzy](https://blog.comandeer.pl/na-wietrze-flaga-lopocze#stylowalny-select). Niemniej czasami wciąż istnieje potrzeba zrobienia czegoś niestandardowego. Tutaj na pomoc mogą nam przyjść <i lang="en">Custom Elements</i> (niestandardowe elementy; CE)!

<!--more-->

## Wnętrzności elementu

Przy korzystaniu z CE w pewnym momencie dochodzi się do problemu formularzy. Mianowicie: stworzyliśmy sobie nowy element HTML i chcemy, żeby wysyłał się wraz z danymi formularza. Przykładowo: stworzyliśmy paletę do wybierania kolorów i chcemy, żeby wybrany przez nas kolor trafiał do danych formularza. Istnieją sposoby, by to zrobić (dodatkowy ukryty `input`, do którego trafia nazwa koloru, nadpisywanie danych formularza w [zdarzeniu `formdata`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLFormElement/formdata_event), itd.). Niemniej żaden z nich nie jest _elegancki_.

Problem ten został zauważony i pojawiło się [`ElementInternals`](https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals) (EI). Można je przypiąć do dowolnego CE, a następnie wykorzystać jego metody do stworzenia z naszego elementu pełnoprawnego pola formularza. Oprócz tego EI pozwala na ustawianie własności ARIA dla CE. W przyszłości być może to API poszerzy się także o inne zastosowania.

Przyjrzyjmy się zatem, jak stworzyć proste niestandardowe pole formularza:

```javascript
class MyFormField extends HTMLElement { // 1
	#internals; // 5
    
	static formAssociated = true; // 2

	constructor() { // 3
		super();

		this.#internals = this.attachInternals(); // 4

		this.#internals.setFormValue( 'value' ); // 6
	}
}

customElements.define( 'my-form-field', MyFormField ); // 7
```

Na początku tworzymy klasę `MyFormField` dziedziczącą po [interfejsie `HTMLElement`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement) (1) – a więc tworzymy standardowy niestandardowy element. Następnie dodajemy [statyczną własność `formAssociated`](https://html.spec.whatwg.org/multipage/custom-elements.html#concept-custom-element-definition-form-associated) i ustawiamy ją na `true` (2). Bez niej nasz element nie zostanie dołączony do formularza, a próba użycia formularzowej części EI skończy się błędem. W konstruktorze (3) tworzymy wnętrzności elementu przy pomocy [metody `this.attachInternals()`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/attachInternals) (4). Przypisujemy je do prywatnej własności `#internals` (5), a następnie wywołujemy ich [metodę `#setFormValue()`](https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/setFormValue), żeby ustawić wartość pola na ciąg tekstowy `'value'` (6). Na samym końcu [rejestrujemy nowy element](https://developer.mozilla.org/en-US/docs/Web/API/CustomElementRegistry/define) (7).

Takie niestandardowe pole wykorzystuje się podobnie do standardowego:

```html
<form action="" method="post"> <!-- 1 -->
	<my-form-field name="field"></my-form-field> <!-- 2 -->
	<p><button type="submit">Wyślij</button></p>
</form>
```

Wewnątrz formularza (1) umieszczamy nasze pole (2). Należy pamiętać, by nadać mu atrybut `[name]` z nazwą pola – inaczej nie zostanie ono dodane do formularza. Jeśli wyślemy ten formularz, powinniśmy otrzymać dane zawierające pole `field` o wartości `value`.

Oprócz ustawienia wartości pola, możemy też poinformować przeglądarkę, czy jest poprawnie wypełnione przy pomocy [metody `ElementInternals#setValidity()`](https://developer.mozilla.org/en-US/docs/Web/API/ElementInternals/setValidity). Pod spodem używa ona tego samego API co [natywna walidacja formularzy](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation).

## Przykład: ocena

Przyjrzyjmy się bardziej skomplikowanemu przykładowi: grupie pól jednokrotnego wyboru służących do oceniania. 

### Standardowe rozwiązanie

W standardowym HTML-u można byłoby ją przedstawić następująco:

```html
<fieldset role="radiogroup"> <!-- 2 -->
	<legend>Wystaw nam ocenę</legend>
	<input type="radio" name="rating" value="1" id="rating-1" required> <label for="rating-1">1</label> <!-- 1 -->
	<input type="radio" name="rating" value="2" id="rating-2"> <label for="rating-2">2</label>
	<input type="radio" name="rating" value="3" id="rating-3"> <label for="rating-3">3</label>
	<input type="radio" name="rating" value="4" id="rating-4"> <label for="rating-4">4</label>
	<input type="radio" name="rating" value="5" id="rating-5"> <label for="rating-5">5</label>
</fieldset>
```

Pojedyncze pole jest stworzone przy pomocy [elementu `input[type=radio]`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio) wraz z towarzyszącą mu etykietą w [elemencie `label`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/label) (1). Wszystkie pola mają tę samą nazwę (`rating`), dzięki czemu przeglądarka poprawnie interpretuje je jako należące do jednej grupy. Całość otoczona jest [elementem `fieldset`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/fieldset) z [rolą `radiogroup`](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/radiogroup_role) (2). Dzięki temu w drzewku dostępności ta grupa pól jest poprawnie pokazywana. Warto też zauważyć, że pierwsze pole ma dodatkowo [atrybut `[required]`](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/required), dzięki czemu przeglądarka będzie wymagać, aby któreś pole z grupy było zaznaczone, zanim formularz będzie wysłany.

Ostatecznie uzyskamy następujący efekt:

{% embed "https://codepen.io/editor/Comandeer/pen/01a2a838-4efe-7d14-88f1-6581f53d31e2" %}

### Niestandardowy element

Wyobraźmy sobie, że chcemy stworzyć CE dla oceny, który ukrywałby całe rozwiązanie za zgrabnym:

```html
<rating- name="rating" required></rating->
```

A to oznacza, że musimy wykorzystać [Shadow DOM](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM) do ukrycia elementów wewnątrz CE. Szkielet naszego elementu wygląda następująco:

```javascript
class Rating extends HTMLElement {
	#internals;
	#shadow;

	static formAssociated = true;

	constructor() {
		super();

		this.#internals = this.attachInternals(); // 1
		this.#shadow = this.attachShadow( { // 2
			mode: 'open',
			delegatesFocus: true // 3
		} );
        
        this.#render(); // 4
        this.#attachEvents(); // 5
	}
    
    connectedCallback() { // 6
		this.#updateValidity(); // 7
	}
}

customElements.define( 'rating-', Rating ); // 8
```

W konstruktorze załączamy zarówno `ElementInternals` (1), jak i wywołujemy [metodę `#attachShadow()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/attachShadow) (2) w celu dodania cienia. Dodajemy przy tym opcję `delegatesFocus`, żeby pola formularza wewnątrz cienia były focusowalne (3). Przyda nam się to przy walidacji. Następnie wywołujemy prywatne metody `#render()` (4) oraz `#attachEvents()` (5).

Z kolei w [metodzie `connectedCallback()`](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements#custom_element_lifecycle_callbacks) (6) wywołujemy prywatną metodę `#updateValidity()` (7).

{% note %}Konstruktor niestandardowego elementu jest wywoływany tylko raz, gdy element jest tworzony. Z kolei metoda `connectedCallback()` – za każdym razem, gdy element jest dodawany do DOM. I choć na pierwszy rzut oka wydaje się, że te metody robią to samo, to są dwa typy sytuacji, w których zaczynają się rozjeżdżać.

Pierwszy to tworzenie elementów w JS-ie, przez `new Rating()`. Taki element istnieje poza DOM-em, nie ma też atrybutów w momencie powstania. Żeby dodać go do DOM-u, trzeba wywołać metodę typu [`#append()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/append). Dopiero wtedy też wywoła się metoda `connectedCallback()`.

Drugi typ sytuacji to modyfikacje drzewka DOM, np. przeniesienie elementu w inne miejsce. Wówczas, w zależności od użytego sposobu, element może zostać usunięty i dodany ponownie do DOM-u. Tym samym metoda `connectedCallback()` wywoła się kilkukrotnie.

Tym samym w konstruktorze warto umieszczać rzeczy, które nie są związane z DOM-em oraz powinny być wykonane tylko raz (np. wygenerowanie identyfikatora nowego elementu albo stworzenie cienia). Z kolei w `connectedCallback()` – to, co powinno być zrobione za każdym razem, gdy element będzie dodany do DOM-u (np. przypięcie zdarzeń do rodzica czy odczytanie atrybutów).{% endnote %}

Na samym końcu rejestrujemy element `rating-` (8).

Metoda `#render()` dodaje do cienia pola jednokrotnego wyboru:

```javascript
class Rating extends HTMLElement {
	// […]
    
	#render() {
		this.#shadow.innerHTML = `<fieldset role="radiogroup">
			<legend>Wystaw nam ocenę</legend>
			<input type="radio" name="rating" value="1" id="rating-1"> <label for="rating-1">1</label>
			<input type="radio" name="rating" value="2" id="rating-2"> <label for="rating-2">2</label>
			<input type="radio" name="rating" value="3" id="rating-3"> <label for="rating-3">3</label>
			<input type="radio" name="rating" value="4" id="rating-4"> <label for="rating-4">4</label>
			<input type="radio" name="rating" value="5" id="rating-5"> <label for="rating-5">5</label>
		</fieldset>`;
	}
}
```

To tak naprawdę identyczna struktura jak ta w standardowym HTML-u.

Z kolei metoda `#attachEvents()` przypina zdarzenia do cienia:

```javascript
class Rating extends HTMLElement {
	// […]
	
	#attachEvents() {
		this.#shadow.addEventListener( 'change', ( evt ) => { // 1
			this.#internals.setFormValue( evt.target.value ); // 2
			this.#updateValidity(); // 3
		} );
	}
}
```

Nasłuchujemy na [zdarzenie `change`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/change_event) na cieniu (1). W momencie, gdy jedno z pól wyboru zostanie zaznaczone, to zdarzenie wybąbelkuje do cienia. Wówczas wywołujemy metodę `ElementInternals#setFormValue()` z wartością zaznaczonego pola (2) oraz wywołujemy prywatną metodę `#updateValidity()` (3).

Metoda `#updateValidity()` odpowiada za walidację pola:

```javascript
class Rating extends HTMLElement {
	// […]

	#updateValidity() {
		if ( !this.hasAttribute( 'required' ) ) { // 1
			this.#internals.setValidity( {} ); // 2

			return;
		}

		if ( this.#shadow.querySelector( ':checked' ) !== null ) { // 3
			this.#internals.setValidity( {} ); // 4

			return;
		}

		this.#internals.setValidity( { valueMissing: true }, 'Wystawienie oceny jest wymagane' ); // 5
	}
}
```

Na początku sprawdzamy, czy element ma atrybut `[required]` (1). Jeśli nie, oznaczamy pole jako prawidłowo wypełnione (2). Następnie sprawdzamy, czy jedno z pól wyboru jest zaznaczone (3). Jeśli tak, oznaczamy je jako prawidłowo wypełnione (4). W innym wypadku oznaczamy je jako wymagające wypełnienia oraz podajemy własny komunikat błędu (5).

Wspomniałem wcześniej, że focusowalność naszego CE przyda się przy walidacji. Okazuje się bowiem, że w Chrome komunikat związany z błędem walidacji jest wyświetlany tylko wtedy, gdy pole jest focusowalne. Jeśli nie jest, w konsoli pojawia się błąd.

Ostatecznie uzyskujemy następujący rezultat:

{% embed "https://codepen.io/editor/Comandeer/pen/01a2a8e1-3f95-70fc-8dce-b0ac4c452084" %}

### Różnice

Z perspektywy osoby wypełniającej formularz zachowanie obydwu grup pól wyboru jest praktycznie takie samo. Największa różnica to komunikat o niepoprawnie wypełnionym polu. W przypadku standardowego pola jest to domyślny komunikat przeglądarki:

{% figure "../../images/hybrydowa-ankieta/standard-validation.png" "Komunikat po angielsku informujący, że należy wybrać jedną z opcji." "Natywny komunikat błędu przeglądarki" %}

W przypadku CE – to dowolny komunikat, jaki wpiszemy w metodzie `#setValidity()`:

{% figure "../../images/hybrydowa-ankieta/custom-validation.png" "Komunikat &quot;Wystawienie oceny jest wymagane&quot;." "Niestandardowy komunikat błędu" %}

Oczywiście diabeł tkwi w szczegółach. W przypadku, gdy [JS nie zadziała](https://www.kryogenix.org/code/browser/everyonehasjs.html), standardowe rozwiązanie zawsze będzie działać. CE wymaga dość sporo JS-a do _odtworzenia_ tego, co oferuje natywnie HTML, i bez niego nie zadziała. Można próbować ten problem naprawić przy pomocy [deklaratywnego Shadow DOM-u](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/template#declarative_shadow_dom_with_delegated_focus) lub techniki [HTML Web Components](https://blog.jim-nielsen.com/2023/html-web-components/). Ale to albo podniesie złożoność całości, albo sprowadzi CE do roli zamiennika `div`a.

## Czy warto?

To kolejny artykuł o Web Components na tym blogu i po raz kolejny z tą samą konkluzją: coś z tą technologią poszło nie tak. Na powyższym przykładzie dobrze widać, że jedyną wartością dodaną jest własny komunikat błędu. Niemniej nie brzmi to jak dobre usprawiedliwienie znacząco zwiększonej złożoności rozwiązania. I prawdę mówiąc, nie bardzo jestem w stanie wymyślić sytuację, w której CE + EI jest lepszym rozwiązaniem niż prostszy hak. Wspomniana paleta kolorów? Zrzucenie nazwy koloru do ukrytego pola przed wysłaniem formularza brzmi prościej. Grupa pól wyboru do oceny? Standardowy HTML zadziała zawsze i wszędzie, nie trzeba go wsadzać do Shadow DOM-u. Zaawansowane edytory tekstu, pokroju [TinyMCE](https://www.tiny.cloud/)? Ukryte `textarea` synchronizowane na bieżąco to zdecydowanie mniej kodu do utrzymywania niż cały CE. Paradoksalnie EI powinno być bardziej eleganckie niż haki, a mimo to jest dokładnie na odwrót. Jak zawsze w przypadku Web Components…

I przy tym optymistycznym akcencie życzę Wam wesołych świąt i spokojnego Nowego Roku 🎄🥂!
