# Ferajna: krótki plan

To jest plan obowiązujący. Długie wersje (`PLAN_ROZBUDOWY.md`, `ETAPY.md`) zostają jako szczegóły do zajrzenia, ale kolejność bierzemy stąd.

## Cel

Najpierw ostry obraz i równe klatki bez zacięć. Dopiero potem nowe rzeczy do robienia w grze.

Razem około 75 godzin zamiast 151: obraz i płynność 20,5, wygląd świata 10, zawartość 44.

## Skąd dziś bierze się pikseloza

Ekran iPhone'a 14 Plus ma 2778×1284 pikseli. Gra rysuje mniejszy obraz i go rozciąga.

| Ustawienie na telefonie | Obraz | Jak wygląda |
|---|---|---|
| „średnia”, stopień 1 (start) | 1920×887 | ostro |
| stopień 4 | 1482×685 | lekko miękko |
| stopień 6 | 926×428 | piksele widać |
| stopień 8 | 574×265 | pikseloza |
| „szybka” | 694×321 | pikseloza |

Trzy przyczyny w kodzie:

1. **Gra płaci za klatki rozmiarem obrazu.** Gdy zwalnia, automat schodzi po stopniach w dół i zmniejsza obraz aż do 574×265 (`game.js:117`, lista `EKO.L`). Nie ma dolnej granicy.
2. **Obniżka zostaje na zawsze.** Stopień zapisuje się razem z grą (`game.js:10`), a w górę automat wraca tylko o jeden stopień na jedno włączenie gry (`game.js:121`, `this.up = 1` nigdy się nie zeruje). Jedna gorsza chwila telefonu i obraz zostaje mały.
3. **Nie da się tego wyłączyć.** W menu nie ma przełącznika, który zatrzymuje automat.

Moja wcześniejsza rada „ustaw szybka” była zła dla ostrości: „szybka” to właśnie 694×321.

## Czego się spodziewać

- **iPhone 14 Plus:** ekran pokazuje najwyżej 60 klatek na sekundę. Cel to równe 60 bez zacięć przy obrazie co najmniej 1920×887.
- **iPhone 14 Pro:** to samo, z zapasem na większy obraz.
- **Komputer:** gra pokaże tyle klatek, ile ma monitor (144 albo 240), jeśli karta nadąża. Stąd uczucie „200 klatek”.
- **Wygląd jak GTA 5:** tego w przeglądarce na telefonie nie obiecuję. Obiecuję obraz ostry, czysty i równy.

## Część 1. Ostry obraz i równe klatki (20,5 godz.)

Każdy krok sprawdza się licznikiem w grze (Menu → Ustawienia → Pokaż licznik) i testem z `ETAPY.md`.

| Krok | Co | Godz. | Gotowe, gdy |
|---|---|---|---|
| K1 | Licznik klatek w rogu ekranu | 1 | zrobione |
| K2 | Koniec pikselozy. Obraz na telefonie nigdy nie jest mniejszy niż 1482×685. Automat najpierw wyłącza efekty, a rozmiar rusza na końcu. Gdy jest zapas, wraca w górę. Obniżka nie zapisuje się na zawsze. „Szybka” to prosty obraz, ale ostry. Nowy przełącznik „Stała jakość”. | 3 | licznik przez 10 minut gry nie pokazuje obrazu poniżej 1482×685, a po ponownym włączeniu gry jest 1920×887 |
| K3 | Tańszy obraz przy tej samej ostrości. Dziś efekty końcowe kosztują 16–29% pracy karty, materiały 19–31%, wygładzanie krawędzi 13–18%. Telefon dostaje lżejsze wersje. | 4 | ta sama scena w 1920×887 kosztuje najwyżej 65% tego co dziś, a na zrzutach obok siebie różnicy nie widać bez powiększania |
| K4 | Równe tempo: 60 albo 30, nic pośrodku. Dziś gra uznaje 43–52 klatki za „płynnie” i stąd szarpanie na ekranie 60 Hz. | 3 | licznik pokazuje 59–60 albo 30, nigdy 43–57 dłużej niż kilka sekund |
| K5 | Jazda bez zacięć. Obrazy postaci przestają być kasowane i wysyłane od nowa w trakcie jazdy. | 2 | 2 minuty jazdy po Garbatce i Kielcach, długich klatek najwyżej 2 |
| K6 | Start bez zacięć. Gra kończy przygotowania przed pokazaniem miasta. | 1,5 | w pierwszych 15 sekundach najwyżej 1 zacięcie |
| K7 | Pamięć. Mniejszy obraz z tabliczkami ulic (dziś 81 MB), mniej kopii siatek. | 3 | 20 minut gry na 14 Plus bez przeładowania strony |
| K8 | Więcej ostrości tam, gdzie jest zapas. Wyostrzanie obrazu. Na 14 Pro i komputerze obraz do pełnego rozmiaru ekranu. | 2 | na 14 Pro licznik pokazuje obraz większy niż 1920×887 przy równych 60 |
| K9 | Sprawdzenie na prawdziwych telefonach: trzy trasy, 20 minut gry. | 1 | 14 Plus trzyma 58–60 klatek w trzech miastach przy obrazie 1920×887 |

Ryzyko: nie mam prawdziwego telefonu, więc pracę karty graficznej widzę tylko pośrednio. Jeśli po K3 telefon 14 Plus dalej nie utrzyma 60 klatek przy 1920×887, gracz dostaje wybór w menu: równe 60 przy 1482×685 albo równe 30 przy pełnej ostrości. Poniżej 1482×685 gra już nie schodzi.

## Część 2. Ładniejszy świat (10 godz.)

Dopiero po części 1 i tylko w granicach zapasu, który ona da. Każda zmiana ma zrzut ekranu przed i po oraz wynik licznika.

- lepsze światło, niebo i cienie z bliska (3 godz.),
- ostrzejsze obrazy dróg i budynków z bliska (3 godz.),
- dalszy widok bez wyskakujących obiektów (2 godz.),
- lakier aut i mokra droga (2 godz.).

## Część 3. Co robić w grze (44 godz.)

Kolejność od tego, co najmocniej trzyma gracza. Bez paska jedzenia.

| Co | Godz. |
|---|---|
| Cele, nagrody i poziom gracza | 7 |
| Własny dom i garaż, drogie auta | 9 |
| Policja w każdym mieście | 8 |
| Biuro i praca | 7 |
| Zdarzenia w mieście i codzienne zadania | 8 |
| Poprawki gry we dwoje | 5 |

Rodzina, szpital, pory roku i nowa historia z długiego planu czekają. Wracamy do nich, gdy to wszystko będzie działać.

## Co wypada z długiego planu

- Pomysł zmniejszenia obrazu startowego na telefonie (etap E03). Był dobry dla klatek, zły dla ostrości.
- Podział na 114 etapów. Zostaje 9 kroków części 1, a części 2 i 3 rozpiszę dopiero, gdy do nich dojdziemy.
