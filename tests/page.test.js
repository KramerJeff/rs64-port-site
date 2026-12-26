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

test('the buildings are described as in the game', () => {
  const buildings = section('buildings');
  assert.match(buildings, /36 of the game’s 84 kinds of building/);
  assert.ok(!html.includes('none are in the game yet'));
  assert.ok(!html.includes('Buildings are next'));
});

test('the buildings comparison shows all four places before and after', () => {
  const buildings = section('buildings');
  const scenes = [...buildings.matchAll(/<button[^>]*data-scene="([^"]+)"/g)].map((match) => match[1]);
  assert.deepEqual(scenes, ['corellia', 'mos_eisley', 'taloraan', 'gerrard']);
  for (const scene of scenes) {
    for (const version of ['original', 'new']) {
      assert.ok(fs.existsSync(path.join(root, `images/buildings_${scene}_${version}.jpg`)), `${scene} ${version}`);
    }
  }
});

test('building renders are labelled as renders', () => {
  const buildings = section('buildings');
  assert.ok(buildings.includes('images/design_'));
  assert.match(buildings, /renders of the models/);
});

test('the towers count the buildings that are in the game', () => {
  const lit = Object.fromEntries(
    [...html.matchAll(/--lit:\s*(\d+)"[\s\S]*?class="level">([^<]+)<[\s\S]*?class="count">(\d+) of/g)]
      .map(([, value, level, count]) => {
        assert.equal(value, count, level);
        return [level, Number(value)];
      })
      .filter(([, value]) => value > 0),
  );
  assert.deepEqual(lit, {
    'Ambush at Mos Eisley': 10,
    'Defection at Corellia': 8,
    'Liberation of Gerrard V': 8,
    'Battle Above Taloraan': 10,
    'Beggar’s Canyon': 3,
    'AT-ST level': 6,
  });
});

test('the page covers skies, ground, colour, controls and Windows', () => {
  assert.match(section('remaster'), /<h3>Sky<\/h3>/);
  assert.match(section('remaster'), /<h3>Ground<\/h3>/);
  assert.match(section('remaster'), /all 20 mission levels/);
  assert.match(section('screens'), /<h3>Controls<\/h3>/);
  assert.match(section('remaster').match(/class="lead">([^<]+)</)[1], /Windows/);
  assert.match(html.match(/name="description" content="([^"]+)"/)[1], /Windows/);
  assert.match(section('code'), /Windows/);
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
  for (const change of ['textures', 'colour', 'sky', 'ground', 'shadows', 'glow']) {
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
  assert.equal([...pairs.matchAll(/<li class="compare">/g)].length, 6);
  assert.equal([...pairs.matchAll(/class="wipe"/g)].length, 6);
  assert.ok(!pairs.includes('data-scene'));
});

test('the tab title starts with the name in the heading', () => {
  const heading = html.match(/<h1>([^<]+)<\/h1>/)[1];
  assert.ok(html.match(/<title>([^<]+)<\/title>/)[1].startsWith(heading));
});

test('slider labels are white and short enough for a phone', () => {
  const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
  assert.match(css, /\.tag \{[^}]*color: #fff/);
  for (const [, label] of section('buildings').matchAll(/data-label="([^"]+)"/g)) assert.ok(label.length <= 12, label);
});
