import { readFile, writeFile, mkdir, mkdtemp, cp, rm, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const read = async name => JSON.parse(await readFile('content/' + name + '.json', 'utf8'));
const profile = await read('profile');
const work = await read('work');
const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
function html(value) {
  if (typeof value !== 'string' || !value.trim()) throw Error('Expected a non-empty text field');
  return value.replace(/[&<>"']/g, char => entities[char]);
}
function link(value) {
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password) throw Error('Use an absolute HTTPS URL without credentials');
  return html(url.href);
}
const names = new Set();
for (const item of work) {
  if (typeof item.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) || names.has(item.slug)) throw Error('Invalid or duplicate project slug');
  names.add(item.slug);
  if (!['flow','layers','register'].includes(item.art)) throw Error('Unknown project artwork');
  if (!Array.isArray(item.sections) || !item.sections.length) throw Error('Add at least one project section');
}
const name = html(profile.name);
const brand = '<img width="31" height="31" alt="" src="/assets/mark.svg">' + name;
function page(title, description, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${html(title)}</title><meta name="description" content="${html(description)}"><link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/style.css"></head><body><a class="skip" href="#main">Skip to content</a><header><div class="bar wrap"><a class="brand" href="/">${brand}</a><nav aria-label="Main"><a href="/#work">Work</a><a href="/#credentials">Credentials</a><a href="/#about">About</a></nav></div></header><main id="main" class="wrap">${body}</main><footer class="wrap"><span>${name} / Independent portfolio</span><a href="#main">Back to top ↑</a></footer></body></html>`;
}
function cards() {
  return work.map(item => `<a class="card" href="/work/${item.slug}/"><div class="thumbnail ${item.art}"><img alt="" loading="lazy" src="/assets/${item.art}.svg"></div><div class="card-copy"><span class="label">${html(item.category)}</span><h3>${html(item.title)} <span aria-hidden="true">↗</span></h3><p>${html(item.summary)}</p></div></a>`).join('');
}
const certificates = profile.certificates.map(c => `<li><strong>${html(c.title)}</strong><span>${html(c.issuer)} · ${html(c.date)}</span>${c.url ? `<a href="${link(c.url)}">Verify credential ↗</a>` : ''}</li>`).join('');
const profiles = profile.profileLinks.map(p => `<a href="${link(p.url)}">${html(p.label)} ↗</a>`).join('');
const home = page(profile.name + ' — Security portfolio',profile.intro,`
<section class="hero"><div class="hero-copy"><div class="eyebrow"><i></i>${html(profile.role)}</div><h1>Security,<br><em>in detail.</em></h1><p class="intro">${html(profile.intro)}</p><a class="button" href="#work">Explore my work <span aria-hidden="true">↓</span></a></div>
<figure class="plate"><div class="plot"><div class="plothead"><span>FIG. 01</span><span>U × V</span></div><img src="/assets/topology.svg" alt="A folded blue wireframe surface on a drafting grid"><span class="cross tl">+</span><span class="cross br">+</span></div><figcaption><span>Surface study</span><span>PARAMETRIC MESH</span></figcaption></figure></section>
<section id="work" class="section"><div class="section-head"><h2>Selected work<span>.</span></h2><span class="label">${String(work.length).padStart(2,'0')} entries</span></div><div class="cards">${cards() || '<p>New work will appear here.</p>'}</div></section>
<div class="lower"><section id="credentials"><h2>Credentials<span>.</span></h2>${certificates ? '<ul class="certs">'+certificates+'</ul>' : '<p>Certificates will appear here as I earn and publish them.</p>'}</section><section id="about"><h2>About me<span>.</span></h2><p>${html(profile.about)}</p><div class="profiles">${profiles}</div></section></div>`);
const pages = work.map(item => [item.slug, page(item.title + ' — ' + profile.name,item.summary,`
<article class="article"><a class="back" href="/#work">← Selected work</a><div class="eyebrow"><i></i>${html(item.category)}</div><h1>${html(item.title)}</h1><p class="lead">${html(item.summary)}</p><div class="article-art thumbnail ${item.art}"><img alt="" src="/assets/${item.art}.svg"></div>${item.sections.map(s => `<section><h2>${html(s.heading)}</h2><p>${html(s.text)}</p></section>`).join('')}${item.url ? `<a class="button" href="${link(item.url)}">Open project ↗</a>` : ''}</article>`)]);
const stage = await mkdtemp('.portfolio-build-');
try {
  await mkdir(stage + '/assets');
  for (const file of ['style.css','mark.svg','topology.svg','flow.svg','layers.svg','register.svg']) await cp('assets/'+file, stage+'/assets/'+file);
  await writeFile(stage+'/index.html',home);
  for (const [slug, content] of pages) {
    const dir = stage+'/work/'+slug;
    await mkdir(dir,{recursive:true});
    await writeFile(dir+'/index.html', content);
  }
  await writeFile(stage+'/404.html',page('Page not found', 'Return to the portfolio.', '<article class="article"><h1>Page not found.</h1><a class="button" href="/">Return home →</a></article>'));
  await rm('dist',{recursive:true,force:true});
  await rename(stage,'dist');
} finally {
  await rm(stage,{recursive:true,force:true});
}
console.log('Built portfolio with '+pages.length+' entries.');
