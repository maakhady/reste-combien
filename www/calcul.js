// Le calcul, séparé du reste pour pouvoir le lire et le tester facilement.
// Un relevé = { kwh: 42, date: 1766700000000 } (date en millisecondes)

const UN_JOUR = 24 * 60 * 60 * 1000;

function calculer(releves) {
  const tries = [...releves].sort((a, b) => a.date - b.date);

  // Si le chiffre remonte, c'est qu'on a rechargé : on repart de ce relevé.
  let debut = 0;
  for (let i = 1; i < tries.length; i++) {
    if (tries[i].kwh > tries[i - 1].kwh) debut = i;
  }

  const premier = tries[debut];
  const dernier = tries[tries.length - 1];
  if (!premier || premier === dernier) return null;

  const joursPasses = (dernier.date - premier.date) / UN_JOUR;
  const consomme = premier.kwh - dernier.kwh;
  if (joursPasses <= 0 || consomme <= 0) return null;

  const parJour = consomme / joursPasses;           // 42 - 36 = 6 kWh en 1 jour
  const joursRestants = dernier.kwh / parJour;      // 36 / 6 = 6 jours
  return { parJour, joursRestants, dateFin: dernier.date + joursRestants * UN_JOUR };
}

// Permet de tester ce fichier avec Node (npm test)
if (typeof module !== 'undefined') module.exports = { calculer, UN_JOUR };
