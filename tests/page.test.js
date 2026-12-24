const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const section = (id) => html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? '';

test('the page has every section', () => {
  for (const id of ['water', 'buildings', 'remaster', 'screens', 'code']) assert.ok(section(id), id);
});

test('the remaster comparison leads and water comes later', () => {
  const order = [...html.matchAll(/<section[^>]*id="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(order, ['remaster', 'screens', 'water', 'buildings', 'code']);
  assert.ok(section('remaster').includes('<h1'));
  assert.ok(!html.includes('id="sea"'));
});

test('every link inside the page has a target', () => {
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), id);
});

test('every file the page names exists', () => {
  for (const [, file] of html.matchAll(/(?:src|href)="((?!https?:|#)[^"]+)"/g)) {
    assert.ok(fs.existsSync(path.join(root, file)), file);
  }
});

test('every picture has alt text and a size', () => {
  for (const [tag] of html.matchAll(/<img[^>]*>/g)) {
    assert.match(tag, /\balt="/);
    assert.match(tag, /\bwidth="\d+"/);
    assert.match(tag, /\bheight="\d+"/);
  }
});

test('the buildings are shown as unfinished designs', () => {
  const buildings = section('buildings');
  assert.match(buildings, /30 of the game’s 84 buildings/);
  assert.match(buildings, /none are in the game yet/);
  for (const [, file] of buildings.matchAll(/src="([^"]+)"/g)) assert.match(file, /^images\/design_/);
});

test('no tower has more finished floors than floors', () => {
  const towers = [...html.matchAll(/--floors:\s*(\d+);\s*--lit:\s*(\d+)/g)];
  assert.equal(towers.length, 19);
  for (const [, floors, lit] of towers) assert.ok(Number(lit) <= Number(floors));
});

test('the water comparison offers both captured seas', () => {
  for (const sea of ['calamari', 'nonnah']) {
    assert.ok(section('water').includes(`data-scene="${sea}"`));
    for (const version of ['original', 'new']) {
      assert.ok(fs.existsSync(path.join(root, `images/water_${sea}_${version}.jpg`)));
    }
  }
});

test('the remaster comparison has every picture it can show', () => {
  const scenes = [...section('remaster').matchAll(/<button[^>]*data-scene="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(scenes, ['gerrard', 'mos_eisley', 'hoth', 'nonnah']);
  for (const scene of scenes) {
    for (const version of ['n64', 'hd', 'remaster']) {
      assert.ok(fs.existsSync(path.join(root, `images/${scene}_${version}.jpg`)));
    }
  }
});

test('each remaster change is shown before and after', () => {
  for (const change of ['textures', 'colour', 'shadows', 'glow']) {
    for (const version of ['n64', 'remaster']) {
      assert.ok(section('remaster').includes(`images/detail_${change}_${version}.jpg`), `${change} ${version}`);
    }
  }
});

test('both screens sit inside one open Thor', () => {
  const thor = section('screens').match(/<div class="thor">[\s\S]*?<\/svg>\s*<img[^>]*>\s*<img[^>]*>\s*<\/div>/);
  assert.ok(thor);
  assert.ok(thor[0].includes('images/thor_top.jpg'));
  assert.ok(thor[0].includes('images/thor_bottom.jpg'));
});

test('each remaster change has its own slider', () => {
  const pairs = section('remaster').match(/<ul class="pairs">[\s\S]*?<\/ul>/)[0];
  assert.equal([...pairs.matchAll(/<li class="compare">/g)].length, 4);
  assert.equal([...pairs.matchAll(/class="wipe"/g)].length, 4);
  assert.ok(!pairs.includes('data-scene'));
});

test('the tab title starts with the name in the heading', () => {
  const heading = html.match(/<h1>([^<]+)<\/h1>/)[1];
  assert.ok(html.match(/<title>([^<]+)<\/title>/)[1].startsWith(heading));
});
