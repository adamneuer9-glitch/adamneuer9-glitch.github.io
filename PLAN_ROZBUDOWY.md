# Plan rozbudowy gry

> **Obowiązuje krótki plan: `PLAN.md`.** Ten plik to długa wersja ze wszystkimi pomiarami i pomysłami. Kolejność i zakres prac bierzemy z `PLAN.md`.

To jest plan napisany przed pierwszą zmianą w kodzie. Nic nie zostało opublikowane.

## 0. Najważniejsze na początek

- **Nazwa.** W zadaniu gra nazywa się „Granatel”. W repozytorium tej nazwy nie ma, jest **Ferajna** (otwarty świat 3D, Port Wilczy, Garbatka, Pionki, Kozienice, Kielce). Potwierdzone: chodzi o Ferajnę.
- **Dwie wersje planu.** Rozdziały 2–11 to pierwsza wersja: 10 kroków, 70 godzin. Potem plan urósł do pełnej mapy drogowej z domem, rodziną, szpitalem i aktualizacjami na rok: **rozdział 15**, około 151 godzin w 15 aktualizacjach. Kroki 1–10 są jej częścią. Rozpiska na etapy po 1–2 godziny z testem w przeglądarce jest w pliku `ETAPY.md`.
- **Która wersja.** Analiza dotyczy repozytorium `adamneuer9-glitch.github.io`, stan `3686a64` („Zwierzaki: naturalne oczy i pyski”). Repozytorium `ferajna` to starsza kopia z 30 grudnia i jej nie analizowałem.
- **Skąd są liczby.** Nie mam iPhone’a. Grę uruchomiłem w przeglądarce Chromium z ekranem ustawionym jak w iPhonie 14 Plus (926×428) i 14 Pro (852×393), bez karty graficznej. Dlatego:
  - liczby „ile rysuje”, „ile pamięci”, „ile pikseli” i „co ile kosztuje względem reszty” są wiarygodne,
  - liczby w milisekundach są z mojego komputera, nie z telefonu,
  - wniosek „dlaczego Plus się zacina, a Pro nie” wynika z kodu i z budowy obu telefonów. Potwierdzi go dopiero licznik z kroku 1.1 na prawdziwych telefonach.
- **Godziny.** To szacowany czas pracy przy kodzie razem z testami. Pierwsza wersja: około **70 godzin** w 10 krokach. Pełna mapa drogowa: około **151 godzin**. Każdy krok może wyjść jako osobna aktualizacja.
- **Rada na dziś, bez zmian w kodzie.** Na iPhonie 14 Plus: wyłącz tryb niskiego zużycia energii, a w grze wejdź w Menu → Jakość obrazu i wybierz „szybka”. W moim pomiarze „szybka” kosztuje 7–11% tego, co ustawienie startowe. Wygląda gorzej, ale powinna iść płynnie.

### Spis kroków (pierwsza wersja, pełna lista jest w rozdziale 15)

| Krok | Co | Godziny |
|---|---|---|
| 1 | Płynność: FPS i lagi | 15 |
| 2 | Bezpieczny zapis gry | 4 |
| 3 | Cele i nagrody, poziom gracza | 7 |
| 4 | Drogie rzeczy: domy, garaż, auta | 9 |
| 5 | Codzienne zadania | 5 |
| 6 | Policja goniąca po wszystkich miastach | 8 |
| 7 | Biuro i kariera | 7 |
| 8 | Zdarzenia w mieście | 7 |
| 9 | Gra we dwoje | 5 |
| 10 | Balans, testy na telefonach, wydanie | 3 |
| | **Razem** | **70** |

Paska jedzenia nie ma w planie. Jedzenie zostaje takie jak dziś: leczy i nic więcej.

---

## 1. Co jest w grze dzisiaj

To ważne, bo połowa rzeczy z zadania już częściowo istnieje. Plan je rozbudowuje, a nie pisze od nowa.

| Temat | Stan dzisiaj |
|---|---|
| Misje | 63 misje w 17 historiach, razem 144 650 zł nagród. Każdą da się przejść tylko raz. Po ostatniej jest napis „KONIEC HISTORII” i nic dalej. |
| Praca | 26 zawodów (menu mówi „siedem”). 70–960 zł za zmianę. Poziom zawodu do 10, każdy daje +8% stawki. Biura nie ma. |
| Policja | Jest: gwiazdki 0–5, radiowozy, policjant pieszo, mandat 12% gotówki. Radiowozy pojawiają się tylko na siatce ulic Portu Wilczego (`ai.js:51 randEdge`). W Garbatce, Pionkach, Kozienicach i Kielcach policji nie ma. Za ucieczkę nie ma nagrody. Większość misji ją wyłącza (`G.noLaw`). |
| Pieniądze | Start 150 zł. Najdroższa rzecz: Hotel nad morzem, 90 000 zł. Wszystko, co da się kupić, kosztuje razem około 265 000 zł. |
| Biznesy | 5 biznesów w telefonie (`komorka.js:81`). Razem dają 1830 zł na minutę, także gdy nie grasz (do 60 minut). Kto ma wszystkie, zbiera do 109 800 zł naraz. Przy takim dochodzie zwykła praca przestaje mieć sens. |
| Auta | 6 aut: 1 500–18 000 zł. Tuning do 36 000 zł. |
| Domy | Jest jeden stały „Dom”: odpoczynek, leczenie, garaż. Nie da się kupić żadnego domu ani mieszkania. |
| Cele i nagrody | Brak. Nie ma osiągnięć, poziomu gracza, zadań dziennych, serii dni ani ekranu statystyk. Są tylko pojedyncze rekordy (wyścig, kręgle, drift) i 10 kaset. |
| Zdarzenia w mieście | Brak. Jest dzień i noc (16 minut), śnieg, ruch uliczny. Pożary i kradzieże są tylko w misjach i pracy. |
| Zapis | Jeden zapis w pamięci przeglądarki, 3 sloty, kopia w postaci kodu. Działa, ale ma kilka dziur (krok 2). |
| Gra wspólna | Do 8 graczy, nie tylko 2. Każdy wysyła swoją pozycję. Policja, przechodnie, pieniądze i misje nie są wspólne. |
| Świat | Około 2,2 × 3,5 km, 48 wnętrz. |

Wniosek: gracz ma co robić przez około 4–7 godzin (same historie). Potem nie ma po co wracać, bo nie ma celu, a pieniędzy nie ma na co wydać.

---

## 2. Krok 1. Płynność: FPS i lagi (15 godzin)

FPS to liczba klatek obrazu na sekundę. Telefon pokazuje 60. Gdy gra nie nadąża, klatki wypadają i obraz szarpie.

### 2.1 Co zmierzyłem

**Pomiar 1: ustawienia na starcie.** Oba telefony dostają to samo:

| | iPhone 14 Plus | iPhone 14 Pro |
|---|---|---|
| Jakość | „średnia”, stopień 1 | „średnia”, stopień 1 |
| Obraz | 1920×887 (1,70 mln pikseli) | 1920×885 (1,70 mln pikseli) |
| Cienie | 1536×1536, co drugą klatkę | to samo |
| Wygładzanie krawędzi | 2× | 2× |
| Efekty końcowe | włączone | włączone |

Gra celuje w szerokość 1920 pikseli na każdym telefonie (`grafika.js:5`, `Math.max(1.6, 1920 / w)`). Oba telefony mają więc tyle samo do narysowania. Różnica jest w sprzęcie: 14 Plus ma starszy układ A15 i ekran 60 Hz, 14 Pro ma A16 i ekran do 120 Hz.

**Pomiar 2: ile rysuje jedna klatka.**

| Miejsce | Rysowań sceny | Trójkątów sceny | Rysowań cieni | Trójkątów cieni |
|---|---|---|---|---|
| Garbatka | 121 (do 155) | 100 tys. | 14 | 40 tys. |
| Kielce | 131 (do 178) | 150 tys. | 20 | 67 tys. |
| Port Wilczy | 90–177 | 110–375 tys. | 12–14 | 35 tys. |

W scenie jest 2242 obiektów, 305 materiałów, 20 postaci z kośćmi (440 kości). To są rozsądne liczby. Liczba rysowań nie jest głównym problemem.

**Pomiar 3: ile liczy procesor.** Obraz zmniejszyłem do znaczka, żeby zmierzyć samo liczenie:

| Etap klatki | Średnio |
|---|---|
| Logika świata (auta, ludzie, misje) | 0,6–1,1 ms |
| Ekran (licznik, mapka) | 0,15–0,27 ms |
| Rysowanie po stronie procesora (ustawienie postaci, wysłanie poleceń do karty) | 3,6–5,2 ms |
| Razem, typowa klatka | 4,4–6,3 ms |
| Razem, 5% najgorszych klatek | 6,8–8,5 ms |

Klatka ma 16,7 ms. Logika zajmuje mało. **Procesor nie jest przyczyną stałego spadku klatek.** Jest przyczyną pojedynczych zacięć (przyczyna C niżej).

**Pomiar 4: co ile kosztuje w rysowaniu.** Ta sama nieruchoma scena, wyłączam po jednej rzeczy. 100% to ustawienie startowe telefonu. Dokładność około ±5%.

| Zmiana | Garbatka | Port Wilczy |
|---|---|---|
| Ustawienie startowe (1,70 mln pikseli) | 100% | 100% |
| Obraz 1,43 mln (stopień 2) | 96% | 92% |
| Obraz 1,01 mln (stopień 4) | 84% | 61% |
| Obraz 0,67 mln (stopień 5) | 50% | 55% |
| Obraz 0,40 mln (stopień 6) | 32% | 33% |
| Bez wygładzania krawędzi | 87% | 82% |
| Bez cieni | 102% | 79% |
| Bez map nierówności | 102% | 104% |
| Proste materiały wszędzie | 81% | 69% |
| Bez ludzi | 104% | 86% |
| Bez efektów końcowych | 84% | 71% |
| Ustawienie „szybka” | 11% | 7% |
| Ustawienie „ładna” | 208% | 184% |

Wnioski:
- Koszt rośnie razem z liczbą pikseli. Gra jest ograniczona przez kartę graficzną, a dokładnie przez malowanie pikseli.
- Pierwszy stopień w dół (z 1,70 na 1,43 mln) daje tylko 4–8% zysku. Automat schodzi o stopień i prawie nic nie zyskuje.
- Między „szybka” (7–11%) a „średnia” (100%) jest przepaść. Brakuje ustawienia pośrodku.
- Mapy nierówności nic nie kosztują, więc nie ma sensu ich wyłączać.

**Pomiar 5: zacięcia w ruchu.** 45 sekund jazdy lub biegu, liczę klatki dłuższe niż 16,7 ms po stronie procesora:

| Trasa | Klatek za długich | W tym ponad 33 ms | Obrazów na karcie: start → koniec |
|---|---|---|---|
| Port Wilczy, auto | 1 | 0 | 111 → 139 |
| Garbatka, bieg | 1 | 0 | 105 → 121 |
| Garbatka, auto | 11 | 1 | 114 → 158 |
| Kielce, auto | 6 | 2 | 111 → 153 |

Najgorsze klatki trwały 25–45 ms i wszystkie miały ten sam powód: w tej klatce na kartę trafiał nowy obraz.

**Pomiar 6: pamięć po wejściu do gry.**

| Co | Ile |
|---|---|
| Dane JS na ekranie tytułowym | 363 MB, z czego potrzebne jest 31 MB. Reszta to śmieci po budowaniu świata. |
| Siatki świata trzymane w pamięci | 136–141 MB (4,8 mln wierzchołków). Sama trawa i teren: 73 MB. |
| Obrazy na karcie graficznej | 290–313 MB (z 434 MB, które gra zna) |
| Jeden obraz z tabliczkami ulic | 2048×7446 pikseli, 81 MB |
| Bufory obrazu | około 78 MB |

Razem gra zajmuje około 0,7–1 GB. Oba telefony mają 6 GB, więc to nie tłumaczy różnicy między nimi. Jest to jednak ryzyko: telefon może zamknąć stronę, a sprzątanie śmieci zatrzymuje grę na chwilę.

**Pomiar 7: gra we dwoje.** Sieć kosztuje 0,14–0,18 ms na klatkę (najwyżej 3,4 ms). Wiadomość ma około 460 bajtów i leci najwyżej 12 razy na sekundę. Sieć nie jest przyczyną lagów.

**Pomiar 8: automat jakości.** Gra sama obniża jakość, gdy zwalnia (`game.js:116 EKO`). Wyciąłem ten kod bez zmian i sprawdziłem, gdzie się zatrzyma na telefonach o różnej szybkości:

| Klatka na starcie trwa | Gdzie automat kończy | Ile klatek na sekundę zostaje |
|---|---|---|
| 14 ms | stopień 1 | 60 |
| 19 ms | stopień 1 | 53 |
| 21 ms | stopień 2 | 51 |
| 23 ms | stopień 2 | 46 |
| 26 ms | stopień 3 | 55 |
| 30 ms | stopień 3 | 48 |
| 36 ms | stopień 4 | 51 |

Telefon, który nie wyrabia 60 klatek, zawsze kończy na 46–55 klatkach. Nigdy na równych 60 i nigdy na równych 30.

### 2.2 Przyczyny w kodzie

**Przyczyna A (najważniejsza): automat uznaje 43–52 klatki za „płynnie”.**
- Gdzie: `game.js:120`, `if (f >= (SET.lv > 1 ? 43 : 52))`. Na stopniu 1 wystarczają 52 klatki, na stopniach 2–8 już 43.
- Limit równych 30 klatek włącza się dopiero na najniższym stopniu 8 (`plynnie.js:38`, `SET.lv > 7`).
- Skutek na 14 Plus: ekran 60 Hz pokazuje klatkę co 16,7 ms. Przy 50 klatkach co szósta klatka wisi 33 ms zamiast 17 ms. To jest to szarpanie.
- Dlaczego 14 Pro wygląda dobrze: ma szybszy układ, więc częściej trzyma pełne 60. Ma też ekran do 120 Hz, na którym spóźniona klatka czeka 8 ms, a nie 17 ms.
- Pomiar: tabela z pomiaru 8.

**Przyczyna B: obraz startowy jest za ciężki dla 14 Plus.**
- Gdzie: `grafika.js:5` (1920 pikseli szerokości), `gfx.js:175` (obraz 16-bitowy z wygładzaniem 2×, `samples: ... touch ? 2`).
- Pomiar: koszt idzie za liczbą pikseli. Samo wygładzanie to 13–18%, efekty końcowe 16–29%.
- Ekran telefonu ma tak gęste piksele, że 1,70 mln i 1,2 mln wyglądają prawie tak samo.

**Przyczyna C: duże obrazy postaci dosyłane w trakcie gry.**
- Gdzie: `twarz.js:7-13` (`HD.tex`, `HD.step`). Obrazy twarzy i ubrań mają 1024×1024 i 1536×1536. Telefon trzyma je najwyżej dla 6 postaci. Gdy postaci nie widać 10 sekund, obraz jest kasowany, a potem wysyłany od nowa.
- Pomiar: 11 za długich klatek na 45 sekund jazdy po Garbatce, 6 w Kielcach, najdłuższa 45 ms.

**Przyczyna D: przygotowania nie kończą się przed startem.**
- Gdzie: `plynnie.js:12-16` (najwyżej 3,5 s przygotowań), `nowe.js:165` (reszta idzie w trakcie gry, co 130 ms).
- Pomiar: u mnie po kliknięciu „Graj” zostało 88–89 zadań (wysłanie obrazu albo zbudowanie programu karty). Na telefonie zostanie ich mniej, ale ile, pokaże licznik.
- Skutek: zacięcia w pierwszych sekundach gry.

**Przyczyna E: automat nie widzi zacięć.**
- Gdzie: `game.js:135`, `if (raw > .12) { if (++this.big < 3) return; }`. Klatki dłuższe niż 120 ms są pomijane w liczeniu. Automat patrzy tylko na średnią z sekundy.
- Skutek: gra może mieć „55 klatek” i szarpać co chwilę.

**Przyczyna F: pamięć.**
- Gdzie: `okolice.js:251` (jeden obraz z tabliczkami, 81 MB), siatki świata trzymane podwójnie (w pamięci i na karcie), 330 MB śmieci przy budowaniu świata.
- Gra już wie, że telefon potrafi zamknąć stronę z braku pamięci: `gfx.js:7` zapamiętuje to i następnym razem bierze mniejsze obrazy.

**Przyczyna G: zmiana jakości w trakcie gry przebudowuje wszystkie materiały.**
- Gdzie: `game.js:113`, `quality()` ustawia `needsUpdate` na każdym z 305 materiałów. `plynnie.js` łagodzi to, budując programy po kawałku, ale zmiana i tak trwa.
- Na telefonie na granicy (jak 14 Plus) zmiany zdarzają się częściej niż na szybkim.

**Co sprawdziłem i nie jest przyczyną:**
- logika gry (0,6–1,1 ms),
- zapis gry (5–6 zapisów na 45 s, razem 1 ms),
- sieć (0,14–0,18 ms),
- rozmycie pod przyciskami (na telefonie jest wyłączone, `style.css:203`),
- mapy nierówności.

### 2.3 Co zrobić, po kolei

**1.1 Licznik płynności w grze (2 godz.)**
- Co: ukryty ekran w Menu → Jakość obrazu → „Pokaż licznik”. Pokazuje: klatki na sekundę, najdłuższą klatkę z ostatnich 5 sekund, liczbę klatek dłuższych niż 25 ms na minutę, stopień jakości, rozmiar obrazu, ile przygotowań zostało, ile obrazów jest na karcie. Przycisk „Skopiuj wynik”.
- Po co: wszystkie moje liczby są z komputera. Bez licznika każda następna poprawka to zgadywanie. W historii gry jest już kilka aktualizacji „płynniej” i problem wrócił.
- Jak sprawdzić: na 14 Plus i 14 Pro przejść trzy trasy po 2 minuty (bieg po Garbatce, jazda po Porcie Wilczym, jazda po Kielcach) i zapisać wyniki. To będzie punkt wyjścia.

**1.2 Równe tempo: 60 albo 30, nic pomiędzy (3 godz.)**
- Co: automat patrzy na czas najdłuższych klatek, a nie na średnią. Na ekranie 60 Hz ma dwa cele: równe 60 albo równe 30. Jeśli po obniżeniu jakości do stopnia 4 gra dalej nie trzyma 58 klatek, włącza równe 30 klatek na ładniejszym obrazie zamiast 46–55 na brzydszym. Gra mierzy na ekranie tytułowym, czy ekran ma 60 czy 120 Hz.
- Po co: równe 30 klatek wygląda spokojniej niż skaczące 50.
- Jak sprawdzić: licznik pokazuje 59–60 albo 30. Nigdy 43–57 dłużej niż kilka sekund.

**1.3 Lżejszy obraz startowy na telefonie (2,5 godz.)**
- Co: start od około 1,2–1,3 mln pikseli zamiast 1,70. Wygładzanie krawędzi wyłączone na telefonie przy ustawieniu „średnia”. Prostszy ostatni etap obrazu na telefonie. Nowe ustawienie między „szybka” a „średnia”.
- Po co: według pomiaru 4 to razem około 30–45% mniej pracy karty (szacunek z tabeli, do potwierdzenia licznikiem).
- Jak sprawdzić: licznik na 14 Plus pokazuje 60 klatek na „średniej” we wszystkich trzech trasach. Zrzuty ekranu przed i po obok siebie: różnicy nie widać bez powiększania.

**1.4 Obrazy postaci bez zacięć (2 godz.)**
- Co: nie kasować obrazów po 10 sekundach, tylko gdy brakuje miejsca. Trzymać 10–12 postaci zamiast 6. Ubrania 1024×1024 zamiast 1536×1536 na telefonie. Wysyłać obraz tylko wtedy, gdy klatka ma zapas czasu.
- Po co: to jest źródło najdłuższych zacięć podczas jazdy.
- Jak sprawdzić: 2 minuty jazdy po Garbatce i Kielcach, klatek dłuższych niż 25 ms: 0–2 (u mnie było 11 na 45 sekund).

**1.5 Przygotowania do końca przed startem (1,5 godz.)**
- Co: pasek „Otwieram miasto” czeka, aż gotowe będzie wszystko w promieniu 170 m od gracza. Reszta robi się tylko, gdy gracz stoi albo ma otwarte menu.
- Po co: pierwsze sekundy decydują, czy ktoś zostanie w grze.
- Jak sprawdzić: licznik pokazuje „przygotowań zostało: 0” po wejściu. W pierwszych 15 sekundach żadnej klatki dłuższej niż 33 ms.

**1.6 Pamięć (3 godz.)**
- Co: obraz z tabliczkami ulic podzielić na miasta i zmniejszyć (z 81 MB do około 15 MB). Po wysłaniu siatek na kartę zwolnić ich kopię w pamięci tam, gdzie gra jej już nie czyta. Mniej śmieci przy budowaniu świata.
- Po co: mniej zamykania strony przez telefon, krótsze przerwy na sprzątanie, miejsce na nowe domy i wnętrza z kroków 4 i 7.
- Jak sprawdzić: pomiar pamięci jak w pomiarze 6, cel: obrazy poniżej 220 MB, siatki w pamięci poniżej 60 MB. 20 minut gry na 14 Plus bez przeładowania strony.

**1.7 Sprawdzenie na telefonach (1 godz.)**
- Co: te same trzy trasy co w 1.1 na obu telefonach, porównanie z punktem wyjścia.
- Cel do zaliczenia kroku: 14 Plus trzyma 58–60 klatek na „średniej” w trzech miastach, najwyżej 2 długie klatki na minutę, brak przeładowania przez 20 minut.

**Po co cały krok 1:** gracz, któremu gra szarpie, wychodzi po kilku minutach i nie zobaczy żadnej z nowych rzeczy. Dlatego to jest pierwsze.

---

## 3. Krok 2. Bezpieczny zapis gry (4 godziny)

Nowe rzeczy (domy, serie dni, kariera) to wiele godzin grania. Zanim powstaną, zapis musi być pewny.

**Co znalazłem w kodzie** (czytanie kodu, nie test na telefonie):
1. Uszkodzony zapis kasuje postęp po cichu. `game.js:7` łapie błąd i bierze wartości startowe, a pierwszy zapis nadpisuje stare dane.
2. Nieudany zapis wygląda jak udany. `game.js:10` łapie błąd, a znaczek zapisu i tak się zapala.
3. Druga karta z grą nadpisuje nowszy postęp starszym (`wspolne.js:114`). Link z zaproszeniem otwiera nową kartę, więc to się zdarza.
4. Kopia sprzed wczytania kodu (`ferajna_przed`, `zapis.js:26`) jest zapisywana, ale nie ma przycisku, żeby ją przywrócić.
5. Jedno pole zapisu (`gw`) znaczy dwie różne rzeczy: rekord na lodowisku (`lod.js:19`) i nazwę gwiazdy (`gwiazda.js:110`).
6. Pieniądze od kolegi potrafią przyjść drugi raz po ponownym połączeniu (`net.js:28`).
7. iPhone: gra w Safari i gra z ikony mają osobne zapisy. Safari może też skasować dane strony, której długo nie otwierano. Przeniesienie wymaga ręcznego kopiowania kodu.

**Co zrobić:**
- Dwie kopie zapasowe robione automatycznie (z wczoraj i sprzed tygodnia) i przycisk „Przywróć kopię”.
- Gdy zapis jest uszkodzony: zachować go, powiedzieć graczowi i zaproponować kopię.
- Gdy zapis się nie udał: czerwony znaczek i komunikat.
- Numer wersji zapisu i ochrona przed drugą kartą.
- Naprawa punktów 5 i 6.
- Jedno miejsce na wszystkie nowe dane (`G.save.cel`) i jedna funkcja „jaki dziś dzień” dla zadań dziennych.
- Przypomnienie raz na tydzień: „Zrób kopię postępu”.

**Po co (jak zatrzyma gracza):** utrata 20 godzin postępu to koniec grania na zawsze. Gracz, który wie, że postęp jest bezpieczny, chętniej zbiera na dom za pół miliona.

**Jak sprawdzić:** zepsuć zapis ręcznie i otworzyć grę (ma zaproponować kopię). Otworzyć grę w dwóch kartach, zarobić w jednej, zamknąć drugą (pieniądze zostają). Rozłączyć i połączyć kolegę po podzieleniu się pieniędzmi (kwota nie wraca drugi raz).

---

## 4. Krok 3. Cele i nagrody, poziom gracza (7 godzin)

**Co:**
- **Dziennik celów** w telefonie i w menu. Około 45 celów w 6 grupach: Historie, Praca, Kierowca, Miasto (miejsca i znajdźki), Ekipa (gra wspólna), Uciekinier (policja). Każdy cel ma 3 stopnie: brązowy, srebrny, złoty.
  - Przykłady: „Ukończ 5 / 10 / 17 historii”, „Przejedź 20 / 100 / 500 km”, „Zarób w pracy 5 000 / 50 000 / 300 000 zł”, „Odwiedź 10 / 25 / 48 wnętrz”, „Znajdź 10 kaset”.
  - Większość liczników już jest w zapisie (misje, kasety, poziomy zawodów, rekordy). Nowe to kilometry, ucieczki i zdarzenia.
- **Poziom gracza „Szacunek”** od 1 do 20, z nazwą: od „Nowy w mieście” do „Legenda Ferajny”. Punkty szacunku dają tylko rzeczy zrobione własnoręcznie: misje, zmiany w pracy, cele, zadania dzienne, ucieczki, zdarzenia. Biznesy punktów nie dają.
- **Nagrody:** pieniądze, punkty szacunku i rzeczy, których nie da się kupić (kolor neonów, strój, trofeum do domu, tablica rejestracyjna z ksywką).
- **Na ekranie:** pasek szacunku przy pieniądzach. Pod celem misji linijka „Najbliższy cel: jeszcze 3 km do srebrnego Kierowcy”. Duży napis przy zdobyciu stopnia.
- **Ekran statystyk:** czas gry, kilometry, zarobki, rekordy.

**Po co (jak zatrzyma gracza):** dziś po ostatniej misji nie ma co robić. Dziennik zawsze pokazuje 3 najbliższe cele, więc gracz zawsze wie, co dalej. Poziom szacunku jest jedną liczbą, którą można się pochwalić koledze. Jest też kluczem do kroków 4, 6 i 7.

**Jak sprawdzić:** nowy gracz po 10 minutach ma 2–3 brązowe cele. Stary zapis po aktualizacji dostaje cele za to, co już zrobił (misje, kasety). Pasek rośnie po zmianie w pracy. Po wyłączeniu i włączeniu gry wszystko zostaje.

---

## 5. Krok 4. Drogie rzeczy: domy, garaż, auta (9 godzin)

**Problem do rozwiązania:** wszystko w grze kosztuje razem 265 000 zł, a komplet biznesów daje do 109 800 zł na godzinę bez grania. Drogie rzeczy muszą więc kosztować dużo i wymagać poziomu szacunku. Nikomu nie zabieramy tego, co już ma.

**Co:**
- **6 domów do kupienia**, każdy z wnętrzem (gra ma już budowanie wnętrz, jest ich 48):

  | Dom | Cena | Szacunek | Garaż |
  |---|---|---|---|
  | Pokój w Garbatce | 20 000 zł | 2 | 1 auto |
  | Kawalerka w Pionkach | 60 000 zł | 4 | 2 auta |
  | Mieszkanie w Kielcach | 150 000 zł | 7 | 3 auta |
  | Dom w Kozienicach | 400 000 zł | 10 | 4 auta |
  | Willa nad morzem w Porcie Wilczym | 900 000 zł | 14 | 6 aut |
  | Apartament na dachu hotelu | 2 000 000 zł | 18 | 10 aut |

- **Co daje dom:** punkt startu i szybkiej podróży, garaż z wyborem auta, szafa, łóżko (leczy i gubi policję do 2 gwiazdek), półka na trofea z dziennika celów, zaproszenie kolegi do środka.
- **Urządzanie:** 8–10 mebli i ozdób na dom (500–50 000 zł). To stałe miejsce na wydawanie pieniędzy.
- **Auta z wyższej półki:** 5 wersji specjalnych zrobionych z obecnych modeli (inny lakier, osiągi, światła), 40 000–600 000 zł, część tylko za poziom szacunku. Zupełnie nowe modele 3D wymagają nowych plików i nie są w tych godzinach.
- **Skarbonka na cel:** gracz wybiera, na co zbiera. Na ekranie widzi „Willa: 412 000 / 900 000 zł”.
- **Biznesy:** zostają bez zmian, ale nie dają szacunku. Dlatego samo czekanie nie wystarczy na willę.

**Po co (jak zatrzyma gracza):** to jest długi cel na wiele wieczorów. Dom widać, można go pokazać koledze i urządzić po swojemu. Pasek „ile brakuje” sprawia, że każda zmiana w pracy ma sens.

**Jak sprawdzić:** kupić pokój, wyjść z gry, wrócić: start w pokoju, auto w garażu. Gracz z kompletem biznesów i niskim szacunkiem nie może kupić willi i widzi dlaczego. Kolega w grze wspólnej wchodzi do domu. Licznik płynności w największym wnętrzu: 60 klatek na 14 Plus.

---

## 6. Krok 5. Codzienne zadania (5 godzin)

**Co:**
- **3 zadania na dzień**, losowane z daty. Dwóch kolegów ma tego dnia te same zadania, więc mogą je zrobić razem.
  - Pula około 30 zadań z tego, co już jest w grze: „Zrób 2 zmiany jako kurier”, „Przewieź 5 klientów taksówką”, „Wygraj wyścig”, „Znajdź paczkę dnia” (30 miejsc na zmianę), „Zbij 80 kręgli”, „Przejedź 10 km bez stłuczki”. Po krokach 6–8 dojdą: „Ucieknij z 3 gwiazdkami”, „Zalicz 2 zdarzenia”, „Przepracuj zmianę w biurze”.
- **Nagroda:** pieniądze zależne od poziomu, punkty szacunku. Za komplet trzech: skrzynka z losową rzeczą.
- **Seria dni:** kalendarz 7 dni, siódmego dnia duża nagroda (strój albo lakier, którego nie ma w sklepie). Jeden opuszczony dzień w tygodniu nie zrywa serii.
- **Zadanie tygodnia:** jedno większe, np. „Zarób 20 000 zł w pracy”.
- **Bez straszenia:** żadnych powiadomień, żadnej kary za przerwę. Po przerwie gracz dostaje „Witaj z powrotem” i mały prezent.

**Po co (jak zatrzyma gracza):** to jest powód, żeby otworzyć grę jutro. Zadania prowadzą też do miejsc i zawodów, których gracz sam by nie znalazł (gra ma 26 zawodów i 48 wnętrz).

**Jak sprawdzić:** zmienić datę w telefonie na jutro: są nowe zadania, a seria rośnie. Dwa telefony tego samego dnia mają te same trzy zadania. Zadanie zaliczone w połowie zostaje po wyjściu z gry. Przestawienie daty wstecz nie daje nagrody drugi raz.

---

## 7. Krok 6. Policja goniąca po wszystkich miastach (8 godzin)

**Co jest:** gwiazdki, radiowozy i łapanie działają, ale tylko w Porcie Wilczym, bo radiowozy jeżdżą po jego siatce ulic. Policjant tylko łapie. Kara to 12% gotówki. Za ucieczkę nic nie ma.

**Co zrobić:**
- **Policja w każdym mieście.** Radiowóz poza Portem jedzie tym samym sposobem, którym już jeździ auto w trybie „Prowadź mnie” (szukanie drogi po mapie, `latwe.js NAV`).
- **Pościg rośnie z gwiazdkami:**
  - 1 gwiazdka: jeden radiowóz, wystarczy się zatrzymać i zapłacić mandat,
  - 2: dwa radiowozy,
  - 3: blokada z dwóch aut na drodze przed graczem,
  - 4: szybsze radiowozy i kolczatka,
  - 5: wszystkie wyjazdy z miasta zamknięte na minutę.
- **Nowe powody pościgu** (broni w grze nie ma i nie wraca): fotoradar, czerwone światło przy radiowozie, stłuczka i ucieczka, jazda po chodniku przy ludziach.
- **Nagroda za ucieczkę:** punkty szacunku i pieniądze za każdą gwiazdkę, rekord „najdłuższy pościg”, cele w grupie Uciekinier.
- **Kara z sensem:** mandat według taryfy za gwiazdki, auto trafia na parking policyjny i trzeba je wykupić.
- **Kryjówki:** własny garaż i dom z kroku 4 gubią pościg. Lakiernia już jest (150 zł).
- **Tryb „Pościg” na żądanie** w Rozrywkach: start z 3 gwiazdkami, cel to wytrzymać 3 minuty.
- **We dwoje:** kolega widzi twoje gwiazdki nad głową (liczba już jest wysyłana, `net.js:72`, tylko nikt jej nie czyta). Wspólne radiowozy są w kroku 9.

**Po co (jak zatrzyma gracza):** pościg to najprostsza zabawa w otwartym świecie i za każdym razem wygląda inaczej. Dziś większość mapy jej nie ma. Nagroda i rekord dają powód, żeby próbować jeszcze raz.

**Jak sprawdzić:** w Garbatce, Pionkach, Kozienicach i Kielcach zdobyć 2 gwiazdki: radiowóz przyjeżdża w 10–15 sekund. Przy 3 gwiazdkach stoi blokada. Po ucieczce jest nagroda i wpis w dzienniku. Po złapaniu auto stoi na parkingu policyjnym. Licznik płynności przy 5 radiowozach: bez spadku poniżej celu z kroku 1.

---

## 8. Krok 7. Biuro i kariera (7 godzin)

**Co jest:** 26 zawodów z poziomem do 10. Poziom 10 wpada po 18 zmianach i daje tylko wyższą stawkę. Biura nie ma.

**Co zrobić:**
- **Biurowiec w Kielcach** z wnętrzem: recepcja, sala z biurkami, gabinet, sala narad, dach. Firma to „Zaręba Development”, czyli prezes znany z historii „Córka prezesa”.
- **6 szczebli:** stażysta → asystent → specjalista → kierownik → dyrektor → wspólnik.
- **Zmiana w biurze** trwa 3–5 minut i składa się z 4 krótkich zadań losowanych z puli:
  - posegreguj dokumenty (dopasuj pary),
  - zanieś teczkę na inne piętro,
  - odbierz telefon od klienta (wybór odpowiedzi),
  - zawieź umowę autem na czas,
  - poprowadź prezentację (gra w rytm, ten mechanizm już jest).
- **Pensja:** od 400 zł za zmianę (stażysta) do 6 000 zł (wspólnik). Pierwsza zmiana danego dnia płaci podwójnie.
- **Awans:** liczba zmian, ocena zmian (gwiazdki za jakość) i poziom szacunku.
- **Co daje szczebel:** własne biurko do ozdobienia, miejsce parkingowe, auto służbowe, klucz na dach, od dyrektora własny gabinet.
- Obecne 26 zawodów zostają. Dostają tylko nazwy poziomów zamiast samej liczby.

**Po co (jak zatrzyma gracza):** drabina ma około 40–60 zmian, czyli wiele dni. Awans jest widoczny (gabinet, auto służbowe). Podwójna pierwsza zmiana łączy się z zadaniami dziennymi.

**Jak sprawdzić:** nowy gracz zaczyna jako stażysta i po 3 zmianach awansuje. Pięć zmian pod rząd ma różne zestawy zadań. Pierwsza zmiana dnia płaci ×2, druga już nie. Awans zostaje po wyjściu z gry. Wnętrze biura trzyma 60 klatek na 14 Plus.

---

## 9. Krok 8. Zdarzenia w mieście (7 godzin)

**Co:**
- **Co 6–10 minut** w mieście, w którym jest gracz, coś się dzieje. Przychodzi SMS, na mapie jest znacznik i leci zegar (około 4 minut).
- **Zdarzenie zależy od zegara**, tak jak pora dnia w grze. Dzięki temu dwóch graczy w jednym mieście widzi to samo zdarzenie.
- **10 rodzajów na start**, zrobionych z mechanik, które już są:

  | Zdarzenie | Z czego powstaje |
  |---|---|
  | Pożar | praca strażaka |
  | Wypadek, ktoś potrzebuje karetki | praca ratownika |
  | Złodziej ucieka furgonetką | zabawa „złodziej” |
  | Zgubiony pies | zwierzaki |
  | Awaria świateł, korek | praca przy światłach |
  | Uliczny wyścig | wyścigi |
  | Wyprzedaż w sklepie, 30% taniej przez 5 minut | sklepy |
  | Koncert na rynku | disco |
  | Śnieżyca, podwójna stawka dla kierowców | pogoda |
  | Konwój z pieniędzmi do eskorty | praca w patrolu |

- **Nagroda:** pieniądze, punkty szacunku, licznik do celów i zadań dziennych.
- **Zdarzenia z kalendarza:** w sobotę targ na rynku, w niedzielę mecz, w ferie kulig. Jedno na tydzień wystarczy.
- Gracz może zdarzenie zignorować. Nie ma kary.

**Po co (jak zatrzyma gracza):** miasto przestaje być tłem. Każda sesja jest inna, nawet gdy gracz robi to samo. Zdarzenie daje powód, żeby zostać „jeszcze 5 minut”.

**Jak sprawdzić:** 30 minut gry daje 3–5 zdarzeń, bez dwóch takich samych pod rząd. Dwa telefony w jednym mieście mają to samo zdarzenie w tym samym miejscu. Zdarzenie nie startuje w trakcie misji. Licznik płynności w trakcie pożaru: bez spadku.

---

## 10. Krok 9. Gra we dwoje (5 godzin)

**Co jest:** gra wspólna działa do 8 osób. Sieć jest lekka (pomiar 7). Kłopoty są gdzie indziej.

**Co znalazłem:**
- Z kolegą w mieście otwarte menu nie zatrzymuje rysowania (`game.js:245`), więc telefon grzeje się także w menu.
- Każde ponowne połączenie usuwa postać kolegi i buduje ją od nowa (`net.js:33`). To daje zacięcie i znikanie kolegi.
- Czat pamięta tylko ostatnią linijkę. Dwie szybkie wiadomości: pierwsza ginie.
- Serwer pośredniczący jest darmowy i publiczny (PeerJS). Czasem może nie działać i gra nie ma na to wpływu.
- Narzędzie do budowania strony (`narzedzia/`) ma starszy plik `pokoj.js` niż gra. Użyte dziś cofnęłoby poprawki rozmów głosowych.

**Co zrobić:**
- Menu z kolegą: obraz rysowany 10 razy na sekundę zamiast 60.
- Ponowne połączenie bez usuwania postaci kolegi.
- Czat z kolejką wiadomości.
- Wspólne rzeczy z kroków 3–8: te same zadania dzienne, zdarzenia widoczne u obu, wejście do domu kolegi, gwiazdki kolegi nad głową.
- **Wspólny pościg:** radiowozy organizatora widoczne u kolegi (tak jak już działa furgonetka złodzieja, `wspolne.js`).
- Cele w grupie Ekipa: „Zrób razem 5 zadań dziennych”, „Uciekajcie razem z 4 gwiazdkami”.
- Wyrównanie plików w `narzedzia/`.

**Po co (jak zatrzyma gracza):** kolega, który czeka w grze, to najsilniejszy powód, żeby wrócić. Wspólne zadania dzienne dają temat do umówienia się.

**Jak sprawdzić:** dwa telefony, 20 minut razem. Wyłączyć i włączyć Wi-Fi na jednym: kolega nie znika i nie pojawia się od nowa. Trzy szybkie wiadomości dochodzą wszystkie. Pościg widać na obu ekranach. Licznik płynności we dwoje taki sam jak solo.

---

## 11. Krok 10. Balans, testy na telefonach, wydanie (3 godziny)

**Co:**
- Przejście całej drogi nowego gracza: ile minut do pierwszego celu, do pokoju, do pierwszego awansu. Cel: pierwsza nagroda w 5 minut, pokój w Garbatce w 1–2 godziny, willa w 25–40 godzin.
- Sprawdzenie starego zapisu: nic nie znika, stare osiągnięcia są policzone.
- Trzy trasy z licznikiem na 14 Plus i 14 Pro po wszystkich zmianach.
- Opis zmian w ekranie „Co nowego” (gra już go ma).

**Po co:** nagrody za łatwe nudzą, za trudne zniechęcają. Godzina sprawdzania oszczędza wielu graczy.

**Jak sprawdzić:** tabelka „cel → po ilu minutach” wypełniona z prawdziwej gry. Licznik płynności spełnia cel z kroku 1 na obu telefonach.

---

## 12. Kolejność i dlaczego taka

1. **Płynność** jest pierwsza, bo bez niej nikt nie zostanie na tyle długo, żeby zobaczyć resztę.
2. **Zapis** jest drugi, bo wszystko dalej to postęp liczony w tygodniach.
3. **Cele i szacunek** są trzecie, bo kroki 4–8 wpinają się w nie nagrodami.
4. **Domy i auta** dają cel, na który się zbiera.
5. **Zadania dzienne** dają powód, żeby wrócić jutro.
6. **Policja, biuro, zdarzenia** dają różne sposoby na zdobywanie pieniędzy i szacunku.
7. **Gra we dwoje** łączy to wszystko dla kolegów.
8. **Balans** na końcu, gdy wszystko już jest.

Każdy krok da się wydać osobno. Po kroku 1 i 2 gra jest po prostu lepsza. Po kroku 3 gracz ma co robić po historii. Po kroku 5 ma powód wracać codziennie.

## 13. Czego ten plan nie obejmuje

- Paska jedzenia (zgodnie z zadaniem).
- Nowych modeli 3D aut i postaci.
- Powiadomień, kont, zapisu w chmurze i rankingów między graczami. Do tego potrzebny jest serwer, a gra go nie ma.
- Własnego serwera do gry wspólnej.
- Płatności.

## 14. Jak zrobiłem pomiary

- Gra uruchomiona lokalnie z plików repozytorium, w Chromium, z ekranem 926×428 (14 Plus) i 852×393 (14 Pro), gęstość pikseli 3, dotyk włączony.
- Bez karty graficznej: obraz liczył procesor. Dlatego milisekundy z pomiaru 4 są duże (około 0,85–1,06 s na klatkę) i liczy się tylko porównanie między wierszami.
- Jakość zamrożona na ustawieniu startowym telefonu (`SET.fix`), żeby automat nie zmieniał jej w trakcie.
- Pomiar 3 i 5: obraz zmniejszony do znaczka, 45 sekund jazdy autopilotem gry, czas każdego etapu klatki mierzony w kodzie.
- Pomiar 4: nieruchoma scena, 6 klatek na wariant, czekanie na koniec rysowania po każdej klatce.
- Pomiar 7: dwie karty połączone przez zwykły pokój gry.
- Pomiar 8: kod automatu wycięty z `game.js` bez zmian i uruchomiony na wymyślonych szybkościach telefonu.
- Spisy zawartości, zapisu i sieci: czytanie kodu. Rzeczy oznaczone jako „czytanie kodu” nie były sprawdzane w grze.
- Skrypty pomiarowe nie trafiły do repozytorium.

## 15. Plan 2.0: pełna mapa drogowa

Pierwsza wersja planu naprawiała i rozbudowywała to, co już jest. To za mało: w grze jest dużo miejsc, ale mało rzeczy, które wciągają na długo. Ten rozdział to pełny plan, tak jakby duża gra z otwartym światem powstawała od podstaw: dom, rodzina, służby, praca, majątek, własna ekipa, nowa historia i aktualizacje na cały rok. Policja jest jednym z wielu systemów, nie głównym.

### 15.1 Trzy pętle, które trzymają gracza

Każda aktualizacja musi dokładać coś do co najmniej dwóch z nich:

- **Minuta:** to, co jest fajne od razu. Jazda, pościg, mini-gra, rozmowa.
- **Dzień:** powód, żeby zagrać dziś. Zadania dnia, zdarzenie w mieście, prośba kogoś z rodziny, oferta pracy dnia.
- **Tygodnie:** to, na co się zbiera. Dom, szczebel kariery, więź z rodziną, ekipa, rozdział historii, liga wyścigów.

Dwie zasady dla wszystkich systemów:
- Każdy daje **szacunek** (poziom gracza z kroku 3). Dzięki temu wszystko, co gracz robi, liczy się do jednego paska.
- Każdy zostawia coś, co **widać**: mebel w domu, zdjęcie na ścianie, medal, auto w garażu, tytuł przy ksywce.

Bez paska jedzenia i bez innych obowiązków, które karzą za przerwę. Broni w grze nie ma i plan jej nie dodaje.

### 15.2 Na czym budujemy (rzeczy, które już są w kodzie)

Sprawdziłem w kodzie, co już istnieje, żeby niczego nie pisać dwa razy:

| Co jest | Gdzie | Co z tym zrobimy |
|---|---|---|
| Bank: konto (1% na dobę gry) i kredyt | `places.js:173` | lokaty, kredyt na dom, wynajem (aktualizacja 10) |
| Szpital: po utracie zdrowia gracz „ląduje w szpitalu” i traci 10% gotówki; jest wnętrze szpitala i praca ratownika | `game.js:267`, `game.js:99`, `kielce.js` | pobyt w szpitalu, ubezpieczenie, numer 112, kariera (aktualizacja 6) |
| Komisariat i remiza OSP w Garbatce | miejsca `pol`, `osp` | areszt, kartoteka, służba w policji i straży (aktualizacje 5 i 6) |
| Schronisko: psa można adoptować za darmo | `gwiazda.js:76` | pies mieszka w domu (aktualizacja 3) |
| Siostra Iga Wilk, bohaterka głównej historii | `missions.js` | rodzina (aktualizacja 3) |
| Ekipa: Bolo, Kasia, Nela, Szybki, towarzysze sterowani przez grę | `bots.js:35` | znajomi i własna ferajna (aktualizacje 3 i 11) |
| Siłownia, pływalnia, lodowisko, kręgielnia, kino, teatr, planetarium, pokój zagadek i inne | 48 wnętrz | wyjścia z rodziną i znajomymi, kondycja |

### 15.3 Lista aktualizacji

| Nr | Aktualizacja | Godziny | Z czego powstaje |
|---|---|---|---|
| 0 | Płynność | 15 | krok 1 |
| 1 | Pewny zapis, cele i szacunek, naprawy gry wspólnej | 13,5 | kroki 2 i 3, naprawy z kroku 9 |
| 2 | Własny dom | 9 | krok 4 bez aut |
| 3 | Rodzina i znajomi | 12 | nowe |
| 4 | Codzienne zadania | 5 | krok 5 |
| 5 | Policja i prawo | 11 | krok 6, do tego areszt i służba w policji |
| 6 | Szpital i służby | 10 | nowe |
| 7 | Praca i kariera | 12 | krok 7, do tego oferty dnia, rangi zawodów, firmy |
| 8 | Żywe miasto | 10 | krok 8, do tego rozkład dnia mieszkańców |
| 9 | Auta i garaż | 10 | auta z kroku 4, do tego komis, liga, prawo jazdy |
| 10 | Pieniądze i majątek | 8 | nowe |
| 11 | Ferajna i nowa historia | 15 | nowe |
| 12 | Gra we dwoje | 7,5 | reszta kroku 9, do tego misje we dwoje |
| 13 | Pory roku i święta | 10 | nowe |
| 14 | Balans i wydanie końcowe | 3 | krok 10 |
| | **Razem** | **151** | |

Opisy kroków 1–10 w rozdziałach 2–11 dalej obowiązują. Niżej są tylko rzeczy nowe.

### 15.4 Nowe systemy

**Aktualizacja 3. Rodzina i znajomi (12 godz.)**
- Co: w domu gracza mieszka rodzina: mama, tata, siostra Iga (znana z historii) i babcia w Garbatce. Każdy ma swój rozkład dnia i pasek więzi od 1 do 5. Więź rośnie od rozmów i próśb („zawieź Igę do szkoły”, „zrób zakupy dla babci”, „pomóż tacie przy aucie”). Więź coś daje: obiad u mamy leczy, tata daje zniżkę w warsztacie, Iga zdradza miejsca znajdziek, babcia daje kieszonkowe. Do tego znajomi: Bolo, Kasia, Nela i Szybki. Można do nich zadzwonić i wyjść razem na kręgle, lodowisko albo do kina. Pies ze schroniska mieszka w domu. Urodziny i niedzielny obiad z kalendarza. Gdy gracz kupi większy dom, rodzina może się wprowadzić. Na koniec krótka historia rodzinna w 3 misjach.
- Po co: ludzie wracają do ludzi, nie do liczb. Dom bez domowników jest pusty. Prośba od mamy to powód, żeby zagrać dziś, a więź na 5 to cel na tygodnie.
- Jak sprawdzić: o różnych porach dnia w grze domownicy są w różnych miejscach. Po trzech prośbach więź rośnie o stopień i zostaje po wyjściu z gry. Znajomy przyjeżdża po telefonie w minutę. Płynność w domu z czterema osobami i psem taka jak na ulicy.

**Aktualizacja 5, część nowa. Areszt i służba w policji (3 godz.)**
- Co: złapany z trzema gwiazdkami albo więcej gracz trafia na komisariat. Ma wybór: kaucja, krótkie prace społeczne (mini-gra) albo odsiadka przez minutę. Kartoteka podnosi mandaty, a czyści się sama po kilku dniach spokojnej gry. Druga strona: służba w policji, czyli pościg za piratem drogowym tym samym systemem, tylko odwróconym.
- Po co: kara ma być przygodą, a nie tylko utratą pieniędzy. Granie „po dobrej stronie” podwaja wartość systemu pościgów.
- Jak sprawdzić: złapanie z 3 gwiazdkami kończy się na komisariacie z trzema wyborami. Po trzech dniach bez gwiazdek kartoteka jest czysta. W służbie gracz sam zatrzymuje uciekające auto.

**Aktualizacja 6. Szpital i służby (10 godz.)**
- Co:
  - **Szpital.** Po wypadku gracz budzi się w sali szpitalnej i dostaje rachunek. Ubezpieczenie kupione w szpitalu obniża rachunki. Rodzina i znajomi z wysoką więzią przychodzą w odwiedziny.
  - **Numer 112 w telefonie.** Karetka przyjeżdża do gracza i leczy na miejscu. Laweta zabiera rozbite auto do warsztatu.
  - **Kariera ratownika i lekarza.** Mini-gry: opatrunek, dopasowanie zdjęcia rentgenowskiego, szybka decyzja „kogo najpierw”. Szczeble od ratownika do ordynatora.
  - **Straż pożarna.** Pożary budynków w miastach, remiza jako baza, szczeble.
  - **Pomoc drogowa.** Praca na lawecie.
  - **Kondycja.** Jedna cecha od 1 do 10: rośnie od siłowni, pływalni i lodowiska, daje dłuższy sprint. Nigdy nie spada.
  - **Zasługi.** Wspólna skala dla wszystkich służb i medale na ścianie w domu.
- Po co: służby to trzy nowe kariery z jasną drabiną i poczuciem, że gracz komuś pomaga. Szpital zamienia porażkę w scenę, a ubezpieczenie daje sensowny wydatek.
- Jak sprawdzić: po utracie zdrowia gracz budzi się w szpitalu, a rachunek z ubezpieczeniem jest niższy. Karetka dojeżdża w 30 sekund w każdym mieście. Każda mini-gra da się przejść palcem na ekranie 926×428. Pożar budynku nie obniża płynności.

**Aktualizacja 7, część nowa. Oferty dnia, rangi zawodów, firmy (5 godz.)**
- Co: tablica ofert w telefonie i przy biurowcu, codziennie trzy zawody z premią. Każdy z 26 zawodów dostaje nazwane rangi i jedną korzyść na randze 5 i 10 (taksówkarz: darmowe taksówki, kurier: skuter służbowy pod domem). Biznesy przestają być skarbonką: mają poziomy, kierownika i drobne kłopoty do rozwiązania z telefonu. Raz w tygodniu podsumowanie: ile zarobiłeś i na czym.
- Po co: dziś zawód po 18 zmianach się kończy. Rangi i korzyści dają powód, żeby zostać w jednym zawodzie albo spróbować wszystkich.
- Jak sprawdzić: dwa telefony tego samego dnia mają te same oferty. Ranga 5 w taksówce daje darmowy przejazd. Biznes bez opieki zarabia mniej, ale nigdy nie traci.

**Aktualizacja 8, część nowa. Rozkład dnia mieszkańców (3 godz.)**
- Co: rano na ulicach są uczniowie i ludzie jadący do pracy, wieczorem pełne jest kino i klub, w nocy miasto pustoszeje. Mieszkańcy reagują na gracza: znają go z imienia przy wysokim szacunku, uciekają przed piratem drogowym, świadek dzwoni na policję.
- Po co: miasto, które żyje swoim rytmem, chce się oglądać. Reakcje ludzi pokazują, że szacunek coś znaczy.
- Jak sprawdzić: o 8:00 i o 22:00 w grze na tej samej ulicy jest wyraźnie inny ruch. Liczba ludzi na ekranie nie rośnie ponad dzisiejszą, więc płynność zostaje.

**Aktualizacja 9. Auta i garaż (10 godz.)**
- Co: auta specjalne (z kroku 4), komis z ofertą dnia, uszkodzenia, które czuć w prowadzeniu, i naprawa w warsztacie, liga wyścigów z tabelą i rywalami, prawo jazdy z egzaminem na kolejne kategorie, album aut, naklejki i felgi, wyzwania kierowcy na mapie (skoki, strefy driftu, fotoradary na rekord).
- Po co: auta to serce takiej gry. Komis zmienia się codziennie, liga co tydzień, album chce się zapełnić.
- Jak sprawdzić: oferta komisu zmienia się o północy. Po sezonie ligi tabela zeruje się i daje nagrodę. Auto po stłuczce ściąga na bok, a po naprawie jedzie prosto.

**Aktualizacja 10. Pieniądze i majątek (8 godz.)**
- Co: lokaty i historia konta, kredyt na dom ze spłatą w ratach, mieszkania na wynajem, nowe biznesy w czterech miastach, targ (kup taniej w jednym mieście, sprzedaj drożej w innym, ceny dnia), ranking najbogatszych w mieście z postaciami z gry.
- Po co: pieniądze muszą mieć na co iść także po kupieniu willi. Ranking daje kogoś do prześcignięcia.
- Jak sprawdzić: rata kredytu schodzi raz na dobę gry i nigdy nie zabiera domu. Handel między dwoma miastami daje zysk, ale mniejszy niż praca na tym samym poziomie. Gracz widzi swoje miejsce w rankingu.

**Aktualizacja 11. Ferajna i nowa historia (15 godz.)**
- Co: własna ekipa. Gracz przyjmuje do niej postacie z umiejętnościami (kierowca, mechanik, ratownik), ma klub jako bazę, wysyła ludzi na zlecenia i buduje wpływy w każdym z pięciu miast. Jest ekipa rywali, z którą mierzy się w wyścigach i meczach. Do tego nowa historia w 5 rozdziałach po 3 misje. Każdy rozdział używa innego nowego systemu: rodziny, szpitala, policji, biura, ekipy.
- Po co: gra nazywa się Ferajna, a własnej ferajny w niej nie ma. Nowa historia daje powód wrócić tym, którzy starą już skończyli.
- Jak sprawdzić: ekipa z trzech osób wykonuje zlecenie, gdy gracz robi coś innego, i wynik czeka w telefonie. Wpływy w mieście rosną po zdarzeniach i dają zniżki. Każdy rozdział da się przejść od początku do końca bez wychodzenia z gry.

**Aktualizacja 12, część nowa. Więcej rzeczy we dwoje (4 godz.)**
- Co: trzy misje tylko dla dwóch graczy, prezenty i pożyczanie aut, wspólna impreza w domu, tabela wyników pokoju i pojedynki jeden na jednego.
- Po co: kolega w grze to najsilniejszy powód, żeby wrócić.
- Jak sprawdzić: dwa okna przeglądarki przechodzą razem misję. Pożyczone auto wraca do właściciela po rozłączeniu.

**Aktualizacja 13. Pory roku i święta (10 godz.)**
- Co: pora roku według prawdziwej daty (z wyłącznikiem), wiosna i lato bez śniegu, jesień z liśćmi i deszczem, zajęcia sezonowe (zimą kulig, latem łowienie ryb na molo), sześć świąt w roku z dekoracjami i zadaniem, nagrody sezonowe do albumu.
- Po co: świat, który zmienia się z kalendarzem, daje powód zajrzeć nawet po miesiącu przerwy.
- Ryzyko: gra jest dziś cała zimowa. Jeśli po 2 godzinach lato nie będzie wyglądać dobrze, zostaje zima, a robimy tylko święta i zajęcia.
- Jak sprawdzić: po przestawieniu daty zmienia się pora roku. Płynność latem nie jest gorsza niż zimą.

### 15.5 Tempo

Plan jest na rok, ale robimy go tak szybko, jak się da:

| Ile pracy w tygodniu | Kiedy koniec |
|---|---|
| 3 godziny | około roku |
| 10 godzin | około 15 tygodni |
| 20 godzin | około 8 tygodni |

Po każdej aktualizacji gra jest gotowa do wydania. Aktualizacje 0 i 1 muszą być pierwsze. Kolejność po aktualizacji 4 można zmieniać, ale 8 korzysta z 6, a 11 i 12 z prawie wszystkich wcześniejszych.

### 15.6 Ryzyka

- **Płynność i pamięć.** Każdy nowy system to nowe obiekty. Dlatego każdy etap w `ETAPY.md` ma test płynności i nie przechodzi dalej, jeśli gra zwolniła.
- **Nowe modele 3D.** Plan używa modeli, które już są. Zupełnie nowe auta i postacie wymagają nowych plików i nie są w tych godzinach.
- **Rzeczy z zegara bez serwera.** Zadania dnia, oferty, komis i zdarzenia liczą się z daty w telefonie. Gracz może przestawić zegar. Plan chroni tylko przed podwójną nagrodą, nie przed oszukiwaniem samego siebie.
- **Godziny.** 151 godzin to szacunek. Warto doliczyć 10–15% na poprawki po testach na telefonach.

## 16. Podsumowanie w 5 zdaniach

1. Gra na iPhonie 14 Plus najpewniej zacina się dlatego, że rysuje za duży obraz jak na ten telefon (1920×887), a jej automat jakości zatrzymuje się na 46–55 klatkach, co na ekranie 60 Hz widać jako szarpanie; 14 Pro ma szybszy układ i ekran 120 Hz, więc tego nie widać.
2. Do tego dochodzą krótkie zacięcia przy dosyłaniu dużych obrazów postaci w trakcie jazdy i duże zużycie pamięci; logika gry, zapis i sieć są lekkie i nie są przyczyną.
3. Pierwszy krok (15 godzin) to licznik płynności w grze, równe 60 albo 30 klatek, lżejszy obraz i mniej pamięci, a wszystko trzeba potwierdzić na prawdziwych telefonach, bo moje pomiary są z komputera.
4. Potem gra dostaje to, czego dziś nie ma i co wciąga na długo: cele i poziom szacunku, własny dom, rodzinę i znajomych, zadania dnia, policję w każdym mieście, szpital i służby, karierę, żywe miasto, ligę aut, majątek, własną ferajnę z nową historią i pory roku, bez paska jedzenia.
5. Pełna mapa drogowa to około 151 godzin w 15 aktualizacjach (pierwsza wersja planu miała 70 godzin), każdą aktualizację można wydać osobno, rozpiska na etapy jest w `ETAPY.md`, a w kodzie i na stronie gry nic jeszcze nie zostało zmienione.
