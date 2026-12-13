# Verifica manuale follower TikTok

Il premio viene sbloccato esclusivamente da una riga approvata nella tabella mif_tiktok_verifications. L'utente non può modificare stato, codice o data di verifica. Il vecchio flag autodichiarato non ha valore.

1. Aprire Supabase Dashboard > Table Editor > mif_tiktok_verifications. Identificare le richieste pending.
2. Aprire TikTok come @marvelitaliafans, verificare che lo username richiesto sia nell'elenco follower e che il messaggio privato proveniente da quello stesso account contenga il codice esatto. Non accettare screenshot o semplici dichiarazioni. Non chiedere password o token.
3. Solo dopo entrambi i controlli, impostare status=approved e reviewed_at alla data e ora corrente, nella stessa operazione. In alternativa usare SQL Editor con la query sottostante sostituendo il codice con quello effettivamente verificato.

```sql
update public.mif_tiktok_verifications
set status='approved', reviewed_at=now()
where verification_code='UUID-VERIFICATO'::uuid and status='pending'
returning tiktok_username,status;
```

Per rifiutare, usare status='rejected' e reviewed_at=now(). Non approvare richieste senza riscontro reale. Un account TikTok può essere associato a una sola richiesta approvata. Il premio attesta il follow al momento della verifica, non il suo mantenimento futuro. L'API di verifica automatica richiede approvazione TikTok e non è attualmente collegata.
