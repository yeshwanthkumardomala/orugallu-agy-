# ORUGALLU – Rise of the Kakatiyas (Original Telugu Warrior Anthem)

## Production Brief & Creative Note
- **Status:** Original Telugu lyrics and production spec ready. **Actual recorded vocal/orchestral audio is NOT generated in-repo** (requires an AI music platform or live Telugu composer/session musicians).
- **Historical Disclaimer:** Creative inspiration drawn from Telangana folk percussion (*dappu*, *thavil*, *mridangam*), Perini-inspired warrior rhythms, and South Indian classical melodic phrasing — **not** presented as an authenticated 13th-century Kakatiya composition.
- **Commercial Licensing:** Before shipping any AI-generated track commercially in an indie game, verify the exact **paid-plan commercial ownership terms** of the generator you choose (free tiers on Suno/Udio generally do **not** grant commercial rights). For guaranteed commercial safety and authentic Telugu diction (*కాకతీయ*, *ఓరుగల్లు*, *తెలంగాణ*, *రుద్రమ*), recording with a live Telugu vocalist/composer is strongly recommended.

---

## Drop-In Integration (Already Wired in Game!)

Once you generate or record the final audio file, place it at:

```text
assets/audio/orugallu-anthem.mp3
```

(When running via `npm run dev` / HTTP server, `src/AudioManager.js` will automatically detect and crossfade the anthem on the **Main Title Menu** and **Opening Cinematic**, then fade smoothly down into Deccan ambience and tanpura drone during gameplay!)

---

## Ready-to-Paste AI Music Generator Prompts

### 1. Suno (Custom Mode)

**Title:** `Orugallu – Rise of the Kakatiyas`

**Style Prompt:**
```text
epic ancient Telugu historical warrior anthem, 104 BPM, deep commanding South Indian male lead vocal, clear Telugu diction, male warrior chorus chants, subtle female backing harmony on climax, Telangana dappu folk percussion, thavil, mridangam, deep war drums, conch shankham intro, distant temple bell, tanpura drone, veena, bansuri flute, nadaswaram accents, warm orchestral strings, cellos, double bass, french horns, majestic, sacred, emotional build, heroic resolution, acoustic cinematic mix, no EDM, no synth pop, no Bollywood, no growling
```

**Exclude / Negative Styles (if supported):**
```text
EDM, trap, dubstep, synthwave, heavy metal growl, Bollywood pop, autotune, hip hop, rock guitar, modern drums
```

**Lyrics Box (Exact Telugu lyrics with structural cues):**
```text
[Intro - soft wind, temple bell, deep conch shankham, low tanpura drone, slow isolated drum]
ఓరుగల్లు... ఓరుగల్లు...
శిలలో చరిత్ర... గుండెలో శౌర్యం...
కాలాన్ని దాటే కాకతీయ కీర్తి...

[Verse 1 - deep male Telugu lead, veena, low strings, restrained percussion]
రాతిలో రాజ్యం చెక్కిన నేలరా
రక్తంలో వీరత్వం నింపిన నేలరా
గాలిలో గర్జించే గాథలివి
గుండెలో నిలిచే జ్ఞాపకాలివి

కోటల నీడలో కలలు మొలిచె
కళల వెలుగులో చరిత వెలిగె
శ్రమతో నిలిచిన ఈ మట్టిలో
శౌర్యం పలికె ప్రతి అడుగులో

[Pre-Chorus - dappu, thavil, mridangam, rising strings build-up]
ఎదురొచ్చే తుఫానులెన్నైనా
వెనుకడుగు వేయని ధైర్యమా
ఈ నేల పిలిచే వేళలో
ప్రాణమే అర్పించే ప్రతిజ్ఞరా

[Chorus - full warrior male ensemble, war drums, orchestra, heroic climax]
ఓరుగల్లు! ఓరుగల్లు!
వీరుల గుండెల గర్జనవు!
కాకతీయుల కీర్తి జ్వాలవు!
తెలంగాణ గర్వపు జెండావు!

లేవరా వీరుడా! సాగరా వీరుడా!
నీ నేల గౌరవం కాపాడరా!
కాలమే మారినా చరిత నిలిచే
ఓరుగల్లు పేరు మారదురా!

[Verse 2 - emotional male lead, flute, veena, gentle strings]
శిల్పాల మాటలు వినిపించే వేళ
శతకాల వైభవం కనిపించే వేళ
చెరువుల నీటిలో జీవం నిండె
రైతన్న చేతిలో రాజ్యం నిలిచె

రుద్రమ ధైర్యం గుర్తుకు రాగా
గణపతి వైభవం వెలుగులు చిమ్మగా
ప్రతాపుడి కాలపు గాథలలో
వీరుల అడుగులు వినిపించెను

[Warrior Chant - energetic Perini-inspired dappu & thavil call-and-response]
ధీరులం! వీరులం!
ధర్మానికి కాపలాదారులం!
నేల కోసం! గౌరవం కోసం!
నిలిచే తరాల సైనికులం!

హే! హే! ఓరుగల్లు!
హే! హే! కాకతీయ!

[Final Chorus - grand orchestral climax, brass, nadaswaram accents, full choir]
ఓరుగల్లు! ఓరుగల్లు!
వీరుల గుండెల గర్జనవు!
కాకతీయుల కీర్తి జ్వాలవు!
తెలంగాణ గర్వపు జెండావు!

లేవరా వీరుడా! సాగరా వీరుడా!
నీ నేల గౌరవం కాపాడరా!
కాలమే మారినా చరిత నిలిచే
ఓరుగల్లు పేరు మారదురా!

[Outro - sustained deep male voice, final drum impact, temple bell, fading conch]
శిలలు మౌనమైనా...
చరిత్ర మౌనమవ్వదు...

వీరులు కనుమరుగైనా...
వారి గౌరవం కనుమరుగవ్వదు...

ఓరుగల్లు...
```

---

## Live Studio / Composer Production Notes (Best Authenticity)

- **Key / Modal Center:** D minor / Keeravani-inspired heroic progression (opening on D–A tanpura drone).
- **Tempo:** 104 BPM (100–110 BPM flexible for Perini-style cadence breaks).
- **Structure Timing:**
  - `0:00–0:18` Ancient Intro (wind, temple bell, conch, tanpura, invocation)
  - `0:18–0:48` Verse 1 (lead vocal, veena, cellos)
  - `0:48–1:05` Pre-Chorus Build (*dappu*, *thavil*, *mridangam*, strings)
  - `1:05–1:35` Main Heroic Chorus (full male warrior ensemble + orchestra)
  - `1:35–2:05` Verse 2 (expressive lead vocal, flute, *veena*)
  - `2:05–2:25` Perini-Inspired Warrior Chant (call-and-response percussion drive)
  - `2:25–2:55` Final Chorus Climax (full brass, *nadaswaram*, ensemble choir)
  - `2:55–3:10` Outro (sustained vocal, deep drum hit, bell, fading conch)
- **Telugu Pronunciation Checklist for Vocalist / QA:**
  - ఓరుగల్లు (*Ōrugallu*) — long initial *Ō*, clear retroflex/alveolar double *ll*
  - కాకతీయ (*Kākatīya*) — long *ā* and *ī*
  - తెలంగాణ (*Telaṅgāṇa*) — clear nasal *ṅg*, long *ā*, soft retroflex *ṇa*
  - రుద్రమ (*Rudrama*) — crisp rolled *r* and clear *d-r* cluster
