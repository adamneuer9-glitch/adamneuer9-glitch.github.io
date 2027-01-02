# Ferajna: krótki plan

To jest plan obowiązujący. Długie wersje (`PLAN_ROZBUDOWY.md`, `ETAPY.md`) zostają jako szczegóły do zajrzenia, ale kolejność bierzemy stąd.

## Cel

Najpierw ostry obraz i równe klatki bez zacięć. Dopiero potem nowe rzeczy do robienia w grze.

Razem około 75 godzin zamiast 151: obraz i płynność 20,5, wygląd świata 10, zawartość 44.

## Stan na 2.01.2027

W czasie prac nad K1 i K2 główny czat gry opublikował cztery aktualizacje, które dotykają tego samego kodu:

- „Równe klatki na telefonie: mniej rysowania, limit 30 klatek”,
- „Domy, nowe auta, biznesy z wypłatą, noszenie rzeczy, czytelniejszy czat”,
- „Ostrzejszy obraz, do 60 klatek, płynny pies, własna klawiatura czatu”,
- „Ostrzej, widoki kamery i przybliżanie, pies broni, licznik płynności”.

Gałąź robocza ma te aktualizacje scalone, a K2 jest przeniesione na nowy kod. Co z tego wynika dla planu:

- pełny obraz „średniej” na iPhonie 14 Plus to teraz 1852×856 (wcześniej 1920×887),
- w menu jest już przełącznik „Płynność” (60 albo 30 klatek), a gra sama przechodzi na równe 30, gdy telefon nie daje rady. To duża część kroku K4,
- opublikowana gra ma już wyższą dolną granicę niż wcześniej (na „średniej” 926×428, na „ładnej” dalej 574×265, „szybka” 1157×535) i sama nie schodzi na „szybką”. K2 z tej gałęzi podnosi to do 1481×684,
- licznik klatek jest w grze (Menu → Ustawienia → „Licznik płynności”), więc mój z kroku K1 usunąłem,
- domy, auta i biznesy z części 3 są zaczęte w opublikowanej grze. Przed pracą nad częścią 3 trzeba sprawdzić, co już jest.

Później tego samego dnia: K2 połączone ze wszystkimi aktualizacjami głównego czatu i opublikowane jako **wersja 47**.

Na żywo jest **wersja 52**. E03 weszło jako wersja 49, E04 jako 51. Wersja 52 to poprawka po nagraniach z telefonu: gra nie zjeżdża sama na 30 klatek i klawiatura czatu trafia w litery (klawiaturę poprawił ten czat na bezpośrednią prośbę, wyjątek od podziału prac).

Następny etap: lekki obraz dla słabszych telefonów z Androidem, gałąź `claude/e05-slabszy-android`, nieopublikowany. Wyniki z prawdziwych telefonów i z testów zapisujemy w „Dzienniku zacięć” w `ETAPY.md`.

## Skąd brała się pikseloza (naprawione w kroku K2)

Ekran iPhone'a 14 Plus ma 2778×1284 pikseli. Gra rysuje mniejszy obraz i go rozciąga. Tak było na początku prac:

| Ustawienie na telefonie | Obraz | Jak wygląda |
|---|---|---|
| „średnia”, stopień 1 (start) | 1920×887 | ostro |
| stopień 4 | 1481×684 | lekko miękko |
| stopień 6 | 926×428 | piksele widać |
| stopień 8 | 574×265 | pikseloza |
| „szybka” | 694×321 | pikseloza |

Trzy przyczyny w kodzie, każda potwierdzona pomiarem:

1. **Gra płaciła za klatki rozmiarem obrazu.** Gdy zwalniała, automat schodził po stopniach i zmniejszał obraz aż do 574×265 (lista stopni `EKO.L` w `game.js`). Nie było dolnej granicy.
2. **Obniżka zostawała na zawsze.** Stopień zapisuje się razem z grą, a w górę automat wracał tylko o jeden stopień na jedno włączenie gry. Pomiar: gra zapisana na stopniu 7 startowała z obrazem 740×342 i po 90 sekundach pełnych 60 klatek miała 926×428.
3. **Nie dało się tego wyłączyć.** W menu nie było przełącznika, który zatrzymuje automat.

Moja wcześniejsza rada „ustaw szybka” była zła dla ostrości: „szybka” to było właśnie 694×321.

Po K2 telefon ma na „średniej” pięć stopni i żaden nie jest mniejszy niż 1481×684:

| Stopień | Obraz | Co jest lżejsze |
|---|---|---|
| 1 (start) | 1852×856 | nic |
| 2 | 1713×791 | tylko mniejszy obraz |
| 3 | 1574×727 | tylko mniejszy obraz |
| 4 | 1481×684 | tylko mniejszy obraz |
| 5 | 1481×684 | bez cieni i bez wygładzania krawędzi |
| „szybka” | 1481×684 | jak stopień 5, mniej aut i ludzi, bez efektów końcowych |

Na „ładnej” pełny obraz to 2129×984, a stopnie najpierw upraszczają materiały, potem zmniejszają obraz do tych samych 1481×684.

Jak to działa razem z „Płynnością”:

1. Gra zwalnia: obraz schodzi po stopniach, ale nie poniżej 1481×684.
2. Na najniższym stopniu dalej jest za wolno: gra przechodzi na równe 30 klatek i wraca do pełnego obrazu 1852×856.
3. Telefon ma zapas przez 25 sekund: obraz wraca stopień w górę. Nieudana próba odsuwa następną o 2, 4, 8 i 16 minut.
4. Przełącznik „Stała jakość” wyłącza to wszystko: obraz zostaje pełny, nawet gdy gra zwalnia.

## Czego się spodziewać

- **iPhone 14 Plus:** ekran pokazuje najwyżej 60 klatek na sekundę. Cel to równe 60 bez zacięć przy pełnym obrazie „średniej” (dziś 1852×856).
- **iPhone 14 Pro:** to samo, z zapasem na większy obraz.
- **Komputer:** gra pokaże tyle klatek, ile ma monitor (144 albo 240), jeśli karta nadąża. Stąd uczucie „200 klatek”.
- **Wygląd jak GTA 5:** tego w przeglądarce na telefonie nie obiecuję. Obiecuję obraz ostry, czysty i równy.

## Podział prac między czatami

Dwa czaty zmieniają tę samą grę. Żeby się nie zderzały, każdy ma swoje pliki.

| Kto | Co robi | Pliki |
|---|---|---|
| Czat płynności | ostrość, klatki, automat jakości, pamięć, start bez zacięć (kroki K2–K9, etapy E03–E12) | `plynnie.js`, `grafika.js`, `gfx.js`, `lekko.js`, `twarz.js`, a w `game.js` tylko `SET`, `quality`, `EKO`, `PERF`, `frame` |
| Główny czat gry | zawartość i wygląd menu, sklep, misje, policja, domy, auta, praca, zwierzaki, czat, kamera oraz licznik na ekranie (etap E02) | wszystkie pozostałe pliki i reszta `game.js` |
| Wspólne | numer wersji i „Co nowego” (`wspolne.js`), znaczniki `?v=` w `index.html`, `style.css` | każdy dopisuje swoje, niczego cudzego nie usuwa |

Zasady:

1. Jeden etap to jedna gałąź, zaczęta od najnowszego `main`.
2. Przed publikacją: pobrać `main`, połączyć, powtórzyć testy. Jeśli w tym czasie `main` znowu się zmienił, jeszcze raz.
3. Nowe ustawienie w zapisie gry dostaje nazwę od tego, co robi (na przykład `ostry`), a nie kolejny numer `a8`, `a9`. Numery zderzyły się już trzy razy (`a5`, `a6`, `a7`).
4. Numer wersji podnosi ten, kto publikuje, zawsze o jeden więcej niż w `main`.
5. Gdy trzeba zmienić coś w cudzych plikach, zmiana jest jak najmniejsza i opisana w opisie commita.
6. Nowa rzecz w świecie gry (dom, auto, ludzie) przed publikacją przechodzi test BP z `ETAPY.md`, żeby nie zabierała klatek.

## Część 1. Ostry obraz i równe klatki (20,5 godz.)

Każdy krok sprawdza się licznikiem w grze (Menu → Ustawienia → „Licznik płynności”) i testem z `ETAPY.md`.

| Krok | Co | Godz. | Gotowe, gdy |
|---|---|---|---|
| K1 | Licznik klatek na ekranie | 1 | **zrobione**, w grze jest wersja z głównego czatu |
| K2 | Koniec pikselozy. Obraz na telefonie nie jest mniejszy niż 1481×684. Gdy jest zapas, obraz wraca w górę stopień po stopniu. Stare zapisy raz wracają do pełnego obrazu. „Szybka” to prosty obraz, ale ostry. Nowy przełącznik „Stała jakość”. | 3 | **zrobione w kodzie, czeka na sprawdzenie na telefonie:** licznik przez 10 minut gry nie pokazuje obrazu poniżej 1481×684, a po chwili z zapasem wraca 1852×856 |
| K3 | Tańszy obraz przy tej samej ostrości. Na początku prac efekty końcowe kosztują 16–29% pracy karty, materiały 19–31%, wygładzanie krawędzi 13–18%. Telefon dostaje lżejsze wersje. Część zrobił już główny czat („mniej rysowania”), więc krok zaczyna się od nowego pomiaru. | 4 | ta sama scena w pełnym obrazie kosztuje najwyżej 65% tego co na początku prac, a na zrzutach obok siebie różnicy nie widać bez powiększania |
| K4 | Równe tempo: 60 albo 30, nic pośrodku. Przełącznik „Płynność” i samo przejście na 30 są już w opublikowanej grze. Zostaje: gra dalej uznaje 43–52 klatki za „płynnie”. | 3 | licznik pokazuje 59–60 albo 30, nigdy 43–57 dłużej niż kilka sekund |
| K5 | Jazda bez zacięć. Obrazy postaci przestają być kasowane i wysyłane od nowa w trakcie jazdy. | 2 | 2 minuty jazdy po Garbatce i Kielcach, długich klatek najwyżej 2 |
| K6 | Start bez zacięć. Gra kończy przygotowania przed pokazaniem miasta. | 1,5 | w pierwszych 15 sekundach najwyżej 1 zacięcie |
| K7 | Pamięć. Mniejszy obraz z tabliczkami ulic (dziś 81 MB), mniej kopii siatek. | 3 | 20 minut gry na 14 Plus bez przeładowania strony |
| K8 | Więcej ostrości tam, gdzie jest zapas. Wyostrzanie obrazu. Na 14 Pro i komputerze obraz do pełnego rozmiaru ekranu. | 2 | na 14 Pro licznik pokazuje obraz większy niż 1852×856 przy równych 60 |
| K9 | Sprawdzenie na prawdziwych telefonach: trzy trasy, 20 minut gry. | 1 | 14 Plus trzyma 58–60 klatek w trzech miastach przy obrazie 1852×856 |

Ryzyko: nie mam prawdziwego telefonu, więc pracę karty graficznej widzę tylko pośrednio. Jeśli po K3 telefon 14 Plus dalej nie utrzyma 60 klatek przy pełnym obrazie, zostają dwie drogi, obie już działają: równe 60 przy 1481×684 albo równe 30 przy pełnej ostrości (Menu → Ustawienia → „Płynność”).

Jedyny wyjątek od dolnej granicy: gracz sam wybrał „szybką”, a telefon nawet wtedy nie trzyma 24 klatek (17 przy limicie 30). Wtedy obraz maleje dalej, bo inaczej gra byłaby pokazem slajdów. Tej obniżki gra nie zapisuje i cofa ją, gdy wraca zapas. iPhone'a 14 to nie dotyczy.

Komputer: K2 niczego tu nie zmienił. Jego automat dalej potrafi mocno zmniejszyć obraz; to jest do zrobienia w K8.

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

- Pomysł zmniejszenia obrazu startowego na telefonie (etap E05). Był dobry dla klatek, zły dla ostrości.
- Podział na 114 etapów. Zostaje 9 kroków części 1, a części 2 i 3 rozpiszę dopiero, gdy do nich dojdziemy.
