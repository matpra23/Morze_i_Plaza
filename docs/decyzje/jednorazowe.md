# Decyzje: sprawy zamknięte

Czytaj, gdy szukasz, jak przebiegła zamknięta sprawa (np. kolejność i zabezpieczenia cutovera nowego frontu).

## Obowiązywały do zamknięcia sprawy

- **Gdy wdrażasz nowy front na produkcję:** kolejno przeniesienie prototypu do aplikacji (`E1-T40`, `E1-T33`..`E1-T39`, `E1-T41`, droga `E1-D23`), `E1-T10`, cutover `E1-T12` (merge `redesign` do `main`, sekwencja i plan cofnięcia w sekcji 4 planu `docs/heller/2026-11-22-przeniesienie-prototypu-cutover-inzynier.md`); nie wypychaj `redesign` na `main` przed `E1-T10`, bo `Dockerfile` (`nginx:alpine`, `COPY .`) bez `index.html` daje 403 na morzeiplaza.com (`E1-D20`)
- **Gdy wdrażasz port prototypu na `main`:** bez canary `morzeiplaza-canary` i bez bramki `bramka-qa` obok produkcji; przed pushem port przechodzi lokalnie e2e 116/116 i 55/55 oraz `check`, `test`, `lint`, `build`; zabezpieczenia: tag `pre-redesign` (`268c30e`), obraz `morzeiplaza-web:nginx-backup` (`3f1da337759e`), `--wait` i smoke test w `deploy.yml`, kontrola z zewnątrz po deployu (`E1-D25`)
- **Gdy przenosisz front do aplikacji:** kolejność `E1-T40`, `E1-T33`..`E1-T35`, `E1-T36`..`E1-T39`, `E1-T41`, potem `E1-T10` i cutover `E1-T12`; plan `docs/heller/2026-11-22-przeniesienie-prototypu-cutover-inzynier.md` (`E1-D23`, `E1-D25`)

Wszystkie zamknięte 2026-11-23 cutoverem `E1-T12` (merge `7709117` na `main`).
