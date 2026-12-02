# Contentful — blog i realizacje

Contentful zasila listy `/blog` i `/realisations` oraz ich podstrony. Każdy wpis ma jedno główne medium i galerię z dowolną kolejnością zdjęć i filmów. Główne medium realizacji jest okładką jej podstrony i tłem po najechaniu lub ustawieniu fokusu na tej realizacji w sekcji „Wybrane realizacje”. Film w tle odtwarza się w wyciszonej pętli. Filmy na podstronach mają przyciski odtwarzania i sterowanie dźwiękiem. Media marki, strony głównej i oddzielnych kart usług na stronie Realizacje są edytowane w Vercel Blob. [Instrukcja Vercel Blob](MEDIA.md)

## 1. Przygotuj Space i środowisko

1. Zaloguj się do Contentful i otwórz istniejący Space dla strony lub utwórz nowy. Wybierz środowisko, w którym chcesz publikować, np. `master`.
2. Sprawdź locale w ustawieniach środowiska. Strona domyślnie czyta domyślne locale. Jeśli treść jest w innym locale, zapisz jego dokładny kod, np. `pl`.
3. W **Settings → API keys** dodaj klucz i zezwól mu na odczyt wybranego środowiska. Zapisz **Space ID**, **Environment ID** i **Content Delivery API access token**. Wystarczy token Delivery, który odczytuje opublikowane wpisy i pliki. [Klucze API](https://www.contentful.com/developers/docs/references/authentication/) · [Dostęp do środowisk](https://www.contentful.com/developers/docs/concepts/multiple-environments/)

## 2. Utwórz i opublikuj modele treści

Najkrótsza ścieżka to skrypt z repozytorium (Node.js 22.18+ lub 24). Skrypt tworzy model **Realizacja** i dodaje obsługę filmów oraz galerii do istniejącego modelu **Wpis na blogu** o ID `blogPost`. W trybie `--model-only` pracuje wyłącznie na modelach.

1. W **Settings → CMA tokens** utwórz tymczasowy **Content Management API personal access token** użytkownika z uprawnieniami do zmiany modeli. Wpisz go jako `CONTENTFUL_MANAGEMENT_TOKEN` do lokalnego `.env.local`. Dodaj też `CONTENTFUL_SPACE_ID`, `CONTENTFUL_ENVIRONMENT` i w razie potrzeby `CONTENTFUL_REGION=eu`. [Tokeny Management API](https://www.contentful.com/developers/docs/references/authentication/#the-content-management-api)
2. Z katalogu projektu uruchom podgląd, a następnie właściwą konfigurację.

   ```bash
   npm run contentful:seed -- --model-only --dry-run
   npm run contentful:seed -- --model-only
   ```

3. Sprawdź oba modele w zakładce **Content model**. Po konfiguracji usuń token Management z lokalnej konfiguracji. Strona do działania potrzebuje wyłącznie Delivery API.

Jeżeli Contentful zwraca `OrganizationAccessGrantRequired`, w **Settings → CMA tokens** kliknij **Authorize** przy organizacji, do której należy Space, i dokończ logowanie, jeśli Contentful o nie poprosi. [Autoryzacja tokenu dla organizacji](https://www.contentful.com/help/faq/personal-access-tokens/#how-do-i-authorize-a-token-for-an-organization)

Modele możesz też utworzyć ręcznie w **Content model → Add content type**. Użyj dokładnych ID z tabel i ustaw `title` jako pole wyświetlane w edytorze. W obu typach zaznacz unikalność `slug` i ustaw wzorzec `^[a-z0-9]+(?:-[a-z0-9]+)*$`. Dla `cover` wybierz **Media → One file**, a dla `gallery` **Media → Many files**. W obu polach zezwól na **Image** i **Video**. Kliknij **Save**, żeby zastosować zmiany. [Tworzenie typu treści](https://www.contentful.com/help/content-types/create-a-content-type/) · [Pola i walidacje](https://www.contentful.com/developers/docs/references/content-management-api/content-types/)

### Wpis na blogu — `blogPost`

| ID pola | Typ w Contentful | Wymagane | Ustawienie |
|---|---|---|---|
| `slug` | Short text | tak | adres `/blog/<slug>`, np. `jak-zaplanowac-feed` |
| `title` | Short text | tak | tytuł |
| `excerpt` | Long text | tak | zajawka na liście i opis SEO |
| `category` | Short text | tak | lista wartości: `Social Media`, `Strony WWW`, `Pozycjonowanie`, `Kampanie Ads`, `Branding`, `Inne` |
| `date` | Date and time | tak | data publikacji. Najnowszy wpis trafia na górę |
| `readingTime` | Integer | | minuty, minimum 1 |
| `author` | Short text | | imię i nazwisko |
| `body` | Rich text | tak | treść artykułu, np. akapity, nagłówki, listy, cytaty i linki |
| `cover` | Media → One file | | główne zdjęcie lub film |
| `gallery` | Media → Many files | | dodatkowe zdjęcia i filmy pod treścią artykułu |

### Realizacja — `realisation`

| ID pola | Typ w Contentful | Wymagane | Ustawienie |
|---|---|---|---|
| `slug` | Short text | tak | adres `/realisations/<slug>`, np. `time2run` |
| `title` | Short text | tak | nazwa realizacji |
| `client` | Short text | tak | nazwa klienta |
| `capability` | Short text | tak | lista wartości: `social-media`, `strony-www`, `pozycjonowanie`, `kampanie-ads`, `branding` |
| `year` | Integer | tak | rok, np. `2026` |
| `summary` | Long text → Markdown | tak | opis projektu i efektów. Strona wyświetla formatowanie i media wstawione w opisie, a tekst pierwszego akapitu trafia do opisu SEO |
| `url` | Short text | | publiczny adres projektu z `https://` lub `http://` |
| `cover` | Media → One file | | zdjęcie lub film na podstronie i w tle po najechaniu na realizację |
| `gallery` | Media → Many files | | dodatkowe zdjęcia i filmy pod okładką |

## 3. Dodaj treści i multimedia

1. W zakładce **Media** dodaj pliki i opublikuj je. Dla obrazów wpisz opis w polu **Description**, które strona wykorzystuje jako tekst alternatywny. Do filmów użyj MP4 z wideo H.264 i, jeśli potrzebujesz dźwięku, audio AAC. Materiały MOV wyeksportuj do takiego MP4 przed wgraniem. [Dodawanie plików](https://www.contentful.com/help/media/managing-assets/adding-new-assets/) · [Publikowanie plików](https://www.contentful.com/help/media/managing-assets/publish-an-asset/)
2. W zakładce **Content** utwórz wpis typu **Wpis na blogu** lub **Realizacja**. Wybierz jedno medium główne i dodaj w galerii tyle plików, ile potrzebujesz. Ustaw kolejność w edytorze galerii i opublikuj wpis. Brak okładki daje gradient marki. [Linkowanie opublikowanych plików](https://www.contentful.com/developers/docs/concepts/links/)
3. Jeśli chcesz zachować obecne podstrony, przenieś je przed przełączeniem produkcji i zachowaj ich slugi. Pliki dotychczasowych realizacji skopiuj z `media/realisations/` lub Vercel Blob do Contentful. Możesz ręcznie uzupełnić treści albo jednorazowo zaimportować tekst pięciu przykładowych wpisów oraz trzech realizacji z repozytorium. Import zapisuje treść w domyślnym locale środowiska. Używa stałych ID i ponowne uruchomienie może nadpisać te rekordy. Najpierw sprawdź listę w trybie podglądu.

   ```bash
   npm run contentful:seed -- --with-realisations --dry-run
   npm run contentful:seed -- --with-realisations
   ```

## 4. Podłącz i zweryfikuj stronę

Wpisz poniższe zmienne do `.env.local` oraz w Vercel w **Settings → Environment Variables**. Najpierw przypisz je do **Preview** i uruchom wdrożenie testowe. Po sprawdzeniu przypisz je do **Production** i wdróż kod na produkcję. Vercel stosuje nowe wartości przy kolejnym wdrożeniu. [Konfiguracja Vercel](https://vercel.com/docs/environment-variables/managing-environment-variables)

```dotenv
CONTENTFUL_SPACE_ID=twoje_space_id
CONTENTFUL_ENVIRONMENT=master
CONTENTFUL_DELIVERY_TOKEN=twoj_delivery_token
```

`CONTENTFUL_LOCALE` jest potrzebne, jeśli strona ma użyć locale innego niż domyślne. `CONTENTFUL_REGION=eu` ustaw tylko dla Space z opcją **EU data residency**. Token Delivery wpisz bezpośrednio do `.env.local` i Vercel. Space ID, Environment ID, locale i region możesz przekazać bez tokenu. Token Preview, token Management na serwerze i webhook są zbędne do publikowania treści. [Regiony Contentful](https://www.contentful.com/developers/docs/platform/eu-data-residency/)

1. Opublikuj po jednym wpisie każdego typu. Przetestuj zdjęcie i film jako okładkę oraz mieszaną galerię.
2. Otwórz `/blog` i `/realisations`. Wejdź w nowe podstrony po slugu. Na liście realizacji najedź na wybraną pozycję lub ustaw na niej fokus klawiaturą i sprawdź, czy tło pokazuje jej okładkę.
3. Jeżeli wpisu brakuje, sprawdź **Publish** na wpisie i plikach, Environment ID, locale oraz dostęp klucza Delivery do środowiska. Serwer odświeża pamięć podręczną przy ruchu na stronie po 60 sekundach. Nowy slug działa bez ponownego wdrożenia.

Przed dodaniem zmiennych strona wyświetla treści z repozytorium i starsze media realizacji z Blob. Po podłączeniu w blogu i na liście realizacji pojawiają się opublikowane rekordy z wybranego środowiska Contentful.
