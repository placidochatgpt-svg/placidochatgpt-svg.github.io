# Fonti del catalogo Quiz a tempo

## Espansione Film — dettagli MCU

Le domande contenute in `film-expansion.js` sono adattamenti in lingua italiana, con formulazione e opzioni curate per Marvel Italia Fans, di fatti presenti nel dataset pubblico [Marvel Details](https://github.com/dugwdn/marvel-details), file `public/data/trivia.json`. Il dataset dichiara come fonte originaria la **Marvel Cinematic Universe Wiki (Fandom)** e come licenza **Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0)**.

- Fonte del dataset: https://github.com/dugwdn/marvel-details
- Licenza dichiarata dal dataset: https://creativecommons.org/licenses/by-sa/3.0/
- Le fonti puntuali sono conservate nel campo `source` di ogni domanda.
- Il solo contenuto editoriale adattato in `film-expansion.js` è distribuito secondo CC BY-SA 3.0; il codice del sito resta disciplinato dalle proprie condizioni.

## Espansione Fumetti — riferimenti editoriali

Le domande contenute in `comics-expansion.js` sono adattamenti in lingua italiana di riferimenti ai fumetti presenti nel dataset [Marvel Details](https://github.com/dugwdn/marvel-details), `public/data/trivia.json`. Il dataset indica come fonte la **Marvel Cinematic Universe Wiki (Fandom)** e la licenza **CC BY-SA 3.0**. Le domande sono state riscritte per chiedere direttamente il dato fumettistico; il collegamento alla pagina di origine è conservato nel campo `source`.

## Domande Fumetti — sostituzione del censimento storico

Il file `comics-character-data.js` conteneva inizialmente 566 domande derivate dal dataset [FiveThirtyEight — Comic Characters](https://github.com/fivethirtyeight/data/tree/master/comic-characters), file `marvel-wikia-data.csv`. Il dataset originale raccoglieva personaggi e conteggi di apparizioni in una fotografia storica del 2014.

- Fonte storica del dataset iniziale: https://github.com/fivethirtyeight/data/blob/master/comic-characters/marvel-wikia-data.csv
- Licenza del repository originale: **Creative Commons Attribution 4.0 International (CC BY 4.0)** — https://creativecommons.org/licenses/by/4.0/
- **Stato attuale:** le 566 domande statistiche sono state tutte sostituite, attraverso 25 revisioni editoriali, con quesiti originali di lore fumettistica, ciascuno con fonte puntuale e `sourcePool` editoriale.
- La banca attiva non utilizza più conteggi storici delle apparizioni come domande; il riferimento FiveThirtyEight resta esclusivamente come tracciabilità del dataset precedente.

## Quiz Film — dettagli e riferimenti MCU

Il file `film-trivia-bank.js` aggiunge domande originali in italiano costruite a partire da dettagli di scena, citazioni e collegamenti del Marvel Cinematic Universe. Ogni voce conserva nel campo `source` il collegamento alla relativa pagina Trivia del Marvel Cinematic Universe Wiki su Fandom. Le domande e le spiegazioni sono state formulate come parafrasi originali; i riferimenti con attribuzioni discordanti o non sufficientemente determinate sono stati esclusi.

- Indice di ricerca: https://github.com/dugwdn/marvel-details
- Le fonti puntuali sono riportate direttamente nei singoli record della banca.
## Espansione Film — dettagli MCU aggiuntivi

Il file `film-details-expansion.js` contiene 427 domande originali in italiano, adattate da 60 dettagli del dataset [Marvel Details](https://github.com/dugwdn/marvel-details), `public/data/trivia.json`. Il dataset dichiara come fonte le pagine Trivia della Marvel Cinematic Universe Wiki (Fandom) e la licenza **Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0)**.

- Dataset e attribuzione: https://github.com/dugwdn/marvel-details
- Licenza dichiarata: https://creativecommons.org/licenses/by-sa/3.0/
- Ogni domanda conserva `source` (riferimento editoriale specifico) e `wikiSource` (pagina Trivia del titolo).
- Le domande sono parafrasi italiane, non traduzioni letterali; i quesiti ambigui o basati su interpretazioni non confermate sono esclusi.


## Riequilibrio difficoltà del catalogo Film

94 domande del catalogo importato in `film.js`, precedentemente concentrate nel livello Difficile, sono state riclassificate in base alla complessità effettiva: 23 Facile, 13 Medio, 15 Esperto e 43 Leggendario. Le domande e le relative fonti non sono state modificate. Il catalogo Film raggiunge così 500 domande per ciascuno dei cinque livelli.


## Revisione editoriale delle difficoltà — 15 dicembre 2026

Prima passata mirata: 85 riclassificazioni e sei correzioni di formulazione o chiave. Identità, poteri e personaggi noti ai livelli iniziali; dettagli di scena, albi, date e dati statistici ai livelli superiori. Il totale per categoria e livello non cambia. Le 566 domande del censimento storico 2014 rimangono attribuite al dataset originale; la loro pertinenza ludica, soprattutto i conteggi esatti, resta da rivedere e sostituire progressivamente con lore autentica. Questa revisione non equivale a una validazione semantica integrale di tutte le 5.091 domande.


## Seconda revisione editoriale — 15 dicembre 2026

Sostituite 26 domande del censimento storico (18 Facile, 8 Medio) con quesiti originali su personaggi, poteri, oggetti e gruppi. Le nuove voci nel file comics-character-data.js hanno sourcePool editoriale separato e una fonte puntuale Marvel Database. Corrette inoltre 10 formulazioni, chiavi o spiegazioni dei cataloghi importati Film e Fumetti; invariati conteggi per livello. Le fonti esterne specifiche sono nei singoli record. Il lavoro sulla qualità editoriale rimane progressivo.


## Terza revisione editoriale — 15 dicembre 2026

Sostituite 16 domande statistiche e 8 quesiti importati (sette ripetizioni concettuali o a basso valore e un errore di continuità su Stormbreaker). Le 24 nuove voci citano Marvel Comics, Marvel Database o ComicBook.com. Quattro ulteriori formulazioni o spiegazioni corrette. Conteggi per categoria e difficoltà invariati; fonti e precedenti revisioni preservate.


## Quarta revisione editoriale — 15 dicembre 2026

Sostituite 26 domande del censimento storico e 6 domande importate ripetitive o errate. 32 nuove voci con fonti puntuali consultate (Marvel Comics, Marvel Database, MarvelDirectory), livelli conservati, 5 correzioni aggiuntive. Revisione semantica integrale ancora in corso.


## Quinta revisione editoriale — 15 dicembre 2026

Sostituite 34 domande del censimento storico e 4 domande importate ripetitive o poco informative. 38 nuove voci su Spider-Man 2099, le Spider-Woman, Alpha Flight, New Warriors e Guardiani originari, con fonti puntuali consultate (Marvel Database, Marvel Comics, GCD, schede di continuity e albi). Conteggi per livello invariati. Le domande su fonti secondarie rimangono soggette alla revisione semantica integrale.


## Sesta revisione editoriale — 15 dicembre 2026

Sostituite 12 domande statistiche con quesiti originali su Power Pack, Inumani e Runaways, conservando il livello di ciascun record sostituito. Fonti puntuali consultate: Marvel Database, MarvelDirectory e ComicBook.com. Avanzamento sostituzione del censimento storico: 114/566 (20.14%), 452 rimanenti. Verifiche locali della banca: ID e testi normalizzati univoci, quattro opzioni distinte, indici validi; nessuna attestazione di revisione integrale o di collaudo browser.


## Settima revisione editoriale — 15 dicembre 2026

Sostituite 20 domande statistiche con quesiti su Werewolf by Night, Elsa Bloodstone, Machine Man, Sleepwalker, Deathlok, Brother Voodoo e Darkhold. Fonti consultate: Marvel Database, Grand Comics Database e Marvel Comics; riferimenti individuali nei record. Conservate numerosità e difficoltà. Controllati ID, unicità testuale normalizzata rispetto alla banca e ai quesiti importati, quattro alternative distinte e indici di risposta. Avanzamento sostituzione del censimento storico: 134/566 (23.67%), 432 rimanenti. Non equivale a verifica semantica integrale del catalogo.


## Ottava revisione editoriale — 15 dicembre 2026

Sostituite 22 domande statistiche con quesiti su Excalibur, Mojoworld e Technet. Riferimenti individuali dai risultati indicizzati di Grand Comics Database, Marvel Database, MarvelDirectory, ComicsBox, UncannyXMen.net e altre fonti secondarie. Alcune pagine Fandom non erano direttamente apribili: usati solo fatti riscontrabili negli estratti. Controllati ID, unicità testuale normalizzata nella banca e nei quesiti importati, quattro alternative distinte, indici di risposta e distribuzione dei livelli. Avanzamento sostituzione del censimento storico: 156/566 (27.56%), 410 rimanenti. Non equivale a verifica semantica integrale del catalogo né a collaudo browser.


## Nona revisione editoriale — 15 dicembre 2026

Sostituite 22 domande statistiche con quesiti su Quasar, Jack of Hearts, Blue Marvel, Darkstar, Winter Guard e Red Guardian. Fonti consultate tramite pagine e/o estratti indicizzati: Marvel Comics, Marvel Database, Grand Comics Database, MarvelDirectory e schede specialistiche. Evitate prime apparizioni con fonti discordanti (Jack of Hearts, Ursa Major). Controllati ID, unicità testuale normalizzata nella banca e nei quesiti importati, quattro alternative distinte, indici di risposta e distribuzione dei livelli. Avanzamento sostituzione del censimento storico: 178/566 (31.45%), 388 rimanenti. Non equivale a verifica semantica integrale del catalogo né a collaudo browser.


## Decima revisione editoriale — 15 dicembre 2026

Sostituite 23 domande statistiche con quesiti sui New Mutants. Fonti puntuali riscontrate tramite ricerca web: catalogo ufficiale Marvel Comics e schede di personaggi e albi di UncannyXMen.net; per il debutto di Karma anche Kapow. Evitati quesiti quasi duplicati nel nuovo blocco. Controllati ID, unicità testuale normalizzata rispetto alla banca e ai cataloghi importati/core/expansion, quattro alternative distinte, indici di risposta e distribuzione dei livelli. Avanzamento sostituzione del censimento storico: 201/566 (35.51%), 365 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Undicesima revisione editoriale — 15 dicembre 2026

Sostituite 22 domande statistiche con quesiti sui West Coast Avengers, Wonder Man, Tigra, Mockingbird, U.S.Agent, Firebird e Living Lightning. Riscontri puntuali tramite risultati della ricerca web su Marvel Comics, Grand Comics Database, Marvel Database e fonti specialistiche; non tutte le pagine sono state lette integralmente. Verificati ID, unicità testuale normalizzata dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici di risposta e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva. Avanzamento sostituzione del censimento storico: 223/566 (39.40%), 343 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Dodicesima revisione editoriale — 15 dicembre 2026

Sostituite 21 domande statistiche con quesiti originali su Generation X, Chamber, Husk, Synch, Skin ed Emplate. Fonti puntuali riscontrate tramite estratti indicizzati di UncannyXMen.net (schede e sinossi di albi); apertura integrale non disponibile. Quesiti formulati in italiano, con spiegazioni e riferimenti specifici. Verificati ID, unicità testuale normalizzata dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva. Avanzamento sostituzione del censimento storico: 244/566 (43.11%), 322 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Tredicesima revisione editoriale — 15 dicembre 2026

Sostituite 22 domande statistiche con quesiti originali sulle diverse formazioni dei Thunderbolts e sui loro membri. Fonti: catalogo ufficiale Marvel e ComicBook.com consultati direttamente, Grand Comics Database e Marvel Database tramite estratti indicizzati quando l'apertura integrale non era disponibile. Verificati ID, unicità testuale normalizzata dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva. Avanzamento sostituzione del censimento storico: 266/566 (47.00%), 300 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Quattordicesima revisione editoriale — 15 dicembre 2026

Sostituite 22 domande statistiche con quesiti originali su Inumani, NuHumans, serie Black Bolt e vicende della famiglia reale. Riscontri tramite risultati di ricerca di Marvel Comics, Marvel Database, ComicBook.com, Den of Geek, ComicsBox e altre fonti; alcune pagine Fandom non accessibili integralmente, utilizzati estratti indicizzati. Verificati ID, unicità testuale normalizzata dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva. Avanzamento sostituzione del censimento storico: 288/566 (50.88%), 278 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.

Nota di ricontrollo: Blinky è una telepate aliena, non una Inumana; corretta la formulazione del quesito p14_019 senza alterare risposta o livello.


## Quindicesima revisione editoriale — 15 dicembre 2026

Sostituite 24 domande statistiche con quesiti sui New Warriors, Firestar, Justice, Rage, Microbe, Debrii, Psionex e Folding Circle. Riscontri mediante ricerca web: New Warriors Dot Com (anche pagine complete), UncannyXMen.net, Grand Comics Database, Kapow, Mighty Avengers e Marvel Database; alcuni siti accessibili soltanto tramite estratti indicizzati. Verificati ID, unicità testuale normalizzata dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva. Avanzamento sostituzione del censimento storico: 312/566 (55.12%), 254 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Sedicesima revisione editoriale — 15 dicembre 2026

Sostituite 20 domande statistiche con quesiti sui nemici di Spider-Man, Fantastici Quattro, Alpha Flight, Future Foundation e araldi di Galactus. Riscontri da liste di lettura ufficiali Marvel consultate e schede specialistiche (risultati indicizzati Marvel Database, UncannyXMen, Grand Comics Database, Comic Vine, ComicBook e MarvelDirectory). Verificati ID, unicità testuale normalizzata dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva. Avanzamento sostituzione del censimento storico: 332/566 (58.66%), 234 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Diciassettesima revisione editoriale — 15 dicembre 2026

Sostituite 23 domande statistiche con quesiti su Thor, Asgard, Titania, Absorbing Man, Wrecking Crew, Malekith e Kurse. Consultate guide ufficiali Marvel, Grand Comics Database, MarvelDirectory, Nerdist, Marvel Database e altre schede indicizzate; riferimenti puntuali nei record. Corretto inoltre un quesito importato che confondeva l'assorbimento delle proprietà della materia con l'assorbimento di poteri: q2500_07_048. Tale correzione non è inclusa nel conteggio delle sostituzioni. Verificati ID, unicità testuale normalizzata dei nuovi quesiti nelle quattro banche Fumetto, quattro alternative distinte, indici validi e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva. Avanzamento sostituzione del censimento storico: 355/566 (62.72%), 211 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Diciottesima revisione editoriale — 15 dicembre 2026

Sostituite 24 domande statistiche con quesiti su Luke Cage, Iron Fist, Misty Knight, Colleen Wing e le Armi Immortali. Fonti puntuali riscontrate tramite ricerca web: Marvel Comics, Marvel Database, ComicsBox, ComicBook.com, Grand Comics Database e altre schede bibliografiche; alcuni riscontri si limitano agli estratti indicizzati. Verificati ID, unicità testuale normalizzata dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva. Avanzamento sostituzione del censimento storico: 379/566 (66.96%), 187 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Diciannovesima revisione editoriale — 15 dicembre 2026

Sostituite 22 domande statistiche con quesiti su Hydro-Man, Lizard, Morbius, Mysterio, Gatta Nera, Puma, Molten Man, Tombstone e Goblin. Riscontri da guide Marvel, MarvelDirectory e SpiderFan lette direttamente, estratti indicizzati Marvel Database, Grand Comics Database e altre schede bibliografiche. Distinto primo cameo di Tombstone da prima apparizione completa. Corretto inoltre il riferimento improprio a Oscorp nella domanda importata q2500_03_111; non contato fra le sostituzioni. Verificati ID, unicità testuale normalizzata dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva. Avanzamento sostituzione del censimento storico: 401/566 (70.85%), 165 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Ventesima revisione editoriale — 15 dicembre 2026

Sostituite 20 domande statistiche (5 Medio, 8 Esperto, 7 Leggendario) con quesiti sugli Agents of Atlas e sui Great Lakes Avengers. Riscontri da Marvel Database e Grand Comics Database (alcuni tramite estratti indicizzati). Corrette inoltre tre formulazioni nel catalogo core: natura di Venus, potere del suo canto e distinzione del Marvel Boy del 1950 dalle incarnazioni precedenti. Queste tre correzioni non rientrano nel conteggio delle sostituzioni. Verificati ID e testi normalizzati dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi, serializzazione JSON e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva. Avanzamento sostituzione del censimento storico: 421/566 (74.38%), 145 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Ventunesima revisione editoriale — 15 dicembre 2026

Sostituite 32 domande statistiche (10 Facile, 11 Esperto, 11 Leggendario) con quesiti sugli U-Foes, la Squadra Distruttrice e alcuni avversari dei Fantastici Quattro. Riscontri da Marvel Database, Grand Comics Database, MarvelDirectory, Nerdist, ComicsBox e altre schede bibliografiche, in parte da estratti indicizzati. Distinto il cameo della Squadra Distruttrice nel numero 17 di Defenders dal racconto di origine nel numero 18. Verificati ID e testi normalizzati dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi, serializzazione JSON e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva e le difficoltà sono stime editoriali. Avanzamento sostituzione del censimento storico: 453/566 (80.04%), 113 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Ventiduesima revisione editoriale — 15 dicembre 2026

Sostituite 30 domande statistiche (8 Facile, 10 Esperto, 12 Leggendario) con quesiti su Doctor Strange e il suo universo mistico, inclusi Strange Tales, Last Days of Magic, Triumph and Torment e Damnation. Fonti Marvel Comics, MarvelDirectory e ComicsBox consultate direttamente; riscontri su Marvel Database, Grand Comics Database e altre schede bibliografiche in parte da estratti indicizzati, dato il blocco di accesso diretto. Verificati ID e testi normalizzati dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi, serializzazione JSON e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva e le difficoltà sono stime editoriali. Avanzamento sostituzione del censimento storico: 483/566 (85.34%), 83 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.

Correzione aggiuntiva non conteggiata: la domanda importata q2500_04_184 confondeva l'Antico di Terra-616 con la versione cinematografica e ripeteva il quesito sul predecessore di Strange. Sostituita da un quesito di livello Medio sulla città della Strange Academy, con fonte Marvel Comics.


## Ventitreesima revisione editoriale — 15 dicembre 2026

Sostituite 30 domande statistiche (10 Facile, 10 Esperto, 10 Leggendario) con quesiti su Dracula, Werewolf by Night, Man-Thing, Nightstalkers e altri personaggi horror. Consultate direttamente sinossi Black Gate, ComicsBox e MyComicShop; confrontati estratti indicizzati Marvel Database, MarvelDirectory, Grand Comics Database e altre schede. Distinte Lilith Drake e la Madre dei Demoni. Verificati ID e testi normalizzati dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi, serializzazione JSON e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva e le difficoltà sono stime editoriali. Avanzamento sostituzione del censimento storico: 513/566 (90.64%), 53 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Ventiquattresima revisione editoriale — 15 dicembre 2026

Sostituite 30 domande statistiche (10 Facile, 9 Esperto, 11 Leggendario) con quesiti su Ka-Zar, Shanna, Sauron, Alto Evoluzionario, Graviton, Living Laser e Conte Nefaria. Riscontri su estratti indicizzati di Grand Comics Database, Marvel Database, Mighty Avengers/UncannyXMen.net e altre fonti specialistiche; l'accesso diretto a diversi siti non è riuscito, pertanto non si attesta la lettura integrale degli albi o delle schede. Verificati ID e testi normalizzati dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi, serializzazione JSON e distribuzione dei livelli. La verifica di equivalenza semantica non è esaustiva e le difficoltà sono stime editoriali. Avanzamento sostituzione del censimento storico: 543/566 (95.94%), 23 rimanenti. Non equivale a verifica semantica integrale del catalogo, né a collaudo browser.


## Venticinquesima revisione editoriale — 15 dicembre 2026

Sostituite le ultime 23 domande statistiche (6 Facile, 7 Esperto, 10 Leggendario) con quesiti sugli Exiles, i poteri dei membri, il Tallus e missioni specifiche della serie del 2001. Riscontri attraverso estratti indicizzati di Marvel Comics, Marvel Database, UncannyXMen.net, MightyAvengers.net e Key Collector Comics; l'apertura diretta della scheda di Exiles #1 su UncannyXMen.net non è riuscita. Non si attesta la lettura integrale degli albi. Verificati ID e testi normalizzati dei nuovi quesiti rispetto alle quattro banche Fumetto, quattro alternative distinte, indici validi, serializzazione JSON e distribuzione dei livelli. Le difficoltà sono stime editoriali. Avanzamento sostituzione del censimento storico: 566/566 (100%), zero rimanenti. Questo chiude la sostituzione delle domande statistiche, non la verifica semantica integrale del catalogo né il collaudo browser.


## Revisione funzionale — rotazione e difficoltà

Il filtro per categoria e difficoltà era già esatto, ma le estrazioni ripartivano da zero a ogni partita e numerosi quesiti editoriali equivalenti avevano livelli discordanti. Introdotta rotazione per profilo/dispositivo, condivisa da Film, Fumetti, Misto e varianti singleplayer a tempo: prima i fatti non visti, esclusione dei duplicati testuali e di alcune varianti equivalenti riconosciute, bilanciamento tra categorie quando possibile, riuso quando i quesiti disponibili sono esauriti. Registrazione alla visualizzazione, non alla prenotazione della partita; fallback in memoria quando localStorage non è disponibile. Corrette 115 etichette manifestamente incongruenti (40 film importati, 31 fumetti importati, 44 trivia film). Non è una validazione semantica integrale, né garantisce ancora 500 quesiti unici effettivi per livello. Aggiornate le versioni degli import e dell'entrypoint per invalidare la cache. Regole di tempo, vite e punti invariate. Test unitari sintetici: filtro, equilibrio Misto 5/5, assenza di ripetizioni fino a esaurimento, ripristino dello storico. Collaudo browser e verifica distribuzione effettiva da completare.


## Quiz a tempo — revisione difficoltà e rotazione (15 dicembre 2026)

- Il catalogo mantiene 5.091 record: Film 500 per ciascun livello; Fumetti 511 Facile, 515 Medio, 540 Difficile, 509 Esperto e 516 Leggendario.
- La rotazione per profilo/dispositivo conserva gli ID già visualizzati, esclude fatti duplicati o quasi duplicati dalla stessa estrazione e bilancia Misto tra Film e Fumetti quando entrambe le categorie hanno disponibilità.
- La cronologia viene registrata quando la domanda viene mostrata, non quando viene prenotata la partita; il filtro di categoria e livello resta rigoroso.
- Prima revisione editoriale: riclassificazione delle curiosità cinematografiche per distinguere fatti di trama, dettagli di scena, camei/riferimenti e riferimenti bibliografici; prime apparizioni a fumetti portate a Leggendario e quesiti di continuity approfondita a Esperto.
- Le soglie 500 sono conteggi di record. La rotazione applica anche la deduplicazione semantica; in alcune sezioni Film il numero di fatti distinti giocabili resta inferiore a 500 e richiede un'espansione editoriale dedicata prima della dichiarazione di completamento.
- Regole di difficoltà: Facile = personaggi, luoghi e fatti centrali; Medio = conoscenza di supporto e dettagli riconoscibili; Difficile = scene, oggetti e continuità specifiche; Esperto = riferimenti, personaggi e collegamenti poco comuni; Leggendario = numeri, date, prime apparizioni e dettagli nascosti molto specifici.

## Espansione Film — riequilibrio dei fatti unici (15 dicembre 2026)

Il file `film-tier-balance.js` aggiunge 23 quesiti editoriali originali per portare ogni sezione Film ad almeno 500 fatti distinti effettivamente selezionabili dopo la deduplicazione della rotazione: 11 Facile, 2 Medio, 5 Difficile, 3 Esperto e 2 Leggendario. I quesiti coprono Thunderbolts*, Captain America: Brave New World, The Fantastic Four: First Steps, Ironheart e Daredevil: Born Again. Ogni voce conserva una fonte puntuale nel campo `source`; le formulazioni e le alternative sono originali.

- Thunderbolts*: O.X.E. Vault, posizione, appartenenza e scontro con Taskmaster — https://marvelcinematicuniverse.fandom.com/wiki/O.X.E._Vault e https://marvelcinematicuniverse.fandom.com/wiki/Battle_at_the_O.X.E._Vault
- Captain America: Brave New World: adamantio, Ozaki, Camp Echo One e accordi Ozaki-Ross — https://marvelcinematicuniverse.fandom.com/wiki/Captain_America%3A_Brave_New_World
- The Fantastic Four: First Steps: Terra-828, Harvey Elder, cast e riferimenti a Fantastic Four #10 e #13 — https://marvelcinematicuniverse.fandom.com/wiki/The_Fantastic_Four%3A_First_Steps e https://marvelcinematicuniverse.fandom.com/wiki/The_Fantastic_Four%3A_First_Steps/Trivia
- Ironheart: N.A.T.A.L.I.E., Natalie Washington, Griot e Chicago — https://marvelcinematicuniverse.fandom.com/wiki/Ironheart e https://marvelcinematicuniverse.fandom.com/wiki/N.A.T.A.L.I.E.
- Daredevil: Born Again: titoli di episodio e Safer Streets Initiative — https://marvelcinematicuniverse.fandom.com/wiki/Daredevil%3A_Born_Again/Trivia

## Deduplicazione della rotazione

La somiglianza lessicale è stata resa conservativa: una risposta condivisa non basta più a fondere due quesiti. L'accorpamento automatico richiede spiegazione identica e alta somiglianza della domanda, oppure opzioni identiche e somiglianza molto alta. Le equivalenze con formulazioni diverse sono gestite da una lista editoriale esplicita di fatti verificati. In questo modo, per esempio, domande sullo stesso regista riferite a film diversi restano distinte. La regressione verifica sia l'assenza di doppioni equivalenti nelle estrazioni sia la disponibilità di almeno 500 fatti distinti in ciascuna delle dieci sezioni Film/Fumetti × difficoltà.

## Revisione editoriale mirata — 15 dicembre 2026

Il catalogo effettivo in `engine.js` applica 13 correzioni mantenendo gli ID: otto spostamenti di difficoltà (quattro fatti centrali verso Facile, quattro dettagli di localizzazione/cast/episodio verso livelli superiori), più cinque rettifiche di formulazione o risposta. Corrette in particolare la responsabilità di Kurse nella morte di Frigga, la stagione di Victor Timely, la designazione di Mumbattan, l'incantesimo congiunto contro Alioth e il riferimento alla serie Ironheart. Le fonti puntuali sono conservate nelle voci ove disponibili.

La rotazione riconosce l'equivalenza Peter Quill / Star-Lord e protegge le differenze di numero, negazione e ordine temporale prima di fondere automaticamente due domande. Verifica del catalogo risultante: 5.114 record, almeno 500 gruppi selezionabili per ciascuna delle dieci sezioni; prova di due estrazioni consecutive da 20 domande per ogni livello Misto, senza gruppi ripetuti. Le correzioni non costituiscono una certificazione editoriale integrale di tutte le domande.

## Revisione R65 — Fumetti (15 dicembre 2026)

18 ID riesaminati: 10 riclassificazioni di difficoltà e 8 ulteriori riscritture/rettifiche (alcune riclassificazioni comprendono anche miglioramenti del testo). Correzioni: nome di nascita di Wolverine, potere del Monolito Vivente, formulazione del debutto di Adam Warlock, sottrazione dei poteri dell'Arcano, nome del padre di Shang-Chi, ripristino delle 24 ore da parte di Nebula, incarichi di Loki come agente di Asgard, e domanda sul visore di Ciclope. Nove coppie editoriali di fatti equivalenti vengono accorpate nella rotazione, anche tra livelli diversi. Le fonti supplementari includono Grand Comics Database (personaggio 914 e albo 50496), UncannyXMen.net (Living Monolith) e Marvel Database (Loki: Agent of Asgard #1).

Controlli eseguiti sul catalogo risultante: 5.114 ID distinti, quattro opzioni distinte per domanda, indici validi, disponibilità per Film 500/500/501/500/500 e Fumetti 511/514/538/507/513 gruppi distinti per livello. Per ciascuno dei cinque livelli Misto, due estrazioni da 20 con 10 Film e 10 Fumetti nella prima e nessun gruppo ripetuto nella seconda. I gruppi distinti per livello non sono necessariamente distinti tra livelli. La revisione editoriale integrale resta aperta.

## Revisione R66 — Film e serie (15 dicembre 2026)

19 ID riesaminati, mantenendo i conteggi delle difficoltà. Corretti tra l'altro il Peter Parker che combatte un alieno nello spazio, il Prowler di Terra-42, la scena di Jake Lockley, l'incontro di Thor con Strange, il recupero del bracciale di Kamala, la sequenza di Camp Lehigh e la creatura Morris. Quesiti troppo generici dei livelli alti sono stati sostituiti con dettagli di scene, episodi e ambientazioni. Riferimenti supplementari consultati: https://movies.fandom.com/wiki/Spider-Man%3A_No_Way_Home/Transcript ; https://marvel.fandom.com/wiki/Samuel_Sterns_%28Earth-199999%29 ; https://www.gamesradar.com/x-men-97-episode-easter-eggs/ ; https://d23.com/lokis-mcu-origins-explained/ .

Controlli mirati: 5.114 ID e testi normalizzati distinti, quattro opzioni distinte per domanda, indici validi, disponibilità invariata per Film 500/500/501/500/500 e Fumetti 511/514/538/507/513 gruppi distinti per livello. Due estrazioni da 20 per ciascun livello Misto senza ripetizioni tra le due partite simulate. La revisione editoriale completa e il collaudo nel browser restano aperti.

## Revisione R67 — Film Leggendario (15 dicembre 2026)

25 quesiti modificati; 75 ID nel registro cumulativo delle correzioni R64–R67. Eliminati riferimenti al precedente archivio e premesse non dimostrate, chiarite sequenze di Agent Carter, All Hail the King, Loki, Shang-Chi, Deadpool & Wolverine e Across the Spider-Verse. Aggiornate le parole chiave delle risposte sostituite. Fonti consultate per parte del blocco: D23 (https://d23.com/a-to-z/marvel-one-shots/), Disney+ (https://www.disneyplus.com/browse/entity-5e7f5aa1-b3ea-4cd3-983f-c5cda970fb0a), Sony Pictures (https://www.sonypictures.com/movies/spidermanacrossthespiderverse), Murphy's Multiverse (https://www.murphysmultiverse.com/deadpool-wolverine-meet-the-resistance/), TVmaze (https://www.tvmaze.com/recaps/4455/loki-journey-into-mystery-recap). Le altre correzioni non costituiscono una verifica fonte per fonte.

Controlli mirati superati sul catalogo: 5.114 ID e testi normalizzati distinti, quattro opzioni e indici validi, disponibilità per Film 500/500/501/500/500 e Fumetti 511/514/538/507/513 gruppi distinti per livello; due estrazioni da 20 per ciascun livello Misto senza ripetizioni tra le due partite simulate. I livelli editoriali e le equivalenze semantiche non sono ancora integralmente verificati.

## Revisione R68 — calibrazione delle difficoltà (15 dicembre 2026)

72 riclassificazioni editoriali, 36 per categoria. Per ogni categoria sono state spostate 12 domande dal livello Leggendario a Medio, 12 da Medio a Esperto e 12 da Esperto a Leggendario. La rotazione è stata simulata prima del salvataggio: tutte le dieci sezioni conservano almeno 500 gruppi distinti selezionabili. La scelta si basa sulla complessità e specificità del fatto richiesto, non sulla sola difficoltà della produzione/personaggio. Esempi: coordinate/nomi molto noti come Vormir, Arishem, Terra-65 e Duckworld scendono di livello; dettagli specialistici su easter egg, crediti, oggetti e lore fumettistica salgono.

Il registro delle correzioni e riclassificazioni comprende ora 147 ID (75 interventi editoriali precedenti + 72 riclassificazioni). Il catalogo resta di 5.114 domande. I test simulati confermano: Film 500/500/501/500/500 e Fumetti 511/514/538/507/513 gruppi distinti per livello; Misto 10 Film + 10 Fumetti per livello e nessun gruppo ripetuto nelle due estrazioni simulate consecutive. La valutazione della difficoltà è editoriale e non sostituisce la revisione manuale di ogni singolo quesito.

## Revisione R69 — regressioni e normalizzazione (15 dicembre 2026)

La verifica CI della R67/R68 ha evidenziato due problemi nei test: quattro aspettative di difficoltà non erano state aggiornate dopo la calibrazione R68; la deduplicazione non riconosceva come equivalenti le formulazioni italiane «Qual è il padre biologico…?» e «Chi è il padre biologico…?» perché il token residuo «qual» abbassava la similarità lessicale sotto soglia. R69 aggiunge «qual» alle parole funzionali ignorate, aggiorna i quattro test alle difficoltà effettive R68 e mantiene un test di regressione che richiede due soli fatti distinti. Simulazione locale sul caso esatto: 2 domande selezionabili su 3, con le due formulazioni equivalenti unite e la domanda su Gamora separata. Il nuovo test CI deve ancora confermare l'intera suite.

R69 CI follow-up: the rotation regression now passes after adding the Italian interrogative fragment «qual» to the stop-word list. The remaining three CI failures were stale difficulty assertions from the R68 calibration (film detail 083; comics lore p4_017 and p5_028); expected tiers have been updated to the actual catalog. Full R70 CI result pending.

## Revisione R70 — deduplicazione semantica e copertura (15 dicembre 2026)

Riconosciute e collegate 30 coppie di formulazioni che chiedevano lo stesso fatto (film e fumetti), incluse varianti di wording, nomi/ruoli e dettagli ripetuti tra i blocchi di espansione. Per non perdere domande selezionabili nei livelli con esattamente 500 gruppi, 13 varianti duplicate sono state riclassificate in livelli più adatti; il gruppo semantico resta unico nella rotazione. Il test copre tutte le coppie e la disponibilità minima.

Aggiunti sei quesiti Film Leggendario, con fonti puntuali: dettaglio «OR FOR FUN» e band The Sneepers in Guardiani della Galassia Vol. 2; armatura di Thanos come spaventapasseri e suono finale del logo in Avengers: Endgame; set del Quadjet condiviso con Agents of S.H.I.E.L.D. in Captain Marvel; ruolo eliminato di Morgan Stark adolescente per Katherine Langford in Endgame. Riferimenti: https://marvelcinematicuniverse.fandom.com/wiki/Guardians_of_the_Galaxy_Vol._2/Trivia ; https://marvelcinematicuniverse.fandom.com/wiki/Avengers%3A_Endgame/Trivia ; https://marvelcinematicuniverse.fandom.com/wiki/Captain_Marvel_%28film%29/Trivia .

Catalogo risultante: 5.120 domande. Disponibilità per livello dopo la deduplicazione: Film 500/505/501/501/500; Fumetti 511/513/539/506/514. Tutte le dieci sezioni superano il minimo di 500. Test simulati Misto: 20 domande, 10 Film + 10 Fumetti, senza gruppi ripetuti tra due estrazioni consecutive per ciascuna difficoltà. CI e deployment R70 ancora da confermare.

R70 CI assertion audit: the historical R64 difficulty snapshot also contained four of the newly reclassified MCU trivia entries (Milgrom Hotel, Them!, Iron Legion voice, Moonraker). Its expected values are now aligned with R70's final tier assignments; no catalog data changed in this test-only correction.
