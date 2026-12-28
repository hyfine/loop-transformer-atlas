import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {routes} from '../data/routes.mjs';
import {works} from '../data/works.mjs';
import {directions,dossiers} from '../data/frontier.mjs';
import notes from '../data/survey-model-notes.mjs';
import {readRoute,views} from '../assets/navigation.mjs';
import {layers,story} from '../data/story.mjs';
import {deepDives} from '../data/deep-dives.mjs';
import {frontierUpdates,frontierCutoff} from '../data/updates.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>readFileSync(join(root,name),'utf8');
const unique=values=>assert.equal(new Set(values).size,values.length,'Duplicate ID');
const bilingual=pair=>{
  assert.equal(pair.length,2);
  assert.match(pair[0],/[A-Za-z]/);
  assert.match(pair[1],/\p{Script=Han}/u);
};
unique(works.map(w=>w.id));unique(routes.map(r=>r.id));
for(const r of routes){
  assert(works.some(w=>w.id===r.example&&w.family===r.id));
  [r.title,r.question,r.criterion,r.feedback,r.contrast,...r.stages.flatMap(s=>[s.label,s.note])].forEach(bilingual);
  assert.equal(r.stages.length,4);
}
for(const w of works){
  assert(routes.some(r=>r.id===w.family));
  assert.match(w.date,/^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/);
  assert(w.links.length&&w.links.every(u=>new URL(u).protocol==='https:'));
  bilingual(w.finding);bilingual(w.limit);
  for(const view of Object.keys(views))
    assert.deepEqual(readRoute(`#${view}/${w.family}/${w.id}`),{tab:'map',view,work:w.id});
}
assert.deepEqual(readRoute('#swimlanes'),readRoute('#lanes'));
assert.deepEqual(readRoute('#library/all/recent'),{tab:'library',family:'',scope:'recent'});
assert.deepEqual(readRoute('#library/all/frontier'),{tab:'library',family:'',scope:'frontier'});
assert.deepEqual(readRoute('#library/F08/frontier'),{tab:'library',family:'F08',scope:'frontier'});
assert.deepEqual(readRoute('#library/F04/reading'),{tab:'library',family:'F04',scope:'reading'});
assert.equal(readRoute('#library/F04/seed'),null);
assert.equal(readRoute('#tree/A/dory'),null);
for(const d of directions){
  [d.title,d.changed,d.observed,d.test].forEach(bilingual);
  assert(d.refs.length&&d.refs.every(id=>works.some(w=>w.id===id)),d.refs);
  if(d.extra)assert.equal(new URL(d.extra[1]).protocol,'https:');
}
assert.deepEqual(Object.keys(notes),dossiers.map(d=>d.figures[0].file),'Every case has its §7.3 passage');
const hostedFigures={
  glm:'https://z-ai-bj.oss-cn-beijing.aliyuncs.com/prompts-rich-media-resources/5.4-blog/image.png',
  molt:'https://raw.githubusercontent.com/hustvl/MoLT/1313b83adf05f666726bf009014f5f50ae345b23/assets/molt_architecture.png'
};
for(const d of dossiers){
  assert(works.some(w=>w.id===d.id));
  [d.role,d.question,...d.path,d.state,d.budget,d.result,d.limit,d.locator,d.comparison,d.schedule,d.control].forEach(bilingual);
  assert(d.figures.length,`Missing architecture: ${d.id}`);
  const passage=notes[d.figures[0].file];
  assert.doesNotMatch(passage,/<(?:img|script|iframe|object)\b/i);
  assert.deepEqual([...passage.matchAll(/图 (7-\d+)：/g)].map(m=>m[1]),d.figures.map(f=>f.number));
  for(const f of d.figures){
    [f.title,f.caption,f.credit].forEach(bilingual);
    assert.equal(new URL(f.source).protocol,'https:');
    assert.equal(f.image,hostedFigures[d.id],`Primary image for ${d.id}`);
    if(f.image)assert(existsSync(join(root,f.offline)),f.offline);
    else assert(existsSync(join(root,'survey/images/external',f.file)),f.file);
  }
  assert.deepEqual(readRoute(`#models/${d.id}`),{tab:'models',model:d.id});
  assert.deepEqual(readRoute(`#frontier/${d.id}`),readRoute(`#models/${d.id}`));
}
assert.deepEqual(readRoute('#frontier'),readRoute('#models/glm'));
execFileSync(process.execPath,['scripts/casebook.mjs','--check'],{cwd:root});
execFileSync(process.execPath,['--check','assets/app.mjs'],{cwd:root});
const chapters=JSON.parse(read('data/survey-reader.json')), corpus=JSON.parse(read('data/survey-library.json'));
assert.deepEqual(chapters.map(c=>c.id),story.map(s=>s.id));
const familyIds=layers.flatMap(l=>l.ids);
unique(familyIds);unique(corpus.map(r=>r.id));assert.equal(corpus.length,376);
assert.equal(corpus.filter(r=>r.recent).length,43);
assert.equal(corpus.filter(r=>r.recent||r.reading).length,147);
for(const s of story){
  [s.title,s.idea,s.test].forEach(bilingual);
  assert.deepEqual(readRoute(`#survey/${s.id}`),{tab:'survey',section:s.id});
}
for(const id of familyIds){
  assert.equal(corpus.filter(r=>r.family===id&&r.reading).length,10,id);
  assert.deepEqual(readRoute(`#library/${id}`),{tab:'library',family:id});
}
const manifest=JSON.parse(read('survey/manifest.json'));
for(const row of manifest){
  const bytes=readFileSync(join(root,'survey',row.path));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),row.public_sha256,row.path);
  assert.equal(row.mode==='unchanged',row.source_sha256===row.public_sha256,row.path);
}
const plates=chapters.flatMap(c=>c.figures);
assert(plates.length>=41);unique(plates.map(f=>f.file));
const section73=read('survey/Loop_Transformer_Survey_zh_illustrated.md').split('### 7.3 ')[1].split('### 7.4 ')[0];
const casePlates=dossiers.flatMap(d=>d.figures.map(f=>[f.file,f.number]));
assert.deepEqual(casePlates,Array.from(section73.matchAll(/!\[[^\]]*\]\(images\/external\/([^)]+)\)\s+\*图 (7-\d+)：/g),m=>[m[1],m[2]]),'Model Cases must cover each §7.3 plate in source order');
const assets=plates.flatMap(f=>f.svg?[f.file,f.svg]:[f.file]).sort();
assert.deepEqual(assets,manifest.map(r=>r.path).filter(p=>p.startsWith('images/')).sort());
for(const c of chapters)assert.doesNotMatch(c.html,/<(?:script|iframe|object)\b|(?:src|href)="javascript:/i);
unique(deepDives.map(d=>d.id));
assert.deepEqual(readRoute('#deep-dives'),{tab:'deepdives',dive:''});
for(const d of deepDives){
  assert.match(d.date,/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/);
  assert.equal(new URL(d.paperUrl).protocol,'https:');
  [d.scale,d.title,d.summary,d.limit,d.heroFigure.alt,d.heroFigure.credit,...d.metrics].forEach(bilingual);
  assert(existsSync(join(root,d.heroFigure.path)),`Missing deep-dive hero figure: ${d.heroFigure.path}`);
  assert(d.docs.en||d.docs.zh,`Deep dive ${d.id} needs at least one doc`);
  for(const p of Object.values(d.docs))assert(existsSync(join(root,p)),`Missing deep-dive doc: ${p}`);
  assert.deepEqual(readRoute(`#deep-dives/${d.id}`),{tab:'deepdives',dive:d.id});
}
assert.match(frontierCutoff,/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,'Invalid frontierCutoff');
unique(frontierUpdates.map(u=>u.id));
unique(frontierUpdates.map(u=>u.url.replace(/\/$/,'').toLowerCase()));
const pkg=JSON.parse(read('package.json'));
const expectedVersion=frontierCutoff.replaceAll('-','.');
assert.equal(pkg.version,expectedVersion,'package.json version must match frontierCutoff');
assert(read('CITATION.cff').includes(`date-released: ${frontierCutoff}`),'CITATION.cff date-released must match frontierCutoff');
assert(read('CITATION.cff').includes(`version: "${expectedVersion}"`),'CITATION.cff version must match frontierCutoff');
const validKinds=new Set(['paper','release','survey','repo']);
for(const u of frontierUpdates){
  assert.match(u.date,/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,`Invalid update date: ${u.id}`);
  assert(validKinds.has(u.kind),`Invalid update kind: ${u.id}`);
  assert.equal(new URL(u.url).protocol,'https:',`Non-HTTPS update url: ${u.id}`);
  if(u.codeUrl)assert.equal(new URL(u.codeUrl).protocol,'https:',`Non-HTTPS codeUrl: ${u.id}`);
  assert(u.families.length&&u.families.every(f=>familyIds.includes(f)),`Invalid families: ${u.id}`);
  assert(routes.some(r=>r.id===u.route),`Invalid route: ${u.id}`);
  [u.summary,u.limit].forEach(bilingual);
}
const skillPath=join(root,'.github/skills/atlas-maintain/SKILL.md');
assert(existsSync(skillPath),'Missing maintenance skill: .github/skills/atlas-maintain/SKILL.md');
const skillMd=read('.github/skills/atlas-maintain/SKILL.md');
assert.match(skillMd,/^---\n[\s\S]*?\bname:\s*atlas-maintain\b[\s\S]*?\bdescription:\s*.+[\s\S]*?\n---/,'Invalid skill frontmatter');
const walkMd=dir=>readdirSync(join(root,dir),{withFileTypes:true}).flatMap(e=>
  e.isDirectory()?walkMd(`${dir}/${e.name}`):e.name.endsWith('.md')?[`${dir}/${e.name}`]:[]);
const docs=['README.md','README.zh-CN.md','CONTRIBUTING.md','EVIDENCE.md','CHANGELOG.md',
  ...walkMd('docs'),...walkMd('deep-dives')];
for(const name of docs){
  const md=read(name);
  for(const m of md.matchAll(/(?:\]\(|(?:src|href)=")([^)"\s]+)[)"]/g)){
    const u=m[1];
    if(u.startsWith('https://hyfine.github.io/loop-transformer-atlas/')){
      const url=new URL(u),file=decodeURIComponent(url.pathname.slice('/loop-transformer-atlas/'.length));
      if(file)assert(existsSync(join(root,file)),`${name}: missing Pages file ${u}`);
      else assert(readRoute(url.hash),u);
    }else if(!/^[a-z]+:/i.test(u)){
      const [file,frag]=u.split('#'), target=file?resolve(root,dirname(name),file):join(root,name);
      assert(existsSync(target),`${name}: missing ${u}`);
      if(frag)assert(readFileSync(target,'utf8').includes(`id="${frag}"`),`${name}: missing #${frag}`);
    }
  }
}
const inventory=JSON.parse(read('data/seed-files.json')), index=JSON.parse(read('data/seed-index.json'));
const visits=read('data/visits.csv').trimEnd().split(/\r?\n/).slice(1);
assert.equal(visits.length,Object.values(inventory.outcomes).reduce((a,b)=>a+b,0));
assert(inventory.local.every(([, ,status])=>status==='exists'));
for(const w of index)assert(visits.some(line=>line.startsWith(w.url+',')),`Missing seed visit: ${w.url}`);
assert(read('README.md').includes(`${works.length} curated`));
assert(read('README.zh-CN.md').includes(`${works.length} 条`));
assert(read('README.md').includes(`${frontierUpdates.length} post-survey`));
assert(read('README.zh-CN.md').includes(`${frontierUpdates.length} 条综述后`));
assert(read('EVIDENCE.md').includes(`**${visits.length}**`));
console.log(`OK: ${works.length} curated cases, ${frontierUpdates.length} post-survey updates (through ${frontierCutoff}), ${deepDives.length} deep dives, ${routes.length} bilingual flows, ${index.length} indexed works, ${visits.length} visit dispositions; books, skill, and local links consistent.`);
