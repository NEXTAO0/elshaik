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
function page(title, description, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${html(title)}</title><meta name="description" content="${html(description)}"><script defer src="/assets/theme.js"></script><link rel="stylesheet" href="/assets/style.css"></head><body><a class="skip" href="#main">Skip to content</a><header><div class="bar wrap"><a class="brand" href="/">${name}</a><nav aria-label="Main"><a href="/#work">Work</a><a href="/#credentials">Credentials</a><a href="/#about">About</a></nav><label class="theme-control" title="Switch color theme"><input type="checkbox" id="theme" aria-label="Override system color theme"><span aria-hidden="true" class="theme-icon"></span></label></div></header><main id="main" class="wrap">${body}</main><footer class="wrap"><span>© 2026. All rights reserved.</span><a href="#main">Back to top ↑</a></footer></body></html>`;
}
function cards() {
  return work.map(item => `<a class="card" href="/work/${item.slug}/"><div class="thumbnail ${item.art}" aria-hidden="true"><span></span></div><div class="card-copy"><span class="label">${html(item.category)}</span><h3>${html(item.title)}</h3><p>${html(item.summary)}</p></div><span class="open" aria-hidden="true">↗</span></a>`).join('');
}
const certificates = profile.certificates.map(c => `<li><strong>${html(c.title)}</strong><span>${html(c.issuer)} · ${html(c.date)}</span>${c.url ? `<a href="${link(c.url)}">Verify credential ↗</a>` : ''}</li>`).join('');
const profiles = profile.profileLinks.map(p => `<a href="${link(p.url)}">${html(p.label)} ↗</a>`).join('');
const home = page(profile.name + ' — Security portfolio',profile.intro,`
<section class="hero"><div class="hero-copy"><p class="eyebrow">${html(profile.role)}</p><h1>${name}<span>.</span></h1><p class="intro">${html(profile.intro)}</p><a class="button" href="#work">View work <span aria-hidden="true">↓</span></a></div><div class="sculpture" aria-hidden="true"><img src="/assets/halftone.png" alt=""></div></section>
<section id="work" class="section"><div class="section-head"><h2>Selected work</h2><span class="label">${String(work.length).padStart(2,'0')} entries</span></div><div class="cards">${cards() || '<p>New work will appear here.</p>'}</div></section>
<div class="lower"><section id="credentials"><h2>Credentials</h2>${certificates ? '<ul class="certs">'+certificates+'</ul>' : '<p>Certificates will appear here as I earn and publish them.</p>'}</section><section id="about"><h2>About me</h2><p>${html(profile.about)}</p><div class="profiles">${profiles}</div></section></div>`);
const pages = work.map(item => [item.slug, page(item.title + ' — ' + profile.name,item.summary,`
<article class="article"><a class="back" href="/#work">← Selected work</a><div class="eyebrow"><i></i>${html(item.category)}</div><h1>${html(item.title)}</h1><p class="lead">${html(item.summary)}</p>${item.sections.map(s => `<section><h2>${html(s.heading)}</h2><p>${html(s.text)}</p></section>`).join('')}${item.url ? `<a class="button" href="${link(item.url)}">Open project ↗</a>` : ''}</article>`)]);
const stage = await mkdtemp('.portfolio-build-');
try {
  await mkdir(stage + '/assets');
  for (const file of ['style.css','theme.js','halftone.png']) await cp('assets/'+file, stage+'/assets/'+file);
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
