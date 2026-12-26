# Reste combien ?

Le compteur Woyofal affiche des kWh. Cette app les traduit en jours restants, et rappelle de recharger la veille.

## Lancer le site

```bash
npm start
```

Puis ouvrir http://localhost:8080. Pour les tests du calcul : `npm test`.

## Fabriquer les apps

Chaque push lance `.github/workflows/mobile.yml` :

- `app-android` : l'APK à installer sur un téléphone Android
- `capture-iphone` : une capture de l'app dans un iPhone virtuel

Les fichiers se téléchargent dans l'onglet **Actions**, tout en bas de l'exécution.

## Où est quoi

| Fichier | Rôle |
|---|---|
| `www/index.html`, `style.css`, `app.js` | La page |
| `www/calcul.js` | Le calcul des jours restants |
| `www/manifest.json`, `service-worker.js` | Ce qui en fait une PWA |
| `capacitor.config.json` | Ce qui en fait une app mobile |
| `.github/workflows/mobile.yml` | Ce qui fabrique les apps |

Les dossiers `android/` et `ios/` ne sont pas dans le dépôt : GitHub les recrée à chaque fois.
