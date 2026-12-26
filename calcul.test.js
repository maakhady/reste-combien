const test = require('node:test');
const assert = require('node:assert');
const { calculer, UN_JOUR } = require('./www/calcul.js');
const r = (kwh, jour) => ({ kwh, date: jour * UN_JOUR });

test('42 puis 36 le lendemain : il reste 6 jours', () => {
  const x = calculer([r(42, 0), r(36, 1)]);
  assert.equal(x.parJour, 6);
  assert.equal(x.joursRestants, 6);
});
test('un seul relevé ne suffit pas', () => assert.equal(calculer([r(42, 0)]), null));
test('aucun relevé', () => assert.equal(calculer([]), null));
test('après une recharge, on repart du nouveau chiffre', () => {
  assert.equal(calculer([r(10, 0), r(5, 1), r(55, 2)]), null);
  assert.equal(calculer([r(10, 0), r(5, 1), r(55, 2), r(45, 3)]).joursRestants, 4.5);
});
