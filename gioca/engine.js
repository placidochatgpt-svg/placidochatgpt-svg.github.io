// Marvel Italia Fans · Gioca offline engine R24
// Dati editoriali autonomi: nessuna chiamata a backend o servizi esterni.
import {PRODUCTION_R72} from './question-bank/production-r72.js?v=1';
import {REVIEW_R72} from "./question-bank/review-r72.js?v=2";
import {EXTRA_CHARACTERS,EXTRA_QUESTIONS,EXTRA_PRODUCTIONS} from './content-expansion.js';
import {IMPORTED_FILM_QUESTIONS} from './question-bank/film.js?v=9';
import {IMPORTED_COMICS_QUESTIONS} from './question-bank/comics.js?v=9';
import {FILM_EXPANSION_QUESTIONS} from './question-bank/film-expansion.js?v=2';
import {FILM_TRIVIA_QUESTIONS} from './question-bank/film-trivia-bank.js?v=4';
import {FILM_DETAILS_QUESTIONS} from './question-bank/film-details-expansion.js?v=15';
import {COMICS_EXPANSION_QUESTIONS} from './question-bank/comics-expansion.js?v=2';
import {COMICS_CORE_QUESTIONS} from './question-bank/comics-core.js?v=3';
import {COMICS_CHARACTER_QUESTIONS} from './question-bank/comics-character-data.js?v=26';
import {PRODUCTION_QUESTIONS} from './question-bank/film-production.js?v=1';
import {FILM_TIER_BALANCE_QUESTIONS} from './question-bank/film-tier-balance.js?v=2';
export const CHARACTERS = [
{id:"tony",name:"Iron Man",aliases:["Tony Stark","Iron Man"],first:"im",team:"Avengers",species:"umano",role:"eroe",power:"tecnologia",origin:"Terra",era:"moderno",portrait:"https://static.wikia.nocookie.net/marveldatabase/images/3/3e/Anthony_Stark_%28Earth-199999%29_from_Iron_Man_%28film%29_013.jpg/revision/latest/scale-to-width-down/450",clue:"Un inventore geniale che combatte con un'armatura tecnologica."},
{id:"steve",name:"Captain America",aliases:["Steve Rogers","Capitan America"],first:"cap",team:"Avengers",species:"umano",role:"eroe",power:"forza",origin:"Terra",era:"classico",portrait:"https://static.wikia.nocookie.net/marveldatabase/images/f/fd/Steven_Rogers_%28Earth-199999%29_from_Captain_America_The_First_Avenger_0003.jpg/revision/latest/scale-to-width-down/450",clue:"Un soldato simbolo di coraggio, disciplina e senso del dovere."},
{id:"thor",name:"Thor",aliases:["Thor Odinson"],first:"thor",team:"Avengers",species:"asgardiano",role:"eroe",power:"energia",origin:"Asgard",era:"cosmico",portrait:"https://static.wikia.nocookie.net/marveldatabase/images/1/1e/Thor_Odinson_%28Earth-199999%29_from_Thor_%28film%29_Promo_0001.jpg/revision/latest/scale-to-width-down/450",clue:"Un principe di Asgard legato ai fulmini e al tuono."},
{id:"hulk",name:"Hulk",aliases:["Bruce Banner","Bruce"],first:"hulk",team:"Avengers",species:"umano",role:"eroe",power:"forza",origin:"Terra",era:"moderno",clue:"Uno scienziato che si trasforma in una creatura dalla forza enorme."},
{id:"natasha",name:"Black Widow",aliases:["Natasha Romanoff","Vedova Nera"],first:"im2",team:"Avengers",species:"umano",role:"eroe",power:"abilità",origin:"Terra",era:"moderno",clue:"Una spia e combattente addestrata, senza superpoteri."},
{id:"clint",name:"Hawkeye",aliases:["Clint Barton","Occhio di Falco"],first:"thor",team:"Avengers",species:"umano",role:"eroe",power:"abilità",origin:"Terra",era:"moderno",clue:"Un arciere dalla mira eccezionale."},
{id:"wanda",name:"Scarlet Witch",aliases:["Wanda Maximoff","Scarlet Witch","Wanda"],first:"wv",team:"Avengers",species:"umana",role:"eroe",power:"magia",origin:"Terra",era:"moderno",clue:"Una potente utilizzatrice di energia e magia del caos."},
{id:"vision",name:"Visione",aliases:["Vision"],first:"ultron",team:"Avengers",species:"androide",role:"eroe",power:"energia",origin:"Terra",era:"moderno",clue:"Un essere artificiale con una gemma sulla fronte."},
{id:"loki",name:"Loki",aliases:["Loki Laufeyson"],first:"thor",team:"nessuna",species:"gigante di ghiaccio",role:"antieroe",power:"magia",origin:"Asgard",era:"cosmico",portrait:"https://static.wikia.nocookie.net/marveldatabase/images/0/0b/Loki_Laufeyson_%28Earth-199999%29_from_Thor_%28film%29_Promo_001.jpg/revision/latest/scale-to-width-down/450",clue:"Un maestro degli inganni legato ad Asgard."},
{id:"peter",name:"Spider-Man",aliases:["Peter Parker","Uomo Ragno"],first:"cw",team:"Spider-family",species:"umano",role:"eroe",power:"abilità",origin:"Terra",era:"moderno",clue:"Un giovane eroe che si muove tra i palazzi usando ragnatele."},
{id:"bucky",name:"Winter Soldier",aliases:["Bucky Barnes","Soldato d'Inverno"],first:"ws",team:"Avengers",species:"umano",role:"antieroe",power:"forza",origin:"Terra",era:"classico",portrait:"https://marvel.fandom.com/wiki/Special:FilePath/James_Barnes_(Earth-199999)_from_Captain_America_The_Winter_Soldier_001.jpg",clue:"Un soldato con un braccio artificiale e un passato complicato."},
{id:"sam",name:"Falcon",aliases:["Sam Wilson"],first:"ws",team:"Avengers",species:"umano",role:"eroe",power:"tecnologia",origin:"Terra",era:"moderno",portrait:"https://marvel.fandom.com/wiki/Special:FilePath/Samuel_Wilson_(Earth-199999)_from_Captain_America_The_Winter_Soldier_Poster_001.jpg",clue:"Un ex soccorritore che vola grazie a un equipaggiamento alare."},
{id:"tchalla",name:"Black Panther",aliases:["T'Challa","TChalla"],first:"cw",team:"Wakanda",species:"umano",role:"eroe",power:"abilità",origin:"Wakanda",era:"moderno",clue:"Un sovrano e guerriero che indossa un costume di vibranio."},
{id:"shuri",name:"Shuri",aliases:["Principessa Shuri"],first:"bp",team:"Wakanda",species:"umana",role:"eroe",power:"tecnologia",origin:"Wakanda",era:"moderno",clue:"Una brillante inventrice del Wakanda."},
{id:"okoye",name:"Okoye",aliases:[],first:"bp",team:"Wakanda",species:"umana",role:"eroe",power:"abilità",origin:"Wakanda",era:"moderno",clue:"Una guerriera d'élite e leader delle Dora Milaje."},
{id:"mbaku",name:"M'Baku",aliases:["MBaku"],first:"bp",team:"Wakanda",species:"umano",role:"eroe",power:"forza",origin:"Wakanda",era:"moderno",clue:"Un fiero leader wakandiano legato alla tribù Jabari."},
{id:"quill",name:"Star-Lord",aliases:["Peter Quill"],first:"gotg",team:"Guardiani",species:"ibrido",role:"eroe",power:"abilità",origin:"Terra",era:"cosmico",clue:"Un avventuriero spaziale che ama la musica degli anni Ottanta."},
{id:"gamora",name:"Gamora",aliases:[],first:"gotg",team:"Guardiani",species:"alieno",role:"eroe",power:"abilità",origin:"Zen-Whoberi",era:"cosmico",clue:"Una combattente aliena considerata tra le più pericolose della galassia."},
{id:"drax",name:"Drax",aliases:["Drax il Distruttore"],first:"gotg",team:"Guardiani",species:"alieno",role:"eroe",power:"forza",origin:"Kylos",era:"cosmico",clue:"Un guerriero dalla forza enorme e dall'ironia involontaria."},
{id:"rocket",name:"Rocket",aliases:["Rocket Raccoon"],first:"gotg",team:"Guardiani",species:"animale modificato",role:"eroe",power:"tecnologia",origin:"spazio",era:"cosmico",clue:"Un esperto di armi e tecnologia dall'aspetto di un piccolo mammifero."},
{id:"groot",name:"Groot",aliases:[],first:"gotg",team:"Guardiani",species:"flora senziente",role:"eroe",power:"forza",origin:"X",era:"cosmico",clue:"Un essere vegetale capace di rigenerare il proprio corpo."},
{id:"mantis",name:"Mantis",aliases:[],first:"gotg2",team:"Guardiani",species:"alieno",role:"eroe",power:"empatia",origin:"Ego",era:"cosmico",clue:"Una creatura empatica capace di percepire le emozioni."},
{id:"nebula",name:"Nebula",aliases:[],first:"gotg",team:"Guardiani",species:"cyborg",role:"antieroe",power:"tecnologia",origin:"Luphom",era:"cosmico",clue:"Una guerriera in parte cibernetica, legata a Gamora."},
{id:"scott",name:"Ant-Man",aliases:["Scott Lang"],first:"ant",team:"Avengers",species:"umano",role:"eroe",power:"tecnologia",origin:"Terra",era:"moderno",clue:"Un ex ladro che può rimpicciolirsi grazie a una tuta speciale."},
{id:"hope",name:"Wasp",aliases:["Hope van Dyne"],first:"aw",team:"Avengers",species:"umana",role:"eroe",power:"tecnologia",origin:"Terra",era:"moderno",clue:"Una combattente che vola e cambia dimensioni con una tuta."},
{id:"hank",name:"Hank Pym",aliases:["Ant-Man originale"],first:"ant",team:"nessuna",species:"umano",role:"eroe",power:"tecnologia",origin:"Terra",era:"classico",clue:"Uno scienziato legato alla tecnologia di riduzione delle dimensioni."},
{id:"strange",name:"Doctor Strange",aliases:["Stephen Strange","Dottor Strange"],first:"ds",team:"Avengers",species:"umano",role:"eroe",power:"magia",origin:"Terra",era:"moderno",portrait:"https://static.wikia.nocookie.net/marveldatabase/images/9/9a/Stephen_Strange_%28Earth-199999%29_from_Doctor_Strange_%28film%29_002.jpg/revision/latest/scale-to-width-down/450",clue:"Un ex chirurgo diventato maestro delle arti mistiche."},
{id:"wong",name:"Wong",aliases:[],first:"ds",team:"nessuna",species:"umano",role:"eroe",power:"magia",origin:"Terra",era:"moderno",portrait:"https://static.wikia.nocookie.net/marveldatabase/images/c/ce/Wong_%28Earth-199999%29_from_Doctor_Strange_%28film%29_001.png/revision/latest/scale-to-width-down/450",clue:"Un custode delle arti mistiche e della biblioteca di Kamar-Taj."},
{id:"carol",name:"Captain Marvel",aliases:["Carol Danvers"],first:"cm",team:"Avengers",species:"umana",role:"eroe",power:"energia",origin:"Terra",era:"cosmico",clue:"Un'eroina capace di assorbire e sprigionare enormi quantità di energia."},
{id:"fury",name:"Nick Fury",aliases:[],first:"im",team:"S.H.I.E.L.D.",species:"umano",role:"eroe",power:"abilità",origin:"Terra",era:"classico",clue:"Un direttore dello S.H.I.E.L.D. famoso per il suo occhio coperto."},
{id:"yelena",name:"Yelena Belova",aliases:["Yelena"],first:"bw",team:"Stanza Rossa",species:"umana",role:"antieroe",power:"abilità",origin:"Terra",era:"moderno",clue:"Una spia addestrata nella Stanza Rossa."},
{id:"kate",name:"Kate Bishop",aliases:[],first:"hawk",team:"nessuna",species:"umana",role:"eroe",power:"abilità",origin:"Terra",era:"moderno",clue:"Una giovane arciera che ammira Hawkeye."},
{id:"shang",name:"Shang-Chi",aliases:["Shang Chi"],first:"shang",team:"nessuna",species:"umano",role:"eroe",power:"abilità",origin:"Terra",era:"moderno",clue:"Un artista marziale legato ai Dieci Anelli."},
{id:"wenwu",name:"Wenwu",aliases:["Mandarino"],first:"shang",team:"Dieci Anelli",species:"umano",role:"antieroe",power:"energia",origin:"Terra",era:"classico",clue:"Il capo di un'organizzazione antica che utilizza dieci anelli."},
{id:"matt",name:"Daredevil",aliases:["Matt Murdock"],first:"d1",team:"Defenders",species:"umano",role:"eroe",power:"abilità",origin:"Terra",era:"moderno",clue:"Un avvocato cieco che protegge Hell's Kitchen."},
{id:"frank",name:"Punisher",aliases:["Frank Castle"],first:"ps1",team:"nessuna",species:"umano",role:"antieroe",power:"abilità",origin:"Terra",era:"moderno",clue:"Un ex marine che conduce una guerra personale contro il crimine."},
{id:"jessica",name:"Jessica Jones",aliases:[],first:"j1",team:"Defenders",species:"umana",role:"antieroe",power:"forza",origin:"Terra",era:"moderno",clue:"Un'investigatrice privata dotata di forza sovrumana."},
{id:"miles",name:"Miles Morales",aliases:[],first:"comics",team:"Spider-family",species:"umano",role:"eroe",power:"energia",origin:"Terra-1610",era:"moderno",clue:"Un giovane Spider-Man con capacità bio-elettriche."},
{id:"gwen",name:"Spider-Gwen",aliases:["Gwen Stacy","Ghost-Spider"],first:"comics",team:"Spider-family",species:"umana",role:"eroe",power:"abilità",origin:"Terra-65",era:"multiversale",clue:"Una variante di Spider-eroe proveniente da una realtà alternativa."},
{id:"wolverine",name:"Wolverine",aliases:["Logan","James Howlett"],first:"comics",team:"X-Men",species:"mutante",role:"antieroe",power:"rigenerazione",origin:"Terra",era:"classico",clue:"Un mutante con artigli retrattili e un potente fattore rigenerante."},
{id:"deadpool",name:"Deadpool",aliases:["Wade Wilson"],first:"comics",team:"nessuna",species:"mutante",role:"antieroe",power:"rigenerazione",origin:"Terra",era:"moderno",clue:"Un mercenario dalla parlantina incessante e dal fattore rigenerante."},
{id:"magneto",name:"Magneto",aliases:["Erik Lehnsherr"],first:"comics",team:"X-Men",species:"mutante",role:"antieroe",power:"energia",origin:"Terra",era:"classico",clue:"Un mutante capace di controllare i campi magnetici."},
{id:"xavier",name:"Professor X",aliases:["Charles Xavier","Professor Xavier"],first:"comics",team:"X-Men",species:"mutante",role:"eroe",power:"telepatia",origin:"Terra",era:"classico",clue:"Il fondatore di una scuola per giovani mutanti, dotato di telepatia."},
{id:"storm",name:"Tempesta",aliases:["Storm","Ororo Munroe"],first:"comics",team:"X-Men",species:"mutante",role:"eroe",power:"energia",origin:"Terra",era:"classico",clue:"Una mutante capace di controllare il clima."},
{id:"cyclops",name:"Ciclope",aliases:["Cyclops","Scott Summers"],first:"comics",team:"X-Men",species:"mutante",role:"eroe",power:"energia",origin:"Terra",era:"classico",clue:"Un leader degli X-Men che sprigiona raggi ottici."},
{id:"jean",name:"Jean Grey",aliases:["Fenice","Phoenix"],first:"comics",team:"X-Men",species:"mutante",role:"eroe",power:"telepatia",origin:"Terra",era:"classico",clue:"Una mutante legata a straordinarie capacità telepatiche e telecinetiche."},
{id:"venom",name:"Venom",aliases:["Eddie Brock"],first:"comics",team:"nessuna",species:"simbionte",role:"antieroe",power:"forza",origin:"Klyntar",era:"moderno",clue:"Un simbionte alieno che forma un legame con un ospite umano."},
{id:"goblin",name:"Green Goblin",aliases:["Goblin","Norman Osborn"],first:"comics",team:"nessuna",species:"umano",role:"villain",power:"tecnologia",origin:"Terra",era:"classico",clue:"Un avversario di Spider-Man che usa un aliante e gadget."},
{id:"thanos",name:"Thanos",aliases:[],first:"iw",team:"nessuna",species:"eterno deviato",role:"villain",power:"cosmico",origin:"Titano",era:"cosmico",clue:"Un potente antagonista ossessionato dall'equilibrio dell'universo."},
{id:"ultron",name:"Ultron",aliases:[],first:"ultron",team:"nessuna",species:"androide",role:"villain",power:"tecnologia",origin:"Terra",era:"moderno",clue:"Un'intelligenza artificiale che considera l'umanità una minaccia."},
{id:"hela",name:"Hela",aliases:[],first:"rag",team:"nessuna",species:"asgardiana",role:"villain",power:"magia",origin:"Asgard",era:"cosmico",clue:"Una potente antagonista legata al trono di Asgard."},
{id:"killmonger",name:"Killmonger",aliases:["Erik Stevens"],first:"bp",team:"nessuna",species:"umano",role:"villain",power:"abilità",origin:"Terra",era:"moderno",clue:"Un avversario di T'Challa con un passato legato al Wakanda."},
{id:"doom",name:"Doctor Doom",aliases:["Victor von Doom","Dottor Destino"],first:"comics",team:"Fantastic Four",species:"umano",role:"villain",power:"tecnologia",origin:"Latveria",era:"classico",clue:"Un sovrano e scienziato avversario dei Fantastici Quattro."},
{id:"reed",name:"Mister Fantastic",aliases:["Reed Richards"],first:"comics",team:"Fantastic Four",species:"umano",role:"eroe",power:"elasticità",origin:"Terra",era:"classico",clue:"Uno scienziato geniale capace di allungare il proprio corpo."},
{id:"sue",name:"Donna Invisibile",aliases:["Sue Storm","Invisible Woman"],first:"comics",team:"Fantastic Four",species:"umana",role:"eroe",power:"energia",origin:"Terra",era:"classico",clue:"Una componente dei Fantastici Quattro che crea campi di forza e diventa invisibile."},
{id:"johnny",name:"Torcia Umana",aliases:["Johnny Storm","Human Torch"],first:"comics",team:"Fantastic Four",species:"umano",role:"eroe",power:"energia",origin:"Terra",era:"classico",clue:"Un membro dei Fantastici Quattro capace di incendiarsi e volare."},
{id:"ben",name:"La Cosa",aliases:["Ben Grimm","The Thing"],first:"comics",team:"Fantastic Four",species:"umano trasformato",role:"eroe",power:"forza",origin:"Terra",era:"classico",clue:"Un membro dei Fantastici Quattro con un corpo roccioso e una forza enorme."},
...EXTRA_CHARACTERS
];

const BASE_QUESTIONS = [
{id:"f1",category:"film",difficulty:"normal",project:"im",q:"Chi dirige il primo film di Iron Man del 2008?",a:["Jon Favreau","Joss Whedon","Shane Black","Louis Leterrier"],correct:0,why:"Iron Man (2008) è diretto da Jon Favreau."},
{id:"f2",category:"film",difficulty:"easy",project:"im",q:"Qual è il nome dell'intelligenza artificiale che assiste Tony Stark nei primi film?",a:["J.A.R.V.I.S.","F.R.I.D.A.Y.","E.D.I.T.H.","H.E.L.E.N."],correct:0,why:"J.A.R.V.I.S. è l'assistente digitale di Tony Stark."},
{id:"f3",category:"film",difficulty:"easy",project:"cap",q:"Di quale materiale è composto lo scudo di Captain America nel MCU?",a:["Vibranio","Adamantio","Uru","Carbonadio"],correct:0,why:"Lo scudo è realizzato in vibranio."},
{id:"f4",category:"film",difficulty:"easy",project:"thor",q:"Qual è il regno d'origine di Thor?",a:["Asgard","Jotunheim","Xandar","Sakaar"],correct:0,why:"Thor è il principe di Asgard."},
{id:"f5",category:"film",difficulty:"normal",project:"gotg",q:"Come si chiama la nave usata da Peter Quill nel primo Guardiani della Galassia?",a:["Milano","Benatar","Dark Aster","Sanctuary II"],correct:0,why:"La nave di Peter Quill nel primo film è la Milano."},
{id:"f6",category:"film",difficulty:"normal",project:"ultron",q:"Quale coppia contribuisce alla creazione di Ultron nel film del 2015?",a:["Tony Stark e Bruce Banner","Steve Rogers e Clint Barton","Thor e Loki","Natasha Romanoff e Bruce Banner"],correct:0,why:"Nel film Tony Stark e Bruce Banner lavorano al programma Ultron."},
{id:"f7",category:"film",difficulty:"normal",project:"cw",q:"In quale film del MCU compare per la prima volta T'Challa?",a:["Captain America: Civil War","Black Panther","Avengers: Age of Ultron","Doctor Strange"],correct:0,why:"T'Challa debutta nel MCU in Civil War."},
{id:"f8",category:"film",difficulty:"easy",project:"ant",q:"Chi ha sviluppato la tecnologia delle particelle Pym?",a:["Hank Pym","Tony Stark","Shuri","Reed Richards"],correct:0,why:"La tecnologia prende il nome dal suo inventore, Hank Pym."},
{id:"f9",category:"film",difficulty:"easy",project:"ds",q:"Qual è la professione di Stephen Strange prima di diventare uno stregone?",a:["Chirurgo","Archeologo","Fisico","Avvocato"],correct:0,why:"Stephen Strange è un neurochirurgo."},
{id:"f10",category:"film",difficulty:"easy",project:"bp",q:"Quale metallo immaginario è centrale nella tecnologia del Wakanda?",a:["Vibranio","Uru","Adamantio","Promezio"],correct:0,why:"Il Wakanda è noto per i suoi giacimenti di vibranio."},
{id:"f11",category:"film",difficulty:"normal",project:"rag",q:"Come si chiama il pianeta su cui Thor incontra Hulk in Ragnarok?",a:["Sakaar","Knowhere","Morag","Vormir"],correct:0,why:"Thor arriva su Sakaar."},
{id:"f12",category:"film",difficulty:"easy",project:"shang",q:"Quale artefatto dà il nome al gruppo di Wenwu?",a:["I Dieci Anelli","Le Gemme dell'Infinito","La Corona di Serpente","Il Bastone dello Scettro"],correct:0,why:"Wenwu guida l'organizzazione dei Dieci Anelli."},
{id:"f13",category:"film",difficulty:"easy",project:"cm",q:"Qual è il nome umano di Captain Marvel?",a:["Carol Danvers","Monica Rambeau","Maria Hill","Jane Foster"],correct:0,why:"Captain Marvel è Carol Danvers."},
{id:"f14",category:"film",difficulty:"easy",project:"home",q:"Qual è l'identità segreta di Spider-Man nel MCU?",a:["Peter Parker","Miles Morales","Harry Osborn","Eddie Brock"],correct:0,why:"La versione del MCU è Peter Parker."},
{id:"f15",category:"film",difficulty:"normal",project:"bw",q:"Dove è stata addestrata Yelena Belova?",a:["Nella Stanza Rossa","A Kamar-Taj","A Xandar","A Madripoor"],correct:0,why:"Yelena è stata addestrata nella Stanza Rossa."},
{id:"f16",category:"film",difficulty:"easy",project:"loki",q:"Quale organizzazione si occupa delle ramificazioni temporali nella serie Loki?",a:["TVA","S.H.I.E.L.D.","S.W.O.R.D.","A.I.M."],correct:0,why:"La TVA sorveglia le linee temporali."},
{id:"c1",category:"comics",difficulty:"easy",project:null,q:"Chi ha co-creato Spider-Man insieme a Steve Ditko?",a:["Stan Lee","Jack Kirby","Jim Shooter","John Romita Sr."],correct:0,why:"Spider-Man è stato creato da Stan Lee e Steve Ditko."},
{id:"c2",category:"comics",difficulty:"easy",project:null,q:"Quale città è più strettamente associata a Daredevil?",a:["New York","Chicago","Los Angeles","Londra"],correct:0,why:"Daredevil protegge soprattutto Hell's Kitchen a New York."},
{id:"c3",category:"comics",difficulty:"easy",project:null,q:"Qual è il vero nome di Deadpool?",a:["Wade Wilson","Victor Creed","Frank Castle","Eddie Brock"],correct:0,why:"Deadpool è Wade Wilson."},
{id:"c4",category:"comics",difficulty:"easy",project:null,q:"Quale metallo è legato allo scheletro e agli artigli di Wolverine?",a:["Adamantio","Vibranio","Uru","Carbonadio"],correct:0,why:"L'adamantio è il metallo associato allo scheletro di Wolverine."},
{id:"c5",category:"comics",difficulty:"easy",project:null,q:"A quale gruppo appartengono Ciclope, Tempesta e Jean Grey?",a:["X-Men","Guardiani della Galassia","Inumani","Eterni"],correct:0,why:"Sono membri degli X-Men."},
{id:"c6",category:"comics",difficulty:"easy",project:null,q:"Quale sovrano è il principale avversario dei Fantastici Quattro?",a:["Doctor Doom","Kingpin","Red Skull","M.O.D.O.K."],correct:0,why:"Doctor Doom è uno dei principali avversari dei Fantastici Quattro."},
{id:"c7",category:"comics",difficulty:"hard",project:null,q:"Come si chiama la Terra alternativa associata a Miles Morales nella sua origine fumettistica?",a:["Terra-1610","Terra-616","Terra-928","Terra-65"],correct:0,why:"Miles Morales nasce nell'universo Ultimate, comunemente identificato come Terra-1610."},
{id:"c8",category:"comics",difficulty:"easy",project:null,q:"Quale potere caratterizza Magneto?",a:["Manipolazione magnetica","Controllo del tempo","Teletrasporto","Invisibilità"],correct:0,why:"Magneto manipola i campi magnetici."},
{id:"c9",category:"comics",difficulty:"easy",project:null,q:"Quale entità cosmica è nota per divorare i mondi?",a:["Galactus","Uatu","Eternità","Il Tribunale Vivente"],correct:0,why:"Galactus è il divoratore di mondi."},
{id:"c10",category:"comics",difficulty:"easy",project:null,q:"Quale squadra è composta da Reed Richards, Sue Storm, Johnny Storm e Ben Grimm?",a:["Fantastici Quattro","X-Men","Guardiani della Galassia","Inumani"],correct:0,why:"I quattro personaggi formano i Fantastici Quattro."},
{id:"c11",category:"comics",difficulty:"easy",project:null,q:"Quale mutante è il fondatore della scuola per giovani dotati?",a:["Professor X","Magneto","Apocalisse","Mister Sinister"],correct:0,why:"Charles Xavier fonda la scuola e gli X-Men."},
{id:"c12",category:"comics",difficulty:"easy",project:null,q:"Quale personaggio è noto come Ghost-Spider?",a:["Gwen Stacy","Mary Jane Watson","Felicia Hardy","Mayday Parker"],correct:0,why:"Gwen Stacy è una delle identità note come Ghost-Spider."},
{id:"c13",category:"comics",difficulty:"easy",project:null,q:"Quale personaggio Marvel è soprannominato il Mercenario Chiacchierone?",a:["Deadpool","Wolverine","Punisher","Blade"],correct:0,why:"Deadpool è noto per il suo umorismo e la parlantina incessante."},
{id:"c14",category:"comics",difficulty:"easy",project:null,q:"Quale membro dei Fantastici Quattro crea campi di forza e può diventare invisibile?",a:["Sue Storm","Johnny Storm","Ben Grimm","Reed Richards"],correct:0,why:"Sue Storm è la Donna Invisibile."},
{id:"c15",category:"comics",difficulty:"easy",project:null,q:"Quale membro dei Fantastici Quattro ha un corpo simile alla roccia?",a:["Ben Grimm","Reed Richards","Johnny Storm","Sue Storm"],correct:0,why:"Ben Grimm è conosciuto come la Cosa."},
{id:"c16",category:"comics",difficulty:"easy",project:null,q:"Quale potere caratterizza Tempesta degli X-Men?",a:["Controllo del clima","Controllo del metallo","Teletrasporto","Invisibilità"],correct:0,why:"Ororo Munroe può manipolare il clima."},
{id:"c17",category:"comics",difficulty:"easy",project:null,q:"A quale gruppo sono associati Professor X, Magneto e Ciclope?",a:["X-Men","Avengers","Guardiani","Inumani"],correct:0,why:"I tre personaggi sono legati alla storia degli X-Men."},
{id:"c18",category:"comics",difficulty:"easy",project:null,q:"Quale personaggio è legato al simbionte alieno chiamato Venom?",a:["Eddie Brock","Matt Murdock","Wade Wilson","Frank Castle"],correct:0,why:"Eddie Brock è uno degli ospiti più noti di Venom."},
{id:"c19",category:"comics",difficulty:"normal",project:null,q:"Quale personaggio è il sovrano di Latveria?",a:["Doctor Doom","Kingpin","Magneto","Red Skull"],correct:0,why:"Victor von Doom governa Latveria."},
{id:"c20",category:"comics",difficulty:"easy",project:null,q:"Quale eroe è noto per il martello Mjolnir?",a:["Thor","Hulk","Hawkeye","Daredevil"],correct:0,why:"Mjolnir è il martello associato a Thor."},
{id:"c21",category:"comics",difficulty:"easy",project:null,q:"Quale membro dei Fantastici Quattro può allungare il proprio corpo?",a:["Mister Fantastic","La Cosa","Torcia Umana","Donna Invisibile"],correct:0,why:"Reed Richards possiede elasticità e capacità di allungamento."},
{id:"c22",category:"comics",difficulty:"easy",project:null,q:"Quale membro dei Fantastici Quattro può avvolgersi nelle fiamme?",a:["Torcia Umana","Mister Fantastic","La Cosa","Donna Invisibile"],correct:0,why:"Johnny Storm è la Torcia Umana."},
{id:"f17",category:"film",difficulty:"normal",project:"gotg2",q:"Quale arma controlla Yondu con un fischio?",a:["La freccia Yaka","Un martello Uru","Un blaster Kree","Una lancia di vibranio"],correct:0,why:"Yondu controlla la freccia Yaka tramite il fischio."},
{id:"f18",category:"film",difficulty:"easy",project:"av",q:"Come si chiama la specie che invade New York in The Avengers?",a:["Chitauri","Skrull","Kree","Frost Giants"],correct:0,why:"L'invasione di New York è condotta dai Chitauri."},
{id:"f19",category:"film",difficulty:"normal",project:"im3",q:"Come si chiama il personaggio che recita la parte del Mandarino in Iron Man 3?",a:["Trevor Slattery","Aldrich Killian","Ho Yinsen","Ivan Vanko"],correct:0,why:"Il Mandarino presentato al pubblico è Trevor Slattery."},
{id:"f20",category:"film",difficulty:"easy",project:"end",q:"Chi compie il sacrificio finale usando le Gemme dell'Infinito in Endgame?",a:["Tony Stark","Steve Rogers","Bruce Banner","Clint Barton"],correct:0,why:"Tony Stark usa le Gemme per fermare Thanos."},
{id:"f21",category:"film",difficulty:"normal",project:"home",q:"Qual è il nome civile dell'Avvoltoio in Spider-Man: Homecoming?",a:["Adrian Toomes","Quentin Beck","Mac Gargan","Herman Schultz"],correct:0,why:"L'Avvoltoio è Adrian Toomes."},
{id:"f22",category:"film",difficulty:"normal",project:"td",q:"Chi è il principale antagonista di Thor: The Dark World?",a:["Malekith","Surtur","Gorr","Loki"],correct:0,why:"Malekith guida gli Elfi Oscuri."},
{id:"f23",category:"film",difficulty:"normal",project:"iw",q:"Su quale pianeta si trova la Gemma dell'Anima in Infinity War?",a:["Vormir","Morag","Titan","Knowhere"],correct:0,why:"La Gemma dell'Anima si trova su Vormir."},
{id:"f24",category:"film",difficulty:"easy",project:"rag",q:"Chi è la sorella di Thor in Thor: Ragnarok?",a:["Hela","Sif","Frigga","Valkyrie"],correct:0,why:"Hela è la figlia primogenita di Odino."},
{id:"f25",category:"film",difficulty:"normal",project:"bp",q:"Come si chiama il corpo di guardia reale del Wakanda?",a:["Dora Milaje","Nova Corps","War Dogs","Midnight Angels"],correct:0,why:"Le Dora Milaje sono le guardie reali wakandiane."},
{id:"f26",category:"film",difficulty:"normal",project:"ds",q:"Quale luogo è il centro di addestramento delle arti mistiche in Doctor Strange?",a:["Kamar-Taj","Asgard","Knowhere","Sanctum Sanctorum di Londra"],correct:0,why:"Stephen Strange inizia il suo addestramento a Kamar-Taj."},
{id:"f27",category:"film",difficulty:"easy",project:"ant",q:"Quale tecnologia permette ad Ant-Man di cambiare dimensione?",a:["Particelle Pym","Reattore Arc","Vibranio liquido","Anello del tempo"],correct:0,why:"La tuta usa le particelle Pym."},
{id:"f28",category:"film",difficulty:"easy",project:"ws",q:"Quale organizzazione si rivela infiltrata nello S.H.I.E.L.D. in The Winter Soldier?",a:["HYDRA","A.I.M.","Ten Rings","Hand"],correct:0,why:"HYDRA si è infiltrata nello S.H.I.E.L.D."},
...EXTRA_QUESTIONS
];
const QUESTION_DIFFICULTIES = new Set(["easy","normal","hard","expert","legendary"]);
// Editorial corrections applied at the canonical catalog boundary; preserve stable IDs and saved history.
const QUESTION_EDITORIAL_CORRECTIONS = {
 f1:{why:"Jon Favreau curò la regia di Iron Man (2008). Kevin Feige figura invece come produttore e Mark Fergus è tra gli sceneggiatori.",source:"https://www.rottentomatoes.com/m/iron_man"},
 exf15:{q:"In quale Paese immaginario si svolge lo scontro finale di Avengers: Age of Ultron?"},
 exf27:{q:"Quale città europea ospita la battaglia finale di Spider-Man: Far From Home?"},
 exf3:{q:"In Iron Man 2, qual è il nome civile dell’avversario che usa fruste energetiche?"},
 exf20:{q:"In Spider-Man: Homecoming, quale amico scopre l’identità segreta di Peter a casa sua?"},
 exf41:{q:"Quale scienziato è l’antagonista principale di Spider-Man 2 (2004)?"},

 "q_v3_011": {
  "difficulty": "easy",
  "a": [
   "Tobey Maguire",
   "Andrew Garfield",
   "Tom Holland",
   "Nicholas Hammond"
  ]
 },
 "q_v3_044": {
  "difficulty": "easy",
  "why": "L'Alto Evoluzionario ha sottoposto Rocket a esperimenti genetici per i suoi progetti di evoluzione artificiale."
 },
 "q_qzd_str_tesseract": {
  "difficulty": "easy"
 },
 "q_rec_11": {
  "difficulty": "easy"
 },
 "q_mif_film_balance_20261215_001": {
  "difficulty": "hard"
 },
 "q_mif_film_balance_20261215_007": {
  "difficulty": "expert"
 },
 "q_mif_film_balance_20261215_008": {
  "difficulty": "hard",
  "q": "Chi interpreta N.A.T.A.L.I.E. nella serie Ironheart?",
  "why": "Lyric Ross interpreta N.A.T.A.L.I.E., l'assistente artificiale di Riri."
 },
 "q_mif_film_balance_20261215_011": {
  "difficulty": "normal"
 },
 "q_tr2_030": {
  "a": [
   "Malekith",
   "Kurse (Algrim)",
   "Loki",
   "Bor"
  ],
  "correct": 1,
  "why": "Kurse, in precedenza Algrim, uccide Frigga durante l'assalto degli Elfi Oscuri ad Asgard.",
  "acceptedKeywords": [
   "kurse",
   "algrim"
  ],
  "source": "https://marvelcinematicuniverse.fandom.com/wiki/Kurse"
 },
 "q_tr2_067": {
  "q": "Quale variante di Colui che Rimane presenta le proprie invenzioni all'Esposizione universale di Chicago del 1893, nella seconda stagione di Loki?",
  "why": "Victor Timely compare nel terzo episodio della seconda stagione, ambientato in parte alla fiera di Chicago del 1893.",
  "source": "https://www.gamesradar.com/loki-season-2-episode-3-recap-easter-eggs-kang-victor-timely/"
 },
 "q_oss_12": {
  "q": "In Spider-Man: Across the Spider-Verse, quale designazione numerica ha la realtà di Pavitr Prabhakar e Mumbattan?",
  "a": [
   "Terra-50101",
   "Terra-199999",
   "Terra-42",
   "Terra-1610"
  ],
  "why": "Mumbattan, protetta da Pavitr Prabhakar, si trova su Terra-50101.",
  "source": "https://www.gamesradar.com/spider-man-across-the-spider-verse-alternate-worlds/"
 },
 "q_tr2_077": {
  "q": "Nel finale del quinto episodio della prima stagione di Loki, chi collabora con Loki per incantare Alioth?",
  "why": "Sylvie e Loki uniscono le loro magie per incantare Alioth e rivelare la Cittadella alla Fine del Tempo."
 },
 "q_mif_film_balance_20261215_022": {
  "q": "Che cosa significa per esteso la sigla N.A.T.A.L.I.E. nella serie Ironheart?"
 },
 "q_tr2_085": {
  "q": "Qual è il nome di nascita di Wolverine nei fumetti di Terra-616?",
  "a": [
   "James Howlett",
   "Victor Creed",
   "James Rhodes",
   "Scott Summers"
  ],
  "why": "Wolverine nasce con il nome James Howlett; Logan è il nome con cui è comunemente conosciuto.",
  "acceptedKeywords": [
   "james howlett",
   "howlett"
  ],
  "source": "https://www.comics.org/character/914/"
 },
 "q_v3_160": {
  "q": "Quale avversario degli X-Men assorbe energia cosmica e aumenta enormemente di dimensioni?",
  "a": [
   "Sauron",
   "Living Monolith",
   "Mister Sinister",
   "Proteus"
  ],
  "why": "Ahmet Abdol, il Monolito Vivente, assorbe radiazione cosmica, accrescendo massa e potenza.",
  "source": "https://uncannyxmen.net/glossary/characters/living-monolith"
 },
 "q_new_c_004": {
  "q": "In quale albo viene introdotto per la prima volta Adam Warlock, allora noto come Him?",
  "why": "Il personaggio viene introdotto nel numero 66 di Fantastic Four del 1967; la sua storia continua nel numero successivo."
 },
 "q_v3_097": {
  "q": "In Secret Wars (1984), quale criminale riesce a sottrarre temporaneamente i poteri dell'Arcano?",
  "why": "Dottor Destino riesce a impadronirsi del potere dell'Arcano nel corso della miniserie."
 },
 "q_v3_013": {
  "difficulty": "easy"
 },
 "q_v3_022": {
  "difficulty": "easy"
 },
 "q_tr2_101": {
  "difficulty": "easy"
 },
 "q_v3_030": {
  "difficulty": "easy"
 },
 "q_tr2_106": {
  "difficulty": "normal",
  "q": "Quale personaggio altera la realtà in House of M (2005), creando un mondo in cui dominano i mutanti?",
  "why": "Wanda Maximoff altera la realtà della Terra-616; la domanda non presuppone che sia geneticamente mutante."
 },
 "q_v3_019": {
  "difficulty": "easy",
  "q": "Quale nemico di Spider-Man usa quattro braccia meccaniche?",
  "why": "Otto Octavius usa quattro appendici meccaniche come Doctor Octopus."
 },
 "q_v3_062": {
  "difficulty": "normal"
 },
 "q_v3_031": {
  "difficulty": "easy"
 },
 "q_v3_119": {
  "difficulty": "easy"
 },
 "q_v3_017": {
  "difficulty": "easy"
 },
 "q_v3_156": {
  "q": "Nei fumetti di Terra-616, chi è il padre di Shang-Chi?",
  "a": [
   "Zheng Zu",
   "Lei Kung",
   "Wenwu",
   "Zheng Bao Yu"
  ],
  "correct": 0,
  "why": "Zheng Zu è il padre di Shang-Chi nei fumetti di Terra-616; Wenwu appartiene invece al MCU.",
  "acceptedKeywords": [
   "zheng zu"
  ]
 },
 "q_new_b_012": {
  "q": "In Infinity Gauntlet (1991), per quante ore Nebula riporta indietro gli eventi per annullare gli effetti dello schiocco di Thanos?",
  "a": [
   "12 ore",
   "48 ore",
   "24 ore",
   "72 ore"
  ],
  "correct": 2,
  "why": "Nel sesto albo Nebula ripristina lo stato dell'universo di 24 ore prima.",
  "source": "https://www.comics.org/issue/50496/"
 },
 "q_qzd_str_loki": {
  "q": "Nella serie a fumetti Loki: Agent of Asgard, per conto di quale autorità asgardiana Loki accetta inizialmente di svolgere missioni?",
  "a": [
   "Le Madri di Tutti",
   "Il Consiglio dei Kree",
   "Il Club Infernale",
   "Il Tribunale Vivente"
  ],
  "correct": 0,
  "why": "Loki svolge missioni per la All-Mother in cambio della cancellazione delle sue colpe passate.",
  "acceptedKeywords": [
   "all mother",
   "madri di tutti"
  ],
  "source": "https://marvel.fandom.com/wiki/Loki:_Agent_of_Asgard_Vol_1_1"
 },
 "c17": {
  "q": "Quale personaggio degli X-Men usa un visore per controllare i propri raggi ottici?",
  "a": [
   "Ciclope",
   "Magneto",
   "Bestia",
   "Angelo"
  ],
  "why": "Il visore di Ciclope gli permette di controllare l'emissione dei raggi ottici."
 },
 "q_str_9": {
  "q": "In Doctor Strange nel Multiverso della Follia, dove si trovano le iscrizioni originali da cui è stato copiato il Darkhold?",
  "a": [
   "Kamar-Taj",
   "Monte Wundagore",
   "Torre degli Illuminati",
   "Dimensione Specchio"
  ],
  "why": "Le iscrizioni originali del Darkhold si trovano nel tempio sul Monte Wundagore.",
  "acceptedKeywords": [
   "wundagore",
   "monte wundagore"
  ]
 },
 "q_str_10": {
  "q": "In Across the Spider-Verse, quale tecnologia dell'orologio della Spider-Society evita ai visitatori di subire il glitch nelle altre realtà?",
  "a": [
   "Un dispositivo di occultamento",
   "Uno stabilizzatore dimensionale",
   "Un generatore di ragnatele",
   "Un inibitore del senso di ragno"
  ],
  "why": "Il dispositivo da polso consente di viaggiare tra realtà e stabilizza chi si trova fuori dal proprio universo."
 },
 "q_tr2_052": {
  "q": "In L'incredibile Hulk (2008), quale scienziato viene costretto da Blonsky a somministrargli il sangue di Banner?",
  "why": "Samuel Sterns somministra a Blonsky il sangue sintetizzato di Banner; la trasformazione interagisce con il siero già ricevuto dal soldato.",
  "source": "https://marvel.fandom.com/wiki/Samuel_Sterns_%28Earth-199999%29"
 },
 "q_tr2_053": {
  "q": "In WandaVision, quale tipo di rune usa Wanda per neutralizzare la magia di Agatha nella battaglia finale?",
  "a": [
   "Rune di teletrasporto",
   "Rune che riservano la magia a chi le ha tracciate",
   "Rune di resurrezione",
   "Rune di illusione permanente"
  ],
  "why": "Le rune impediscono alle altre streghe di usare la magia nello spazio in cui sono state tracciate.",
  "acceptedKeywords": [
   "rune"
  ]
 },
 "q_tr2_058": {
  "q": "In Loki, quale variante si nasconde nell'apocalisse di Lamentis-1 dopo essere fuggita dalla TVA insieme a Loki?",
  "why": "Sylvie raggiunge Lamentis-1 insieme a Loki usando un TemPad; l'apocalisse rende difficile individuare ramificazioni."
 },
 "q_tr2_063": {
  "q": "In Black Panther: Wakanda Forever, quale soprannome spagnolo dato a Namor viene collegato all'origine del suo nome?",
  "a": [
   "El niño sin amor",
   "El rey del mar",
   "El hijo del sol",
   "El guardián del agua"
  ],
  "why": "Namor racconta che un sacerdote spagnolo lo definì un bambino senza amore, da cui deriva il nome Namor.",
  "acceptedKeywords": [
   "el niño sin amor",
   "nino sin amor"
  ]
 },
 "q_tr2_064": {
  "q": "In Ant-Man and the Wasp, quale scienziato è il marito di Janet e partecipa alla costruzione del tunnel quantico per recuperarla?",
  "why": "Hank Pym e Hope lavorano al tunnel per riportare Janet dal Regno Quantico."
 },
 "q_oss_4": {
  "q": "In quale anno ha debuttato la serie live-action Inhumans, incentrata sulla famiglia reale di Attilan?",
  "a": [
   "2015",
   "2017",
   "2019",
   "2021"
  ],
  "why": "La serie Inhumans ha debuttato nel 2017."
 },
 "q_oss_9": {
  "q": "In What If...? stagione 1, quale titolo ha l'episodio in cui l'Osservatore recluta i Guardiani del Multiverso?",
  "a": [
   "What If... The Watcher Broke His Oath?",
   "What If... Ultron Won?",
   "What If... Thor Were an Only Child?",
   "What If... Doctor Strange Lost His Heart Instead of His Hands?"
  ],
  "why": "Il nono episodio si intitola What If... The Watcher Broke His Oath?."
 },
 "q_tr2_069": {
  "q": "Quale personaggio si sente parlare fuori campo a Dane Whitman nella seconda scena dei titoli di coda di Eternals?",
  "why": "La voce fuori campo è quella di Blade, interpretato da Mahershala Ali; non lo si vede in scena."
 },
 "q_tr2_080": {
  "q": "In Moon Knight, quale identità guida la limousine nella scena dei titoli di coda dell'ultimo episodio?",
  "a": [
   "Steven Grant",
   "Jake Lockley",
   "Marc Spector",
   "Arthur Harrow"
  ],
  "correct": 1,
  "why": "Jake Lockley è la terza identità rivelata nella scena finale, al servizio di Khonshu.",
  "acceptedKeywords": [
   "jake lockley",
   "lockley"
  ]
 },
 "q_tr2_082": {
  "q": "In Ms. Marvel, quale membro della famiglia di Kamala recupera un bracciale nel 1942 in un tempio dell'India britannica?",
  "why": "Aisha recupera il bracciale insieme agli altri Clandestini; non ne viene indicata come creatrice."
 },
 "q_tr2_084": {
  "q": "Nella scena a metà dei titoli di coda di Doctor Strange (2016), quale parente Thor dichiara di cercare insieme a Loki?",
  "a": [
   "Odino",
   "Frigga",
   "Hela",
   "Heimdall"
  ],
  "correct": 0,
  "why": "Thor spiega a Strange di essere sulla Terra per cercare Odino insieme a Loki.",
  "acceptedKeywords": [
   "odino",
   "odin"
  ]
 },
 "q_tr2_107": {
  "q": "In Spider-Man: Across the Spider-Verse, quale versione di Miles Morales si rivela essere Prowler su Terra-42?",
  "a": [
   "Miles Morales di Terra-42",
   "Miles Morales di Terra-1610B",
   "Aaron Davis di Terra-1610B",
   "Jefferson Davis di Terra-42"
  ],
  "why": "Il Miles nativo di Terra-42 è Prowler; suo zio Aaron è vivo e collabora con lui.",
  "acceptedKeywords": [
   "miles morales",
   "miles di terra 42"
  ]
 },
 "q_v3_071": {
  "q": "In Captain America: The Winter Soldier, quale scienziato della HYDRA sopravvive come coscienza digitalizzata nella base di Camp Lehigh?",
  "a": [
   "Arnim Zola",
   "Abraham Erskine",
   "Heinz Kruger",
   "Daniel Whitehall"
  ],
  "correct": 0,
  "why": "Arnim Zola rivela a Steve e Natasha di aver trasferito la propria coscienza in un sistema informatico.",
  "acceptedKeywords": [
   "arnim zola",
   "zola"
  ]
 },
 "q_v3_127": {
  "q": "In Shang-Chi, quale creatura priva di volto accompagna Trevor Slattery e aiuta il gruppo a raggiungere Ta Lo?",
  "a": [
   "Un hundun",
   "Un qilin",
   "Un fenghuang",
   "Un drago"
  ],
  "correct": 0,
  "why": "Morris è un hundun, una creatura alata priva di volto che conosce il passaggio per Ta Lo.",
  "acceptedKeywords": [
   "hundun",
   "morris"
  ]
 },
 "q_v3_143": {
  "q": "In Spider-Man: No Way Home, quale dei tre Peter Parker racconta di aver combattuto un alieno nello spazio?",
  "a": [
   "Peter Parker di Tobey Maguire",
   "Peter Parker di Andrew Garfield",
   "Peter Parker di Tom Holland",
   "Nessuno dei tre"
  ],
  "correct": 2,
  "why": "Il Peter del MCU ha combattuto nello spazio in Infinity War; quello di Tobey Maguire racconta invece il suo scontro con un simbionte alieno.",
  "acceptedKeywords": [
   "tom holland",
   "peter parker del mcu"
  ],
  "source": "https://movies.fandom.com/wiki/Spider-Man%3A_No_Way_Home/Transcript"
 },
 "q_v3_145": {
  "q": "In Captain America: Civil War, quale Avenger viene tenuta nel complesso degli Avengers sotto la sorveglianza di Visione prima di essere liberata da Clint?",
  "why": "Wanda viene trattenuta nel complesso; Clint Barton la aiuta a raggiungere la squadra di Steve Rogers."
 },
 "q_new_e_045": {
  "q": "Quale titolo originale porta l'episodio di X-Men '97 in cui Gambit si sacrifica durante l'attacco a Genosha?",
  "a": [
   "To Me, My X-Men",
   "Remember It",
   "Fire Made Flesh",
   "Bright Eyes"
  ],
  "correct": 1,
  "why": "L'episodio 5 della prima stagione, Remember It, racconta l'attacco a Genosha.",
  "source": "https://www.gamesradar.com/x-men-97-episode-easter-eggs/"
 },
 "q_ven_10": {
  "q": "In All Hail the King, quale nome usa l'agente dei Dieci Anelli che intervista Trevor Slattery nel carcere di Seagate?",
  "a": [
   "Jackson Norriss",
   "Aldrich Killian",
   "Eric Savin",
   "Jack Taggart"
  ],
  "correct": 0,
  "why": "Jackson Norriss si presenta come documentarista, ma lavora per i Dieci Anelli.",
  "source": "https://centipedia.org/articles/marvel-one-shots",
  "acceptedKeywords": [
   "Jackson Norriss"
  ]
 },
 "q_oss_1": {
  "q": "Quale stagione di Agents of S.H.I.E.L.D. inizia con gran parte della squadra trasportata nel futuro, a bordo del Lighthouse?",
  "a": [
   "Stagione 5",
   "Stagione 4",
   "Stagione 6",
   "Stagione 7"
  ],
  "correct": 0,
  "why": "La quinta stagione si apre con la squadra nel Lighthouse del futuro; non serve attribuire una data precisa alla battaglia di Wakanda.",
  "acceptedKeywords": [
   "Stagione 5"
  ]
 },
 "q_oss_2": {
  "q": "In Agent Carter, quale sostanza anomala studia Isodyne Energy nella seconda stagione?",
  "why": "Isodyne Energy studia la Zero Matter, nota anche come Darkforce, che contamina Whitney Frost. Non va identificata automaticamente con la Dimensione Oscura di Dormammu."
 },
 "q_oss_3": {
  "q": "Nel Marvel One-Shot Agent Carter, quale nome viene dato all'obiettivo che Peggy recupera durante la missione?",
  "why": "Peggy recupera il misterioso Zodiac, nonostante l'opposizione del suo superiore Flynn.",
  "source": "https://www.disneyplus.com/browse/entity-5e7f5aa1-b3ea-4cd3-983f-c5cda970fb0a"
 },
 "q_oss_6": {
  "q": "Quale corto della prima stagione di I Am Groot mostra Baby Groot uscire dal proprio vaso e imparare a camminare?",
  "why": "Groot's First Steps mostra Baby Groot muovere i primi passi; la domanda evita una collocazione cronologica controversa."
 },
 "q_oss_7": {
  "q": "In Deadpool & Wolverine, quale gruppo di quattro eroi Wade e Logan incontrano nel rifugio della Resistenza dopo l'incontro con Johnny Storm?",
  "why": "I quattro sono Elektra, Blade, Gambit e Laura/X-23; Johnny Storm apparteneva anch'egli alla Resistenza.",
  "source": "https://www.murphysmultiverse.com/deadpool-wolverine-meet-the-resistance/"
 },
 "q_oss_10": {
  "q": "Nella scena dei titoli di coda di Black Widow, quale bersaglio Valentina Allegra de Fontaine indica a Yelena mentre si trovano presso la tomba di Natasha?",
  "a": [
   "Steve Rogers",
   "Sam Wilson",
   "Clint Barton",
   "Bucky Barnes"
  ],
  "correct": 2,
  "why": "Valentina mostra a Yelena una foto di Clint Barton, attribuendogli la responsabilità della morte di Natasha.",
  "acceptedKeywords": [
   "Clint Barton"
  ]
 },
 "q_tr2_071": {
  "q": "Nella scena a metà dei titoli di coda di Shang-Chi, quale caratteristica dei Dieci Anelli rilevano gli eroi durante l'analisi?",
  "a": [
   "Contengono una Gemma dell'Infinito",
   "Emettono un segnale di origine ignota",
   "Sono costruiti da Tony Stark",
   "Sono alimentati da particelle Pym"
  ],
  "correct": 1,
  "why": "Gli Anelli emettono un segnale; nel film non viene rivelata con certezza la loro origine.",
  "acceptedKeywords": [
   "Emettono un segnale di origine ignota"
  ]
 },
 "q_tr2_073": {
  "q": "In Loki, chi presiede il processo della variante di Loki nel primo episodio della serie?",
  "a": [
   "Mobius",
   "Ravonna Renslayer",
   "Hunter B-15",
   "Miss Minutes"
  ],
  "correct": 1,
  "why": "Ravonna Renslayer è la giudice che presiede il processo di Loki alla TVA.",
  "acceptedKeywords": [
   "Ravonna Renslayer"
  ]
 },
 "q_tr2_078": {
  "q": "In Avengers: Endgame, quale componente consente agli Avengers di raggiungere uno specifico luogo e momento durante i viaggi nel Regno Quantico?",
  "a": [
   "TemPad",
   "GPS spazio-temporale",
   "Telaio Temporale",
   "Occhio di Agamotto"
  ],
  "correct": 1,
  "why": "Tony progetta il GPS spazio-temporale per orientarsi nel Regno Quantico e raggiungere le coordinate desiderate.",
  "acceptedKeywords": [
   "GPS spazio-temporale"
  ]
 },
 "q_tr2_079": {
  "q": "In What If...? stagione 1, quale Gemma dell'Infinito permette a Ultron di dividere Thanos in due prima di impadronirsi delle altre cinque?",
  "a": [
   "Gemma della Mente",
   "Gemma del Potere",
   "Gemma della Realtà",
   "Gemma dello Spazio"
  ],
  "correct": 0,
  "why": "Ultron usa il raggio della Gemma della Mente, già incastonata nel suo corpo.",
  "acceptedKeywords": [
   "Gemma della Mente"
  ]
 },
 "q_tr2_083": {
  "q": "In Loki, quale titolo originale porta il quinto episodio della prima stagione, ambientato soprattutto nel Vuoto?",
  "a": [
   "Journey Into Mystery",
   "The Nexus Event",
   "For All Time. Always.",
   "Lamentis"
  ],
  "correct": 0,
  "why": "Journey Into Mystery è il quinto episodio, in cui Loki incontra altre varianti e affronta Alioth.",
  "source": "https://www.tvmaze.com/recaps/4455/loki-journey-into-mystery-recap",
  "acceptedKeywords": [
   "Journey Into Mystery"
  ]
 },
 "q_tr2_121": {
  "q": "In Spider-Man: Across the Spider-Verse, quale attore presta la voce originale a Miguel O'Hara?",
  "a": [
   "Oscar Isaac",
   "Jake Johnson",
   "Daniel Kaluuya",
   "Karan Soni"
  ],
  "correct": 0,
  "why": "Oscar Isaac interpreta vocalmente Spider-Man 2099 nella versione originale.",
  "source": "https://www.sonypictures.com/movies/spidermanacrossthespiderverse",
  "acceptedKeywords": [
   "Oscar Isaac"
  ]
 },
 "q_v3_014": {
  "q": "In Deadpool & Wolverine, quale attore interpreta la variante di Wolverine che Wade soprannomina Cavillrine?",
  "a": [
   "Henry Cavill",
   "Ryan Reynolds",
   "Liev Schreiber",
   "Patrick Stewart"
  ],
  "correct": 0,
  "why": "Henry Cavill appare brevemente come variante di Wolverine, soprannominata Cavillrine da Deadpool.",
  "acceptedKeywords": [
   "Henry Cavill"
  ]
 },
 "q_v3_178": {
  "q": "Nella serie Legion, quale nome assume il parassita psichico che ha perseguitato David Haller fin dall'infanzia?",
  "a": [
   "Shadow King",
   "Mister Sinister",
   "Onslaught",
   "Cassandra Nova"
  ],
  "correct": 0,
  "why": "Amahl Farouk è lo Shadow King, il mutante telepate che vive nella mente di David.",
  "acceptedKeywords": [
   "Shadow King"
  ]
 },
 "q_new_e_036": {
  "q": "In Fantastici Quattro (2005), chi finanzia la spedizione scientifica nella stazione spaziale dove il gruppo è esposto alla tempesta cosmica?",
  "a": [
   "Reed Richards",
   "S.H.I.E.L.D.",
   "Norman Osborn",
   "Victor Von Doom"
  ],
  "correct": 3,
  "why": "Victor finanzia la spedizione e mette a disposizione la propria stazione.",
  "acceptedKeywords": [
   "Victor Von Doom"
  ]
 },
 "q_new_e_047": {
  "q": "In Spider-Man: Across the Spider-Verse, come si chiama la bambina della realtà alternativa in cui Miguel prende il posto di una sua variante deceduta?",
  "why": "Gabriella è la figlia della variante deceduta di Miguel; il collasso della realtà non è dimostrato come specifico evento canonico della sua morte."
 },
 "q_new_e_056": {
  "q": "In Spider-Man 3 (2007), quale oggetto porta sulla Terra il simbionte che poi si lega a Peter?",
  "a": [
   "Una sonda spaziale della NASA",
   "Un contenitore della Oscorp",
   "Un satellite militare",
   "Un meteorite"
  ],
  "correct": 3,
  "why": "Il simbionte arriva su un meteorite mentre Peter e Mary Jane sono insieme, non Peter e Harry.",
  "acceptedKeywords": [
   "Un meteorite"
  ]
 },
 "q2500_06_016": {
  "q": "In Loki, quale variante racconta di essere sopravvissuta a Thanos grazie a un'illusione e di aver vissuto in isolamento su un pianeta remoto?",
  "a": [
   "Classic Loki",
   "Kid Loki",
   "President Loki",
   "Alligator Loki"
  ],
  "correct": 0,
  "why": "Classic Loki racconta di essersi nascosto su un pianeta lontano e di essere stato arrestato dalla TVA quando tentò di andarsene.",
  "acceptedKeywords": [
   "Classic Loki"
  ]
 },
 "q2500_06_021": {
  "q": "In Loki stagione 2, quale nome porta il congegno costruito da O.B. per estrarre Loki dal flusso temporale?",
  "a": [
   "Estrattore di aura temporale",
   "TemPad",
   "Reset Charge",
   "Time Stick"
  ],
  "correct": 0,
  "why": "O.B. prepara un Temporal Aura Extractor e Mobius lo utilizza nei pressi del Telaio Temporale.",
  "source": "https://en.wikipedia.org/wiki/Ouroboros_%28Loki%29",
  "acceptedKeywords": [
   "Estrattore di aura temporale"
  ]
 },
 "q2500_06_029": {
  "q": "In Loki stagione 2, quale personaggio spiega a Loki che il Telaio Temporale è un sistema di sicurezza progettato per proteggere la Sacra Linea Temporale?",
  "a": [
   "He Who Remains",
   "O.B.",
   "Ravonna",
   "Mobius"
  ],
  "correct": 0,
  "why": "Colui che Rimane spiega nel finale che il Telaio è un dispositivo di sicurezza, non una soluzione per sostenere infinite ramificazioni.",
  "acceptedKeywords": [
   "He Who Remains"
  ]
 },
 "q2500_06_048": {
  "q": "In Hawkeye, quale braccio della criminalità organizzata Maya Lopez guida prima di confrontarsi con Clint Barton?",
  "a": [
   "La Mano",
   "La Maggia",
   "I Flag Smashers",
   "La Tracksuit Mafia"
  ],
  "correct": 3,
  "why": "Maya guida la Tracksuit Mafia, che opera sotto il controllo di Kingpin.",
  "acceptedKeywords": [
   "La Tracksuit Mafia"
  ]
 },
 "q2500_06_062": {
  "q": "In Moon Knight, quale creatura mitologica accoglie Marc e Steven sulla nave che attraversa il Duat?",
  "a": [
   "Ammit",
   "Taweret",
   "Bast",
   "Khonshu"
  ],
  "correct": 1,
  "why": "Taweret accompagna Marc e Steven nel viaggio attraverso l'aldilà egizio.",
  "acceptedKeywords": [
   "Taweret"
  ]
 },
 "q2500_06_082": {
  "q": "In Secret Invasion, quale nome viene dato al campione genetico raccolto dopo la battaglia di Avengers: Endgame?",
  "a": [
   "Project Insight",
   "The Harvest",
   "Extremis",
   "Centipede"
  ],
  "correct": 1,
  "why": "Il Raccolto (Harvest) contiene DNA di diversi individui dotati di poteri raccolto dopo la battaglia.",
  "acceptedKeywords": [
   "The Harvest"
  ]
 },
 "q2500_06_088": {
  "q": "In Agatha All Along, quale nome ha l'adolescente nel cui corpo si risveglia Billy Maximoff dopo la dissoluzione dell'Hex?",
  "a": [
   "Nicholas Scratch",
   "William Kaplan",
   "Tommy Shepherd",
   "Eddie"
  ],
  "correct": 1,
  "why": "Billy si risveglia nel corpo di William Kaplan dopo un incidente stradale.",
  "acceptedKeywords": [
   "William Kaplan"
  ]
 },
 "q_tr2_070": {
  "difficulty": "normal"
 },
 "q_tr2_076": {
  "difficulty": "normal"
 },
 "q_tr2_122": {
  "difficulty": "normal"
 },
 "q_new_e_032": {
  "difficulty": "normal"
 },
 "q_new_e_033": {
  "difficulty": "normal"
 },
 "q_new_e_034": {
  "difficulty": "normal"
 },
 "q_new_e_039": {
  "difficulty": "normal"
 },
 "q_new_e_041": {
  "difficulty": "normal"
 },
 "q_new_e_048": {
  "difficulty": "normal"
 },
 "q_new_e_050": {
  "difficulty": "normal"
 },
 "q_new_e_053": {
  "difficulty": "normal"
 },
 "q_new_e_058": {
  "difficulty": "normal"
 },
 "q_mif_film_details_308": {
  "difficulty": "expert"
 },
 "q_mif_film_details_430": {
  "difficulty": "expert"
 },
 "q_mif_film_details_039": {
  "difficulty": "expert"
 },
 "q_mif_film_details_248": {
  "difficulty": "expert"
 },
 "q_mif_film_details_362": {
  "difficulty": "expert"
 },
 "q_mif_mcu_065": {
  "difficulty": "expert"
 },
 "q2500_10_113": {
  "difficulty": "expert"
 },
 "q2500_05_101": {
  "difficulty": "expert"
 },
 "q2500_02_187": {
  "difficulty": "expert"
 },
 "q2500_02_086": {
  "difficulty": "expert"
 },
 "q2500_02_018": {
  "difficulty": "expert"
 },
 "q2500_02_166": {
  "difficulty": "expert"
 },
 "q_mif_film_details_216": {
  "difficulty": "legendary"
 },
 "q_mif_film_egg_026": {
  "difficulty": "legendary"
 },
 "q_mif_mcu_057": {
  "difficulty": "legendary"
 },
 "q_mif_film_details_083": {
  "difficulty": "legendary"
 },
 "q_mif_film_details_447": {
  "difficulty": "legendary"
 },
 "q_mif_film_egg_062": {
  "difficulty": "legendary"
 },
 "q_mif_film_details_110": {
  "difficulty": "legendary"
 },
 "q_mif_film_details_183": {
  "difficulty": "legendary"
 },
 "q_mif_film_details_267": {
  "difficulty": "legendary"
 },
 "q_mif_film_details_404": {
  "difficulty": "legendary"
 },
 "q_mif_film_details_097": {
  "difficulty": "legendary"
 },
 "q_mif_film_details_038": {
  "difficulty": "legendary"
 },
 "q_com_oss_2": {
  "difficulty": "normal"
 },
 "q_qzd_oss_immortus": {
  "difficulty": "normal"
 },
 "q_qzd_oss_living_tribunal": {
  "difficulty": "normal"
 },
 "q_tr2_103": {
  "difficulty": "normal"
 },
 "q_tr2_105": {
  "difficulty": "normal"
 },
 "q_tr2_123": {
  "difficulty": "normal"
 },
 "q_tr2_120": {
  "difficulty": "normal"
 },
 "q_v3_034": {
  "difficulty": "normal"
 },
 "q_v3_168": {
  "difficulty": "normal"
 },
 "q_new_c_047": {
  "difficulty": "normal"
 },
 "q_new_c_048": {
  "difficulty": "normal"
 },
 "q_tr2_124": {
  "difficulty": "normal"
 },
 "q_mif_comics_lore_p20_005": {
  "difficulty": "expert"
 },
 "q_mif_comics_lore_p9_004": {
  "difficulty": "expert"
 },
 "q_mif_comics_lore_p4_017": {
  "difficulty": "expert"
 },
 "q_mif_comics_lore_p5_028": {
  "difficulty": "expert"
 },
 "q_mif_comics_lore_p11_008": {
  "difficulty": "expert"
 },
 "q_mif_comics_lore_p4_009": {
  "difficulty": "expert"
 },
 "q_mif_comics_lore_p5_020": {
  "difficulty": "expert"
 },
 "q_mif_comics_lore_p17_011": {
  "difficulty": "expert"
 },
 "q_mif_comics_core_030": {
  "difficulty": "expert"
 },
 "q_mif_comics_core_046": {
  "difficulty": "expert"
 },
 "q_mif_comics_core_087": {
  "difficulty": "expert"
 },
 "q_mif_comics_lore_20261215_019": {
  "difficulty": "expert"
 },
 "q_mif_comics_lore_p10_014": {
  "difficulty": "legendary"
 },
 "q_mif_comics_lore_p19_014": {
  "difficulty": "legendary"
 },
 "q_mif_comics_lore_p3_023": {
  "difficulty": "legendary"
 },
 "q_mif_comics_lore_p15_007": {
  "difficulty": "legendary"
 },
 "q_mif_comics_lore_p12_012": {
  "difficulty": "legendary"
 },
 "q_mif_comics_lore_p16_019": {
  "difficulty": "legendary"
 },
 "q_mif_comics_ref_056": {
  "difficulty": "legendary"
 },
 "q_mif_comics_lore_p8_011": {
  "difficulty": "legendary"
 },
 "q_mif_comics_lore_p23_011": {
  "difficulty": "legendary"
 },
 "q_mif_comics_lore_p9_012": {
  "difficulty": "legendary"
 },
 "q_mif_comics_lore_p13_010": {
  "difficulty": "legendary"
 },
 "q_mif_comics_lore_p13_012": {
  "difficulty": "legendary"
 },
 "q_mif_mcu_035": {
  "difficulty": "normal"
 },
 "q_mif_mcu_012": {
  "difficulty": "normal"
 },
 "q_mif_mcu_022": {
  "difficulty": "normal"
 },
 "q_mif_film_egg_108": {
  "difficulty": "normal"
 },
 "q_mif_mcu_090": {
  "difficulty": "normal"
 },
 "q_mif_mcu_082": {
  "difficulty": "expert"
 },
 "q_mif_film_details_056": {
  "difficulty": "expert"
 },
 "q_mif_mcu_089": {
  "difficulty": "expert"
 },
 "q_mif_mcu_038": {
  "difficulty": "expert"
 },
 "q_mif_mcu_080": {
  "difficulty": "expert"
 },
 "q_mif_mcu_040": {
  "difficulty": "expert"
 },
 "q_mif_comics_core_092": {
  "difficulty": "hard"
 },
 "q_mif_comics_lore_p16_013": {
  "difficulty": "legendary"
 }
};
// Keep source records intact and reserve retired IDs for saved histories.
export const RETIRED_QUESTIONS={
 q2500_04_157:'continuity',q2500_05_143:'premise',
 q2500_09_101:'q_new_e_003',q2500_10_079:'f1',q_mif_film_egg_044:'q_mif_mcu_060',
 q2500_03_002:'q_new_a_020',q2500_03_050:'c9',q2500_03_097:'q_new_a_007',
 q_new_c_076:'q2500_12_215'
};
export const QUESTIONS = [...BASE_QUESTIONS, ...IMPORTED_FILM_QUESTIONS, ...IMPORTED_COMICS_QUESTIONS, ...FILM_EXPANSION_QUESTIONS, ...FILM_TRIVIA_QUESTIONS, ...FILM_DETAILS_QUESTIONS, ...COMICS_EXPANSION_QUESTIONS, ...COMICS_CORE_QUESTIONS, ...COMICS_CHARACTER_QUESTIONS, ...FILM_TIER_BALANCE_QUESTIONS, ...PRODUCTION_QUESTIONS,...PRODUCTION_R72].filter(q=>!Object.hasOwn(RETIRED_QUESTIONS,q.id)).map(q => {
 if (!QUESTION_DIFFICULTIES.has(q.difficulty)) {
  throw new Error("Domanda "+(q.id||"(senza ID)")+": difficoltà mancante o non valida.");
 }
 return {...q,...(QUESTION_EDITORIAL_CORRECTIONS[q.id]||{}),...REVIEW_R72[q.id]};
});

export const PRODUCTIONS = [
{id:"im",title:"Iron Man",year:2008},
{id:"hulk",title:"L'incredibile Hulk",year:2008},
{id:"im2",title:"Iron Man 2",year:2010},
{id:"cap",title:"Captain America: Il primo Vendicatore",year:2011},
{id:"thor",title:"Thor",year:2011},
{id:"av",title:"The Avengers",year:2012},
{id:"im3",title:"Iron Man 3",year:2013},
{id:"td",title:"Thor: The Dark World",year:2013},
{id:"ws",title:"Captain America: The Winter Soldier",year:2014},
{id:"gotg",title:"Guardiani della Galassia",year:2014},
{id:"ultron",title:"Avengers: Age of Ultron",year:2015},
{id:"ant",title:"Ant-Man",year:2015},
{id:"cw",title:"Captain America: Civil War",year:2016},
{id:"ds",title:"Doctor Strange",year:2016},
{id:"gotg2",title:"Guardiani della Galassia Vol. 2",year:2017},
{id:"home",title:"Spider-Man: Homecoming",year:2017},
{id:"rag",title:"Thor: Ragnarok",year:2017},
{id:"bp",title:"Black Panther",year:2018},
{id:"iw",title:"Avengers: Infinity War",year:2018},
{id:"end",title:"Avengers: Endgame",year:2019},
...EXTRA_PRODUCTIONS
];

export const CONNECTIONS = [
{label:"Gli Avengers fondatori",items:["Iron Man","Captain America","Thor","Hulk"]},
{label:"I Guardiani della Galassia",items:["Star-Lord","Gamora","Drax","Rocket"]},
{label:"Gli eroi del Wakanda",items:["Black Panther","Shuri","Okoye","M'Baku"]},
{label:"Personaggi legati a Spider-Man",items:["Spider-Man","Miles Morales","Spider-Gwen","Venom"]},
{label:"I Fantastici Quattro",items:["Mister Fantastic","Donna Invisibile","Torcia Umana","La Cosa"]},
{label:"Gli X-Men",items:["Professor X","Tempesta","Ciclope","Jean Grey"]},
{label:"I Sinistri Sei",items:["Doctor Octopus","Kraven","Electro","Mysterio"]},
{label:"Personaggi delle saghe cosmiche",items:["Galactus","Silver Surfer","Uatu","Nova"]},
{label:"Gli alleati asgardiani",items:["Sif","Heimdall","Odino","Valkyrie"]},
{label:"I Defenders",items:["Daredevil","Jessica Jones","Luke Cage","Iron Fist"]},
{label:"Legati alla Stark Industries",items:["Pepper Potts","Ho Yinsen","Obadiah Stane","James Rhodes"]}
];

export const BOSS_ROSTER = [
{name:"Doctor Doom",first:"comics",tag:"Il sovrano di Latveria"},
{name:"Green Goblin",first:"comics",tag:"L'avversario di Spider-Man"},
{name:"Magneto",first:"comics",tag:"Il maestro del magnetismo"},
{name:"Loki",first:"thor",tag:"L'ingannatore di Asgard"},
{name:"Ultron",first:"ultron",tag:"L'intelligenza artificiale"},
{name:"Hela",first:"rag",tag:"La dea della morte"},
{name:"Killmonger",first:"bp",tag:"Il rivale del Wakanda"},
{name:"Thanos",first:"iw",tag:"Il titano pazzo"}
];

export function normalise(value){
 return String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
}
export function shuffle(items,random=Math.random){
 const out=items.slice();
 for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
export function getCharacterPool(seen=new Set(),filter=true){
 return CHARACTERS.filter(c=>!filter||c.first==="comics"||seen.has(c.first));
}
export function findCharacter(value,pool=CHARACTERS){
 const needle=normalise(value);
 if(!needle)return null;
 return pool.find(c=>[c.name,...c.aliases].some(n=>normalise(n)===needle))||null;
}
export function getDistance(a,b){
 if(!a||!b)return 150;
 if(a.id===b.id)return 1;
 const fields=[["species",25],["role",15],["power",25],["origin",20],["era",15]];
 let similarity=0;
 for(const [field,weight] of fields)if(a[field]===b[field])similarity+=weight;
 return Math.max(2,Math.min(150,1+Math.round((1-similarity/100)*149)));
}
export function getQuestionPool(category="all",difficulty="all"){
 return QUESTIONS.filter(q=>(category==="all"||q.category===category)&&(difficulty==="all"||q.difficulty===difficulty));
}
export function getMixedQuestionPool(difficulty="all",count=10,random=Math.random){
 const film=shuffle(getQuestionPool("film",difficulty),random);
 const comics=shuffle(getQuestionPool("comics",difficulty),random);
 const target=Math.min(Math.max(0,Number.isInteger(count)?count:0),film.length+comics.length);
 const filmCount=Math.min(film.length,Math.ceil(target/2));
 const comicsCount=Math.min(comics.length,Math.floor(target/2));
 const selected=[...film.slice(0,filmCount),...comics.slice(0,comicsCount)];
 if(selected.length<target){
  const remaining=shuffle([...film.slice(filmCount),...comics.slice(comicsCount)],random);
  selected.push(...remaining.slice(0,target-selected.length));
 }
 return shuffle(selected,random);
}
export function getProductionPool(seen=new Set(),filter=true){
 return PRODUCTIONS.filter(p=>!filter||seen.has(p.id));
}
export function getConnectionSets(seen=new Set(),filter=false,random=Math.random){
 const names=new Set(getCharacterPool(seen,filter).map(c=>c.name));
 const eligible=CONNECTIONS.filter(g=>g.items.every(name=>names.has(name)));
 const chosen=[],used=new Set();
 for(const group of shuffle(eligible,random)){
  if(group.items.some(name=>used.has(name)))continue;
  chosen.push({label:group.label,items:group.items.slice()});group.items.forEach(name=>used.add(name));
  if(chosen.length===4)break;
 }
 return chosen;
}
export function timelineCorrectCount(order){
 const years=order.map(p=>p.year).sort((a,b)=>a-b);
 return order.filter((p,i)=>p.year===years[i]).length;
}
export function getBossPool(seen=new Set(),filter=true){
 return BOSS_ROSTER.filter(b=>!filter||b.first==="comics"||seen.has(b.first));
}
