# Etapy pracy

To jest rozpiska planu z `PLAN_ROZBUDOWY.md` (rozdział 15, pełna mapa drogowa) na etapy po 1–2 godziny. Każdy etap ma: co zrobić, test w przeglądarce i kryterium „gotowe”.

> **Obowiązuje krótki plan: `PLAN.md`.** Z tego pliku dalej używamy testu (rozdziały 2 i 6) i dziennika wyników (rozdział 5). Etap E01 jest zrobiony. Etap E05 (mniejszy obraz na start) wypada, bo psuje ostrość.

- **Ile tego jest:** 114 etapów, 15 aktualizacji, około 151 godzin.
- **Tempo:** przy 10 godzinach w tygodniu około 15 tygodni, przy 20 godzinach około 8 tygodni.
- **Kolejność:** aktualizacje 0 i 1 muszą być pierwsze. Od aktualizacji 5 kolejność można zmieniać, ale 8 korzysta z etapów aktualizacji 6, a 11 i 12 z prawie wszystkich wcześniejszych.

## 1. Zasady

1. Etapy idą po kolei. Następny zaczyna się dopiero, gdy poprzedni spełnia „Gotowe”.
2. Jeden etap to jedna zmiana (commit) na gałęzi roboczej. Nic nie trafia na `main` ani na stronę gry bez zgody właściciela. Miejsca, w których gra nadaje się do wydania, są oznaczone **WYDANIE**.
3. Każdy etap kończy się testem z rozdziału 2. Wynik trafia do dziennika (rozdział 5).
4. Gdy etap nie mieści się w 2 godzinach, dzieli się go na dwa. Testu się nie skraca.
5. Paska jedzenia nie ma. Broni nie ma. Nic nie karze gracza za przerwę w graniu.
6. Plan używa modeli 3D, które już są w grze. Nowych plików z modelami nie zakłada.

**Warunki wspólne dla każdego etapu** (niżej ich nie powtarzam):
- konsola przeglądarki bez czerwonych błędów od wejścia do gry do końca testu,
- stary zapis wczytuje się i nic z niego nie znika,
- wszystko da się obsłużyć palcem na ekranie 926×428: przyciski mają co najmniej 44 piksele i nic nie wychodzi poza ekran,
- po zmianie pliku `js/…` zmieniony jest jego znacznik `?v=` w `index.html` (pierwsze 8 znaków sumy MD5 pliku), inaczej telefon trzyma starą wersję,
- nowy plik `js/…` jest dopisany do `index.html`,
- nowe dane gracza trafiają do jednego miejsca w zapisie (`G.save.cel`, etap E15),
- nowe komendy do testów są dopisywane do `FERAJNA` (ten obiekt już jest w `game.js:272`),
- jeśli etap zmienił nazwę czegoś, czego używa kod testu z rozdziału 6, kod testu jest poprawiony w tym samym etapie.

**Uwaga o plikach źródłowych.** Repozytorium zawiera gotową stronę. Narzędzie `narzedzia/zbuduj.py` składa ją z katalogu, którego w repozytorium nie ma. Przed E01 trzeba ustalić, gdzie są pliki źródłowe. Jeśli istnieją, zmiany robi się tam. Jeśli nie, źródłem staje się to repozytorium.

## 2. Test w przeglądarce

### 2.1 Ustawienie (raz)

1. W katalogu gry uruchom `python3 -m http.server 8765`. W Chrome otwórz `http://localhost:8765/` w oknie incognito (czysty zapis i czyste ustawienia).
2. Otwórz narzędzia (F12) i włącz widok telefonu (Ctrl+Shift+M). Z listy urządzeń wybierz „Edit…” i dodaj własne: nazwa „iPhone 14 Plus”, 428 × 926, gęstość pikseli 3, typ „Mobile”. Wybierz je i obróć poziomo, żeby ekran miał 926×428.
3. Odśwież stronę. To ważne: gra sprawdza, czy jest na telefonie, tylko przy wczytaniu (`game.js:4`).
4. Zakładka Performance → koło zębate → CPU: „6× slowdown”. Spowolnienie działa tylko przy otwartych narzędziach.
5. Monitor ustaw na 60 Hz, tak jak ekran 14 Plus. Okno z grą musi być widoczne na wierzchu, bo przeglądarka wstrzymuje ukryte karty.
6. Kliknij „Graj”. Gdy gra się pojawi, wklej w zakładce Console kod z rozdziału 6.

**Test we dwoje:** drugie okno w innym profilu Chrome (albo jedno zwykłe, jedno incognito), oba z profilem 14 Plus, oba widoczne obok siebie. Połączenie idzie przez publiczny serwer, więc potrzebny jest internet.

### 2.2 Komendy

| Skrót | Komenda | Co robi |
|---|---|---|
| **TG** | `await TEST14('G')` | 60 sekund jazdy autem po Garbatce |
| **TZ** | `await TEST14('Z')` | 60 sekund jazdy autem po Kielcach |
| **TM** | `await TEST14('M')` | 60 sekund jazdy autem po Porcie Wilczym |
| **TP** | `await TEST14('G', {auto: false})` | 60 sekund biegu po Garbatce |
| **PEŁNY** | TG, TZ, TM, TP po kolei | około 6 minut |
| **TU** | `await TEST14('tu', {moje: true})` | mierzy 60 sekund tam, gdzie jesteś; grasz sam (wnętrze, pościg, mini-gra) |
| **PAMIĘĆ** | `PAMIEC14()` | ile pamięci zajmują siatki i obrazy |

Test sam przenosi gracza na start trasy, daje mu auto, prowadzi je autopilotem gry przez stałe punkty i wypisuje tabelkę. Na czas testu ustawia jakość „średnia”, stopień 1, i zamraża automat jakości, żeby każdy pomiar był robiony w tych samych warunkach. Po teście przywraca ustawienia gracza.

Dodatki w nawiasie klamrowym:
- `sek: 15` – inny czas pomiaru,
- `moje: true` – zostaw moje ustawienia jakości (zamrożone),
- `automat: true` – zostaw ustawienia i nie zamrażaj automatu (testy E03 i E04),
- `woz: 'sport'` – inne auto niż kompakt,
- `mini: true` – obraz wielkości znaczka; tylko dla testu robionego bez karty graficznej.

### 2.3 Jak czytać wynik

| Wiersz | Co znaczy |
|---|---|
| klatek na sekundę | średnia z całego pomiaru |
| typowa klatka ms | ile trwa zwykła klatka |
| najgorsze 5% ms | ile trwają najdłuższe klatki; to one dają wrażenie szarpania |
| zacięć | klatki ponad 3 razy dłuższe od typowej |
| procesor typowo ms | ile z klatki zajmuje sam kod gry |
| obraz | rozmiar rysowanego obrazu w pikselach |
| stopień, jakość, limit 30 | co wybrał automat jakości |
| metrów | ile przejechał gracz; jeśli 0, test nie ruszył i trzeba go powtórzyć |
| obrazów na karcie | ile obrazów trzyma karta graficzna |

### 2.4 Reguła „bez pogorszenia” (BP)

Wynik trasy porównuje się z **punktem odniesienia** tej samej trasy na tym samym komputerze:
- klatek na sekundę: nie mniej niż odniesienie minus 3,
- procesor typowo: nie więcej niż odniesienie plus 15%,
- zacięć: nie więcej niż odniesienie plus 2.

Punkt odniesienia dla aktualizacji 0 to pomiar z E01, zrobiony przed jakąkolwiek zmianą (PW). Dla wszystkich następnych to wynik z E12. Jest stały, więc gra nie może zwalniać po trochu z etapu na etap.

Gdy wynik jest na granicy, test robi się drugi raz i liczy się średnia.

**TU jak TP** znaczy: wynik TU (we wnętrzu, pieszo) musi spełniać BP względem odniesienia trasy TP. **TU jak TG** to samo względem trasy TG (autem).

### 2.5 Co ten test pokazuje, a czego nie

- Profil „iPhone 14 Plus” w przeglądarce ustawia tylko rozmiar ekranu, gęstość pikseli i dotyk. Karta graficzna zostaje ta z komputera. Test **nie pokaże**, czy karta 14 Plus nadąża z malowaniem pikseli, a to jest główna przyczyna zacięć na tym telefonie (`PLAN_ROZBUDOWY.md`, przyczyny A i B).
- Spowolnienie ×6 dotyczy procesora. To ostrzejszy warunek niż prawdziwy 14 Plus, którego procesor jest zbliżony do laptopa. Dobrze łapie zacięcia i ciężki kod, bo wszystko trwa sześć razy dłużej.
- Dlatego przy ×6 celem nie jest 60 klatek, tylko „nie gorzej niż odniesienie” i „bez zacięć”. Na moim komputerze przy ×6 sam kod gry zajmuje 23–30 ms na klatkę, więc gra nie może tam mieć więcej niż około 40 klatek.
- Płynność na prawdziwych telefonach sprawdzają etapy E12 i E114 oraz ostatni etap każdej aktualizacji, licznikiem wbudowanym w grę (E01, E02).

### 2.6 Liczby z mojego komputera (tylko dla orientacji)

Ten sam test, ten sam profil, bez karty graficznej, obraz wielkości znaczka. Liczy się tu tylko procesor. Klatek na sekundę nie podaję, bo bez karty nic nie znaczą.

| Trasa | Procesor typowo, bez spowolnienia | Procesor typowo, ×6 | Zacięć w 60 s, ×6 |
|---|---|---|---|
| TG, Garbatka autem | 3,8 ms | 26,2 ms | 3 |
| TZ, Kielce autem | 3,5 ms | 24,2 ms | 11 |
| TM, Port Wilczy autem | 4,4 ms | 30,0 ms | 6 |
| TP, Garbatka pieszo | 3,6 ms | 23,3 ms | 6 |

Własny punkt wyjścia trzeba zmierzyć na komputerze, na którym będą robione testy (E01).

## 3. Etapy

### Aktualizacja 0. Płynność (15 godz., E01–E12)

**E01. Punkt wyjścia i licznik na ekranie (1 godz.)**
- Zrób: najpierw, bez żadnej zmiany w kodzie, PEŁNY test i PAMIĘĆ (w Garbatce i w Porcie Wilczym). Zmierz stoperem czas od „Graj” do pojawienia się gry. Na ekranie tytułowym zapisz rozmiar pamięci JS z zakładki Memory (liczba przy adresie strony). Zapisz to jako punkt wyjścia (PW). Potem dodaj przełącznik „Pokaż licznik” w Menu → Jakość obrazu (`game.js:108`). Licznik w rogu pokazuje: klatki na sekundę, najdłuższą klatkę z 5 sekund, liczbę klatek dłuższych niż 25 ms na minutę, stopień jakości i rozmiar obrazu. Odświeża się 2 razy na sekundę.
- Test: PEŁNY z włączonym licznikiem.
- Gotowe: PW zapisany dla 4 tras. Licznik pokazuje klatki na sekundę różne od wyniku testu najwyżej o 2. BP. Po odświeżeniu strony licznik dalej jest włączony.

**E02. Pełny licznik i „Skopiuj wynik” (1 godz.)**
- Zrób: dopisz do licznika: ile przygotowań zostało (`PLN.zost`), ile obrazów jest na karcie, wygładzanie krawędzi (0, 2 albo 4), czy działa limit 30. Przycisk „Skopiuj wynik” wkłada wszystko do schowka. Gdy schowek jest niedostępny (strona otwarta z komputera po Wi-Fi), pokazuje tekst do zaznaczenia. Przycisk „Zeruj”.
- Test: TG, potem „Skopiuj wynik” i wklejenie do notatnika.
- Gotowe: wklejony tekst ma wszystkie pola i te same liczby co licznik. „Obrazów na karcie” zgadza się z wynikiem testu. BP.

**E03. Automat patrzy na najgorsze klatki (1,5 godz.)**
- Zrób: na ekranie tytułowym gra mierzy odświeżanie ekranu (60 albo 120) i pokazuje je w liczniku. Automat jakości (`game.js:116–125`) ocenia 5% najdłuższych klatek z ostatnich 2 sekund zamiast średniej. Klatki dłuższe niż 120 ms przestają być pomijane (`game.js:135`). Pomijana jest tylko przerwa dłuższa niż sekunda, czyli powrót z innej karty.
- Test: bez spowolnienia procesora wklej sztuczne zacięcie: `setInterval(() => { const t = performance.now(); while (performance.now() - t < 30); }, 300)`, potem `await TEST14('G', {automat: true})`. Zrób to raz przed zmianą kodu i raz po. Potem odśwież stronę i zrób TG przy ×6.
- Gotowe: przed zmianą stopień najpewniej zostaje 1, bo średnia wygląda dobrze (zapisz, co wyszło). Po zmianie automat schodzi co najmniej o jeden stopień w 20 sekund. Licznik pokazuje 60 Hz na monitorze 60 Hz. TG: BP.

**E04. Równe 60 albo równe 30 (1,5 godz.)**
- Zrób: nowa reguła w automacie i w `plynnie.js:38`. Gdy na stopniu 4 gra dalej nie trzyma celu, wraca na stopień 2 i włącza równy limit 30 klatek (dziś limit włącza się dopiero na stopniu 8). Z limitem 30 schodzi niżej tylko wtedy, gdy nie trzyma 30. Co 90 sekund, najwyżej 2 razy, próbuje wrócić do 60. Na ekranie 120 Hz cele to 120, 60 albo 30.
- Test: `await TEST14('G', {automat: true, sek: 90})` dwa razy pod rząd, liczy się drugi wynik. Trzy pomiary: procesor ×6, ×4 i bez spowolnienia.
- Gotowe: w każdym pomiarze „klatek na sekundę” to 58–60 albo 29–31, nigdy 32–57. Wyjątek: komputer, który przy danym spowolnieniu nie daje rady 30; wtedy „limit 30” musi być włączony. Bez spowolnienia: 58–60 i stopień 1.

**E05. Lżejszy obraz startowy (1,5 godz.)**
- Zrób: `grafika.js:5`: „średnia” na telefonie celuje w około 1,25 mln pikseli zamiast 1,70 (na ekranie 926×428 to około 1650×760). `gfx.js:175`: wygładzanie krawędzi wyłączone na telefonie przy „średniej”. Prostszy ostatni etap obrazu na telefonie. Stopnie automatu (`EKO.L`) ustawione tak, żeby każdy zmniejszał liczbę pikseli o co najmniej 15%.
- Test: PEŁNY. Dwa zrzuty ekranu z tego samego miejsca (start w Garbatce, bez ruchu): przed zmianą i po.
- Gotowe: wiersz „obraz” daje 1,15–1,35 mln pikseli (szerokość razy wysokość). Licznik: wygładzanie 0. BP. Na zrzutach w zwykłej wielkości nie widać różnicy bez powiększania. Zysk na karcie graficznej potwierdzi dopiero E12 na telefonie.

**E06. Ustawienie „lekka” (1 godz.)**
- Zrób: nowe ustawienie między „szybka” a „średnia”: około 0,9 mln pikseli, proste materiały, mniejsze cienie, z efektów końcowych zostaje tylko kolor. Zapisane ustawienia graczy nie zmieniają znaczenia. Automat, który nie trzyma 30 na „średniej”, przechodzi na „lekką”, a nie od razu na „szybką”.
- Test: wybierz „lekka”, potem `await TEST14('G', {moje: true})` i `await TEST14('M', {moje: true})`. Odśwież stronę.
- Gotowe: „obraz” 0,8–1,0 mln pikseli. „Procesor typowo” nie wyższy niż w PW. Po odświeżeniu dalej „lekka”. Zapis z ustawieniem „średnia” dalej ma „średnią”.

**E07. Obrazy postaci: większa pamięć podręczna (1 godz.)**
- Zrób: `twarz.js:3–13`: telefon trzyma obrazy 12 postaci zamiast 6. Obraz jest kasowany dopiero, gdy brakuje miejsca (najdawniej używany), a nie po 10 sekundach. Ubrania na telefonie mają 1024×1024 (pomniejszone pliki obok dużych).
- Test: TG i TZ po dwa razy, po każdym PAMIĘĆ.
- Gotowe: „zacięć” w TG i TZ najwyżej połowa PW. „Obrazy na karcie MB” nie więcej niż PW plus 40.

**E08. Wysyłanie obrazów tylko z zapasem czasu (1 godz.)**
- Zrób: `HD.step` wysyła obraz na kartę tylko wtedy, gdy poprzednia klatka zmieściła się w 70% swojego czasu, i najwyżej raz na 4 klatki.
- Test: PEŁNY.
- Gotowe: „zacięć” najwyżej 2 na trasę. Jeśli zostaje więcej, w dzienniku jest zapisane, co je powoduje (zakładka Performance pokaże, co trwało). Postać stojąca obok gracza ma ostrą twarz najpóźniej po 2 sekundach.

**E09. Przygotowania do końca przed startem (1,5 godz.)**
- Zrób: pasek „Otwieram miasto” (`plynnie.js:12–16`) czeka, aż gotowe będzie wszystko w promieniu 170 m od gracza, ale najwyżej 8 sekund. Reszta przygotowań (`nowe.js:165`) idzie tylko wtedy, gdy gracz stoi albo ma otwarte menu.
- Test: wklej kod testu na ekranie tytułowym, kliknij „Graj” i od razu po wejściu wpisz `await TEST14('tu', {moje: true, sek: 15})`. Zrób to dla startu w Garbatce i w Porcie Wilczym. Zmierz stoperem czas od „Graj” do gry.
- Gotowe: w pierwszych 15 sekundach „zacięć” 0 albo 1. Licznik pokazuje, że w promieniu 170 m nie zostały żadne przygotowania. Czas od „Graj” do gry nie dłuższy niż w PW plus 5 sekund.

**E10. Tabliczki ulic: mniejszy obraz (1,5 godz.)**
- Zrób: `okolice.js:251`: jeden obraz z tabliczkami (2048×7446, 81 MB) podzielony na miasta. Każda część ma najwyżej 2048×2048 i powstaje, gdy gracz zbliża się do miasta.
- Test: PAMIĘĆ po wejściu do gry w Garbatce, Kielcach i Porcie Wilczym. Przejazd obok tabliczek w czterech miastach. PEŁNY.
- Gotowe: „największy obraz” nie większy niż 2048×2048. „Obrazy na karcie MB” niższe niż w PW o co najmniej 55. Nazwy ulic w Garbatce, Pionkach, Kozienicach i Kielcach są czytelne i takie same jak przed etapem (po 3 tabliczki na zrzutach ekranu). BP.

**E11. Pamięć siatek i śmieci przy budowaniu świata (1,5 godz.)**
- Zrób: najpierw lista miejsc w kodzie, które czytają siatki po starcie gry (zderzenia, celowanie). Tam, gdzie nikt ich nie czyta, kopia w pamięci jest zwalniana po wysłaniu na kartę. Budowanie świata używa ponownie tych samych tablic, zamiast tworzyć nowe.
- Test: PAMIĘĆ w grze i rozmiar pamięci JS z zakładki Memory na ekranie tytułowym. PEŁNY. 10 minut zwykłej gry: wejście do wnętrza, stłuczka, start misji, przejazd przez 3 miasta.
- Gotowe: „siatki w pamięci MB” poniżej 60 (u mnie było 136–141). Pamięć JS na ekranie tytułowym niższa niż w PW. BP.

**E12. Telefony i wydanie (1 godz.)**
- Zrób: sprawdzenie na prawdziwych telefonach. Komputer i telefon w tej samej sieci Wi-Fi, telefon otwiera `http://adres-komputera:8765/`. Na iPhonie 14 Plus i 14 Pro trzy trasy po 2 minuty z licznikiem: bieg po Garbatce, jazda po Porcie Wilczym, jazda po Kielcach. Po każdej „Skopiuj wynik”. Do tego 20 minut gry na 14 Plus.
- Test: PEŁNY przy ×6 i drugi raz bez spowolnienia.
- Gotowe: w przeglądarce BP i „zacięć” najwyżej 2 na trasę. Na 14 Plus: 58–60 klatek na „średniej” w trzech miastach, najwyżej 2 długie klatki na minutę, 20 minut bez przeładowania strony. Jeśli 14 Plus tego nie trzyma, wracamy do E05 i zmniejszamy obraz startowy o kolejne 15%. Wyniki PEŁNEGO testu z tego etapu stają się punktem odniesienia dla wszystkich następnych. **WYDANIE 0.**

### Aktualizacja 1. Pewny zapis, cele i szacunek, naprawy gry wspólnej (13,5 godz., E13–E22)

**E13. Uszkodzony zapis i nieudany zapis (1 godz.)**
- Zrób: `game.js:7`: gdy zapisu nie da się odczytać, gra zachowuje go pod osobną nazwą, niczego nie nadpisuje i pokazuje okno „Zapis jest uszkodzony” z wyborem: przywróć kopię albo zacznij od nowa. `game.js:10`: gdy zapis się nie udał, znaczek zapisu jest czerwony i pojawia się komunikat.
- Test: na ekranie tytułowym wpisz `localStorage.ferajna = '{zepsute'` i odśwież. Potem zapchaj pamięć: `try { for (let i = 0; ; i++) localStorage['x' + i] = 'x'.repeat(1e6); } catch {}`, zarób coś w grze i posprzątaj: `Object.keys(localStorage).filter(k => /^x\d+$/.test(k)).forEach(k => localStorage.removeItem(k))`. Na koniec TG.
- Gotowe: po zepsuciu pojawia się okno, a stary tekst zapisu dalej jest w pamięci przeglądarki. Przy zapchanej pamięci znaczek jest czerwony, po sprzątnięciu wraca do normy. TG: BP.

**E14. Kopie automatyczne i „Przywróć kopię” (1,5 godz.)**
- Zrób: jedna funkcja „jaki dziś dzień” z przesunięciem do testów (`FERAJNA.dzien(+1)`). Dwie kopie robione same: z wczoraj i sprzed tygodnia, bez zdjęcia gracza, bo jest duże. W Menu → Zapisy gry przycisk „Przywróć kopię” z listą: z wczoraj, sprzed tygodnia, sprzed wczytania kodu (`ferajna_przed`, `zapis.js:26`). Każda pozycja ma datę i stan pieniędzy. Raz na tydzień przypomnienie „Zrób kopię postępu”.
- Test: zarób 1000 zł, wpisz `FERAJNA.dzien(+1)`, zarób kolejne 1000 zł, przywróć kopię z wczoraj. TG.
- Gotowe: po przywróceniu pieniądze są takie jak wczoraj. Kopia sprzed wczytania kodu też się przywraca. Żadna kopia nie zawiera zdjęcia. TG: BP.

**E15. Wersja zapisu, druga karta i dwa błędy (1,5 godz.)**
- Zrób: numer wersji zapisu i jedno miejsce na nowe dane (`G.save.cel`). Ochrona przed drugą kartą (`wspolne.js:114`): karta, która widzi nowszy zapis, wczytuje go, zamiast nadpisać. Pole `gw` rozdzielone na rekord lodowiska (`lod.js:19`) i nazwę gwiazdy (`gwiazda.js:110`). Pieniądze od kolegi nie przychodzą drugi raz po ponownym połączeniu (`net.js:28`).
- Test: dwie karty z grą: zarób w pierwszej, przejdź do drugiej i ją zamknij, odśwież pierwszą. Test we dwoje: podziel się pieniędzmi, w jednym oknie ustaw Network → Offline na 10 sekund, potem Online. TG.
- Gotowe: pieniądze zarobione w pierwszej karcie zostają. Kwota od kolegi przychodzi raz. Stary zapis z rekordem lodowiska dalej ma rekord. TG: BP.

**E16. Liczniki i naliczenie wstecz (1,5 godz.)**
- Zrób: nowy plik `js/cele.js` z licznikami w zapisie: kilometry autem i pieszo, zarobek z pracy, zmiany, odwiedzone wnętrza, wygrane wyścigi, czas gry. Liczenie idzie w pamięci, a do zapisu trafia przy zwykłym zapisie gry. Przy pierwszym wczytaniu starego zapisu liczniki są uzupełniane z tego, co już w nim jest (misje, kasety, poziomy zawodów, rekordy).
- Test: TG, potem sprawdź licznik kilometrów. Wczytaj stary zapis z kilkoma ukończonymi misjami.
- Gotowe: licznik kilometrów urósł o „metrów” z wyniku testu (różnica do 10%). Stary zapis od razu ma liczniki większe od zera. Liczniki zostają po odświeżeniu. BP.

**E17. Lista celów i trzy stopnie (1,5 godz.)**
- Zrób: około 45 celów w 6 grupach (Historie, Praca, Kierowca, Miasto, Ekipa, Uciekinier), każdy z progiem brązowym, srebrnym i złotym. Cele to same dane, bez osobnego kodu na każdy. Sprawdzanie tylko przy zmianie licznika, nie co klatkę. Nagroda pieniężna wypłacana raz.
- Test: komendą testową dodaj 20 km i sprawdź brązowego Kierowcę. Odśwież. TG.
- Gotowe: każdy cel ma licznik, który istnieje (komenda testowa wypisuje 0 braków). Nagroda przychodzi dokładnie raz, także po odświeżeniu. Stary zapis dostaje zaległe cele w jednym oknie podsumowania, a nie w dwudziestu napisach. BP.

**E18. Szacunek od 1 do 20 (1,5 godz.)**
- Zrób: punkty szacunku za misje, zmiany w pracy i cele. Biznesy punktów nie dają. 20 poziomów z nazwami od „Nowy w mieście” do „Legenda Ferajny”. Pasek szacunku przy pieniądzach. W notatce do etapu tabela: ile punktów na poziom i po ilu godzinach gry wypada poziom 5, 10 i 20.
- Test: jedna zmiana w dowolnej pracy przy ×6, potem odbiór pieniędzy z biznesu. TM.
- Gotowe: pasek rośnie po zmianie i nie rośnie po odbiorze z biznesu. Pasek nie zasłania pieniędzy ani mapki na 926×428 (zrzut ekranu). Poziom 20 wypada według tabeli między 25 a 40 godziną gry. BP.

**E19. Dziennik celów i „Najbliższy cel” (1,5 godz.)**
- Zrób: ekran Dziennik w telefonie (`komorka.js`) i w menu (`menu.js`): trzy najbliższe cele na górze, niżej grupy z paskami. Pod celem misji linijka „Najbliższy cel: jeszcze 3 km do srebrnego Kierowcy”. Duży napis przy zdobyciu stopnia.
- Test: TU w czasie otwierania i zamykania Dziennika 5 razy.
- Gotowe: „zacięć” najwyżej 1. Trzy najbliższe cele to te z największym postępem. Linijka pod celem misji zmienia się po zdobyciu stopnia. TU jak TP.

**E20. Statystyki i nagrody, których nie da się kupić (1 godz.)**
- Zrób: ekran statystyk (czas gry, kilometry, zarobki, rekordy). Nagrody za cele: kolor neonów, strój, trofeum, tablica rejestracyjna z ksywką. W szafie i w tuningu są oznaczone „za cel”.
- Test: komendą testową zdobądź cel z nagrodą, załóż strój, odśwież. TM.
- Gotowe: nagroda jest w szafie i zostaje po odświeżeniu. Statystyki zgadzają się z licznikami z E16. BP.

**E21. Menu z kolegą i czat z kolejką (1 godz.)**
- Zrób: `game.js:245`: gdy w mieście jest kolega, otwarte menu nie zatrzymuje gry, ale obraz rysuje się 10 razy na sekundę zamiast 60. Czat trzyma kolejkę wiadomości, a nie tylko ostatnią linijkę.
- Test: test we dwoje. W jednym oknie otwórz menu na 30 sekund i patrz na licznik. Wyślij trzy wiadomości jedna po drugiej. TG w oknie bez menu.
- Gotowe: licznik w oknie z menu pokazuje 9–11 klatek. Kolega dalej widzi ruch postaci po zamknięciu menu. Trzy wiadomości dochodzą w dobrej kolejności. BP.

**E22. Ponowne połączenie bez znikania kolegi (1,5 godz.)**
- Zrób: `net.js:33`: po zerwaniu połączenia postać kolegi zostaje na 15 sekund i jest użyta ponownie, gdy kolega wróci. Dziś jest usuwana i budowana od nowa.
- Test: test we dwoje. W pierwszym oknie uruchom TU, w drugim ustaw Network → Offline na 10 sekund, potem Online. Zrób to raz przed zmianą kodu i raz po.
- Gotowe: kolega nie znika i nie pojawia się od nowa. „Zacięć” w TU po zmianie nie więcej niż przed zmianą i najwyżej 1. **WYDANIE 1.**

### Aktualizacja 2. Własny dom (9 godz., E23–E29)

**E23. Lista domów i kupno (1,5 godz.)**
- Zrób: nowy plik `js/domy.js`. Sześć domów z tabeli w `PLAN_ROZBUDOWY.md` (rozdział 5): od pokoju w Garbatce za 20 000 zł do apartamentu za 2 000 000 zł. Każdy ma znacznik na mapie, drzwi i okno kupna z ceną, wymaganym szacunkiem i powodem odmowy.
- Test: `G.pay(30000)`, komendą testową ustaw szacunek 2, kup pokój, odśwież. Spróbuj kupić willę. TG.
- Gotowe: pokój zostaje po odświeżeniu, a pieniądze zeszły raz. Willa odmawia i mówi, ile szacunku brakuje. BP.

**E24. Wnętrza domów (1,5 godz.)**
- Zrób: sześć wnętrz zrobionych tym samym sposobem co obecne 48 (`places.js`): pokój, kawalerka, mieszkanie, dom, willa, apartament.
- Test: TU w każdym wnętrzu, chodząc po nim.
- Gotowe: w każdym wnętrzu TU jak TP. Wyjście stawia gracza przed drzwiami tego samego domu.

**E25. Dom działa: start, podróż, łóżko, szafa (1,5 godz.)**
- Zrób: gracz wybiera, w którym domu zaczyna grę. Szybka podróż do własnego domu z telefonu. Łóżko leczy, a przy najwyżej 2 gwiazdkach gubi policję. Szafa działa jak sklep z ubraniami, ale z rzeczami gracza.
- Test: ustaw start w pokoju i odśwież. Z Portu Wilczego zrób szybką podróż do Garbatki i od razu `await TEST14('tu', {moje: true, sek: 15})`.
- Gotowe: gra zaczyna się w domu. Po szybkiej podróży „zacięć” najwyżej 2 w 15 sekund. Łóżko leczy do pełna.

**E26. Garaż z wyborem auta (1,5 godz.)**
- Zrób: dom ma od 1 do 10 miejsc. Okno wyboru auta z miniaturami (gra już je robi: `KARTY.auto` w `fabula.js`). Wybrane auto stoi przed domem z całym tuningiem.
- Test: trzy auta i dom z dwoma miejscami. TU w czasie otwierania i zamykania okna garażu 5 razy.
- Gotowe: dwa auta są w garażu, trzecie zostaje tam, gdzie było. Wybór zostaje po odświeżeniu. „Zacięć” najwyżej 1.

**E27. Urządzanie (1 godz.)**
- Zrób: 8–10 mebli i ozdób na dom (500–50 000 zł) w stałych miejscach, kupowanych z okna w domu.
- Test: kup wszystko w kawalerce, TU w środku.
- Gotowe: TU jak TP, a „procesor typowo” najwyżej 10% wyższy niż w pustej kawalerce z E24. Meble zostają po odświeżeniu.

**E28. Ulepszenia domu (1 godz.)**
- Zrób: trzy ulepszenia z korzyścią: warsztat w garażu (darmowa naprawa auta raz na dobę gry), biurko (podgląd biznesów i celów bez telefonu), kącik do ćwiczeń (przyda się w E57).
- Test: rozbij auto, napraw je w garażu dwa razy pod rząd. TU w garażu.
- Gotowe: pierwsza naprawa jest darmowa, druga tego samego dnia gry już nie. TU jak TP.

**E29. Skarbonka na cel i półka na trofea (1 godz.)**
- Zrób: gracz wybiera, na co zbiera, i widzi na ekranie „Willa: 412 000 / 900 000 zł”. Trofea z E20 stoją na półce w domu.
- Test: TP z włączoną skarbonką, potem zarób coś w pracy.
- Gotowe: napis zmienia się po zarobku. Po kupieniu celu znika i proponuje następny. BP. **WYDANIE 2.**

### Aktualizacja 3. Rodzina i znajomi (12 godz., E30–E38)

**E30. Domownicy (1,5 godz.)**
- Zrób: nowy plik `js/rodzina.js`. Mama, tata i Iga w domu gracza, babcia w Garbatce. Postacie z modeli ludzi, które już są. Każdy ma trzy miejsca według pory dnia (rano, dzień, wieczór). W nocy śpią i nie są rysowani.
- Test: `FERAJNA.setTime(8)`, potem `(14)` i `(20)`, za każdym razem sprawdź, gdzie kto jest. TU w domu z trzema osobami.
- Gotowe: o trzech porach każdy jest w innym miejscu. TU jak TP. Po wyjściu z domu liczba postaci w grze (`FERAJNA.G.people.length`) wraca do wartości sprzed wejścia.

**E31. Rozmowy i więź (1,5 godz.)**
- Zrób: więź od 1 do 5 dla każdej osoby, trzymana w zapisie. Rozmowa z 3–4 tematami zależnymi od więzi i pory dnia, w oknie rozmowy, które już jest w grze (`nowe.js:104`). Paski więzi w kontaktach w telefonie.
- Test: trzy rozmowy z mamą tego samego dnia gry, odśwież. TU w czasie rozmowy.
- Gotowe: sama rozmowa podnosi więź najwyżej raz na dobę gry. Więź zostaje po odświeżeniu. „Zacięć” najwyżej 1.

**E32. Prośby rodziny (1,5 godz.)**
- Zrób: 12 próśb zrobionych z gotowych mechanik: zawieź Igę do szkoły, zrób zakupy dla babci, pomóż tacie przy aucie, odbierz paczkę i podobne. Jedna albo dwie na dobę gry, przychodzą SMS-em. Nagroda: więź, szacunek i drobne pieniądze. Odmowa nic nie zabiera.
- Test: komendą testową wylosuj prośbę, wykonaj trzy różne. TG w czasie prośby z jazdą.
- Gotowe: po trzech prośbach więź rośnie o stopień. Prośba nie przychodzi w trakcie misji. BP.

**E33. Co daje więź (1 godz.)**
- Zrób: mama (od więzi 2): obiad leczy do pełna raz na dobę gry. Tata (od 3): 20% taniej w warsztacie. Iga (od 3): raz dziennie pokazuje na mapie jedną znajdźkę. Babcia (od 2): kieszonkowe raz na prawdziwy dzień. Więź 5 u wszystkich: zdjęcie rodzinne na ścianie.
- Test: komendą testową ustaw więzi, sprawdź każdą korzyść. `FERAJNA.dzien(+1)` i sprawdź kieszonkowe. TP.
- Gotowe: każda korzyść działa od swojego progu i nie częściej, niż powinna. BP.

**E34. Znajomi: telefon i wspólne wyjścia (1,5 godz.)**
- Zrób: Bolo, Kasia, Nela i Szybki (`bots.js:35`) dostają pasek więzi. W telefonie „Zadzwoń”: przyjedź do mnie, chodźmy na kręgle, na lodowisko, do kina. Poza Portem Wilczym znajomy jedzie tak jak autopilot gracza (`AutoDrv` w `latwe.js`). Od więzi 3 każdy daje jedną korzyść, na przykład darmowy przejazd albo zniżkę na tuning.
- Test: zadzwoń po znajomego w Garbatce i w Kielcach, zmierz czas stoperem. TU na kręglach ze znajomym.
- Gotowe: znajomy przyjeżdża w minutę w obu miastach. TU jak TP. Więź rośnie po wspólnym wyjściu, najwyżej raz na dobę gry na osobę.

**E35. Pies w domu (1 godz.)**
- Zrób: pies adoptowany w schronisku (adopcja już jest, `gwiazda.js:76`) mieszka w domu, wita gracza i chodzi z nim na spacer. Raz dziennie wywęszy coś w okolicy domu.
- Test: TU w domu z trzema osobami i psem. Spacer wokół domu.
- Gotowe: TU jak TP. Pies nie blokuje drzwi ani przejść. Gracz bez psa nie widzi nic nowego.

**E36. Urodziny i niedzielny obiad (1 godz.)**
- Zrób: urodziny domowników według prawdziwej daty. Prezent ze sklepu daje dużo więzi. W niedzielę obiad: wszyscy przy stole i krótka scena.
- Test: `FERAJNA.dzien()` ustawione na niedzielę, potem na urodziny mamy. TU w czasie obiadu.
- Gotowe: obiad jest tylko w niedzielę i raz. Prezent liczy się tylko w dniu urodzin. TU jak TP.

**E37. Odwiedziny i przeprowadzka (1,5 godz.)**
- Zrób: gdy gracz ma własny dom, rodzina przychodzi w gości. Od mieszkania w Kielcach można zaprosić domowników na stałe. Babcia zostaje w Garbatce.
- Test: komendą testową kup willę i zaproś rodzinę. TU w willi z czterema osobami i psem.
- Gotowe: TU jak TP. Wybór zostaje po odświeżeniu. Domownicy mają swoje miejsca także w nowym domu.

**E38. Historia rodzinna w trzech misjach (1,5 godz.)**
- Zrób: trzy misje w obecnym systemie historii (`missions.js`), na przykład „Stary samochód taty”, „Tajemnica babci”, „Urodziny Igi”. Wymagają więzi 2, 3 i 4.
- Test: przejście trzech misji przy ×6. TG w czasie jazdy w misji.
- Gotowe: każdą misję da się przejść od początku do końca, a po porażce powtórzyć. Misje liczą się w Dzienniku celów. BP. **WYDANIE 3.**

### Aktualizacja 4. Codzienne zadania (5 godz., E39–E42)

**E39. Trzy zadania dnia (1,5 godz.)**
- Zrób: nowy plik `js/dzienne.js`. Trzy zadania losowane z daty, z puli około 30, liczone licznikami z E16 i prośbami z E32. Ekran w telefonie i jedna linijka na ekranie gry.
- Test: `FERAJNA.dzien(+1)` i sprawdź nowe zadania. Dwa okna tego samego dnia. Zrób pół zadania i odśwież. TG.
- Gotowe: następnego dnia są inne zadania. Dwa okna mają te same trzy. Postęp zostaje po odświeżeniu. BP.

**E40. Nagrody, skrzynka i paczka dnia (1 godz.)**
- Zrób: nagroda zależna od poziomu szacunku. Za komplet trzech zadań skrzynka z losową rzeczą. „Paczka dnia”: 30 miejsc na zmianę, jedno na dzień, ze znacznikiem na mapie. Pies z E35 pomaga ją znaleźć.
- Test: komendą testową zalicz trzy zadania. Znajdź paczkę. TU przy paczce.
- Gotowe: skrzynka przychodzi raz dziennie. Paczka jest tego dnia w tym samym miejscu w obu oknach. TU jak TP.

**E41. Seria dni i kalendarz (1,5 godz.)**
- Zrób: kalendarz 7 dni, siódmego dnia duża nagroda. Jeden opuszczony dzień w tygodniu nie zrywa serii. Cofnięcie daty nie daje nagrody drugi raz. Po przerwie „Witaj z powrotem” i mały prezent. Żadnej kary.
- Test: siedem razy `FERAJNA.dzien(+1)` z jednym zadaniem dziennie. Potem `FERAJNA.dzien(-1)`. Potem przerwa dwóch dni.
- Gotowe: siódmego dnia jest duża nagroda. Cofnięcie daty nic nie daje. Jeden dzień przerwy zostawia serię, dwa ją zerują bez żadnego przykrego napisu. TP: BP.

**E42. Zadanie tygodnia i te same zadania u kolegi (1 godz.)**
- Zrób: jedno większe zadanie na tydzień, na przykład „Zarób 20 000 zł w pracy”. W grze wspólnej widać, że kolega ma te same zadania i jak mu idzie.
- Test: test we dwoje: oba okna robią to samo zadanie. TG.
- Gotowe: zadanie tygodnia zmienia się w poniedziałek. Kolega widzi postęp drugiego gracza. BP. **WYDANIE 4.**

### Aktualizacja 5. Policja i prawo (11 godz., E43–E50)

**E43. Radiowóz poza Portem Wilczym (1,5 godz.)**
- Zrób: dziś radiowozy pojawiają się tylko na siatce ulic Portu (`ai.js:7–8`, `ai.js:51`). Poza Portem radiowóz pojawia się na drodze 80–120 m od gracza, poza widokiem, i jedzie po mapie dróg tak jak autopilot (`AutoDrv`, `NAV` w `latwe.js`). Szukanie drogi jest krojone na kawałki, żeby nie zatrzymywało klatki.
- Test: w Garbatce, Pionkach, Kozienicach i Kielcach wpisz `LAW.stars = 2` i zmierz czas do przyjazdu radiowozu, po 3 próby. TU w czasie pościgu w Garbatce, jadąc samemu.
- Gotowe: w każdym mieście radiowóz jest przy graczu w 10–15 sekund w co najmniej 2 próbach z 3. Przez minutę pościgu nie przejeżdża przez budynki. TU jak TG.

**E44. Jedna i dwie gwiazdki, mandat, taryfa (1,5 godz.)**
- Zrób: przy jednej gwiazdce jedzie jeden radiowóz, a zatrzymanie się kończy sprawę mandatem. Przy dwóch jadą dwa. Mandat według taryfy za gwiazdki zamiast 12% gotówki. Okno mandatu pokazuje, za co.
- Test: `LAW.stars = 1`, zatrzymaj auto. Potem `LAW.stars = 2` i uciekaj minutę z włączonym TU.
- Gotowe: przy jednej gwiazdce po zatrzymaniu jest mandat z taryfy i gwiazdka znika. Przy dwóch gonią dwa radiowozy. TU jak TG.

**E45. Blokada, kolczatka, zamknięte wyjazdy (1,5 godz.)**
- Zrób: 3 gwiazdki: blokada z dwóch aut na drodze 150–250 m przed graczem. 4 gwiazdki: szybsze radiowozy i kolczatka, po której auto zwalnia i gorzej skręca. 5 gwiazdek: wyjazdy z miasta zamknięte na minutę.
- Test: `LAW.stars = 3`, potem 4 i 5 na głównej drodze w Garbatce i w Kielcach. TU przy 5 gwiazdkach.
- Gotowe: blokada stoi na drodze gracza, nie w budynku i nie na chodniku. Kolczatkę da się ominąć. Przy 5 radiowozach TU jak TG.

**E46. Nowe powody pościgu (1 godz.)**
- Zrób: fotoradar w stałych miejscach, czerwone światło przy radiowozie, stłuczka i ucieczka, jazda po chodniku przy ludziach. Każdy powód daje jedną gwiazdkę, nie częściej niż raz na 10 sekund. W misjach, które wyłączają policję, nic się nie zmienia.
- Test: wywołaj każdy z czterech powodów. Uruchom misję z wyłączoną policją i przejedź pod fotoradarem. TM.
- Gotowe: każdy powód daje dokładnie jedną gwiazdkę i napis, za co. W misji fotoradar milczy. BP.

**E47. Nagroda za ucieczkę i parking policyjny (1 godz.)**
- Zrób: za ucieczkę pieniądze i szacunek za każdą gwiazdkę, rekord najdłuższego pościgu, liczniki do celów z grupy Uciekinier. Po złapaniu auto trafia na parking policyjny i trzeba je wykupić.
- Test: ucieknij z 2 gwiazdkami, daj się złapać z 3. TG.
- Gotowe: nagroda przychodzi raz i jest w Dzienniku. Auto stoi na parkingu i wraca po wykupieniu, także po odświeżeniu strony. BP.

**E48. Kryjówki, tryb „Pościg”, gwiazdki kolegi (1,5 godz.)**
- Zrób: własny garaż i dom gubią pościg. Tryb „Pościg” w Rozrywkach: start z 3 gwiazdkami, cel to wytrzymać 3 minuty. W grze wspólnej gwiazdki kolegi widać nad jego głową (liczba jest już wysyłana w `net.js:72`, tylko nikt jej nie czyta).
- Test: wjedź do garażu z 2 gwiazdkami. Zagraj „Pościg” z włączonym TU. Test we dwoje: jedno okno ma gwiazdki.
- Gotowe: garaż zeruje gwiazdki. „Pościg” kończy się po 3 minutach nagrodą. Drugie okno widzi gwiazdki pierwszego. TU jak TG.

**E49. Komisariat, areszt i kartoteka (1,5 godz.)**
- Zrób: złapany z 3 gwiazdkami albo więcej gracz trafia na komisariat (miejsce już jest). Wybór: kaucja, prace społeczne (krótka mini-gra) albo odsiadka przez minutę. Kartoteka podnosi mandaty o 10% za wpis i czyści się po trzech prawdziwych dniach bez gwiazdek.
- Test: daj się złapać z 3 gwiazdkami, wybierz po kolei każdą z trzech dróg. `FERAJNA.dzien(+3)`. TU w areszcie.
- Gotowe: każda droga wypuszcza gracza przed komisariatem. Po trzech dniach kartoteka jest pusta. TU jak TP.

**E50. Służba w policji (1,5 godz.)**
- Zrób: praca w patrolu dostaje pościg za piratem drogowym: ten sam system co w E43–E45, tylko gracz goni. Zatrzymanie przez zajechanie drogi. Szczeble od posterunkowego do komisarza.
- Test: trzy zmiany w patrolu przy ×6, w Porcie i w Kielcach, z włączonym TU.
- Gotowe: pirat ucieka po drogach i da się go zatrzymać w 2 minuty. Szczebel rośnie po trzeciej zmianie. TU jak TG. **WYDANIE 5.**

### Aktualizacja 6. Szpital i służby (10 godz., E51–E58)

**E51. Pobyt w szpitalu i ubezpieczenie (1,5 godz.)**
- Zrób: dziś po utracie zdrowia gracz pojawia się z napisem „Wylądowałeś w szpitalu” i traci 10% gotówki (`game.js:267`, `game.js:99`). Po zmianie budzi się w sali szpitala i dostaje rachunek z tabeli, nigdy wyższy niż dziś. W recepcji można kupić ubezpieczenie na 7 prawdziwych dni: rachunek niższy o 50, 75 albo 100%.
- Test: komendą testową `FERAJNA.padnij()` strać zdrowie bez ubezpieczenia i z ubezpieczeniem. TU w sali szpitalnej.
- Gotowe: gracz budzi się w szpitalu, a rachunek z ubezpieczeniem jest niższy. Pieniądze na koncie w banku są nietknięte, tak jak dziś. TU jak TP.

**E52. Numer 112 w telefonie (1 godz.)**
- Zrób: aplikacja „112”: karetka przyjeżdża i leczy na miejscu za opłatą, laweta zabiera rozbite auto do warsztatu, zgłoszenie złodzieja daje drobną nagrodę. Pojazdy służb jadą tak jak radiowóz z E43.
- Test: wezwij karetkę w Garbatce i w Kielcach, zmierz czas. Wezwij lawetę do rozbitego auta. TU w czasie dojazdu karetki.
- Gotowe: karetka dojeżdża w 30 sekund. Auto po lawecie stoi przy warsztacie. TU jak TG.

**E53. Ratownik: trzy mini-gry (1,5 godz.)**
- Zrób: obecna praca ratownika (`kielce.js`) dostaje na miejscu wezwania jedną z trzech mini-gier: opatrunek (dobra kolejność), „kogo najpierw” (wybór z trzech poszkodowanych), nosze (przeciągnij do karetki).
- Test: trzy zmiany ratownika przy ×6, TU w czasie każdej mini-gry.
- Gotowe: każdą mini-grę da się przejść palcem w mniej niż minutę. W trzech zmianach trafiają się co najmniej dwie różne. „Zacięć” najwyżej 1.

**E54. Lekarz i szczeble (1,5 godz.)**
- Zrób: praca na oddziale w szpitalu: dopasuj zdjęcie rentgenowskie, wybierz receptę z trzech, obchód z rozmowami. Szczeble: ratownik, starszy ratownik, lekarz, ordynator. Awans za liczbę zmian i ocenę.
- Test: dwie zmiany na oddziale, TU w czasie zmiany. Komendą testową dodaj zmiany do awansu.
- Gotowe: awans przychodzi po ustalonej liczbie zmian i zostaje po odświeżeniu. Ocena zmiany zależy od błędów. TU jak TP.

**E55. Straż pożarna (1,5 godz.)**
- Zrób: pożary budynków w miastach (ogień z efektów, które już są), remiza w Garbatce jako baza, szczeble strażaka. Ogień po ugaszeniu znika z pamięci.
- Test: komendą testową wywołaj pożar w Garbatce i w Kielcach. TU przy płonącym budynku, potem PAMIĘĆ przed pożarem i po ugaszeniu.
- Gotowe: TU jak TG. „Obrazów na karcie” po ugaszeniu wraca do wartości sprzed pożaru (różnica do 3). Pożar da się ugasić w 3 minuty.

**E56. Pomoc drogowa (1 godz.)**
- Zrób: praca na lawecie: odholuj trzy auta do warsztatu. Ta sama laweta przyjeżdża po wezwaniu z E52.
- Test: jedna zmiana przy ×6 z włączonym TU.
- Gotowe: holowane auto jedzie za lawetą i nie przenika przez inne auta. Zmiana trwa 3–5 minut. TU jak TG.

**E57. Kondycja (1 godz.)**
- Zrób: jedna cecha od 1 do 10. Rośnie od siłowni, pływalni, lodowiska i kącika do ćwiczeń w domu. Każdy stopień wydłuża sprint o 5%. Nigdy nie spada.
- Test: TP przy kondycji 1 i przy kondycji 10 (komenda testowa).
- Gotowe: „metrów” w TP przy kondycji 10 jest wyraźnie więcej niż przy 1. Kondycja zostaje po odświeżeniu. BP.

**E58. Zasługi, medale i odwiedziny (1 godz.)**
- Zrób: wspólna skala zasług dla policji, pogotowia, straży i pomocy drogowej. Medale wiszą na ścianie w domu. Gdy gracz leży w szpitalu, przychodzi osoba z więzią co najmniej 4.
- Test: komendą testową dodaj zasługi do pierwszego medalu. `FERAJNA.padnij()` przy więzi 4 z mamą. TU w domu przy ścianie z medalami.
- Gotowe: medal jest na ścianie po odświeżeniu. Mama stoi przy łóżku w szpitalu. TU jak TP. **WYDANIE 6.**

### Aktualizacja 7. Praca i kariera (12 godz., E59–E67)

**E59. Biurowiec w Kielcach (1,5 godz.)**
- Zrób: nowy plik `js/biuro.js`. Budynek firmy „Zaręba Development” na wolnej działce w Kielcach i wnętrze: recepcja, sala z biurkami, gabinet, sala narad, dach.
- Test: TZ (ulica z nowym budynkiem). TU we wnętrzu, chodząc po wszystkich pomieszczeniach.
- Gotowe: TZ: BP. TU jak TP. Budynek nie stoi na drodze ani na innym budynku.

**E60. Zmiana w biurze: szkielet i dwa zadania (1,5 godz.)**
- Zrób: zmiana składa się z czterech krótkich zadań losowanych z puli. Na początek dwa: posegreguj dokumenty (dopasuj pary) i zanieś teczkę na inne piętro. Na koniec ocena w gwiazdkach.
- Test: trzy zmiany przy ×6 z włączonym TU.
- Gotowe: zmiana trwa 3–5 minut. Ocena zależy od błędów i czasu. „Zacięć” najwyżej 1.

**E61. Trzy kolejne zadania biurowe (1,5 godz.)**
- Zrób: odbierz telefon od klienta (wybór odpowiedzi), zawieź umowę autem na czas, poprowadź prezentację (gra w rytm, ten mechanizm już jest).
- Test: pięć zmian pod rząd. TG albo TZ w czasie zadania z umową.
- Gotowe: pięć zmian ma różne zestawy zadań. Zadanie z autem kończy się przy biurowcu. BP.

**E62. Szczeble, pensja i awans (1,5 godz.)**
- Zrób: sześć szczebli od stażysty do wspólnika. Pensja od 400 do 6 000 zł za zmianę. Pierwsza zmiana danego prawdziwego dnia płaci podwójnie. Awans zależy od liczby zmian, ocen i szacunku.
- Test: nowy zapis: trzy zmiany, jedna z włączonym TU. `FERAJNA.dzien(+1)` i jeszcze dwie zmiany.
- Gotowe: po trzech zmianach jest awans na asystenta. Pierwsza zmiana dnia płaci podwójnie, druga nie. Awans zostaje po odświeżeniu. TU jak TP.

**E63. Co daje szczebel (1 godz.)**
- Zrób: własne biurko do ozdobienia, miejsce parkingowe, auto służbowe, klucz na dach, od dyrektora własny gabinet.
- Test: komendą testową ustaw kolejne szczeble i sprawdź każdą korzyść. TU w gabinecie.
- Gotowe: każda korzyść pojawia się na swoim szczeblu. Auto służbowe stoi na parkingu firmy. TU jak TP.

**E64. Tablica ofert pracy (1 godz.)**
- Zrób: codziennie trzy zawody z premią 50%, losowane z daty. Tablica jest w telefonie i przy wejściu do biurowca.
- Test: dwa okna tego samego dnia. `FERAJNA.dzien(+1)`. Jedna zmiana w zawodzie z premią.
- Gotowe: oba okna mają te same oferty, następnego dnia inne. Premia jest doliczona raz. TP: BP.

**E65. Rangi 26 zawodów (1,5 godz.)**
- Zrób: poziomy zawodów (`places.js:192`) dostają nazwy. Na poziomie 5 i 10 każdy zawód daje jedną korzyść, na przykład taksówkarz ma darmowe taksówki, a kurier skuter służbowy pod domem. Lista 52 korzyści to same dane.
- Test: komendą testową ustaw poziom 5 i 10 w trzech zawodach i sprawdź korzyści. TG.
- Gotowe: każdy z 26 zawodów ma nazwy poziomów i dwie korzyści (komenda testowa wypisuje 0 braków). Korzyści zostają po odświeżeniu. BP.

**E66. Biznesy, którymi trzeba się zająć (1,5 godz.)**
- Zrób: pięć biznesów z telefonu (`komorka.js:81`) dostaje poziomy ulepszeń i kierownika. Raz na jakiś czas przychodzi drobny kłopot do rozwiązania z telefonu. Biznes bez opieki zarabia połowę, ale nigdy nie traci.
- Test: komendą testową przesuń czas o godzinę bez opieki i z opieką. TP z otwartym ekranem biznesów.
- Gotowe: biznes z opieką zarabia dwa razy więcej niż bez. Nikt nie traci tego, co już kupił. BP.

**E67. Podsumowanie tygodnia (1 godz.)**
- Zrób: raz w tygodniu okno: ile zarobiłeś, na czym, ile zmian, jaki awans. Porównanie z poprzednim tygodniem.
- Test: `FERAJNA.dzien(+7)` po kilku zmianach. TP.
- Gotowe: liczby w oknie zgadzają się z licznikami z E16. Okno pokazuje się raz. BP. **WYDANIE 7.**

### Aktualizacja 8. Żywe miasto (10 godz., E68–E74)

**E68. Silnik zdarzeń (1,5 godz.)**
- Zrób: nowy plik `js/zdarzenia.js`. Co 6–10 minut w mieście gracza startuje zdarzenie. Rodzaj i miejsce wynikają z zegara, więc dwóch graczy widzi to samo. SMS, znacznik na mapie, zegar 4 minuty. Zdarzenie nie startuje w trakcie misji i można je zignorować. Na początek jedno próbne: wyprzedaż w sklepie.
- Test: komendą testową wywołaj zdarzenie. Dwa okna w tym samym mieście. Uruchom misję i poczekaj. TG.
- Gotowe: oba okna mają to samo zdarzenie w tym samym miejscu. W misji nic nie startuje. BP.

**E69. Zdarzenia: pożar, wypadek, złodziej (1,5 godz.)**
- Zrób: pożar (z E55), wypadek z karetką (z E53), złodziej uciekający furgonetką (z zabawy „złodziej”).
- Test: każde zdarzenie wywołane komendą i zaliczone. TU w czasie pożaru.
- Gotowe: każde da się zaliczyć w 4 minuty. Po końcu wszystko znika ze świata. TU jak TG.

**E70. Zdarzenia: pies, światła, wyścig, wyprzedaż (1,5 godz.)**
- Zrób: zgubiony pies, awaria świateł z korkiem, uliczny wyścig, wyprzedaż 30% na 5 minut.
- Test: każde zdarzenie wywołane komendą i zaliczone. TU w korku przy awarii świateł.
- Gotowe: każde da się zaliczyć. W korku jest nie więcej aut niż w zwykłym ruchu. TU jak TG.

**E71. Zdarzenia: koncert, śnieżyca, konwój i nagrody (1,5 godz.)**
- Zrób: koncert na rynku, śnieżyca z podwójną stawką dla kierowców, konwój do eskorty. Nagrody: pieniądze, szacunek, liczniki do celów i zadań dnia.
- Test: każde zdarzenie wywołane komendą. TU na koncercie i w śnieżycy.
- Gotowe: nagroda przychodzi raz. Zdarzenia liczą się w Dzienniku i w zadaniach dnia. TU jak TP na koncercie, TU jak TG w śnieżycy.

**E72. Zdarzenia z kalendarza (1 godz.)**
- Zrób: w sobotę targ na rynku, w niedzielę mecz. Kulig zostaje do aktualizacji 13.
- Test: `FERAJNA.dzien()` na sobotę i niedzielę. 30 minut zwykłej gry z licznikiem zdarzeń. TU na targu.
- Gotowe: w 30 minut są 3–5 zdarzeń i nie ma dwóch takich samych pod rząd. Targ jest tylko w sobotę. TU jak TP.

**E73. Rozkład dnia mieszkańców (1,5 godz.)**
- Zrób: rodzaj i liczba przechodniów zależą od godziny w grze: rano uczniowie i ludzie do pracy, wieczorem ruch przy kinie i klubie, w nocy pusto. Liczba ludzi na ekranie nie przekracza dzisiejszej.
- Test: `FERAJNA.setTime(8)` i TP, potem `FERAJNA.setTime(22)` i TP.
- Gotowe: o 8 i o 22 na tej samej ulicy widać inny ruch (dwa zrzuty ekranu). Oba TP: BP.

**E74. Ludzie reagują na gracza (1,5 godz.)**
- Zrób: przy wysokim szacunku przechodnie witają gracza po ksywce. Uciekają przed autem na chodniku. Świadek stłuczki dzwoni na policję (jedna gwiazdka po 10 sekundach, jeśli gracz nie odjedzie).
- Test: komendą testową ustaw szacunek 1 i 15 i przejdź tą samą ulicą. TM.
- Gotowe: reakcje różnią się między szacunkiem 1 i 15. Przechodnie nie wbiegają pod auto. BP. **WYDANIE 8.**

### Aktualizacja 9. Auta i garaż (10 godz., E75–E82)

**E75. Auta specjalne (1 godz.)**
- Zrób: pięć wersji specjalnych z obecnych modeli (`actors.js:7`): inny lakier, osiągi, światła. Ceny 40 000–600 000 zł, część wymaga szacunku. W salonie pod nagłówkiem „Wyjątkowe”.
- Test: kup jedno komendą testową. `await TEST14('M', {woz: 'nazwa'})`.
- Gotowe: auto zostaje po odświeżeniu. Jest szybsze od zwykłej wersji o ustaloną wartość. BP.

**E76. Komis z ofertą dnia (1,5 godz.)**
- Zrób: komis aut używanych: codziennie cztery auta z losowym stanem, kolorem i ceną, losowane z daty. Można tam też sprzedać własne auto.
- Test: dwa okna tego samego dnia. `FERAJNA.dzien(+1)`. Kup i sprzedaj auto. TU w komisie.
- Gotowe: oba okna mają tę samą ofertę, następnego dnia inną. Kupno i szybka sprzedaż zawsze dają stratę. TU jak TP.

**E77. Uszkodzenia i naprawa (1,5 godz.)**
- Zrób: auto ma już wytrzymałość i dymi, gdy jest mocno rozbite. Dochodzi to, co czuć: poniżej połowy ściąga na bok, poniżej jednej czwartej wolniej przyspiesza. Naprawa w warsztacie według cennika.
- Test: rozbij auto do połowy i przejedź prostą ulicę bez trzymania kierownicy. Napraw i przejedź jeszcze raz. TG.
- Gotowe: rozbite auto zjeżdża z pasa na prostej, naprawione jedzie prosto. Cena naprawy zgadza się z cennikiem. BP.

**E78. Liga wyścigów (1,5 godz.)**
- Zrób: sezon trwa tydzień. Sześciu rywali z imionami, tabela punktów, cztery trasy. Na koniec sezonu nagroda i nowa tabela.
- Test: dwa wyścigi ligowe z włączonym TU. `FERAJNA.dzien(+7)`.
- Gotowe: tabela zmienia się po wyścigu i zeruje po tygodniu z nagrodą. TU jak TG.

**E79. Prawo jazdy i kategorie (1,5 godz.)**
- Zrób: szkoła jazdy z egzaminem między pachołkami. Kolejne kategorie otwierają szybsze auta i prace kierowcy busa oraz lawety. Gracze, którzy już mają auta, dostają wszystko, co mieli.
- Test: zdaj egzamin przy ×6 z włączonym TU. Wczytaj stary zapis z sześcioma autami.
- Gotowe: egzamin trwa do 3 minut i da się go zdać palcem. Stary zapis nie traci żadnego auta ani pracy. TU jak TG.

**E80. Album aut (1 godz.)**
- Zrób: album wszystkich aut, którymi gracz jechał, z miniaturami. Rzadkie auta w ruchu ulicznym do wypatrzenia.
- Test: wsiądź do trzech różnych aut. TU w czasie przewijania albumu.
- Gotowe: album ma trzy wpisy i zostają po odświeżeniu. „Zacięć” najwyżej 1.

**E81. Wygląd auta: naklejki, felgi, neon (1 godz.)**
- Zrób: trzy nowe grupy w tuningu. Naklejki jako gotowe wzory, bez nowych plików z modelami.
- Test: załóż po jednej rzeczy z każdej grupy. TM tym autem.
- Gotowe: wygląd zostaje po odświeżeniu i widzi go kolega w grze wspólnej. BP.

**E82. Wyzwania kierowcy (1 godz.)**
- Zrób: na mapie 12 miejsc: skoki, strefy driftu, fotoradary na rekord prędkości. Każde ma trzy progi i liczy się do celów.
- Test: zalicz po jednym wyzwaniu każdego rodzaju. TG.
- Gotowe: rekord zapisuje się i zostaje po odświeżeniu. Fotoradar na rekord nie daje gwiazdki. BP. **WYDANIE 9.**

### Aktualizacja 10. Pieniądze i majątek (8 godz., E83–E88)

**E83. Lokaty i historia konta (1,5 godz.)**
- Zrób: bank ma już konto z odsetkami i kredyt (`places.js:173`). Dochodzą lokaty na 1, 3 i 7 prawdziwych dni z wyższym procentem oraz historia wpłat i wypłat.
- Test: załóż lokatę, `FERAJNA.dzien(+3)`, odbierz. TU w banku.
- Gotowe: lokata wypłaca się raz i z dobrą kwotą. Cofnięcie daty nic nie daje. TU jak TP.

**E84. Kredyt na dom (1 godz.)**
- Zrób: dom można kupić na raty: wkład własny 30%, reszta schodzi z konta raz na dobę gry. Brak pieniędzy na ratę wstrzymuje tylko korzyści z domu, domu nigdy nie zabiera.
- Test: kup mieszkanie na kredyt, komendą testową przesuń czas o 5 dób gry, raz z pieniędzmi na koncie i raz bez. TP.
- Gotowe: rata schodzi raz na dobę gry. Bez pieniędzy dom zostaje, a okno mówi, co jest wstrzymane. BP.

**E85. Mieszkania na wynajem (1,5 godz.)**
- Zrób: w każdym z pięciu miast jedno albo dwa mieszkania do kupienia i wynajęcia. Czynsz przychodzi raz na prawdziwy dzień. Mieszkanie trzeba czasem odświeżyć (jednorazowa opłata), inaczej czynsz spada o połowę.
- Test: kup mieszkanie, `FERAJNA.dzien(+1)` trzy razy. TG obok budynku z mieszkaniem.
- Gotowe: czynsz przychodzi raz dziennie. Zakup zwraca się nie szybciej niż po 14 dniach. BP.

**E86. Nowe biznesy w miastach (1,5 godz.)**
- Zrób: cztery nowe biznesy poza Portem Wilczym, po jednym na miasto, na zasadach z E66. Każdy wymaga poziomu szacunku.
- Test: kup biznes w Garbatce komendą testową, odbierz zysk. TG.
- Gotowe: biznes jest na mapie i w telefonie. Nie daje szacunku. Bez wymaganego poziomu okno mówi, ile brakuje. BP.

**E87. Targ i handel między miastami (1,5 godz.)**
- Zrób: sześć towarów, które można kupić w jednym mieście i sprzedać w innym. Ceny dnia losowane z daty. Do bagażnika wchodzi ograniczona liczba sztuk.
- Test: kup w Garbatce, sprzedaj w Kielcach. Dwa okna tego samego dnia. TG z pełnym bagażnikiem.
- Gotowe: oba okna mają te same ceny. Jeden kurs daje zysk mniejszy niż jedna zmiana w pracy na tym samym poziomie. BP.

**E88. Ranking najbogatszych (1 godz.)**
- Zrób: tablica w banku i w telefonie: gracz i dziesięć postaci z gry według majątku (gotówka, konto, domy, auta, biznesy). Pierwsze miejsce daje tytuł przy ksywce.
- Test: komendą testową dodaj pieniądze i sprawdź miejsce. TU przy tablicy.
- Gotowe: miejsce zmienia się po zakupie domu. Majątek zgadza się z sumą tego, co gracz ma. TU jak TP. **WYDANIE 10.**

### Aktualizacja 11. Ferajna i nowa historia (15 godz., E89–E98)

**E89. Własna ekipa (1,5 godz.)**
- Zrób: nowy plik `js/ferajna.js`. Gracz przyjmuje do ekipy do sześciu postaci: czwórkę znajomych i osoby poznane w pracy i w historii. Każda ma jedną umiejętność: kierowca, mechanik, ratownik, negocjator. Przyjęcie wymaga więzi albo zasług.
- Test: przyjmij trzy osoby komendą testową, odśwież. TP z ekranem ekipy otwieranym 5 razy.
- Gotowe: skład zostaje po odświeżeniu. Osoba bez wymaganej więzi odmawia i mówi dlaczego. BP.

**E90. Klub jako baza (1,5 godz.)**
- Zrób: lokal do kupienia w Porcie Wilczym: wnętrze, tablica zleceń, miejsce dla członków ekipy. Ulepszenia klubu podnoszą limit ekipy.
- Test: kup klub komendą testową. TU w klubie z sześcioma osobami.
- Gotowe: członkowie ekipy są w klubie, gdy nie są na zleceniu. TU jak TP.

**E91. Zlecenia dla ekipy (1,5 godz.)**
- Zrób: gracz wysyła członków na zlecenia trwające 10–30 minut prawdziwego czasu. Wynik zależy od umiejętności. Czeka w telefonie. Najwyżej trzy zlecenia naraz.
- Test: wyślij dwie osoby, komendą testową przesuń czas o 30 minut. TG w czasie trwania zlecenia.
- Gotowe: wynik czeka w telefonie i wypłaca się raz. Dobrze dobrana umiejętność daje wyraźnie lepszy wynik. BP.

**E92. Wpływy w miastach (1,5 godz.)**
- Zrób: każde z pięciu miast ma pasek wpływów. Rośnie od zdarzeń, pracy, misji i zleceń w tym mieście. Progi dają zniżki w sklepach i powitania mieszkańców (E74).
- Test: zalicz zdarzenie w Garbatce i sprawdź pasek. Komendą testową ustaw próg zniżki. TG.
- Gotowe: pasek rośnie tylko w mieście, w którym coś się stało. Zniżka działa w sklepach tego miasta. BP.

**E93. Ekipa rywali (1,5 godz.)**
- Zrób: druga ekipa z pięcioma postaciami. Raz na kilka dni rzuca wyzwanie: wyścig, mecz, kręgle albo zawody na lodowisku. Wygrana daje wpływy, przegrana nic nie zabiera.
- Test: komendą testową wywołaj wyzwanie każdego rodzaju. TU w czasie meczu.
- Gotowe: każde wyzwanie da się zagrać i wygrać. TU jak TP.

**E94. Nowa historia, rozdział 1: rodzina (1,5 godz.)**
- Zrób: trzy misje wokół domu i domowników z aktualizacji 3. Startują po ukończeniu starej historii albo od szacunku 5.
- Test: przejście rozdziału przy ×6. TG w czasie jazdy w misji.
- Gotowe: rozdział da się przejść bez wychodzenia z gry, a każdą misję powtórzyć po porażce. BP.

**E95. Rozdział 2: szpital (1,5 godz.)**
- Zrób: trzy misje z karetką, oddziałem i numerem 112.
- Test i gotowe: jak w E94, do tego TU w misji we wnętrzu szpitala: TU jak TP.

**E96. Rozdział 3: policja (1,5 godz.)**
- Zrób: trzy misje z pościgiem w obu rolach: raz gracz ucieka, raz goni.
- Test i gotowe: jak w E94, do tego TU w czasie pościgu: TU jak TG.

**E97. Rozdział 4: biuro (1,5 godz.)**
- Zrób: trzy misje w firmie „Zaręba Development”: umowa, której ktoś nie chce podpisać, zaginione dokumenty, narada na dachu.
- Test i gotowe: jak w E94, do tego TU w biurowcu: TU jak TP.

**E98. Rozdział 5: ferajna (1,5 godz.)**
- Zrób: trzy misje z własną ekipą i rywalami. Finał z wyborem zakończenia. Potem napis końcowy i cele za całą nową historię.
- Test i gotowe: jak w E94. Oba zakończenia dają się zobaczyć. Cele są w Dzienniku. **WYDANIE 11.**

### Aktualizacja 12. Gra we dwoje (7,5 godz., E99–E104)

**E99. Wspólny pościg (1,5 godz.)**
- Zrób: radiowozy organizatora pokoju widać u kolegi, tak jak dziś furgonetkę złodzieja (`wspolne.js`). Obaj mogą uciekać razem.
- Test: test we dwoje: `LAW.stars = 3` w oknie organizatora, TU w obu oknach.
- Gotowe: drugie okno widzi te same radiowozy w tych samych miejscach (różnica do 3 metrów). TU jak TG w obu oknach.

**E100. Cele Ekipy i wyrównanie narzędzi (1 godz.)**
- Zrób: cele z grupy Ekipa, na przykład „Zróbcie razem 5 zadań dnia” i „Uciekajcie razem z 4 gwiazdkami”. Plik `narzedzia/pokoj.js` wyrównany z `js/pokoj.js`, żeby budowanie strony nie cofało poprawek.
- Test: test we dwoje: jedno wspólne zadanie dnia. Porównanie obu plików `pokoj.js`. TG.
- Gotowe: licznik Ekipy rośnie u obu graczy. Oba pliki są takie same. BP.

**E101. Trzy misje we dwoje (1,5 godz.)**
- Zrób: misje, których nie da się zrobić samemu: jeden prowadzi, drugi pilotuje z mapą; eskorta z dwóch aut; sztafeta.
- Test: test we dwoje: przejście trzech misji. TU w obu oknach w czasie pierwszej.
- Gotowe: każda misja kończy się u obu graczy tym samym wynikiem. Rozłączenie kolegi kończy misję bez błędu. TU jak TG.

**E102. Prezenty i pożyczanie aut (1 godz.)**
- Zrób: gracz może dać koledze rzecz z nagród albo pożyczyć auto na czas wspólnej gry. Pożyczone auto wraca do właściciela po rozłączeniu.
- Test: test we dwoje: pożycz auto i zrób nim `await TEST14('tu', {moje: true})`, jadąc samemu. Rozłącz pożyczającego. Daj prezent i rozłącz obu.
- Gotowe: auto jest z powrotem u właściciela. Prezent jest u kolegi i nie ma go u dającego. Nic się nie podwaja. TU jak TG.

**E103. Wspólny dom i impreza (1 godz.)**
- Zrób: kolega wchodzi do domu gracza. Właściciel może zrobić imprezę: muzyka, taniec, wspólne zdjęcie do albumu.
- Test: test we dwoje w największym domu, TU w obu oknach.
- Gotowe: obaj widzą te same meble i siebie nawzajem. TU jak TP w obu oknach.

**E104. Tabela wyników pokoju i pojedynki (1,5 godz.)**
- Zrób: tabela w pokoju: kto dziś zarobił najwięcej, kto ma najdłuższy pościg, kto wygrał najwięcej wyścigów. Pojedynek jeden na jednego: wyścig, kręgle albo drift, ze stawką albo bez.
- Test: test we dwoje: pojedynek każdego rodzaju. TU w czasie wyścigu.
- Gotowe: wynik pojedynku jest taki sam w obu oknach. Stawka przechodzi raz. TU jak TG. **WYDANIE 12.**

### Aktualizacja 13. Pory roku i święta (10 godz., E105–E111)

**E105. Kalendarz pór roku (1 godz.)**
- Zrób: pora roku według prawdziwej daty, z wyłącznikiem w menu „zawsze zima”. Na razie zmienia tylko napis i to, co czytają następne etapy.
- Test: `FERAJNA.dzien()` na datę z każdej pory roku. TG.
- Gotowe: gra zna porę roku i pamięta wyłącznik po odświeżeniu. BP.

**E106. Wiosna i lato: świat bez śniegu (2 godz.)**
- Zrób: materiały ziemi, dachów i drzew w wersji bez śniegu, przełączane przy wczytaniu gry, nie w trakcie. To etap z ryzykiem: gra jest dziś cała zimowa. Jeśli po 2 godzinach lato nie wygląda dobrze, zostaje zima, a aktualizacja robi tylko E108–E111.
- Test: PEŁNY latem i PAMIĘĆ. Zrzuty ekranu z pięciu miast.
- Gotowe: latem BP na wszystkich trasach. „Obrazy na karcie MB” nie więcej niż zimą plus 20. Na zrzutach nie ma białych plam ani śniegu na dachach.

**E107. Jesień: liście i deszcz (1,5 godz.)**
- Zrób: kolory drzew, liście na ziemi i deszcz zrobiony tym samym sposobem co śnieg.
- Test: PEŁNY jesienią w deszczu.
- Gotowe: BP na wszystkich trasach. Deszcz nie pada we wnętrzach.

**E108. Zajęcia sezonowe (1,5 godz.)**
- Zrób: zimą kulig (z listy zdarzeń) i bałwan, który już jest. Latem łowienie ryb na molo jako mini-gra. Każde zajęcie ma rekord i liczy się do celów.
- Test: kulig i łowienie z włączonym TU.
- Gotowe: każde zajęcie da się zagrać palcem w 3 minuty. TU jak TP.

**E109. Święta, część 1 (1,5 godz.)**
- Zrób: trzy święta z dekoracjami w miastach i jednym zadaniem: Mikołajki, sylwester z pokazem świateł, Dzień Dziecka. Ozdoby pojawiają się tylko w tych dniach.
- Test: `FERAJNA.dzien()` na każde święto. TG i TM z dekoracjami. PAMIĘĆ po święcie.
- Gotowe: BP z dekoracjami. Po święcie ozdoby znikają, a „obrazów na karcie” wraca do wartości sprzed święta (różnica do 3).

**E110. Święta, część 2 (1,5 godz.)**
- Zrób: kolejne trzy: pierwszy dzień wiosny, wakacje, andrzejki. Każde z zadaniem i nagrodą.
- Test i gotowe: jak w E109.

**E111. Nagrody sezonowe i album (1 godz.)**
- Zrób: każda pora roku i każde święto daje jedną rzecz do albumu (strój, ozdoba do domu, naklejka na auto). Album pokazuje, czego jeszcze brakuje i kiedy będzie można to zdobyć.
- Test: zdobądź nagrodę z dwóch świąt komendą testową. TU w czasie przewijania albumu.
- Gotowe: album zostaje po odświeżeniu. Nagrody ze święta nie da się zdobyć poza nim. „Zacięć” najwyżej 1. **WYDANIE 13.**

### Aktualizacja 14. Balans i wydanie końcowe (3 godz., E112–E114)

**E112. Droga nowego gracza (1 godz.)**
- Zrób: godzina gry od zera z notowaniem czasu. Tabela: po ilu minutach pierwsza nagroda, pierwszy cel, pierwsza prośba rodziny, pokój w Garbatce. Poprawki tylko w liczbach (ceny, nagrody, progi).
- Test: godzina gry przy ×6 z licznikiem. Na koniec PEŁNY.
- Gotowe: pierwsza nagroda w 5 minut. Pokój w Garbatce w 1–2 godziny według tabeli. Willa w 25–40 godzin według wyliczenia. BP.

**E113. Stare zapisy i pełny test końcowy (1 godz.)**
- Zrób: trzy stare zapisy: świeży, ze środka gry i z kompletem biznesów. Sprawdzenie, że nic nie zniknęło i że zaległe cele są policzone.
- Test: PEŁNY. TU w siedmiu miejscach: największy dom z rodziną, biurowiec, szpital, klub, pościg z 5 gwiazdkami, pożar, gra we dwoje. PAMIĘĆ.
- Gotowe: BP na 4 trasach. Wszystkie TU spełniają swoje progi. „Obrazy na karcie MB” poniżej 220, „siatki w pamięci MB” poniżej 60.

**E114. „Co nowego”, telefony, wydanie (1 godz.)**
- Zrób: opis zmian w ekranie „Co nowego” (`wspolne.js:118`). Trzy trasy po 2 minuty z licznikiem na iPhonie 14 Plus i 14 Pro. 20 minut gry na 14 Plus.
- Test: PEŁNY przy ×6 i bez spowolnienia.
- Gotowe: w przeglądarce BP. Na 14 Plus 58–60 klatek na „średniej” w trzech miastach, najwyżej 2 długie klatki na minutę, 20 minut bez przeładowania strony. **WYDANIE 14**, po zgodzie właściciela.

## 4. Co znaczy WYDANIE

Ostatni etap każdej aktualizacji kończy się tak samo:
1. PEŁNY test i PAMIĘĆ, wynik w dzienniku.
2. Trzy trasy po 2 minuty z licznikiem na prawdziwym iPhonie 14 Plus (tak jak w E12).
3. Wpis w ekranie „Co nowego”.
4. Zgoda właściciela. Dopiero potem zmiany trafiają na stronę gry.

Jeśli telefon pokazuje gorszy wynik niż po E12, aktualizacja nie wychodzi, dopóki przyczyna nie jest znaleziona.

| Wydanie | Po etapie | Co gracz dostaje | Godzin razem |
|---|---|---|---|
| 0 | E12 | płynna gra | 15 |
| 1 | E22 | bezpieczny zapis, cele, szacunek, lepsza gra wspólna | 28,5 |
| 2 | E29 | własny dom i garaż | 37,5 |
| 3 | E38 | rodzina, znajomi, pies w domu | 49,5 |
| 4 | E42 | zadania dnia i serie | 54,5 |
| 5 | E50 | policja w każdym mieście, areszt, służba | 65,5 |
| 6 | E58 | szpital, 112, straż, kondycja | 75,5 |
| 7 | E67 | biuro, rangi zawodów, firmy | 87,5 |
| 8 | E74 | zdarzenia i miasto z rozkładem dnia | 97,5 |
| 9 | E82 | komis, liga, prawo jazdy, wyzwania | 107,5 |
| 10 | E88 | lokaty, kredyt, wynajem, handel | 115,5 |
| 11 | E98 | własna ferajna i nowa historia | 130,5 |
| 12 | E104 | misje i pojedynki we dwoje | 138 |
| 13 | E111 | pory roku i święta | 148 |
| 14 | E114 | wersja dopracowana | 151 |

## 5. Dziennik wyników

Jeden wiersz na każdy test. Wzór:

| Etap | Data | Komputer | Spowolnienie | Trasa | Klatek/s | Najgorsze 5% ms | Zacięć | Procesor typowo ms | Obraz | Uwagi |
|---|---|---|---|---|---|---|---|---|---|---|
| PW | 2.01.2027 | chmura bez karty | ×6 | TG | 10,3 | 133,8 | 3 | 27,2 | mini | punkt wyjścia |
| PW | 2.01.2027 | chmura bez karty | ×6 | TZ | 11,7 | 133,5 | 13 | 25,3 | mini | |
| PW | 2.01.2027 | chmura bez karty | ×6 | TM | 10,8 | 118,9 | 3 | 28,4 | mini | |
| PW | 2.01.2027 | chmura bez karty | ×6 | TP | 12,6 | 113,6 | 9 | 24,9 | mini | |
| E01 | 2.01.2027 | chmura bez karty | ×6 | TG | 10,9 | 132,8 | 4 | 26,5 | mini | licznik włączony |
| E01 | 2.01.2027 | chmura bez karty | ×6 | TZ | 12,1 | 121,0 | 4 | 22,9 | mini | licznik włączony |
| E01 | 2.01.2027 | chmura bez karty | ×6 | TM | 10,0 | 134,5 | 4 | 30,5 | mini | licznik włączony |
| E01 | 2.01.2027 | chmura bez karty | ×6 | TP | 11,0 | 154,7 | 5 | 23,3 | mini | licznik włączony |
| K2 | 2.01.2027 | chmura bez karty | ×6 | TG | 11,7 | 132,2 | 5 | 22,2 | mini | krok K2 z `PLAN.md` |
| K2 | 2.01.2027 | chmura bez karty | ×6 | TZ | 12,3 | 124,7 | 8 | 23,4 | mini | |
| K2 | 2.01.2027 | chmura bez karty | ×6 | TM | 10,7 | 129,0 | 4 | 28,9 | mini | |
| K2 | 2.01.2027 | chmura bez karty | ×6 | TP | 12,6 | 115,2 | 7 | 23,3 | mini | |

Punkt wyjścia, reszta liczb (kod przed jakąkolwiek zmianą):

- Czas od „Graj” do gry przy ×6: 6,2 s w Garbatce, 6,4 s w Porcie Wilczym.
- Pamięć JS na ekranie tytułowym: 371–388 MB.
- PAMIĘĆ w Garbatce: siatki 129 MB, obrazy na karcie 296 MB (70 obrazów). W Porcie Wilczym: siatki 140 MB, obrazy 302 MB (75 obrazów). Największy obraz 2048×7446, 81 MB.

Etap E01, sprawdzenie licznika: średnie wskazanie licznika różni się od wyniku testu o 0,1–0,2 klatki na sekundę na każdej z 4 tras. Pojedyncze odczyty zgadzają się z osobnym pomiarem w granicy 2 klatek w 89–96% przypadków, największa różnica 3,1. Przełącznik jest w Menu → Ustawienia → „Pokaż licznik”, zaraz po „Jakość obrazu”.

Krok K2 po scaleniu z `main` (`5548a89`), sprawdzenie automatu sztucznymi odczytami klatek na profilu iPhone 14 Plus:

- zejście przy 25 klatkach: stopnie 1 → 5, obraz 1852×856, 1713×791, 1574×727, 1481×684, 1481×684. Najmniejsza szerokość w całym zejściu: 1481,
- dalej 25 klatek na stopniu 5: gra przechodzi na równe 30 i wraca do 1852×856,
- powrót przy 60 klatkach: ze stopnia 4 do 1 w trzech krokach po 26 sekund,
- nieudany powrót (spadek w ciągu 90 sekund): blokada 2 minuty, przy drugim 4 minuty,
- stare zapisy, także z opublikowanej gry („szybka”, „średnia” stopień 7): start jako „średnia”, stopień 1, 1852×856,
- gra sama zeszła na „szybką”: przy następnym włączeniu próbuje „średniej” na stopniu 5,
- „Stała jakość”: przełącznik między „Płynność” a „Pokaż licznik”, włącza pełny obraz, zapisuje się,
- „szybka” przy 16 klatkach i limicie 30: 1157×535, przy 9 klatkach 694×321, najniżej 555×256. Po 63 sekundach z 60 klatkami wraca 1481×684,
- licznik nie zasłania niczego na 4 rozmiarach ekranu, pieszo i w aucie.

Kod sprzed K2 dla porównania: zapis na stopniu 7 startował z 740×342, po 90 sekundach z 60 klatkami miał 926×428.

Nie sprawdzone: prawdziwy telefon. To jest do zrobienia licznikiem na iPhonie 14 Plus.

Porównanie po scaleniu: K2 (z licznikiem) z opublikowaną grą (`5548a89`), 2.01.2027, ×6, obraz 1852×856, średnie z 3 przejazdów (trasa TM: 1 przejazd).

| Trasa | Klatek/s: gra → K2 | Zacięć: gra → K2 | Procesor typowo ms: gra → K2 |
|---|---|---|---|
| TG | 14,1 → 14,6 | 5,3 → 7,3 | 19,8 → 18,0 |
| TZ | 14,6 → 14,2 | 4,3 → 4,3 | 19,6 → 21,0 |
| TM | 13,1 → 13,1 | 4 → 2 | 23,1 → 21,5 |
| TP | 13,7 → 15,0 | 6,7 → 3,7 | 20,2 → 18,2 |

Wniosek: bez pogorszenia. Pojedyncze przejazdy tej samej wersji różnią się mocno (zacięć od 1 do 9, procesor od 16 do 24 ms), więc pojedynczy wynik nie wystarcza. Od teraz porównujemy średnie z co najmniej 3 przejazdów.

Scalenie z `4bce63c` (2.01.2027): w grze jest teraz „Licznik płynności” z głównego czatu, więc licznik z etapu E01 został usunięty. Oznaczenie jednorazowej poprawki zapisu w K2 to `a7` (`a6` zajęła główna gałąź). Sprawdzone ponownie: stare zapisy przy dwóch włączeniach pod rząd, schodzenie, powrót, menu, licznik. Pełnego testu szybkości po tym scaleniu nie powtarzałem: pełny obraz na stopniu 1 rysuje się tak samo jak przed scaleniem.

Krok K3, pierwszy pomiar (2.01.2027): jedna zamrożona scena w Garbatce, czas jednej klatki, obraz liczony procesorem.

| Co wyłączone | Czas | Wobec dziś |
|---|---|---|
| nic (stopień 1, 1852×856) | 670 ms (powtórka 643) | 100% (96%) |
| wygładzanie krawędzi | 555 ms | 83% |
| odbicia w kałużach | 660 ms | 99% |
| poświata ograniczona do 1 poziomu | 665 ms | 99% |
| wszystkie efekty końcowe | 534 ms | 80% |
| cienie | 530 ms | 79% |
| obraz 1481×684 | 466 ms | 70% |

To mówi tylko, co jest ciężkie dla procesora udającego kartę. Karta iPhone'a liczy inaczej (wygładzanie krawędzi jest na niej tańsze), a cienie w grze odświeżają się co czwartą klatkę, tu co klatkę. Przed przeróbkami potrzebne są liczby z prawdziwego telefonu.

„Chmura bez karty” znaczy: obraz liczy procesor, więc test jedzie z opcją `mini`. Kolumna „Klatek/s” mówi wtedy tylko o procesorze, a nie o karcie telefonu.

Wyniki z telefonów („Skopiuj wynik”) wkleja się pod tabelą, z nazwą telefonu i trasą.

K2 przeciwko opublikowanej grze, obie wersje jadą jednocześnie, ×6, obraz 1852×856 (chmura bez karty). Liczby: gra → K2.

| Porównanie | Przejazdów | Trasa | Klatek/s | Zacięć | Procesor typowo ms |
|---|---|---|---|---|---|
| wersja 40 i K2 | 3 | TG | 13,0 → 14,6 | 5,7 → 6,3 | 19,0 → 17,4 |
| wersja 40 i K2 | 3 | TZ | 13,8 → 15,2 | 5,7 → 4,3 | 18,9 → 17,7 |
| wersja 40 i K2 | 3 | TM | 11,8 → 13,4 | 4,3 → 2,7 | 23,3 → 20,7 |
| wersja 40 i K2 | 3 | TP | 13,3 → 14,0 | 8,7 → 9,7 | 18,3 → 18,7 |
| wersja 44 i K2 | 3 | TG | 13,0 → 14,2 | 8,0 → 6,0 | 18,4 → 17,5 |
| wersja 44 i K2 | 3 | TZ | 14,1 → 15,6 | 4,0 → 4,0 | 17,7 → 16,1 |
| wersja 44 i K2 | 3 | TM | 12,7 → 14,5 | 4,7 → 3,0 | 20,4 → 17,6 |
| wersja 44 i K2 | 3 | TP | 14,7 → 16,2 | 8,0 → 6,3 | 16,2 → 14,7 |
| wersja 46 i K2 (47) | 1 | TG | 17,0 → 17,7 | 4 → 7 | 13,7 → 13,2 |
| wersja 46 i K2 (47) | 1 | TM | 12,4 → 13,8 | 4 → 3 | 21,4 → 19,8 |
| wersja 46 i K2 (47) | 1 | TP | 13,9 → 15,7 | 10 → 9 | 17,9 → 14,9 |

Wniosek: K2 nie jest wolniejsze. Opublikowane 2.01.2027 jako wersja 47. Testy zapisów, menu, licznika, schodzenia i powrotu obrazu: bez błędów.

Etap E03 (gałąź `claude/e03-najgorsze-klatki`, nieopublikowany). Czasy klatek podane sztucznie, bo bez karty graficznej prawdziwe klatki są za wolne, żeby ocenić próg 60:

- szarpanie (klatka 33 ms co 0,3 s, średnio 57 klatek na sekundę): wersja 47 zostaje na stopniu 1, E03 schodzi do stopnia 4, pierwszy raz po 2 s,
- gdy mniejszy obraz nie leczy szarpania, gra wraca do stopnia 1 i nie przechodzi na 30 klatek,
- jedno zacięcie 150 ms co 5 s i równe 60: bez zmian,
- odświeżanie ekranu (Hz) widać w Menu → Ustawienia → „Jakość obrazu”, a nie w liczniku, bo licznik należy do głównego czatu,
- TG ×6, 3 przejazdy, wersja 47 → E03: klatek 14,5 → 14,8, zacięć 8,7 → 8,7, procesor 16,2 → 16,0 ms. BP spełnione.

E03 opublikowane 2.01.2027 jako wersja 49, razem z misją „Trzy telefony” (wersja 48) głównego czatu. Przejście na 30 klatek: te same przypadki i ten sam czas co w wersji 47 (stałe 40 klatek: po 19 s; szarpanie, pojedyncze postoje i 48–52 klatki: nie).

Etap E04, równe 60 albo równe 30 (gałąź `claude/e04-rowne-60-albo-30`, nieopublikowany):

| Porównanie | Przejazdów | Trasa | Klatek/s | Zacięć | Procesor typowo ms | Najgorsze 5% ms |
|---|---|---|---|---|---|---|
| wersja 47 i 49 | 3 | TG | 15,3 → 15,2 | 13,0 → 15,3 | 14,8 → 15,0 | 123,3 → 125,4 |
| wersja 47 i 49 | 3 | TZ | 16,0 → 15,5 | 3,3 → 5,3 | 15,0 → 15,7 | 106,3 → 107,5 |
| wersja 47 i 49 | 3 | TM | 12,7 → 12,5 | 4,3 → 4,0 | 20,4 → 20,8 | 115,0 → 118,1 |
| wersja 47 i 49 | 3 | TP | 14,3 → 14,6 | 17,3 → 14,7 | 15,7 → 15,2 | 134,6 → 130,5 |
| wersja 48 i 49 | 4 | TZ | 18,7 → 18,6 | 4,3 → 3,8 | 10,7 → 10,7 | |
| wersja 49 i E04 | 3 | TG | 11,7 → 11,6 | 4,0 → 5,3 | 22,9 → 21,2 | 154,2 → 149,6 |
| wersja 49 i E04 | 3 | TZ | 13,9 → 13,6 | 5,0 → 4,3 | 18,2 → 19,5 | 122,9 → 123,5 |
| wersja 49 i E04 | 3 | TM | 10,8 → 10,9 | 3,3 → 3,7 | 26,1 → 25,4 | 135,1 → 137,8 |
| wersja 49 i E04 | 3 | TP | 13,5 → 14,0 | 8,7 → 7,7 | 18,7 → 18,0 | 123,4 → 123,0 |

- Poniżej 55 klatek gra najpierw zmniejsza obraz (najmniej 1481×684). Gdy to nie wystarcza, po 19–25 s przechodzi na równe 30 i wraca do 1852×856. Wersja 49 zostawała na 48–52 klatkach.
- Po 90 s równych 30 gra próbuje wrócić do 60. Dwie próby, potem co 5 minut. W modelu (ciężkie miasto, potem lekka wieś) wraca do 60; wersja 49 zostaje na 30.
- Ekran 120 Hz: 120 klatek jest ważniejsze niż najostrzejszy obraz; gdy 120 się nie trzyma, równe 60. Model: 6 ms na klatkę, wersja 49 daje 75 klatek, E04 120.
- Zmiana względem opisu: po przejściu na 30 obraz wraca na stopień 1 (ostrzejszy), a nie 2.
- `TEST14('G', {automat: true})` bez karty graficznej daje 2–3 klatki, więc działa tylko wyjątek z kryterium: „limit 30” jest włączony. Przedziały 58–60 i 29–31 sprawdzone na modelu, do potwierdzenia na telefonie.

### Dziennik zacięć

Po każdej wersji dopisujemy tu wiersz, żeby było widać, czy jest lepiej. Liczy się kolumna „zacięć na minutę”.

**Prawdziwy telefon** (z nagrań ekranu z licznikiem; zacięcie w liczniku to przerwa między klatkami dłuższa niż 55 ms):

| Data, godz. | Wersja | Telefon | Co się działo | Klatek/s | Zacięć na minutę | Obraz | Uwagi |
|---|---|---|---|---|---|---|---|
| 2.01, 13:34 | 51 | iPhone (ekran 852×393) | jazda autem w misji, Garbatka, kolega w grze, 118 s | 60, spadki do 51–57 | 7 (14 w 118 s: gra 5, telefon 9) | 1448×668, potem 1576×727 | |
| 2.01, 13:36 | 51 | ten sam | pieszo, potem kabina auta, 36 s | pieszo 52–58, w kabinie 39–45, potem 30–33 | 2 (1 w 36 s) | 2130×982, potem 1704×786 | gra sama włączyła limit 30 klatek. Błąd wersji 51, naprawiony w 52 |
| 2.01, 13:37 | 51 | ten sam | pieszo w pionie, czat, 26 s | 30–31 (limit 30) | 2 (1 w 26 s) | 786×1704, potem 727×1576 | klawiatura czatu wpisywała złe litery, naprawione w 52. Od początku tej sesji: 120 zacięć (gra 24, telefon 96) |

**Test w przeglądarce** (bez karty graficznej; zacięcie to klatka ponad 3 razy dłuższa od typowej; porównywać tylko wiersze z tej samej pary, bo komputer bywa różnie obciążony):

| Data | Para wersji | Profil | Trasa | Klatek/s | Zacięć na minutę | Najgorsze 5% ms |
|---|---|---|---|---|---|---|
| 2.01 | 50 → 51 | iPhone 14 Plus, ×6, 2 przejazdy | TG | 14,1 → 14,1 | 4,5 → 6,5 | 128 → 128 |
| 2.01 | 50 → 51 | jw. | TZ | 14,3 → 14,1 | 3,0 → 3,5 | 124 → 124 |
| 2.01 | 50 → 51 | jw. | TM | 12,2 → 12,6 | 5,5 → 5,5 | 119 → 121 |
| 2.01 | 51 → 52 | iPhone 14 Plus, ×6, 1 przejazd 40 s | TG | 8,8 → 9,3 | 7,5 → 4,5 | 184 → 185 |
| 2.01 | 51 → 52 | jw. | TZ | 9,6 → 10,7 | 3,0 → 1,5 | 150 → 141 |
| 2.01 | 51 → 52 | jw. | TM | 7,4 → 7,4 | 1,5 → 3,0 | 198 → 190 |
| 2.01 | 51 → E05 przed połączeniem z 52 | słaby Android (udawana karta Adreno 610), ×4, automat włączony, 2 przejazdy 40 s | TG | 3,0 → 24,9 | 0,8 → 34,5 | 600 → 56 |
| 2.01 | 51 → E05 przed połączeniem z 52 | jw. | TZ | 3,2 → 26,3 | 1,5 → 2,2 | 635 → 52 |
| 2.01 | 51 → E05 przed połączeniem z 52 | jw. | TM | 2,9 → 19,3 | 3,0 → 3,8 | 838 → 71 |
| 2.01 | 52 → E05 (połączone z 52) | słaby Android (udawana karta Adreno 610), ×4, automat włączony, 1 przejazd 40 s | TG | 3,2 → 16,2 | 3,0 → 4,5 | 633 → 94 |
| 2.01 | 52 → E05 | jw. | TZ | 3,4 → 17,0 | 7,5 → 7,5 | 763 → 98 |
| 2.01 | 52 → E05 | jw. | TM | 3,0 → 18,3 | 1,5 → 4,5 | 712 → 73 |
| 2.01 | 52 → E05 | iPhone 14 Plus, ×6, 2 przejazdy 40 s | TG | 11,0 → 10,4 | 5,3 → 10,5 | 169 → 185 |
| 2.01 | 52 → E05 | iPhone 14 Plus, ×6, 1 przejazd 40 s | TZ | 11,1 → 11,7 | 4,5 → 3,0 | 131 → 125 |
| 2.01 | 52 → E05 | jw. | TM | 8,8 → 9,0 | 1,5 → 1,5 | 167 → 160 |

Uwaga do Androida: przy 3 klatkach na sekundę „zacięć” jest mało tylko dlatego, że każda klatka jest tak samo zła. W Garbatce po zmianie zostało dużo zacięć (34,5 na minutę), do wyjaśnienia.

E05 na iPhonie w Garbatce: w obu przejazdach więcej zacięć (7 wobec 3 i 4), choć na iPhonie działa ten sam kod co w wersji 52. Przed publikacją powtórzyć 3 razy.

Etap E05, lekki obraz dla słabszych telefonów z Androidem (gałąź `claude/e05-slabszy-android`, nieopublikowany). Zamiast „lżejszego obrazu startowego” z pierwotnego opisu, bo nagranie pokazało, że iPhone ma zapas, a tnie Android:
- Gra rozpoznaje słabsze karty (Mali-G52/G57 i starsze, Adreno do 619, PowerVR) i od razu startuje z lekkim obrazem w skali 1,25 ekranu. Wybór jakości w menu to wyłącza.
- Android, który na „średniej” przez 15 sekund ma mniej niż 50 klatek, przechodzi na lekki obraz i zapamiętuje to. iPhone robi to dopiero po 16 sekundach poniżej 26 klatek i tego nie zapamiętuje.
- Lekki obraz: poniżej 54 klatek maleje do 0,95 ekranu; gdy mniejszy obraz nic nie daje, wraca. Limit 30 dopiero na końcu.
- Model telefonu (koszt pełnego obrazu → wynik): 26, 30 i 45 ms: wersja 52 daje 30 klatek na „średniej”, E05 daje 60 z lekkim obrazem. 100 ms i więcej: 30 klatek w obu. 15 i 22 ms: bez zmian, „średnia” i 60.
- W teście bez karty graficznej obraz schodzi do 549×247. Na prawdziwym telefonie powinien zostać przy 1143×515 albo 869×391, do sprawdzenia.
- Testy zapisów, menu, licznika, klawiatury i przejścia na 30 klatek: jak w wersji 52.

Wersja 52 (2.01.2027, opublikowana): poprawka po nagraniach z telefonu.
- Limit 30 klatek włącza się dopiero, gdy przy najmniejszym obrazie gra przez 15 sekund ma mniej niż 38 klatek. W wersji 51 wystarczyło mniej niż 55. Powrót do 60 po 30 sekundach zamiast 90.
- „Średnia” nie wchodzi sama na najostrzejszy obraz (2,5 ekranu). Na nagraniu to on zabierał klatki w kabinie auta.
- Odtworzenie nagrania w teście (pieszo, potem kabina): wersja 51 daje 30 klatek przez 90 sekund, wersja 52 trzyma 58–60 przy 1704×786.
- Klawiatura czatu: liczy się najbliższy klawisz (bez martwych przerw), punkt dotyku podniesiony o 7 pikseli, litera wchodzi po puszczeniu palca, dymek z literą nad palcem, większe klawisze w pionie. Test: „nie da sie grac” wpisane poprawnie przy dotyku w środek i przy dolnej krawędzi klawisza, w poziomie i w pionie.

## 6. Kod testu

Wkleja się go w zakładce Console po wejściu do gry. Nie zmienia żadnego pliku gry i działa do odświeżenia strony. Sprawdziłem go na obecnej wersji gry: wszystkie cztery trasy ruszają, a po teście wracają ustawienia gracza.

```js
window.TEST14 = async (trasa = 'G', o = {}) => {
  const { auto = true, sek = 60, automat = false, moje = false, mini = false, woz = 'kompakt' } = o;
  const T = { G: [[0, -926], [-186, -925], [84, -787]], Z: [[164, 1113], [162, 1209], [95, 1441]], M: [[-32, -73], [160, -137], [224, 226], [-96, 174]] }[trasa];
  const tu = trasa === 'tu'; // 'tu': mierzy tam, gdzie stoisz, a Ty grasz normalnie (wnętrze, pościg, zdarzenie)
  if (!T && !tu || !G.on) return 'Najpierw wejdź do gry. Trasy: G, Z, M albo tu';
  if (!tu && (MIS.cur || RACE.on || GAME.cur)) return 'Najpierw zakończ misję albo zabawę';
  if (!tu) { if (panelOpen) closePanel(); if (G.room) PLACE.leave(true); G.leaveCar(true); AUTO.stop(); G.way = null; START.put(trasa); }
  const fix0 = SET.fix, q0 = SET.q, lv0 = SET.lv, czekaj = ms => new Promise(r => setTimeout(r, ms));
  if (!automat) { SET.fix = 1; for (let k = 0; k < 150 && PLN.czeka; k++) await czekaj(200); } // zaczęta zmiana jakości musi się skończyć
  if (!automat && !moje) { SET.q = 1; SET.lv = 1; EKO.cap = false; PLN.lim = false; PLN.n = 0; quality(); } // zawsze te same ustawienia: „średnia”, stopień 1
  const rs0 = G.rs; if (mini) PERF.rs(.12);
  if (auto && !tu) { const p = G.player; giveCar(woz, { x: p.x + 3, z: p.z + 3, h: p.h }); G.enter(G.myCar, true); }
  await czekaj(tu ? 2000 : 8000); // rozgrzewka po teleporcie
  const K = [], C = [], w0 = world, d0 = draw, u0 = ui; let i = 0, last = 0, cpu = 0, m = 0, lp = null;
  const cel = () => tu ? null : ({ x: T[i % T.length][0], z: T[i % T.length][1], n: 'punkt testu' }); let ta = 0;
  world = dt => { const t = performance.now(); w0(dt); cpu += performance.now() - t; };
  ui = dt => { const t = performance.now(); u0(dt); cpu += performance.now() - t; };
  draw = dt => {
    const t = performance.now(); if (last) { K.push(t - last); C.push(cpu); } last = t; cpu = 0; d0(dt); cpu += performance.now() - t;
    const p = G.player.car || G.player; if (lp) m += Math.hypot(p.x - lp.x, p.z - lp.z); lp = { x: p.x, z: p.z };
    if (tu) return; if (!G.way) { if (dist2(cel(), p) < 30) i++; G.way = cel(); } // punkt zaliczony: gra sama kasuje cel, bierzemy następny
    if (!AUTO.on && !G.freeze && t - ta > 1000) { ta = t; AUTO.start(); }
  };
  await czekaj(sek * 1000);
  world = w0; draw = d0; ui = u0; if (!tu) { AUTO.stop(); G.way = null; } if (mini) PERF.rs(rs0);
  const obraz = ren.domElement.width + '×' + ren.domElement.height, st = SET.lv | 0, ja = OBR.n[SET.q], l30 = !!PLN.lim;
  if (!automat && !moje) { SET.q = q0; SET.lv = lv0; quality(); } SET.fix = fix0; // po teście wracają ustawienia sprzed testu
  const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, s.length * p | 0)] || 0; }, r1 = v => Math.round(v * 10) / 10;
  const w = {
    trasa: tu ? 'tu, gdzie stoisz' : trasa + (auto ? ' autem' : ' pieszo'), 'klatek na sekundę': r1(K.length / sek), 'typowa klatka ms': r1(q(K, .5)), 'najgorsze 5% ms': r1(q(K, .95)), 'najdłuższa ms': Math.round(q(K, 1)),
    'zacięć (klatka ponad 3× typowa)': K.filter(v => v > 3 * q(K, .5)).length, 'długich >25 ms': K.filter(v => v > 25).length, 'długich >50 ms': K.filter(v => v > 50).length, 'procesor typowo ms': r1(q(C, .5)), 'procesor najgorsze 5% ms': r1(q(C, .95)), 'procesor najdłużej ms': Math.round(q(C, 1)), 'klatek z procesorem >17 ms': C.filter(v => v > 16.7).length,
    obraz, 'stopień': st, 'jakość': ja, 'limit 30': l30, 'metrów': Math.round(m), 'obrazów na karcie': ren.info.memory.textures, 'programów karty': ren.info.programs.length
  };
  console.table(w); return w;
};
window.PAMIEC14 = () => {
  const GE = new Set(), B = new Set(), TX = new Map(); let gb = 0;
  const buf = a => { if (a && a.buffer && !B.has(a.buffer)) { B.add(a.buffer); gb += a.byteLength; } };
  const tex = t => { const i = t && t.isTexture && t.image; if (!i || TX.has(t.source)) return; const w = i.width || 0, h = i.height || 0; TX.set(t.source, { w, h, mb: w * h * 4 * (t.generateMipmaps ? 1.333 : 1) / 1e6, up: !!ren.properties.get(t).__webglInit }); };
  scene.traverse(o => { const g = o.geometry; if (g && !GE.has(g)) { GE.add(g); for (const k in g.attributes) { const a = g.attributes[k]; buf((a.data || a).array); } if (g.index) buf(g.index.array); } if (o.isInstancedMesh) buf(o.instanceMatrix.array); for (const m of [].concat(o.material || [])) for (const k in m) tex(m[k]); });
  for (const k in TEX) tex(TEX[k]);
  const up = [...TX.values()].filter(t => t.up).sort((a, b) => b.mb - a.mb);
  const w = { 'siatki w pamięci MB': Math.round(gb / 1e6), 'obrazy na karcie MB': Math.round(up.reduce((s, t) => s + t.mb, 0)), 'obrazów na karcie': up.length, 'największy obraz': up[0] ? up[0].w + '×' + up[0].h + ', ' + Math.round(up[0].mb) + ' MB' : 'brak' };
  console.table(w); return w;
};
```

Ten sam kod można uruchamiać automatycznie (na przykład przez Playwright) zamiast ręcznie. Bez karty graficznej trzeba wtedy dodać `mini: true`, a z wyniku liczą się tylko wiersze o procesorze i zacięciach.
