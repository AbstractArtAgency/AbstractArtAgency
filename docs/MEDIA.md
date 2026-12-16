# Zdjęcia i filmy — Vercel Blob

Zdjęcia i filmy marki, strony głównej oraz kart usług trzymamy w **Vercel Blob**. Okładki i galerie wpisów oraz realizacji po podłączeniu CMS edytujemy w [Contentful](CONTENTFUL.md). Każde miejsce obsługiwane przez Blob ma stałą ścieżkę — **slot**. Wgraj plik pod tą ścieżką, żeby pojawił się na stronie. Dopóki pliku nie ma, strona pokazuje gradient marki.

## Sloty

| Slot (ścieżka bez rozszerzenia) | Gdzie na stronie | Format |
|---|---|---|
| `brand/gradient-red`, `-orange`, `-wine` | gradienty marki — zastępcze tła kart i okładek wszędzie, gdzie nie ma zdjęcia | gotowe pliki WebP w `media/brand/` |
| `brand/hero-bg`, `brand/cta-bg`, `brand/paper-grain` | domyślne tło hero, tło sekcji kontaktowej, ziarno papieru | gotowe pliki w `media/brand/` |
| `home/hero` | tło hero na stronie głównej — **zdjęcie albo film** | poziomy, min. 1920 px; film MP4 bez dźwięku, krótka pętla |
| `home/social-works/1`, `/2`, `/3` | karty „Realizacje social media” na stronie głównej — **zdjęcie albo film** | pionowe 4:5; film MP4 odtwarza się automatycznie, bez dźwięku, w pętli |
| `featured/<usługa>` | zdjęcie lub film na karcie danej usługi na stronie Realizacje. Na komputerze najedź na usługę, a na telefonie ją dotknij | social-media, kampanie-ads: pionowe 4:5; branding, strony-www, pozycjonowanie: poziome 16:10 |
| `realisations/<slug>/cover` | okładka realizacji przed podłączeniem Contentful: tło po hoverze na liście i okładka podstrony | poziome 16:9 |
| `realisations/<slug>/gallery/<nazwa>` | galeria realizacji przed podłączeniem Contentful — **zdjęcia i filmy**, kolejność wg nazwy (01, 02, …) | 4:3; filmy MP4 |
| `realisations-page/avatar-1`, `-2`, `-3` | okrągłe miniatury przy „10+” | kwadrat |
| `realisations-page/hero-strony-www`, `hero-branding`, `hero-social-media` | zdjęcie lub film w jednej z trzech kart hero strony Realizacje. Jeśli brakuje pliku, karta użyje pliku z `featured/<usługa>` lub gradientu marki | poziome 4:3 |
| `team/<imie-nazwisko>` | zdjęcie osoby na stronie O nas | pionowe 4:5 |

**Usługi (`<usługa>`):** `social-media`, `strony-www`, `pozycjonowanie`, `kampanie-ads`, `branding`.

**Realizacje (`<slug>`):** `rn-serwis-elektroniki`, `time2run`, `jacob-przyciasa-portfolio`, `przyklad-social-media`, `przyklad-social-media-2`, `przyklad-pozycjonowanie`, `przyklad-kampanie-ads`, `przyklad-branding` (lista w `src/lib/realisations.ts`).

**Zespół (`<imie-nazwisko>`):** `jakub-przyciasa`, `dawid-slusarczyk`, `jan-walicki`, `julia-tenerle` — małe litery, bez polskich znaków, spacje → myślniki.

Przykłady: `team/jan-walicki.jpg`, `realisations/time2run/cover.jpg`, `realisations/time2run/gallery/01.jpg`, `realisations/time2run/gallery/02.mp4`, `home/hero.mp4`.

Obsługiwane formaty: JPG, PNG, WebP, AVIF, GIF, SVG, MP4, WebM, MOV. Zdjęcia wrzucaj do ok. 2500 px szerokości — strona sama je zmniejsza.

Przykładowe pliki na karty usług to `media/featured/branding.webp` i `media/featured/social-media.mp4`. Filmy na kartach usług i w hero odtwarzają się automatycznie w pętli bez dźwięku. Dla zgodności z przeglądarkami używaj MP4 z kodekiem H.264.

## Jednorazowa konfiguracja

1. W panelu Vercel: projekt → **Storage → Create → Blob**, podłącz store do projektu. Vercel sam doda zmienną `BLOB_READ_WRITE_TOKEN` do projektu.
2. Skopiuj ten token do pliku `.env.local` w katalogu projektu (plik jest ignorowany przez git):
   ```bash
   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
   ```
3. Połącz produkcję z tym samym magazynem Blob co skrypty, przez integrację OIDC lub `BLOB_READ_WRITE_TOKEN`. Strona współdzieli spis mediów między podstronami i odświeża go w tle przy pierwszym wejściu po upływie 3 godzin. Jeśli chcesz opublikować zmianę od razu, zapisz aktualny `src/lib/media-manifest.json` poleceniem `npm run media:sync` i wdróż projekt z tym plikiem.

Aktualne tła marki, zdjęcie w slocie `home/social-works/2` i cztery sloty wideo korzystają z wersjonowanych plików statycznych w `public/media-static/`. Powiązania w `src/lib/media-static.json` obowiązują dla konkretnego adresu i daty wgrania do Blob. Po zmianie w slocie strona wybierze nowy plik z Blob przy kolejnym odświeżeniu spisu. Do nowych klipów na karty używaj skompresowanego MP4 (H.264, AAC, z włączonym Fast Start), najlepiej o szerokości około 900 px dla pionowych materiałów.

## Jak wgrywać pliki

**Sposób 1 — z komputera (zalecany):** ułóż pliki w folderze `media/` w katalogu projektu dokładnie wg slotów (folder jest ignorowany przez git), np.:

```
media/
  home/hero.mp4
  team/jan-walicki.jpg
  realisations/time2run/cover.jpg
  realisations/time2run/gallery/01.jpg
```

Gotowa struktura folderów jest już w `media/` — w każdym folderze plik `_PLIKI.txt` podpowiada, jakie nazwy plików tam wrzucić. Notatki `_PLIKI.txt` (i wszystkie pliki zaczynające się od `_` lub `.`) nie są wgrywane. Puste foldery nic nie zmieniają — wrzucaj pliki stopniowo.

Potem uruchom:

```bash
npm run media:upload
```

Skrypt publikuje zmienione pliki pod nowymi adresami i na końcu pokazuje liczbę wgranych plików, pominiętych kopii i błędów. Zapisuje też aktualny `src/lib/media-manifest.json`, z którego od razu korzysta lokalny serwer deweloperski. Na produkcji zmiana pojawi się po odświeżeniu współdzielonego spisu lub wdrożeniu najnowszego pliku.

Pliki MOV wymagają lokalnie zainstalowanego FFmpeg dostępnego w `PATH`. Skrypt automatycznie publikuje je jako MP4 (H.264, z dźwiękiem AAC, jeśli występuje) w tym samym slocie. Zachowuje proporcje i ogranicza dłuższy bok do 1920 px. Na przykład `media/realisations-page/hero-social-media.mov` zasila kartę Social Media w hero strony Realizacje. Oryginał zostaje w folderze `media/`.

Przy zamianie zdjęcia na film zachowaj nazwę bez rozszerzenia, np. zamień `featured/branding.jpg` na `featured/branding.mp4`. Gdy w lokalnym folderze są oba pliki, skrypt wybierze ostatnio modyfikowany. Gdy w Blob są obie wersje, strona użyje ostatnio wgranej.

**Sposób 2 — przez panel Vercel:** nowy plik możesz wgrać w Storage → Blob, nadając mu nazwę zgodną ze slotem. W tym trybie wgraj film jako MP4 (H.264). Do podmiany użyj `npm run media:upload`, żeby plik otrzymał nowy adres. `npm run media:sync` aktualizuje lokalną kopię spisu po zmianach w panelu.

## Usuwanie

Usuń w panelu Vercel (Storage → Blob) wszystkie pliki danego slotu, w tym wersje z `.__media-` w nazwie. Po odświeżeniu współdzielonego spisu pojawi się gradient lub inny obraz zastępczy. Uruchom `npm run media:sync`, żeby uaktualnić lokalną kopię spisu.
