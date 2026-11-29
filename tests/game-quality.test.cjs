const test = require('node:test');
const assert = require('node:assert/strict');
const q = require('../src/game-quality.js');

test('vehicle lookup prefers the exact variant and labels only exact base model points as fallback', () => {
 const rows = [
  ['a', 'vehicle', 'Pegassi Valiant Tempesta'],
  ['b', 'vehicle', 'Pegassi Gold Rush Tempesta'],
  ['c', 'shop', 'Tempesta'],
  ['d', 'vehicle', 'Tempesta'],
 ];
 const base = {legacy: 'Pegassi Valiant Tempesta (Police)', model: 'Tempesta'};
 assert.deepEqual(q.vehiclePoints({...base, legacy: 'Pegassi Valiant Tempesta'}, rows), {ids: ['a'], match: 'exact'});
 assert.deepEqual(q.vehiclePoints(base, rows), {ids: ['d'], match: 'model'});
 assert.deepEqual(q.vehiclePoints(base, rows.slice(0, 3)), {ids: [], match: 'none'});
});
test('campaign references validated and missing key blocks build',()=>{const c=[{n:1,m:['First'],opt:['Optional']}];assert.equal(q.validateCampaign(c,[{id:'rule',requires:['1:First']}],[{id:'window',key:'1:Optional',cutoff:'1:First'}]),true);assert.throws(()=>q.validateCampaign(c,[{id:'bad',requires:['2:Missing']}],[]),/Unknown campaign keys/)});

test('new catalog variants resolve to the published Atlas point IDs', () => {
 const {vehicles} = require('../src/intel.js');
 require('../data/open-map-meta.js');
 for (let part = 0; part < 8; part++) require('../data/open-map-' + part + '.js');
 const {rows} = globalThis.OpenMapSnapshot;
 const expected = {
  'charred-toros': 'standout-vehicle-041',
  'gunrunner-kamacho': 'standout-vehicle-048',
  'cultivator-sandking': 'standout-vehicle-060',
  'red-hot-hustler': 'standout-vehicle-056',
  'smuggler-caracara': 'standout-vehicle-025',
  'busted-cheater-rebel': 'standout-vehicle-034',
 };
 for (const [vehicleId, pointId] of Object.entries(expected)) {
  const vehicle = vehicles.find(entry => entry.id === vehicleId);
  assert.ok(vehicle, vehicleId);
  assert.deepEqual(q.vehiclePoints(vehicle, rows), {ids: [pointId], match: 'exact'}, vehicleId);
  assert.equal(vehicle.registration, null, vehicleId);
 }
});
