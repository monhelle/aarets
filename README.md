# Årets 2026

Demo av en kåring. Navnene i utgangspunktet er generiske, så prosjektet kan sendes videre.

## Det som må være installert

Installer [Node.js 20 eller nyere](https://nodejs.org). Den pakken inneholder både `npm` og `npx`. Du trenger ikke laste ned `npx`, Next.js eller Three.js hver for seg.

Ingen database, innlogging eller API-nøkler trengs.

Første gang, inne i prosjektmappen, lastes bibliotekene ned til `node_modules`:

```bash
npm install
npm run dev
```

`npm install` er nedlastingen. `npm run dev` starter showet. Åpne [http://localhost:3000](http://localhost:3000).

Showet bygges med:

```bash
npm run build
npm start
```

## Styring

- Mellomrom eller Enter går videre. Første trykk på startsiden starter lyden.
- Pil venstre eller Backspace går tilbake.
- F slår fullskjerm av og på.
- M demper lyden.

## Før kåringen

[http://localhost:3000/admin](http://localhost:3000/admin) brukes til å justere showet:

- tittelen i starten og avslutningstittelen
- elevnavn
- tittel, spørsmål, type og vinner på hvert kort
- nye kort, med typen kort, pokal, podium, portal eller konfetti

Endringer lagres i nettleseren og brukes i showet. Tilbakestill henter listen fra filen igjen.

## Filen som kan sendes

`data/show.json` inneholder tittel, elevnavn og alle årets-kategoriene. Bytt navn og spørsmål der, og send filen eller hele prosjektet.
