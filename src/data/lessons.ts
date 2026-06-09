import type { Lesson } from "../types";

export const lessons: Lesson[] = [
  {
    id: "lesson-1",
    title: "Lekcja 1: Co to jest adres IPv4",
    shortTitle: "IPv4",
    description:
      "Adres IPv4 to numer używany do identyfikowania urządzenia w sieci. Składa się z 32 bitów zapisanych najczęściej jako cztery liczby dziesiętne od 0 do 255.",
    examples: [
      "192.168.1.10 to typowy adres komputera w sieci domowej.",
      "8.8.8.8 to publiczny adres serwera DNS Google.",
      "Każda część adresu, np. 192 albo 168, nazywa się oktetem.",
    ],
    ascii: `
Adres IPv4:

  192 . 168 . 001 . 010
   |     |     |     |
 oktet oktet oktet oktet

Każdy oktet = 8 bitów
4 oktety * 8 bitów = 32 bity
`,
    summary: [
      "IPv4 ma 32 bity.",
      "Zapis dziesiętny ma cztery oktety oddzielone kropkami.",
      "Każdy oktet ma wartość od 0 do 255.",
    ],
    quiz: [
      {
        id: "l1-q1",
        prompt: "Ile bitów ma adres IPv4?",
        options: ["16", "32", "64", "128"],
        answer: "32",
        explanation: "IPv4 zawsze ma 32 bity, czyli 4 oktety po 8 bitów.",
      },
      {
        id: "l1-q2",
        prompt: "Jaka jest największa wartość jednego oktetu?",
        options: ["127", "255", "256", "999"],
        answer: "255",
        explanation: "Oktet ma 8 bitów, a 11111111 w binarnym to 255.",
      },
    ],
  },
  {
    id: "lesson-2",
    title: "Lekcja 2: Budowa adresu IPv4",
    shortTitle: "Budowa",
    description:
      "Adres IPv4 dzieli się na część sieci i część hosta. To, gdzie przebiega granica, zależy od maski podsieci lub zapisu CIDR.",
    examples: [
      "W 192.168.1.10/24 pierwsze 24 bity opisują sieć, a ostatnie 8 bitów opisuje hosta.",
      "Adres hosta wskazuje konkretne urządzenie w danej sieci.",
      "Część sieci jest wspólna dla urządzeń w tej samej podsieci.",
    ],
    ascii: `
Przykład: 192.168.1.10/24

  192      168      1        10
11000000 10101000 00000001 00001010
|________________________| |______|
        sieć /24            host
`,
    summary: [
      "Adres IPv4 można analizować bit po bicie.",
      "Część sieci identyfikuje podsieć.",
      "Część hosta identyfikuje urządzenie w podsieci.",
    ],
    quiz: [
      {
        id: "l2-q1",
        prompt: "W adresie 192.168.1.10/24 ile bitów należy do hosta?",
        options: ["4", "8", "24", "32"],
        answer: "8",
        explanation: "IPv4 ma 32 bity. Jeśli 24 bity są siecią, zostaje 8 bitów hosta.",
      },
      {
        id: "l2-q2",
        prompt: "Co zwykle identyfikuje część hosta?",
        options: ["Konkretną maszynę w sieci", "Typ kabla", "Nazwę dostawcy", "Prędkość łącza"],
        answer: "Konkretną maszynę w sieci",
        explanation: "Część hosta wskazuje konkretne urządzenie wewnątrz podsieci.",
      },
    ],
  },
  {
    id: "lesson-3",
    title: "Lekcja 3: Maska podsieci",
    shortTitle: "Maska",
    description:
      "Maska podsieci pokazuje, które bity adresu są częścią sieci, a które częścią hosta. Bity sieci mają w masce wartość 1, a bity hosta wartość 0.",
    examples: [
      "255.255.255.0 oznacza 24 jedynki i 8 zer.",
      "255.255.255.128 oznacza /25.",
      "Maska musi mieć jedynki od lewej strony bez przerw.",
    ],
    ascii: `
Maska /24:

11111111.11111111.11111111.00000000
|________________________| |______|
          sieć              host

Dziesiętnie:
255.255.255.0
`,
    summary: [
      "Maska oddziela część sieci od części hosta.",
      "Jedynki w masce to część sieci.",
      "Zera w masce to część hosta.",
    ],
    quiz: [
      {
        id: "l3-q1",
        prompt: "Jaka maska odpowiada zapisowi /24?",
        options: ["255.0.0.0", "255.255.0.0", "255.255.255.0", "255.255.255.255"],
        answer: "255.255.255.0",
        explanation: "/24 to 24 jedynki, czyli trzy pełne oktety po 255.",
      },
      {
        id: "l3-q2",
        prompt: "Co oznaczają zera w masce?",
        options: ["Bity hosta", "Bity sieci", "Adres broadcast", "Adres DNS"],
        answer: "Bity hosta",
        explanation: "Zera w masce wskazują bity, które można wykorzystać na hosty.",
      },
    ],
  },
  {
    id: "lesson-4",
    title: "Lekcja 4: CIDR",
    shortTitle: "CIDR",
    description:
      "CIDR to krótki zapis maski. Liczba po ukośniku mówi, ile bitów od lewej strony należy do sieci.",
    examples: [
      "/24 to 255.255.255.0.",
      "/25 to 255.255.255.128.",
      "/26 to 255.255.255.192.",
    ],
    ascii: `
CIDR = liczba jedynek w masce

/26:
11111111.11111111.11111111.11000000
|______________________________|
             26 bitów

Dziesiętnie: 255.255.255.192
`,
    summary: [
      "CIDR skraca zapis maski.",
      "Im większy CIDR, tym mniej adresów hostów.",
      "Do egzaminu warto znać /24, /25, /26, /27, /28, /29 i /30.",
    ],
    quiz: [
      {
        id: "l4-q1",
        prompt: "Jaki CIDR ma maska 255.255.255.192?",
        options: ["/24", "/25", "/26", "/27"],
        answer: "/26",
        explanation: "192 to 11000000, czyli dwa dodatkowe bity sieci po /24. Razem /26.",
      },
      {
        id: "l4-q2",
        prompt: "Co oznacza liczba 26 w zapisie /26?",
        options: ["26 bitów sieci", "26 hostów", "26 podsieci", "26 oktetów"],
        answer: "26 bitów sieci",
        explanation: "W CIDR liczba po ukośniku oznacza liczbę bitów sieci.",
      },
    ],
  },
  {
    id: "lesson-5",
    title: "Lekcja 5: Adres sieci",
    shortTitle: "Adres sieci",
    description:
      "Adres sieci to pierwszy adres w podsieci. Powstaje przez wykonanie operacji AND między adresem IP i maską.",
    examples: [
      "192.168.1.10 AND 255.255.255.0 daje 192.168.1.0.",
      "W adresie sieci wszystkie bity hosta są ustawione na 0.",
      "Adresu sieci nie przypisujemy zwykłemu komputerowi.",
    ],
    ascii: `
IP:     192.168.1.10   11000000.10101000.00000001.00001010
MASKA:  255.255.255.0  11111111.11111111.11111111.00000000
AND:    192.168.1.0    11000000.10101000.00000001.00000000
`,
    summary: [
      "Adres sieci ma zera w części hosta.",
      "Liczymy go operacją AND.",
      "To punkt startowy całej podsieci.",
    ],
    quiz: [
      {
        id: "l5-q1",
        prompt: "Jaki jest adres sieci dla 192.168.1.10/24?",
        options: ["192.168.1.0", "192.168.1.10", "192.168.1.255", "192.168.0.1"],
        answer: "192.168.1.0",
        explanation: "Przy /24 ostatni oktet to część hosta, więc ustawiamy go na 0.",
      },
      {
        id: "l5-q2",
        prompt: "Jaką operacją obliczamy adres sieci?",
        options: ["AND", "OR", "NOT", "XOR"],
        answer: "AND",
        explanation: "Adres sieci to wynik operacji bitowej IP AND maska.",
      },
    ],
  },
  {
    id: "lesson-6",
    title: "Lekcja 6: Broadcast",
    shortTitle: "Broadcast",
    description:
      "Adres broadcast to ostatni adres w podsieci. Służy do wysyłania informacji do wszystkich hostów w tej podsieci.",
    examples: [
      "Dla 192.168.1.0/24 broadcast to 192.168.1.255.",
      "W broadcast wszystkie bity hosta są ustawione na 1.",
      "Broadcastu nie przypisujemy zwykłemu hostowi.",
    ],
    ascii: `
Sieć /24:

Adres sieci:  192.168.1.0
Hosty:        192.168.1.1 - 192.168.1.254
Broadcast:    192.168.1.255

Bity hosta w broadcast:
11111111
`,
    summary: [
      "Broadcast jest ostatnim adresem podsieci.",
      "Ma jedynki w części hosta.",
      "Nie jest adresem zwykłego komputera.",
    ],
    quiz: [
      {
        id: "l6-q1",
        prompt: "Jaki jest broadcast dla sieci 192.168.1.0/24?",
        options: ["192.168.1.0", "192.168.1.1", "192.168.1.254", "192.168.1.255"],
        answer: "192.168.1.255",
        explanation: "Dla /24 ostatni oktet hosta ma wszystkie bity ustawione na 1, czyli 255.",
      },
      {
        id: "l6-q2",
        prompt: "Czy adres broadcast można przypisać zwykłemu komputerowi?",
        options: ["Tak", "Nie"],
        answer: "Nie",
        explanation: "Broadcast jest adresem specjalnym, więc nie przypisujemy go hostowi.",
      },
    ],
  },
  {
    id: "lesson-7",
    title: "Lekcja 7: Liczba hostów",
    shortTitle: "Hosty",
    description:
      "Liczbę użytecznych hostów w typowej podsieci obliczamy ze wzoru 2^h - 2, gdzie h to liczba bitów hosta.",
    examples: [
      "/24 daje 8 bitów hosta: 2^8 - 2 = 254.",
      "/26 daje 6 bitów hosta: 2^6 - 2 = 62.",
      "Odejmujemy 2, bo adres sieci i broadcast są zarezerwowane.",
    ],
    ascii: `
Przykład /26:

32 bity IPv4 - 26 bitów sieci = 6 bitów hosta

2^6 = 64 adresy
64 - 2 = 62 hosty

zarezerwowane:
- adres sieci
- broadcast
`,
    summary: [
      "Bity hosta = 32 - CIDR.",
      "Użyteczne hosty = 2^bity_hosta - 2.",
      "Adres sieci i broadcast są zarezerwowane.",
    ],
    quiz: [
      {
        id: "l7-q1",
        prompt: "Ile użytecznych hostów ma sieć /24?",
        options: ["128", "254", "255", "256"],
        answer: "254",
        explanation: "/24 zostawia 8 bitów hosta, więc 2^8 - 2 = 254.",
      },
      {
        id: "l7-q2",
        prompt: "Ile bitów hosta ma /27?",
        options: ["3", "5", "8", "27"],
        answer: "5",
        explanation: "32 - 27 = 5 bitów hosta.",
      },
    ],
  },
  {
    id: "lesson-8",
    title: "Lekcja 8: Subnetting",
    shortTitle: "Subnetting",
    description:
      "Subnetting to dzielenie większej sieci na mniejsze podsieci. Robimy to przez pożyczenie bitów z części hosta i dodanie ich do części sieci.",
    examples: [
      "Podział /24 na /26 daje 4 podsieci.",
      "Podsieci /26 w obrębie 192.168.1.0/24 zaczynają się co 64 adresy.",
      "Kolejne sieci to 192.168.1.0, 192.168.1.64, 192.168.1.128 i 192.168.1.192.",
    ],
    ascii: `
192.168.1.0/24 podzielone na /26

/26 ma rozmiar bloku 64 adresy

1) 192.168.1.0   - 192.168.1.63
2) 192.168.1.64  - 192.168.1.127
3) 192.168.1.128 - 192.168.1.191
4) 192.168.1.192 - 192.168.1.255
`,
    summary: [
      "Subnetting zmniejsza podsieci i zwiększa ich liczbę.",
      "Liczba nowych podsieci = 2^(nowy CIDR - stary CIDR).",
      "Rozmiar bloku = 256 - wartość maski w ciekawym oktecie.",
    ],
    quiz: [
      {
        id: "l8-q1",
        prompt: "Ile podsieci /26 powstanie z jednej sieci /24?",
        options: ["2", "4", "8", "16"],
        answer: "4",
        explanation: "Pożyczamy 2 bity: /26 - /24 = 2, więc 2^2 = 4 podsieci.",
      },
      {
        id: "l8-q2",
        prompt: "Co ile adresów zaczynają się podsieci /26 w ostatnim oktecie?",
        options: ["16", "32", "64", "128"],
        answer: "64",
        explanation: "Maska /26 to 255.255.255.192, a 256 - 192 = 64.",
      },
    ],
  },
];
