# Marvel Italia Fans — attivazione account

Stato: OFF, nessun accesso al database configurato.

1. Creare o collegare un progetto Supabase dedicato, preferibilmente in regione UE. Non utilizzare un progetto di produzione estraneo.
2. Revisionare e applicare account/schema-draft.sql. Verificare che anon non possa leggere o scrivere, che due utenti non possano vedere/modificare i rispettivi record e che gli username siano univoci.
3. Authentication: abilitare email/password, conferma email, lunghezza minima server di 12 caratteri, rate limiting; configurare SMTP e CAPTCHA prima della pubblicazione generale. Impostare Site URL https://placidochatgpt-svg.github.io e redirect consentito esatto https://placidochatgpt-svg.github.io/account/ . Testare conferma e recupero con account di prova. OAuth Google resta disattivato finché non viene configurato.
4. Definire informativa privacy, conservazione dati, cancellazione account e procedure per richieste degli interessati. Verificare requisiti relativi ai minori.
5. Inserire in account/config.json soltanto URL progetto e chiave pubblicabile sb_publishable_... . Mai chiave segreta, service_role, password o credenziali SMTP in GitHub pubblico.
6. Attivare enabled soltanto dopo configurazione e verifica. backupEnabled resta false fino al collaudo con due utenti e due dispositivi, inclusi conflitti di revisione. Il backup è esplicito, non sincronizza o sovrascrive le spunte locali.
7. Collaudare accesso, conferma, recupero, logout, cambio account, profilo, isolamento RLS, errori di rete, preservazione dei progressi ospite. Per Gioca, punteggi e classifiche devono essere verificati lato server; non usare il backup TVA come fonte di punteggi.
8. Per produzione, verificare dipendenze SDK e ridurre la superficie XSS anche nelle altre pagine sullo stesso dominio.

Riferimenti: https://supabase.com/docs/guides/auth/passwords ; https://supabase.com/docs/guides/auth/redirect-urls ; https://supabase.com/docs/guides/database/secure-data .
