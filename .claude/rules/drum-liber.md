---
paths:
  - "js/{trasee,liber,harta,desen-drum}.js"
  - "js/scene/{drum,liber,harta}.js"
---

# Construiește drumul, Traseul meu, Runda pentru tata

| Fișier | Rol |
|---|---|
| `js/liber.js`, `js/scene/liber.js` | „Traseul meu”: rețeaua desenată cu degetul (brațele fiecărei căsuțe), mersul mașinilor și al trenului prin ea (fără DOM, testat); scena |

- **Trenul trece la fiecare barieră întâlnită** (`treceri`, `js/trasee.js`), și pe un drum înfundat: o hartă poate traversa calea ferată de două ori.
- **La `drum`, harta întreagă stă mereu pe ecran**, fără cameră și fără zoom: cel mult 20 × 11 căsuțe, ca o căsuță să aibă cel puțin 54 px (test). Sunt 32 de runde, cât încap pe ecranul cu imagini (patru rânduri a câte opt, `aseaza` din `js/poze.js`). O rundă nouă se pune la coadă: progresul ține minte numărul rundei. Degetul și mâna trec prin `peMasa` și `peEcran`, iar zonele de atins se împart la `k`.
- **Drumul se poate refolosi**: prin orice căsuță se trece de cel mult două ori (`trecere`, `js/trasee.js`). De-a curmezișul, bucata dreaptă face pod (`drum`); orice altceva se leagă de drumul vechi (`iar`), desenat cu `nod`. Un pod, o trecere sau un tunel trecut a doua oară nu se mai desenează o dată. `cale()` nu dă niciodată înapoi din capăt; la o pisică dintr-un loc cu o singură intrare (toate rundele cu pisică: 11, 14, 17, 20, 21, 25, 28, 31; test) caută dus, apoi întors. La 25 și 31 întoarcerea trece și a doua oară peste calea ferată. Pisica e doar la mașini: trenul și-ar călca vagoanele pe bucla scurtă.
- **Vaporul** (`fel: 'apa'`, rundele 22–24, 27, 30, 32) merge pe canale, fără `balta`. Benzile lui: `sosea` (doar pe coloană; trec mașinile, apoi podul se ridică și coboară în urma lui, `coboaraPodul`) și `munte`. Canalele se încrucișează fără pod. Valurile sunt pe margini: pe mijloc ar semăna cu marcajul unui drum.
- **Podul peste propriul drum** se face doar peste o bucată dreaptă. Podul are și o copie în `#deasupra`, vizibilă până trece ultimul vagon pe sub el.
- **La `drum`, obstacolele se aleg la întâmplare la fiecare plecare** (`loculObstacolelor`); lucrurile de cules nu sunt obligatorii, doar pisica. Dacă a rămas ceva pe hartă, „încă o dată” redeschide drumul de unde se mai poate ajunge la el.
- **Un râu cu vapor și un munte nu se întâlnesc cu nicio altă bandă** (test). Vaporul e doar pe hărțile cu mașină: coada trenului ar putea fi încă pe un pod. Lângă un tunel nu stă nimic la care se oprește: vehiculul ar rămâne ascuns.
- **Căsuțele primesc lucrul doar dacă drumul trece întâi pe la el** (`caleCuLivrare`, `js/trasee.js`); nu sunt obligatorii. Când drumul ajunge la căsuță, ea se dă la o parte (`asazaCasutele`). Ce se micșorează în SVG cu GSAP cere `svgOrigin: '0 0'`, altfel fuge din loc.
- **„Traseul meu” (`liber`) nu are runde:** `runde: 1`, iar `joc.js` ascunde bulinele și ». Harta se ține cu `progres.tine`, deci dispare odată cu ↺. Câmpul are 11 × 6 căsuțe; hărțile vechi, de 9 × 5, se mută la mijloc (`largita`): la altă mărime, la fel. Degetul se prinde de `#camp`, nu de căsuțe: ele se redesenează sub el. După orice schimbare a rețelei, `reia()`.
- **Mașinile din `liber`** merg pe dreapta (`BANDA`), deci trebuie să fie mai înguste de 40. Una nouă: un rând în `MASINI` (`js/liber.js`) și unul în `MASINUTE` (`js/desen-drum.js`), în aceeași ordine. Într-o intersecție intră doar cine are și unde ieși; un blocaj în cerc îl desface `dezleaga()`. Testele le pun pe toate pe șase hărți.
- **Trenul din `liber`** apare doar dacă încape pe linie fără să acopere trecerea (`vagoanePe`); altfel bariera nu s-ar mai ridica. Vagoanele cerute (`marfa`, salvate) pot fi mai multe decât cele legate (`vagoane`): restul se leagă singure, la coadă, când linia are loc. Un inel mic scurtează trenul, ca să nu-și calce coada (`inelul`).
- **Gările din `liber`** (`h.gari`) stau doar lângă o șină dreaptă, fără trecere; `curata` le scoate când nu mai e așa. Trenul oprește cu vagonul potrivit în dreptul lor, iar `schimba` mută oamenii sau marfa. Un vagon nou: numele în `VAGOANE` (`js/liber.js`) și desenul, plin și gol, în `FELURI` (`js/desen-drum.js`).
- **`cale()` caută cu graf, nu încercând toate drumurile** (`js/trasee.js`): pe 20 × 10 căsuțe ar îngheța jocul. Întoarce null când drumul s-a închis singur. Drumul căutat nu trece peste el însuși, doar peste ce e deja pus. Testele cer hărți tot mai mari, drumuri tot mai lungi și cel puțin două variante.
- **„Runda pentru tata” (`harta`)** are două moduri: editorul (`js/scene/harta.js`, regulile în `js/harta.js`) și jocul, care e chiar scena `drum`, cu `harta` dată la pornire și cu `gata` propriu, înapoi în editor. O schimbare la `drum` se probează și aici (`handoffs/probe/jocuri/harta.mjs`). Între moduri se opresc toate animațiile, sunetele și indiciul (`golesc`).
- **În editor nu iese niciodată o hartă fără rezolvare:** `pune` primește piesa doar dacă `buna` (casa, pisica și fiecare lucru se pot atinge cu drumul); altfel ea sare la cel mai apropiat loc bun. O piesă nouă în editor respectă aceeași regulă și se păstrează prin `citita`. Harta e ținută mereu ca pentru mașină; la vapor, `deJucat` face din râu șosea și din bălți copaci.
