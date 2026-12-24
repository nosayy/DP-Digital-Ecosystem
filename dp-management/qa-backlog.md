# DP Digital — QA a backlog profesionalizácie
Stav 24.12.2026. Vývojová vetva; nie release approval.
## Overené
- Katalóg: 100 unikátnych ready ID, 92 unikátnych HTML ciest; všetky URL spĺňajú rozšírený lokálny formát.
- DP-001–070: príslušné HTML a JS existujú, viewport prítomný, bez priameho priradenia innerHTML v kontrolovaných JS. Nejde o E2E ani úplný bezpečnostný audit.
- DP-081/082: spoločný worker, commit 8d90876; offline test pending.
- PR #2: bezpečné vnorené cesty, commit 0766355; 8/8 testov regexu, integrácia pending.
## Backlog (návrhy, nie potvrdené chyby)
- DP-001–005: vizuálna QA, formuláre, mobil, navigácia, klávesnica.
- DP-006–010: individuálne animácie, reduced motion, výkon.
- DP-011–015: preveriť skutočnú 3D funkcionalitu; v kontrolovaných JS bez WebGL/Three.js. Vylepšiť vizualizácie.
- DP-016–020: grafická kvalita, ovládanie, reduced motion podľa potreby.
- DP-021: panely, stĺpiky, brány, montáž.
- DP-022: dosky, podklad, spojovací materiál.
- DP-023: spotreba, výroba, návratnosť s explicitnými predpokladmi.
- DP-024: materiály, práca, etapy.
- DP-025: položky, zľavy, DPH, PDF.
- DP-026–030: individuálna obchodná logika, vizuálne náhľady, validácia.
- DP-031: realistický živý náhľad; DP-032: vlastná grafika; DP-033: materiály a fonty; DP-034: vizuálny editor; DP-035: konfigurácia balenia.
- DP-036: filtre; DP-037: detailné porovnanie; DP-038: rozšírené pravidlá; DP-039: odmeny a úrovne; DP-040: trvalý košík a odporúčania.
- DP-041–045: preveriť prepojenie klientov, kontaktov, zákaziek, pipeline a komunikácie; export/backup, duplicity, validácia.
- DP-046–050: preveriť konzistenciu skladu, majetku, dochádzky, úloh a výroby; export/backup, hraničné prípady. Všetkých desať DP-041–050 používa localStorage; export detegovaný v DP-041/043.
- DP-051: rozšíriť šablóny dokumentov, overiť tlač/PDF.
- DP-052: vizuálny workflow, validácia, história simulovaných odoslaní; žiadne reálne odosielanie.
- DP-053: stavový automat objednávok, chybové stavy a opakovanie.
- DP-054: schvaľovacie roly, história a zamietnutie (simulované).
- DP-055: filtre, plánovanie simulovaných reportov a export.
- DP-056: časové filtre, porovnanie období a export.
- DP-057: kategórie nákladov, rozpočet vs. skutočnosť.
- DP-058: kapacita, prestoje, kvalita a definície metrík.
- DP-059: zdroje návštevnosti, konverzie a časové filtre.
- DP-060: marža, bod zvratu, scenáre a validácia nulových tržieb.
- DP-051–060: všetkých 20 HTML/JS súborov existuje; viewport prítomný, bez priameho innerHTML, bez detegovaného fetch/XHR alebo localStorage v príslušných JS. Export/tlač detegované v 051,055,057–060. Ide o statické zistenia, nie dôkaz funkčnosti; návrhy vyššie preveriť pred implementáciou.
- DP-061: pravidlový chatbot, rozšíriť znalostné pravidlá a fallback; neoznačovať ako LLM.
- DP-062: regex extrakcia, preveriť prázdny vstup a zastarané výsledky; rozšíriť lokálnu analýzu.
- DP-063: lokálna slovenská syntéza reči, test dostupnosti hlasov, stop a fallback; nejde o hlasové rozpoznávanie.
- DP-064: pixelová analýza, preveriť limity obrázkov a transparentnosť; nejde o sémantické rozpoznávanie.
- DP-065: pravidlové odporúčanie služieb, vysvetliteľnosť skóre.
- DP-066/068: SVG náhľad, nie skutočné AR; preveriť WebXR alebo kamerový režim s povolením a fallbackom.
- DP-067/069: SVG prehliadky, nie headset VR; rozšíriť priestorovú navigáciu, prípadne WebXR s fallbackom.
- DP-070: prezentácia, rozšíriť navigáciu, klávesnicu a export.
- DP-061–070: 20 súborov existuje, viewport prítomný, bez priameho innerHTML a detegovaného fetch/XHR; bez WebXR či getUserMedia v kontrolovaných JS. Označenia AI/AR/VR musia zodpovedať reálnej funkcionalite. Všetky návrhy preveriť pred implementáciou.
## Ďalšie kroky
- [ ] Statická dostupnosť DP-071–100.
- [ ] Testovacie prostredie (schválenie publikácie).
- [ ] Funkčné, mobilné, prístupnostné, bezpečnostné a výkonnostné testy všetkých modulov.
- [ ] Prioritné opravy a regresie; integrácia PR #1–3 po schválení.
- [ ] Release audit, bez predstierania QA skóre alebo produkčnej pripravenosti.
