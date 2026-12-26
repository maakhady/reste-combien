const $ = (id) => document.getElementById(id);
const CLE = 'releves';

// 1. Où est-ce que je tourne ?
// Dans l'app mobile, Capacitor ajoute tout seul l'objet window.Capacitor.
const plateforme = window.Capacitor?.getPlatform?.() ?? 'web'; // 'android', 'ios' ou 'web'
const dansUneApp = plateforme !== 'web';
const notifications = window.Capacitor?.Plugins?.LocalNotifications;

// 2. Les données restent sur le téléphone
const lire = () => {
  try { return JSON.parse(localStorage.getItem(CLE)) || []; } catch { return []; }
};
const ecrire = (releves) => localStorage.setItem(CLE, JSON.stringify(releves));

// 3. L'affichage
const jourEnTexte = (ms) =>
  new Date(ms).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

function afficher() {
  const releves = lire().sort((a, b) => b.date - a.date);
  const resultat = calculer(releves);
  const restants = resultat ? (resultat.dateFin - Date.now()) / UN_JOUR : null;
  const ecran = document.querySelector('.ecran');
  ecran.classList.toggle('urgent', restants !== null && restants < 2);

  if (!resultat) {
    $('titre').textContent = 'Il te reste environ';
    $('jours').textContent = '--';
    $('conseil').textContent = releves.length
      ? 'Reviens demain avec un nouveau relevé.'
      : 'Entre le chiffre de ton compteur pour commencer.';
  } else if (restants <= 0) {
    $('titre').textContent = 'Attention';
    $('jours').textContent = 'À sec ?';
    $('conseil').textContent = 'Ton crédit devrait être épuisé. Fais un nouveau relevé.';
  } else {
    const jours = Math.floor(restants + 0.05); // petite marge pour l'heure de saisie
    $('titre').textContent = 'Il te reste environ';
    $('jours').textContent = jours < 1 ? "moins d'un jour" : `${jours} jour${jours > 1 ? 's' : ''}`;
    const conso = resultat.parJour.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
    $('conseil').textContent = `Recharge avant ${jourEnTexte(resultat.dateFin)}. Tu consommes ${conso} kWh par jour.`;
  }

  $('liste').replaceChildren(...releves.map((r) => {
    const li = document.createElement('li');
    const date = document.createElement('span');
    const kwh = document.createElement('strong');
    date.textContent = new Date(r.date).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
    kwh.textContent = `${r.kwh.toLocaleString('fr-FR')} kWh`;
    li.append(date, kwh);
    return li;
  }));
  return resultat;
}

// 4. La notification : c'est ici que Capacitor devient utile
async function autoriser() {
  return notifications && (await notifications.requestPermissions()).display === 'granted';
}

async function programmerRappel(resultat) {
  if (!notifications) return; // sur le web, on ne fait rien
  await notifications.cancel({ notifications: [{ id: 1 }] });
  if (!resultat || resultat.dateFin <= Date.now() || !(await autoriser())) return;
  const laVeille = Math.max(resultat.dateFin - UN_JOUR, Date.now() + 60 * 1000);
  await notifications.schedule({
    notifications: [{
      id: 1,
      title: 'Reste combien ?',
      body: `Pense à recharger avant ${jourEnTexte(resultat.dateFin)}.`,
      schedule: { at: new Date(laVeille), allowWhileIdle: true },
    }],
  });
}

// 5. Les boutons
function dateDuMoment() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  $('date').value = d.toISOString().slice(0, 16);
}

$('formulaire').addEventListener('submit', (e) => {
  e.preventDefault();
  const kwh = Number($('kwh').value.trim().replace(',', '.'));
  const date = new Date($('date').value).getTime();
  if (!$('kwh').value.trim() || !Number.isFinite(kwh) || kwh < 0) {
    $('erreur').textContent = 'Entre un nombre, par exemple 42 ou 42,5.';
    return;
  }
  if (!Number.isFinite(date) || date > Date.now() + 60 * 1000) {
    $('erreur').textContent = 'La date du relevé ne peut pas être dans le futur.';
    return;
  }
  $('erreur').textContent = '';
  ecrire([...lire(), { kwh, date }]);
  $('kwh').value = '';
  dateDuMoment();
  programmerRappel(afficher()).catch(console.error);
});

$('effacer').addEventListener('click', () => {
  if (!confirm('Effacer tous les relevés ?')) return;
  localStorage.removeItem(CLE);
  programmerRappel(afficher()).catch(console.error);
});

$('tester').hidden = !notifications;
$('tester').addEventListener('click', async () => {
  if (!(await autoriser())) {
    $('erreur').textContent = 'Autorise les notifications dans les réglages du téléphone.';
    return;
  }
  await notifications.schedule({
    notifications: [{ id: 2, title: 'Reste combien ?', body: 'Pense à recharger demain !' }],
  });
});

// 6. Le service worker garde les fichiers pour le mode hors ligne.
// Dans l'app mobile, les fichiers sont déjà sur le téléphone : inutile.
if (!dansUneApp && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('service-worker.js');
}

const modeInstalle = window.matchMedia('(display-mode: standalone)');
function afficherPlateforme() {
  const installee = modeInstalle.matches || navigator.standalone;
  $('plateforme').textContent = 'Version : ' + (
    { android: 'app Android', ios: 'app iPhone' }[plateforme] ?? (installee ? 'PWA installée' : 'site web')
  );
}
modeInstalle.addEventListener('change', afficherPlateforme); // au moment de l'installation
afficherPlateforme();

dateDuMoment();
afficher();
