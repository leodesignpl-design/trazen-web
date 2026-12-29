# TRAZEN web (poza Muse)

Pełna wersja internetowa TRAZEN do testów ze znajomymi: jedna wspólna baza,
konta i profil z avatarem, GPS w Safari, trening marsz/bieg/rower z pauzą,
blokadą ekranu, głosem co kilometr i wibracją, gracze na żywo (licznik
łączny, mapa tylko miasto + 25 km, podgląd innego kraju/miasta), strefy
przejmowane trwale sumą km przez drużyny Płomień/Fala/Błysk z historią
przejęć, ranking lokalny/globalny z podium i filtrami, Wyzwania tygodniowe
i miesięczne, XP i poziomy, odznaki, seria dni, TRAZEK chłopak/dziewczyna,
garderoba i skiny, TRAZKI, sklep pakietów, reklama z nagrodą 5 dziennie,
Premium 19,99/149,99 zł z 3 dniami za darmo po podpięciu płatności
(płatności niepodłączone, przyciski niczego nie pobierają), znajomi
z zaproszeniami Akceptuj/Odrzuć, kudosami i komentarzami, kody polecające
i bonusowe moderatora Sztunia13, powiadomienia, ustawienia PL/EN,
prywatność trasy, regulamin, polityka prywatności i usunięcie konta.
Istniejące konta i dane w bazie Neon są zachowane, nowe pola dopisują się
automatycznie przy starcie.

## Uruchomienie lokalne

    npm install
    npm start        # http://localhost:3000, dane w data.json
    npm test         # 39 testów API

## Darmowe wdrożenie (Render + Neon, bez karty)

1. Neon (baza): neon.com, załóż darmowe konto, utwórz projekt, skopiuj
   connection string (DATABASE_URL). Free: 1 GB, bez karty, bez wygasania.
2. GitHub: utwórz repozytorium i wgraj ten folder.
3. Render (hosting): render.com, załóż darmowe konto, New > Blueprint,
   wskaż repozytorium. Render odczyta render.yaml i poprosi o DATABASE_URL,
   wklej string z Neona. Deploy.
4. Dostaniesz publiczny link https://trazen-web.onrender.com (nazwa może się
   różnić). Wyślij go koledze, otwiera w Safari, zakłada konto, dotyka
   Włącz lokalizację i zezwala w okienku telefonu.

Uwagi darmowych planów: Render Free usypia po 15 minutach bez ruchu,
pierwsze otwarcie po przerwie trwa ok. minuty. Neon Free usypia bazę po
5 minutach, budzi się przy pierwszym zapytaniu.

Bez DATABASE_URL aplikacja działa na pliku data.json, ale na Renderze plik
znika przy restarcie, więc do testów ze znajomym DATABASE_URL jest wymagane.
