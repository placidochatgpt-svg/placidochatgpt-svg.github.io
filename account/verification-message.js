// User-facing request reference; the original UUID remains the database identifier.
export function verificationReference(uuid){
 if(typeof uuid!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(uuid))return '';
 return 'MIF-'+uuid.replace(/-/g,'').slice(0,12).toUpperCase();
}
export function verificationMessage(uuid){
 const reference=verificationReference(uuid);
 return reference?'Ciao Marvel Italia Fans! Vorrei verificare il mio profilo sul vostro sito. Il riferimento della mia richiesta è '+reference+'. Grazie!':'';
}
