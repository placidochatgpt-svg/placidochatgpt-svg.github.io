import {getTier,quizRules} from './balance.js?v=3';
import {requiredGameLevel} from './rewards.js';
export const GAME_BRIEFINGS=Object.freeze({
 mystery:{title:'Marvel Mystery',genre:'Deduzione',tagline:'Un’identità segreta. Le domande giuste fanno la differenza.',rules:['Scegli domande a cui si può rispondere sì o no.','Usa gli indizi per restringere il campo.','Indovina il personaggio prima di esaurire i tentativi.']},
 radar:{title:'Marvel Radar',genre:'Deduzione',tagline:'Segui il segnale fino al bersaglio.',rules:['Inserisci il nome di un personaggio Marvel.','La distanza da 1 a 150 indica quanto sei vicino: 1 è il bersaglio.','Usa i confronti per trovare il personaggio nascosto.']},
 quiz:{title:'Quiz a tempo',genre:'Quiz',tagline:'Dimostra quanto conosci il mondo Marvel.',rules:['Scegli la risposta corretta fra le opzioni.','Rispondi prima dello scadere del timer.','Le risposte rapide valgono più punti; gli errori consumano vite.']},
 chrono:{title:'Chrono Scanner',genre:'Cronologia',tagline:'Metti alla prova la tua memoria delle uscite Marvel.',rules:['Leggi il titolo della produzione.','Scegli l’anno di uscita corretto.','Completa tutte le domande per ottenere il risultato.']},
 timeline:{title:'Timeline Chaos',genre:'Cronologia',tagline:'Ripristina l’ordine delle produzioni Marvel.',rules:['Sposta le produzioni con le frecce.','Ordinale dalla più vecchia alla più recente per anno di uscita.','Conferma l’ordine per controllare il risultato.']},
 survival:{title:'Marvel Survival',genre:'Resistenza',tagline:'Resisti fino all’ultima domanda.',rules:['Affronta una sequenza di domande miste.','Gli errori consumano le vite disponibili.','Completa la serie prima di esaurirle.']},
 who:{title:'Who Said It?',genre:'Deduzione',tagline:'Un indizio, un personaggio da scoprire.',rules:['Leggi la descrizione originale del personaggio.','Inserisci il nome che ritieni corretto.','Hai un numero limitato di tentativi.']},
 secret:{title:'Secret Identity',genre:'Identità',tagline:'Scopri chi si nasconde dietro la sagoma.',rules:['Osserva la sagoma e il primo indizio.','Rivela fino a tre indizi.','Indovina l’identità prima di esaurire i tentativi.']},
 connections:{title:'Marvel Connections',genre:'Logica',tagline:'Trova ciò che unisce gli eroi.',rules:['Seleziona quattro personaggi con una caratteristica comune.','Conferma ogni gruppo.','Trova tutti e quattro i gruppi entro il limite di errori.']},
 boss:{title:'Boss Rush',genre:'Boss fight',tagline:'Affronta una sequenza di avversari Marvel.',rules:['Rispondi alle domande sui boss disponibili.','Gestisci il tempo e le vite rimaste.','Supera tutti gli avversari della sequenza.']},
 hardcore:{title:'Hardcore Challenge',genre:'Hardcore',tagline:'Nessuna seconda possibilità.',rules:['Affronta venti domande a tempo.','Hai una sola vita.','Un errore o lo scadere del tempo termina la partita.']},
 prestige:{title:'Prestigio Multiversale',genre:'Maratona',tagline:'La prova di resistenza definitiva.',rules:['Affronta una lunga sequenza di domande miste.','Gestisci vite e timer lungo tutta la maratona.','Le varianti speciali richiedono il livello corrispondente del Pass.']},
 local:{title:'Modalità Locale',genre:'Multiplayer locale',tagline:'La sfida Marvel sullo stesso dispositivo.',rules:['Scegli da due a quattro giocatori e il numero di turni.','Ogni giocatore risponde a turno dopo aver confermato di essere pronto.','Confronta i punteggi nella classifica finale.']}
});
export function briefingMetrics(id,tier,variant=''){
 const d=getTier(tier),level=requiredGameLevel(id,variant);
 if(!GAME_BRIEFINGS[id]||!Number.isFinite(level))return [];
 const metric=(label,value)=>({label,value:String(value)});
 if(id==='mystery')return [metric('Domande disponibili',d.mysteryQuestions),metric('Tentativi finali',variant==='expert'?1:d.mysteryGuesses)];
 if(id==='radar')return [metric('Tentativi',variant==='master'?3:d.radar),metric('Distanza','1–150')];
 if(id==='chrono')return [metric('Produzioni',d.chronoCount),metric('Obiettivo','Anno di uscita')];
 if(id==='timeline')return [metric('Produzioni',variant==='pro'?Math.min(10,d.timelineCount+2):d.timelineCount),metric('Ordine','Cronologico')];
 if(id==='who'||id==='secret')return [metric('Tentativi',id==='who'?d.whoAttempts:d.secretAttempts),metric('Indizi',id==='secret'?3:1)];
 if(id==='connections')return [metric('Gruppi',4),metric('Errori limite',d.connectionMistakes)];
 if(id==='boss')return [metric('Boss disponibili','Fino a '+d.bossCount),metric('Vite',variant==='legendary'?1:d.lives),metric('Secondi per domanda',variant==='legendary'?Math.min(7,d.time):d.time)];
 if(id==='local')return [metric('Giocatori','2–4'),metric('Modalità','Classica / a tempo')];
 const q=quizRules(id,tier,variant);
 return [metric('Domande',q.count),metric('Vite',q.lives),metric('Secondi per domanda',q.time),metric('Moltiplicatore punti','×'+Number(q.mult.toFixed(2)))];
}
