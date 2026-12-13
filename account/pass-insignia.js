// Distinct, compact vector insignia for the Community Pass. No external assets.
const motifs={
 6:'<path d="M32 13 52 21 49 39Q44 51 32 56 20 51 15 39L12 21Z" F/><path d="m32 20 12 5-2 12q-3 8-10 12-7-4-10-12l-2-12Z" D/><path d="m32 23-8 13h7l-2 9 11-14h-8Z" H/>',
 13:'<path d="M7 32Q32 5 57 32 32 59 7 32Z" F/><path d="M13 32Q32 15 51 32 32 49 13 32Z" D/><circle cx="32" cy="32" r="10" F/><circle cx="32" cy="32" r="4" D/><circle cx="35" cy="28" r="2" H/>',
 14:'<path d="m35 5-23 32h17l-3 22 26-35H35Z" F/><path d="m35 10-17 24h15l-3 15 16-22H32Z" H/>',
 19:'<path d="m17 10 15-5 15 5 7 14-4 23-18 12-18-12-4-23Z" F/><path d="m15 26 15 5-5 9-12-5m36-9-15 5 5 9 12-5" D/><path d="m32 12 4 12h-8Z M28 45h8l-4 7Z" H/>',
 23:'<circle cx="32" cy="32" r="8" F/><g fill="none" stroke="#L" stroke-width="5" stroke-linecap="round"><path d="M20 17a19 19 0 0 0 0 30M44 17a19 19 0 0 1 0 30M12 9a30 30 0 0 0 0 46M52 9a30 30 0 0 1 0 46"/></g>',
 24:'<path d="m32 5 17 15 5 18-22 21L10 38l5-18Z" F/><path d="m32 5 1 18 16-3M10 38l23-15 21 15M33 23l-1 36" S/><path d="m15 20 18 3-23 15Z" H/>',
 29:'<g fill="none" stroke="#L" stroke-width="5" stroke-linecap="round"><path d="M19 8c0 20 26 28 26 48M45 8c0 20-26 28-26 48M21 15h22M25 25h14M25 39h14M21 49h22"/></g><circle cx="32" cy="32" r="5" F/>',
 33:'<circle cx="32" cy="32" r="25" fill="none" stroke="#L" stroke-width="3"/><path d="m32 8 21 36H11Z M32 56 11 20h42Z" fill="none" stroke="#L" stroke-width="3"/><circle cx="32" cy="32" r="6" F/>',
 34:'<ellipse cx="32" cy="32" rx="22" ry="27" F/><ellipse cx="32" cy="32" rx="15" ry="21" D/><path d="M19 39Q18 19 34 19T42 36 25 36 31 27" fill="none" stroke="#L" stroke-width="4" stroke-linecap="round"/>',
 39:'<path d="M17 7h30v7L37 32l10 18v7H17v-7l10-18-10-18Z" F/><path d="M24 17h16l-8 13ZM24 47h16l-8-13Z" D/><path d="M32 31v4" S/>',
 43:'<path d="m9 45 14-29 17 17 14-23M23 16l8 36 23-42" fill="none" stroke="#L" stroke-width="2.5"/><g H><circle cx="9" cy="45" r="4"/><circle cx="23" cy="16" r="5"/><circle cx="40" cy="33" r="5"/><circle cx="54" cy="10" r="5"/><circle cx="31" cy="52" r="4"/></g>',
 44:'<path d="m32 4 5 19 18-8-8 18 13 5-20 5-8 17-5-17-20-5 13-5-8-18 18 8Z" F/><path d="m32 17 4 11 11 4-11 4-4 11-4-11-11-4 11-4Z" H/>',
 49:'<ellipse cx="32" cy="32" rx="27" ry="14" transform="rotate(-32 32 32)" fill="none" stroke="#L" stroke-width="4"/><circle cx="32" cy="32" r="14" F/><path d="M23 35q2-12 13-10t4 10-12 0 5-4" fill="none" stroke="#D" stroke-width="3"/><circle cx="53" cy="17" r="4" H/>',
 52:'<path d="m32 7 23 12v26L32 58 9 45V19Z" F/><path d="m32 7 0 26 23-14M9 19l23 14v25" S/><path d="m18 23 14-8 14 8-14 8Z" H/>',
 54:'<path d="m32 4 17 16-3 24-14 15-14-15-3-24Z" F/><path d="m32 12 0 42M18 22l14 10 14-10M18 42l14-10 14 10" S/><circle cx="32" cy="32" r="5" H/>',
 55:'<path d="M24 6 46 12 39 27 54 39 36 58 15 49 23 36 10 22Z" F/><path d="m24 6 9 22-10 8 13 22M10 22l23 6 6-1 15 12" S/><path d="m33 28 6-1 15 12-18 1Z" H/>',
 56:'<path d="m32 4 7 18 18 10-18 10-7 18-7-18L7 32l18-10Z" F/><path d="m32 17 5 10 10 5-10 5-5 10-5-10-10-5 10-5Z" H/>',
 57:'<circle cx="32" cy="32" r="26" F/><circle cx="32" cy="32" r="19" D/><path d="M32 14v18l12 7" fill="none" stroke="#L" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="32" r="4" H/>',
 58:'<path d="M32 5c1 13 18 17 18 33a18 18 0 0 1-36 0C14 22 31 18 32 5Z" F/><path d="M32 28c1 8 8 10 8 17a8 8 0 0 1-16 0c0-7 7-9 8-17Z" H/>',
 63:'<circle cx="32" cy="32" r="26" F/><circle cx="32" cy="32" r="20" D/><path d="m43 12-5 26-26 14 14-26Z" F/><path d="m43 12-11 20-6-6Z" H/>',
 64:'<path d="M8 12h16l9 15h10V17l15 15-15 15V37H29L18 22H8Z" F/><path d="M8 46h13l6-8 6 9-8 9H8Z" H/>',
 69:'<g fill="none" stroke="#L" stroke-width="4"><path d="m32 10 20 12v20L32 54 12 42V22Z M32 10v44M12 22l40 20M52 22 12 42"/></g><g F><circle cx="32" cy="10" r="5"/><circle cx="52" cy="22" r="5"/><circle cx="52" cy="42" r="5"/><circle cx="32" cy="54" r="5"/><circle cx="12" cy="42" r="5"/><circle cx="12" cy="22" r="5"/><circle cx="32" cy="32" r="7"/></g>',
 73:'<path d="M32 6 55 18v21L32 59 9 39V18Z" F/><path d="m32 13 16 9v15L32 51 16 37V22Z" D/><path d="m19 39 13-17 13 17h-9l-4-6-4 6Z" H/>',
 74:'<path d="m10 11 25-6-7 19 15-3-9 17 17 6-18 16-6-17-15-6 10-12Z" F/><path d="m35 5 19 10-11 6-15 3Z M43 21l8 23-17-6Z" H/>',
 79:'<path d="m12 7 15 10v11L7 17ZM52 7 37 17v11l20-11ZM7 47l20-11v11L12 57ZM57 47 37 36v11l15 10Z" F/><path d="m32 16 5 11 11 5-11 5-5 11-5-11-11-5 11-5Z" H/>',
 83:'<circle cx="32" cy="32" r="26" F/><circle cx="32" cy="32" r="20" D/><ellipse cx="32" cy="32" rx="29" ry="10" transform="rotate(-30 32 32)" fill="none" stroke="#L" stroke-width="2"/><path d="M32 15v17l11 6" fill="none" stroke="#L" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="32" r="3" H/>',
 84:'<path d="M13 6h38v9L38 32l13 17v9H13v-9l13-17-13-17Z" F/><path d="M20 15h24L32 30ZM20 49h24L32 34Z" D/><path d="M32 29v6" S/><circle cx="32" cy="48" r="4" H/>',
 89:'<path d="M32 4 56 18v28L32 60 8 46V18Z" F/><circle cx="32" cy="32" r="19" D/><path d="M32 32c-7-17-21-5-11 4 4 4 8 1 11-4 7-17 21-5 11 4-4 4-8 1-11-4Z" fill="none" stroke="#L" stroke-width="3.5"/>',
 93:'<path d="m32 4 8 18 20 2-15 13 4 21-17-11-17 11 4-21L4 24l20-2Z" F/><path d="m32 14 4 13 13 2-10 8 3 12-10-7-10 7 3-12-10-8 13-2Z" H/>',
 94:'<path d="m8 16 13 10L32 7l11 19 13-10-5 34H13Z" F/><path d="M13 51h38v7H13Z" F/><path d="m32 22 6 10-6 10-6-10Z" H/><circle cx="8" cy="15" r="3" H/><circle cx="56" cy="15" r="3" H/>',
 98:'<path d="M32 3 45 10 58 25 53 47 32 61 11 47 6 25 19 10Z" F/><path d="M32 9 52 26l-5 18-15 11-15-11-5-18Z" D/><path d="m20 23 5-4v24m7-24h6v24h-6Zm12 0h6v24h-6Z" fill="none" stroke="#L" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round"/>'
};
const medals={
 2:'<path d="M19 32h26v19H19Z" F/><path d="m22 41 6 5 13-13" fill="none" stroke="#D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',
 18:'<path d="M21 38a13 13 0 1 1 5 14" fill="none" stroke="#L" stroke-width="4" stroke-linecap="round"/><path d="m19 28-2 13 13-3Z" F/>',
 38:'<path d="M21 34v-6h10q5-7 10 0v8q-8-4-8 4h8v8H21v-8q7 2 7-3t-7-3Z" F/>',
 48:'<circle cx="32" cy="41" r="11" F/><ellipse cx="32" cy="41" rx="21" ry="6" transform="rotate(-27 32 41)" fill="none" stroke="#L" stroke-width="3"/><circle cx="47" cy="34" r="3" H/>',
 68:'<path d="m32 25 6 10 12 6-12 6-6 10-6-10-12-6 12-6Z" F/><path d="m22 31 20 20m0-20L22 51" S/>',
 88:'<path d="M22 27h20v5L35 41l7 9v5H22v-5l7-9-7-9Z" F/><path d="m26 34 6 6 6-6m-12 15 6-6 6 6" fill="none" stroke="#D" stroke-width="2"/>',
 100:'<path d="m18 33 8 5 6-12 6 12 8-5-3 17H21Z" F/><path d="m32 34 4 7-4 7-4-7Z" H/>'
};
Object.assign(medals,{"101":"<path d=\"M32 25l4 10 10 6-10 4-4 12-4-12-10-4 10-6Z\" F/><path d=\"m32 32 2 7 6 2-6 2-2 7-2-7-6-2 6-2Z\" H/>","102":"<circle cx=\"32\" cy=\"41\" r=\"13\" fill=\"none\" stroke=\"#L\" stroke-width=\"1.8\"/><path d=\"m42 30-6 15-14 7 6-15Z\" F/><path d=\"m42 30-10 11-4-4Z\" H/><circle cx=\"32\" cy=\"41\" r=\"2\" D/>","103":"<path d=\"M23 27h18v5l-7 9 7 9v5H23v-5l7-9-7-9Z\" F/><path d=\"m27 34 5 5 5-5m-10 17 5-6 5 6\" fill=\"none\" stroke=\"#D\" stroke-width=\"2.5\" stroke-linecap=\"round\"/><path d=\"M32 40v3\" S/>","104":"<path d=\"m32 26 10 15-10 15-10-15Z\" F/><ellipse cx=\"32\" cy=\"41\" rx=\"15\" ry=\"6\" transform=\"rotate(-30 32 41)\" fill=\"none\" stroke=\"#L\" stroke-width=\"2\"/><path d=\"m32 33 4 8-4 8-4-8Z\" H/>","105":"<path d=\"m20 31 16 10-16 10Z M33 31 16 10-16 10Z\" F/><path d=\"M20 28h23M20 54h23\" fill=\"none\" stroke=\"#L\" stroke-width=\"2\" stroke-linecap=\"round\"/>","106":"<rect x=\"19\" y=\"33\" width=\"26\" height=\"19\" rx=\"3\" F/><path d=\"m25 33-4-6 7 3 4-5 4 5 7-3-4 6Z\" H/><path d=\"m29 37 10 6-10 6Z\" D/><path d=\"M27 55h10\" S/>"});
const accents={52:'#56baff',54:'#ffe15f',55:'#ff525f',56:'#c183ff',57:'#58ef9b',58:'#ff9c4a'};
export function insigniaArt(r,id){
 const medal=r.type==='medal',motif=(medal?medals:motifs)[r.level];if(!motif)return null;
 const c=accents[r.level]&&!medal?accents[r.level]:r.color;
 const light='#fff4dc',dark='#10182a';
 const body=motif.replaceAll(' F',' fill="url(#'+id+'g)" stroke="#'+''+'fff" stroke-opacity=".65" stroke-width="1" stroke-linejoin="round"').replaceAll(' D',' fill="'+dark+'"').replaceAll(' H',' fill="'+light+'"').replaceAll(' S',' fill="none" stroke="'+light+'" stroke-opacity=".86" stroke-width="2" stroke-linejoin="round"').replaceAll('#L',c).replaceAll('#D',dark);
 const rim=medal?'<path d="M15 4h14l8 17-10 7Z" fill="#435b82"/><path d="M35 4h14L37 28l-10-7Z" fill="'+c+'"/><circle cx="32" cy="41" r="21" fill="url(#'+id+'g)" stroke="#fff1d2" stroke-width="1.5"/><circle cx="32" cy="41" r="17" fill="#151d2b" stroke="'+c+'" stroke-width="1.3"/>':'';
 return '<svg class="pass-insignia" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="'+id+'g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".34" stop-color="'+c+'"/><stop offset=".7" stop-color="'+c+'"/><stop offset="1" stop-color="#34445b"/></linearGradient></defs>'+rim+(medal?body:'<g transform="translate(5 5) scale(.84375)">'+body+'</g>')+'</svg>';
}
export const insigniaLevels={icon:Object.keys(motifs).map(Number),medal:Object.keys(medals).map(Number)};

export const illustratedIconLevels=new Set([6,13,14,29,56,84,93,94]);

export const atlasIconLevels=new Map([[19,0],[23,1],[24,2],[33,3],[34,4],[39,5],[43,6],[44,7],[49,8],[52,9],[54,10],[55,11],[57,12],[58,13],[63,14],[64,15],[69,16],[73,17],[74,18],[79,19],[83,20],[89,21],[98,22]]);
