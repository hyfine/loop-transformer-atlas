import {works} from '../data/works.mjs';
import {routes} from '../data/routes.mjs';
import {directions,dossiers} from '../data/frontier.mjs';
import {chapters,views,readRoute} from './navigation.mjs';
import {story,layers} from '../data/story.mjs';
import {deepDives} from '../data/deep-dives.mjs';
import {frontierUpdates,frontierCutoff} from '../data/updates.mjs';
import modelNotes from '../data/survey-model-notes.mjs';

const repo = 'https://github.com/hyfine/loop-transformer-atlas/blob/main/';
const dates = [...works].sort((a,b)=>a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
const families = Object.fromEntries(routes.map(r=>[r.id,r]));
const byId = Object.fromEntries(works.map(w=>[w.id,w]));
const caseName = id=>id==='molt'?'MoLT':byId[id].name;
const main = document.querySelector('main');
let zh = new URL(location.href).searchParams.get('lang') === 'zh';
let tab, mapView='tree', selected='huginn', labFamily='B', model='glm', diveId='', step=0, timer, rounds=2;
let archive, archiveError, loading, shelfPage = 0, query = '', shelfScope = 'survey', shelfKind = '', treeFit = false;
let section='digest', plate=0, reader, corpus, surveyLoading=false, surveyError='', shelfFamily='';
let diveReader, diveLoading=false, diveError='';
const original='survey/Loop_Transformer_Survey_zh_illustrated.md', workbook='survey/Loop_Transformer_Landscape.xlsx';
const tr = (en,cn)=>zh ? cn : en;
const t = pair=>pair[Number(zh)];
const esc = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang = ()=>zh?'zh':'en';
const routeWorks = id=>dates.filter(w=>w.family===id);
const year = w=>w.date.slice(0,4);
const linkType = url=>{
  const {hostname:h,pathname:p} = new URL(url);
  if(h==='github.com') return p.includes('/blob/')?tr('Author’s figure on GitHub','GitHub 作者图档'):tr('Code · GitHub','代码库 · GitHub');
  if(h==='huggingface.co'){
    if(p.endsWith('/config.json'))return tr('Model configuration · HF','模型配置 · HF');
    return p.startsWith('/collections/')?tr('Checkpoint collection · HF','检查点集合 · HF'):tr('Model card · HF','模型卡 · HF');
  }
  if(h==='arxiv.org')return p.startsWith('/html/')?tr('Full paper · arXiv','论文全文 · arXiv'):tr('Paper record · arXiv','论文条目 · arXiv');
  if(h==='z.ai')return tr('Release article · Z.ai','技术博客 · Z.ai');
  if(h.endsWith('.github.io'))return tr('Project website','项目主页');
  return h;
};
const sources = w=>`<div class="links">${w.links.map(u=>`<a href="${esc(u)}">${esc(linkType(u))} ↗</a>`).join('')}</div>`;
const btn = (key,label,attrs='')=>`<button type="button" data-do="${key}" ${attrs}>${label}</button>`;
const kicker = s=>`<div class="eyebrow">${s}</div>`;
const heading = (n,title,lead)=>`<div class="sectionhead">${kicker('FIELD PLATE / '+n)}<h2>${title}</h2><p class="lede">${lead}</p></div>`;
const options = (arr,value)=>arr.map(([id,name])=>`<option value="${esc(id)}"${id===value?' selected':''}>${esc(name)}</option>`).join('');
const routeSelect = ()=>`<label>${tr('Research question','研究问题')} <select id="route">${options(routes.map(r=>[r.id,`${r.id} · ${t(r.title)}`]),labFamily)}</select></label>`;
const legend = ()=>`<div class="legend">${routes.map(r=>`<span style="--accent:${r.color}"><b>● ${r.id}</b> ${t(r.title)}</span>`).join('')}</div>`;
const inspector = w=>`<article class="inspector" style="--accent:${families[w.family].color}"><div class="tag">${w.family} · ${t(families[w.family].title)} / ${w.date} · ${esc(w.venue)}</div><h3>${esc(w.name)}</h3><p>${esc(t(w.finding))}</p><p class="hint"><b>${tr('Read with care','解读边界')}:</b> ${esc(t(w.limit))}</p>${sources(w)}</article>`;
const svg = (w,h,label,body)=>`<div class="chart" tabindex="0" aria-label="${esc(label)}"><svg viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(label)}">${body}</svg></div>`;
const line = (d,col,extra='')=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="2" ${extra}/>`;
const txt = (x,y,s,attrs='')=>`<text x="${x}" y="${y}" ${attrs}>${esc(s)}</text>`;
const action = (key,value,label,body)=>`<g tabindex="0" role="button" aria-label="${esc(label)}" data-do="${key}" data-value="${esc(value)}"><title>${esc(label)}</title>${body}</g>`;
const rect = (x,y,w,h,color,active=false)=>`<rect class="hit${active?' active':''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#172e38" stroke="${color}"/>`;
const circle = (x,y,r,color,active=false)=>`<circle class="hit${active?' active':''}" cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="#13242e"/>`;
function stop(){clearInterval(timer);timer=undefined;}
const mapHref=(view,id=selected)=>`#${view}/${byId[id].family}/${id}`;
function chooseWork(id){
  selected=id;
  history.replaceState(null,'',mapHref(mapView));
}
const switcher=(label,items)=>`<div class="switcher" role="navigation" aria-label="${esc(label)}">${items.map(([href,name,active])=>`<a href="${href}"${active?' aria-current="location"':''}>${esc(name)}</a>`).join('')}</div>`;
const storyLink=(id,label)=>`<a href="#survey/${id}">${esc(label||t(story.find(s=>s.id===id).title))}</a>`;
const sourceLinks=()=>`<div class="links source-links"><a href="${repo}${original}">${tr('Original illustrated Markdown · 中文','图解 Markdown 原文')}</a><a href="${workbook}" download>${tr('Download workbook · 23 sheets','下载工作簿 · 23 张表')}</a><a href="survey/reading-list.csv" download>${tr('130 family readings · CSV','130 篇分族精选 · CSV')}</a><a href="survey/latest-papers.csv" download>${tr('43 recent papers · CSV','43 篇近期增量 · CSV')}</a><a href="${repo}survey/README.md">${tr('Archive & figure credits','归档与图源')}</a></div>`;
const sectionOrder=story.filter(s=>!/^F\d\d$/.test(s.id));
const familyPicker=()=>`<div class="family-layers">${layers.map(layer=>`<div><b>${t(layer.name)}</b><div class="links">${layer.ids.map(id=>storyLink(id,`${id} · ${t(story.find(s=>s.id===id).title)}`)).join('')}</div></div>`).join('')}</div>`;
function storyPaths(){
  const paths=[
    ['5 min','5 分钟',['digest','lineage','trends']],
    ['30 min','30 分钟',['design','history','lanes','taxonomy','industry']],
    ['2 hours','2 小时',['families','questions','decisions','sources','glossary']]
  ];
  return `<div class="grid story-paths">${paths.map(([en,cn,ids])=>`<div class="card"><span class="eyebrow">${tr(en,cn)}</span><p>${ids.map(id=>storyLink(id)).join(' → ')}</p></div>`).join('')}</div>`;
}

function overview(){
  const tags = ['marlin','good-readers-kv','2dsd','looptitan','looped-wsp','ace-music-flash','hybrid-postloop','mimimo'];
  const stats = [
    ['376', tr('Archived survey papers','图解综述归档论文'), '#survey/digest'],
    [String(frontierUpdates.length), tr(`Post-survey updates (${frontierCutoff})`,`综述后前沿增量（${frontierCutoff}）`), '#library/all/frontier'],
    [String(works.length), tr('Curated mechanism cases','精读机制案例'), '#map'],
    [String(deepDives.length), tr('Bilingual deep dives','中英长篇精读'), '#deep-dives']
  ];
  return `<div class="split"><div>${kicker('RESEARCH ATLAS / VOL. 07')}<h1>${tr('One block.<br><em>Many depths.</em>','一组权重，<br><em>多轮计算。</em>')}</h1>
  <p class="lede">${tr('A Transformer can spend more compute before it writes its next token. Follow what changes inside the loop, what stays shared, and what one more pass actually costs.','Transformer 可以在写出下一个 token 前多算几轮。沿着环路看清：什么在变化，什么保持共享，再算一轮究竟要付出什么。')}</p>
  <div class="tools"><a class="primary" href="#survey/digest">${tr('Start the illustrated survey →','从图解综述开始 →')}</a><a href="#library/all/frontier">${tr(`Browse ${frontierUpdates.length} latest updates →`,`浏览 ${frontierUpdates.length} 条最新前沿 →`)}</a><a href="#survey/families">${tr('Jump to the 13 families','跳到十三个技术族')}</a></div>
  <div class="tools"><strong>${tr('WeChat edition (中文)','微信公众号版')}</strong><a href="wechat/公众号正文.html">${tr('Read the illustrated article','点击阅览图文全文')}</a><a href="https://mp.weixin.qq.com/s/Poxa25iG-8ZYJcdpjBVsDg">${tr('Read the original in WeChat','在手机微信中阅读原文')} ↗</a></div>${sourceLinks()}</div>
  <div class="plate">${kicker('01 / DEPTH COUNTER')}<img src="assets/circuit.svg" alt="${tr('Prelude, recurrent core with feedback, and coda','前段编码、带状态反馈的共享核心与输出尾段')}">
  <div class="tools">${tr('Core visits','核心访问次数')} ${[1,2,4].map(r=>btn('round',`×${r}`,`data-value="${r}" aria-pressed="${r===rounds}"`)).join('')}</div>
  <div class="numbers"><span><b>32</b><small>${tr('distinct layers','独立层数')}</small></span><span><b>${4+24*rounds+4}</b><small>${tr('layer executions','执行层次')}</small></span><span><b>×${rounds}</b><small>${tr('middle block','中间块')}</small></span></div>
  <small>${tr('4 + 24R + 4. R=2 is the released','4 + 24R + 4。R=2 对应实际发布的')} <a href="#tree/B/sense">SenseNova-Loop-9B</a>${tr('; the other settings are arithmetic examples, not measured models.','；其他设置仅演示计算关系，并非实测模型。')}</small></div></div>
  <div class="atlas-stats" aria-label="${tr('Atlas corpus scope','图谱收录规模')}">${stats.map(([n,label,href])=>`<a class="stat-pill" href="${href}"><b>${n}</b><span>${esc(label)}</span></a>`).join('')}</div>
  <section>${heading('02',tr('Latest paper deep dives','最新论文精读'),tr('Long-form, evidence-grounded guides on newly released frontier Looped Transformer models — with original figures, verified tables, and explicit boundaries.','针对最新前沿循环 Transformer 论文的长篇深度解析——直接引用原论文图表并注明出处、完整核验数值与实验边界。'))}<div class="tools"><a class="primary" href="#deep-dives">${tr('Browse all deep dives →','浏览全部论文精读 →')}</a><a href="${repo}deep-dives/README${zh?'.zh-CN':''}.md">${tr('GitHub catalog','GitHub 目录')} ↗</a></div><div class="grid">${deepDives.map(d=>`<article class="card" style="--accent:${d.accent}"><span class="meta">${d.date} · ${esc(d.org)} · ${d.families.join('/')}</span><h3><a href="#deep-dives/${d.id}">${esc(t(d.title))} →</a></h3><p>${esc(t(d.summary))}</p><div class="links">${d.docs.en?`<a href="${repo}${d.docs.en}">${tr('English guide','英文精读')} ↗</a>`:''}${d.docs.zh?`<a href="${repo}${d.docs.zh}">${tr('Chinese guide','中文精读')} ↗</a>`:''}<a href="${esc(d.paperUrl)}">${esc(d.paperId)} ↗</a></div></article>`).join('')}</div></section>
  <section>${heading('03',tr('Read the field as an argument','沿着研究问题读全景'),tr('The survey starts with one repeated update, follows six historical phases, locates 376 papers in thirteen families, and only then turns to models, trends and engineering choices. Choose your reading time.','先理解一次重访，再看六个阶段如何产生新问题，用四层十三族定位 376 篇论文；最后才讨论模型、趋势和工程选型。可按阅读时间选入口。'))}<a class="survey-cover" href="#survey/digest"><img src="survey/images/illustrated/g0_cover.png" alt="${tr('Illustrated survey: 376 papers, 13 families and 17 model or industry records','图解版封面：376 篇论文、13 个技术族、17 项模型或工业实践')}"></a>${storyPaths()}
  <div class="story-strip">${sectionOrder.map(s=>storyLink(s.id,`${s.number} · ${t(s.title)}`)).join('')}</div></section>
  <section>${heading('04',tr('Frontier notebook','前沿手记'),tr(`Updated ${frontierCutoff} · New mechanisms, serving systems, compositional limits and releases, not a leaderboard.`,`更新至 ${frontierCutoff} · 按新机制、推理系统、组合边界与开源发布选录，不按跑分排名。`))}<div class="tools"><a class="primary" href="#library/all/frontier">${tr(`All ${frontierUpdates.length} post-survey updates →`,`查看全部 ${frontierUpdates.length} 条最新增量 →`)}</a><a href="#directions">${tr('Compare research directions →','对照最新技术方向 →')}</a><a href="#models/glm">${tr('Inside §7.3 models →','深读 §7.3 模型案例 →')}</a></div><div class="grid">${tags.map(id=>{const w=byId[id];return `<a class="card" style="--accent:${families[w.family].color}" href="${dossiers.some(d=>d.id===id)?'#models/'+id:mapHref('tree',id)}"><span class="meta">${w.date} · ${esc(w.venue)}</span><h3>${w.name} →</h3><p>${t(w.finding)}</p></a>`}).join('')}</div></section>`;
}

async function loadDeepDives(){
  if(diveReader||diveLoading||diveError)return;
  diveLoading=true;
  try{
    const r=await fetch('data/deep-dives-reader.json');if(!r.ok)throw new Error(`deep-dives-reader: HTTP ${r.status}`);
    diveReader=await r.json();
  }catch(error){diveError=String(error);}
  finally{diveLoading=false;if(tab==='deepdives')render();}
}
function deepDivesView(){
  const switcherItems = [['#deep-dives',tr('All papers','全部论文'),!diveId],...deepDives.map(d=>[`#deep-dives/${d.id}`,d.name,d.id===diveId])];
  const header = heading('DEEP DIVES',t(chapters.deepdives),tr('Standalone bilingual deep dives on landmark and newly released Looped Transformer papers. Read the complete guides with original paper figures, verified tables, and explicit boundaries directly in your browser.','面向重要及最新循环 Transformer 论文的独立中英深读专栏。可直接在网页内阅读完整讲解、原论文高清图表、完整数据核验与适用边界。'))+
    `<div class="tools"><a href="${repo}deep-dives/README${zh?'.zh-CN':''}.md">${tr('Browse deep-dives/ on GitHub','在 GitHub 浏览 deep-dives/ 目录')} ↗</a><a href="${repo}deep-dives/TEMPLATE.md">${tr('Template for future papers','新增论文精读模板')} ↗</a></div>`+
    switcher(tr('Choose a deep dive','选择精读论文'),switcherItems);
  if(!diveId){
    return header+deepDives.map(d=>`<article class="plate dossier" style="margin-bottom:1.4rem;border-top:3px solid ${d.accent}"><div class="meta">${d.date} · ${esc(d.org)} · ${esc(t(d.scale))} · ${d.families.join(' / ')}</div>
      <h2><a href="#deep-dives/${d.id}" style="color:inherit;text-decoration:none">${esc(t(d.title))} →</a></h2><p class="lede">${esc(t(d.summary))}</p>
      <div class="survey-figure"><figure><a href="#deep-dives/${d.id}"><img src="${esc(d.heroFigure.path)}" alt="${esc(t(d.heroFigure.alt))}" decoding="async"></a><figcaption>${esc(t(d.heroFigure.credit))}</figcaption></figure></div>
      <div class="grid" style="margin:.9rem 0">${d.metrics.map(m=>`<div class="card" style="--accent:${d.accent}"><p><b>${esc(t(m))}</b></p></div>`).join('')}</div>
      <p class="hint"><b>${tr('Boundaries & unmeasured scope','局限与未测边界')}:</b> ${esc(t(d.limit))}</p>
      <div class="tools"><a class="primary" href="#deep-dives/${d.id}">${tr('Read full deep dive here →','在此阅读完整精读全文 →')}</a>${d.docs.zh?`<a href="${repo}${d.docs.zh}">${tr('GitHub Markdown (中文)','GitHub 原文（中文）')} ↗</a>`:''}${d.docs.en?`<a href="${repo}${d.docs.en}">${tr('GitHub Markdown (EN)','GitHub 原文（EN）')} ↗</a>`:''}<a href="${esc(d.paperUrl)}">${esc(d.paperId)} ↗</a></div></article>`).join('');
  }
  const d = deepDives.find(x=>x.id===diveId) || deepDives[0];
  void loadDeepDives();
  const compiled = diveReader?.[d.id]?.[lang()] || diveReader?.[d.id]?.en || diveReader?.[d.id]?.zh;
  const body = diveError
    ? `<p role="alert">${tr('Could not load deep dive text','精读正文载入失败')}: ${esc(diveError)} ${btn('retry-dives',tr('Retry','重试'))}</p>`
    : !compiled
      ? `<p role="status">${tr('Loading full deep dive…','正在加载完整深度讲解…')}</p>`
      : `<nav class="dd-toc" aria-label="${tr('Sections in this deep dive','本文目录')}">${compiled.headings.map(h=>`<a href="#${esc(h.id)}" data-scroll="${esc(h.id)}">${esc(h.text)}</a>`).join('')}</nav><div class="deep-dive-article" lang="${zh?'zh-CN':'en'}">${compiled.html}</div>`;
  return header+`<article class="plate dossier" style="border-top:3px solid ${d.accent}"><div class="meta">${d.date} · ${esc(d.org)} · ${esc(t(d.scale))} · ${d.families.join(' / ')}</div>
    <h2>${esc(t(d.title))}</h2><p class="lede">${esc(t(d.summary))}</p>
    <div class="grid" style="margin:.9rem 0">${d.metrics.map(m=>`<div class="card" style="--accent:${d.accent}"><p><b>${esc(t(m))}</b></p></div>`).join('')}</div>
    <div class="tools">${d.docs.zh?`<a href="${repo}${d.docs.zh}">${tr('GitHub Markdown (中文)','GitHub 源码（中文）')} ↗</a>`:''}${d.docs.en?`<a href="${repo}${d.docs.en}">${tr('GitHub Markdown (EN)','GitHub 源码（EN）')} ↗</a>`:''}${d.docs.sources?`<a href="${repo}${d.docs.sources}">${tr('Figure provenance','原图出处清单')} ↗</a>`:''}<a href="${esc(d.paperUrl)}">${esc(d.paperId)} ↗</a><a href="#deep-dives">${tr('← All deep dives','← 返回全部精读')}</a></div>
    ${body}</article>`;
}

const plateEnglish={
  g0_cover:'Survey cover and corpus scope',fig01_recurrent_depth_overview:'Stored weights vs executed depth',
  fig02_loop_granularity:'Reuse granularity and execution schedule',g1_loop_structures:'Five execution patterns',
  g2_timeline:'Six phases and the question behind each',g3_papers_per_quarter:'First submissions per quarter',
  g4_family_tree:'Four layers and thirteen families',g5_lineage:'Lineage and conceptual relationships',
  g6_swimlane_global:'Family activity across the collection',g7a_swimlane_2025_2026H1:'Close-up: 2025 to June 2026',
  g7b_swimlane_2026H2:'Close-up: July to November 2026',g8_cross_lane:'How constraints move between families',
  g9_taxonomy_stack:'The four-layer taxonomy',fig03_ut_act:'UT and position-wise halting',
  fig04_huginn_prelude_core_coda:'Huginn: prelude, recurrent core and coda',fig05_looped_moe_matched_budget:'What a matched budget controls',
  fig06_training_free_ode:'Refine a frozen residual update with substeps',fig07_plt_gain_cost:'PLT position shifts and loop-count trade-offs',
  g10_industry_routes:'Four deployment routes',g11_quadrant:'Qualitative cost and serving comparison',
  g12_decision_flow:'Engineering decision tree',glm54_architecture:'GLM-5.4: a gated two-pass retrofit',
  glm54_architecture_raw:'GLM-5.4: publisher architecture plate',
  sensenova_loop_architecture:'SenseNova: two-stream middle-block reuse',sensenova_loop_scaling_zh:'SenseNova: matched train/test loop counts',
  dory_architecture:'Dory: normalized input, core and output',ouro_looplm_architecture:'Ouro: exit training vs inference',
  molt_attention_visibility:'MoLT: signals visible across visits',molt_architecture:'U-MoLT: construct memory, then read it',
  molt_architecture_raw:'U-MoLT: author architecture plate'
};
const sourceArt=Object.fromEntries([
  ['molt_attention_visibility.png','https://github.com/hustvl/MoLT/blob/1313b83adf05f666726bf009014f5f50ae345b23/assets/molt_attention_visibility.png'],
  ...dossiers.flatMap(d=>d.figures.filter(f=>f.image).map(f=>[f.file,f.image]))
]);
async function loadSurvey(){
  if(reader||surveyLoading||surveyError)return;
  surveyLoading=true;
  try{
    const files=await Promise.all(['survey-reader','survey-library'].map(async name=>{
      const r=await fetch(`data/${name}.json`);if(!r.ok)throw new Error(`${name}: HTTP ${r.status}`);return r.json();
    }));
    [reader,corpus]=files;
  }catch(error){surveyError=String(error);}
  finally{surveyLoading=false;if(tab==='survey'||tab==='library')render();}
}
const surveyStatus=()=>surveyError?`<p role="alert">${tr('Survey data unavailable','综述数据载入失败')}: ${esc(surveyError)} ${btn('retry-survey',tr('Retry','重试'))}</p>`:`<p role="status">${tr('Loading illustrated edition…','正在加载图解版…')}</p>`;
function illustrated(){
  void loadSurvey();
  const i=story.findIndex(s=>s.id===section), ch=story[i], field=/^F\d\d$/.test(section);
  const controls=`<div class="tools story-controls"><label>${tr('Chapter','章节')} <select id="survey-section">${options(story.map(s=>[s.id,`${s.number} · ${t(s.title)}`]),section)}</select></label></div>`;
  const intro=heading(ch.number,t(ch.title),t(ch.idea))+controls;
  if(!reader)return intro+surveyStatus()+sourceLinks();
  const part=reader.find(s=>s.id===section), f=part.figures[plate];
  const label=(f)=>zh?f.alt:plateEnglish[f.file.split('/').pop().split('.')[0]]||`${t(ch.title)} · mechanism`;
  let graphic='';
  if(f){
    const src='survey/'+f.file,credit=sourceArt[f.file.split('/').pop()];
    graphic=`<div class="plate survey-figure"><div class="tools"><label>${tr('Illustration','图版')} <select id="survey-plate">${options(part.figures.map((v,n)=>[String(n),`${n+1}/${part.figures.length} · ${label(v)}`]),String(plate))}</select></label></div>
    <figure><a href="${src}"><img src="${src}" alt="${esc(label(f))}"></a><figcaption><b>${esc(label(f))}</b>${zh&&f.caption&&!credit?` · ${esc(f.caption)}`:''}</figcaption></figure>
    <div class="links"><a href="${src}">${tr('Full-size image','打开原尺寸图片')} ↗</a>${f.svg?`<a href="survey/${f.svg}">${tr('Editable vector','可编辑矢量版')} ↗</a>`:''}${credit?`<a href="${esc(credit)}">${tr('Atlas redraw here · see publisher’s original','本站独立示意 · 查看发布方原图')} ↗</a>`:''}
    ${section==='industry'?dossiers.filter(d=>d.figures.some(fig=>f.file===`images/external/${fig.file}`)).map(d=>`<a href="#models/${d.id}">${t(chapters.models)} · ${esc(caseName(d.id))} →</a>`).join(''):''}</div></div>`;
  }
  const familyNotes=field?(corpus||[]).filter(r=>r.family===section&&r.reading):[];
  const appendix=section==='families'||section==='taxonomy'?familyPicker():'';
  const supplement={lineage:'#map',lanes:'#lanes',industry:'#models',trends:'#directions',sources:'#library'}[section];
  return `${intro}${appendix}${graphic}<p class="inspector"><b>${tr('Reading check','阅读提示')}:</b> ${esc(t(ch.test))}</p>
    ${field?`<h3>${tr('Ten papers to read','本族十篇选读')}</h3><ul class="reading-papers">${familyNotes.map(r=>`<li><time>${r.date}</time> <a href="https://arxiv.org/abs/${r.reading.version}">${esc(r.reading.method)}</a> · ${esc(r.title)}</li>`).join('')}</ul><a href="#library/${section}">${tr('Browse every indexed paper in this family','查看本族全部索引论文')} →</a>`:''}
    ${supplement?`<div class="tools"><a href="${supplement}">${t(chapters[supplement.slice(1)]||views[supplement.slice(1)])} →</a></div>`:''}
    <details class="survey-text"><summary>${tr('Read this entire source section · Chinese, figures and tables','展开本节中文原文、完整图版与表格')}</summary><div lang="zh-CN">${part.html}</div></details>
    <div class="chapter-ends">${i?storyLink(story[i-1].id,'← '+t(story[i-1].title)):''}${i<story.length-1?storyLink(story[i+1].id,t(story[i+1].title)+' →'):''}</div>${sourceLinks()}`;
}

function tree(){
  const family=byId[selected].family;
  const groups=[
    {tone:'blue',ids:['B','A','D'],xs:[244,435,626],side:-1,title:tr('Design the update','设计更新规则')},
    {tone:'teal',ids:['F','C','E'],xs:[665,856,1047],side:1,title:tr('Allocate & apply it','分配与应用计算')}
  ];
  const years=[...new Set(dates.map(year))].reverse(), bands=new Map(), rowPitch=40;
  let bottom=72;
  for(const yr of years){
    const cells=Object.fromEntries(routes.map(r=>[r.id,routeWorks(r.id).filter(w=>year(w)===yr)]));
    const height=8+rowPitch*Math.max(...Object.values(cells).map(cell=>cell.length));
    bands.set(yr,{top:bottom,height,cells});
    bottom+=height;
  }
  const rootX=646, rootY=bottom+99;
  const stem=(d,cls)=>`<path class="tree-stem ${cls}" pathLength="1" d="${d}"/>`;
  let stems='',chips='',caps='',grid='';
  const font=document.createElement('canvas').getContext('2d');
  font.font='600 13px system-ui';
  for(const [i,yr] of years.entries()){
    const {top,height}=bands.get(yr), y=top+height;
    grid+=`<path class="tree-rule" d="M39 ${y}H1220"/><rect class="tree-year-pill" x="10" y="${y-10}" width="49" height="20" rx="5"/>`+txt(34.5,y+4,yr,'class="tree-year" text-anchor="middle"');
    for(const {tone,ids,xs,side} of groups){
      ids.forEach((id,j)=>{
        const cell=bands.get(yr).cells[id],x=xs[j];
        cell.forEach((w,k)=>{
          const cy=top+height/2+((cell.length-1)/2-k)*rowPitch;
          const lines=[''];
          for(const word of w.name.split(' ')){
            const last=lines.at(-1), next=last?`${last} ${word}`:word;
            if(last&&font.measureText(next).width>147)lines.push(word);else lines[lines.length-1]=next;
          }
          const width=Math.ceil(Math.max(...lines.map(s=>font.measureText(s).width)))+17;
          const h=lines.length*14+8, x0=side===1?x+13:x-13-width;
          const body=`<path class="tree-twig" d="M${x} ${cy}h${side*14}"/><circle class="tree-pin" cx="${x}" cy="${cy}" r="3"/>`+
            `<rect class="hit tree-chip${selected===w.id?' chosen':''}" x="${x0}" y="${cy-h/2}" width="${width}" height="${h}" rx="4"/>`+
            lines.map((s,n)=>txt(x0+width/2,cy+4.5+(n-(lines.length-1)/2)*14,s,'class="tree-name" text-anchor="middle"')).join('');
          chips+=`<g class="tree-${tone} tree-leaf" style="--lag:${(years.length-1-i)*75}ms">${action('work',w.id,`${w.name} · ${w.date} · ${t(families[id].title)}`,body)}</g>`;
        });
      });
    }
  }
  for(const {tone,ids,xs,side,title} of groups){
    const hub=xs[1];
    let wood=stem(`M${rootX} ${rootY} C${rootX} ${bottom+40} ${hub} ${bottom+65} ${hub} ${bottom-4}`,'tree-trunk');
    ids.forEach((id,j)=>{
      const x=xs[j], first=bands.get(year(routeWorks(id)[0]));
      const bend=first.top+first.height;
      const d=j===1?`M${hub} ${bottom-4}V55`:
        `M${hub} ${Math.min(bottom-4,bend+54)} C${hub} ${bend+12} ${x} ${bend+38} ${x} ${bend-5}V55`;
      wood+=stem(d,'tree-arm')+`<path class="tree-tip" d="M${x-14} 60L${x} 33l14 27Z"/>`;
      const cx=x+side*77, label=t(families[id].title);
      caps+=`<g class="tree-${tone}">${action('family',id,label,`<rect class="hit tree-heading${id===family?' chosen':''}" x="${cx-86}" y="6" width="172" height="25" rx="7"/>`+
        txt(cx,23,`${id} · ${label}`,'class="tree-caption" text-anchor="middle"'))}</g>`;
    });
    stems+=`<g class="tree-${tone}">${wood}</g>`;
    caps+=`<g class="tree-${tone}">${txt(hub+side*67,bottom+64,title,'class="tree-group" text-anchor="middle"')}</g>`;
  }
  const drawing=`<defs><linearGradient id="tree-root-fill"><stop stop-color="#407bb6"/><stop offset="1" stop-color="#167f80"/></linearGradient></defs>`+
    `<path class="tree-axis" d="M34 ${bottom+25}V46m-5 8 5-8 5 8"/>${stems}${grid}${chips}${caps}`+
    `<rect x="${rootX-99}" y="${rootY-19}" width="198" height="38" rx="9" fill="url(#tree-root-fill)"/>`+
    txt(rootX,rootY+6,tr('Loop Transformers','循环 Transformer'),'class="tree-root-label" text-anchor="middle"');
  return `<p class="hint">${tr('Read up from the root: blue branches explore or build the repeated layer; teal branches choose, schedule or apply its computation.','从树根向上读：蓝色分支研究或构建共享层；青色分支讨论如何分配、执行或应用这份计算。')}</p>`+
    `<div class="tools">${btn('grow',tr('Replay growth ↑','重播生长 ↑'))} ${btn('tree-fit',treeFit?tr('Enlarge labels','放大标签'):tr('Fit whole tree','查看全图'))} ${btn('tree-evidence',tr('View selection','查看所选条目')+` · ${esc(byId[selected].name)} ↓`)}</div>
    <div class="tree-paper${treeFit?' fit':''}">${svg(1236,rootY+31,tr('Research families by year, oldest at the bottom','研究家族年份图，较早的工作在下方'),drawing)}</div>
    <p class="hint">${tr('Dashed lines mark the base of each year band; spacing accommodates labels, not elapsed time. Forks mean shared questions, not paper-to-paper descent. On small screens, swipe across the plate.','虚线标记各年份区间的下界；间距按标签排布，不代表时间长度。分叉表示问题分类，不表示论文师承关系。小屏幕可横向滑动。')}</p>`;
}

function lanes(){
  const family=byId[selected].family, cellYear=year(byId[selected]);
  const years=[...new Set(dates.map(year))], x=i=>200+i*72,y=i=>52+i*42;
  let g=years.map((v,i)=>txt(x(i),20,v,'class="small" text-anchor="middle"')).join('');
  routes.forEach((r,i)=>{
    g+=txt(8,y(i)+5,`${r.id} · ${t(r.title)}`,'font-size="14"')+line(`M182 ${y(i)} H${x(years.length-1)+27}`,r.color,'opacity=".35"');
    years.forEach((v,j)=>{
      const group=routeWorks(r.id).filter(w=>year(w)===v);
      if(!group.length)return;
      g+=action('cell',`${r.id}:${v}`,`${t(r.title)} · ${v} · ${group.length}`,circle(x(j),y(i),10+Math.sqrt(group.length)*2,r.color,family===r.id&&cellYear===v)+txt(x(j),y(i)+5,group.length,'text-anchor="middle" style="fill:#10212a" font-size="13"'));
    });
  });
  const group=routeWorks(family).filter(w=>year(w)===cellYear);
  return `<p class="hint">${tr('Rows are research questions; columns are years. Choose a numbered stop, then a work. The number counts records, not importance.','每行一个研究问题，每列一个年份。先选有数字的站点，再选具体作品；数字是收录数，不是重要性。')}</p>
    <div class="plate">${svg(x(years.length-1)+55,295,tr('Family by year','家族与年份交叉图'),g)}</div><div class="tools">${group.map(w=>btn('lane-work',w.name,`data-value="${w.id}" aria-pressed="${selected===w.id}"`)).join('')}</div>`;
}

function trajectory(){
  const tick=dates.indexOf(byId[selected]), x=i=>60+i*26,y=r=>44+routes.findIndex(f=>f.id===r)*36;
  let g='';
  for(const r of routes){
    g+=txt(9,y(r.id)+5,r.id,'font-weight="bold"')+line(`M50 ${y(r.id)}H${x(dates.length-1)+14}`,r.color,'opacity=".2"');
    const seen=dates.flatMap((v,i)=>i<=tick&&v.family===r.id?[i]:[]);
    if(seen.length)g+=line(`M${x(seen[0])} ${y(r.id)}H${x(seen.at(-1))}`,r.color);
  }
  dates.forEach((v,i)=>{
    if(!i||year(v)!==year(dates[i-1]))g+=txt(x(i),i%2?26:14,year(v),'class="small" text-anchor="middle"');
    g+=action('tick',i,`${v.date} · ${v.name}`,circle(x(i),y(v.family),i===tick?9:6,i<=tick?families[v.family].color:'#394951',i===tick));
  });
  return `<p class="hint">${tr(`Play or scrub from ${dates[0].name} to ${dates.at(-1).name}. One horizontal step is one publication or release, not elapsed time; same-month items need not have appeared in this order.`,`从 ${dates[0].name} 到 ${dates.at(-1).name}，可播放也可拖动。横向每步是一个论文或发布事件，不代表等长时间；同月条目不保证先后。`)}</p>
    <div class="plate">${legend()}${svg(x(dates.length-1)+30,248,tr('Chronological trajectories','各路线时间轨迹'),g)}
    <div class="tools">${btn('play',timer?tr('Pause','暂停'):tr('Play','播放'))}<label>${tr('Record','事件')} <input id="scrub" type="range" min="0" max="${dates.length-1}" value="${tick}"> ${tick+1}/${dates.length}</label></div></div>`;
}

function researchMap(){
  const w=byId[selected];
  const guide=`<details class="route-key"><summary>${tr('Classification key: six questions and their examples','分类速查：六个问题与对应例子')}</summary>
    <dl>${routes.map(r=>`<dt><a href="${mapHref(mapView,r.example)}">${r.id} · ${t(r.title)}</a></dt><dd>${t(r.criterion)} <b>${byId[r.example].name}</b></dd>`).join('')}</dl>
    <p>${tr('When several labels fit, we choose the comparison discussed in the record. GLM-5.4 has a cache design, but here its main question is how to convert GLM-5 (D). Dory is a trained model, but our map entry examines its last-loop KV cache (E). Neither classification excludes the other contributions.','有交叉时，按条目正在分析的那组证据确定主类。GLM-5.4 也改了缓存，但这里关心如何从 GLM-5 改造，因此归 D；Dory 也有训练配方，但本条聚焦最后一轮 KV，因此归 E。主类不排除它的其他贡献。')}</p></details>`;
  return heading('04–06',t(chapters.map),tr('Classify the question, not the model: Huginn asks how to train a repeated block (B); MoR asks which tokens should revisit it (C); LoopCache asks how to read less memory during decoding (E). Switch views without losing your selected work.','按研究问题分类，而不是给模型贴标签：Huginn 问怎样训练共享块（B），MoR 问哪些 token 应该再算一轮（C），LoopCache 问解码时怎样少读缓存（E）。切换下方视角会保留当前作品。'))+
    `<p class="hint">${tr(`This interactive overlay covers ${works.length} case notes in six A–F reading lenses. For all 376 archived survey papers use the survey taxonomy and its timeline, or browse the ${frontierUpdates.length} post-survey updates in the library.`,`本交互叠图覆盖 ${works.length} 条案例，按 A–F 六个提问视角阅读。综述归档的 376 篇采用四层十三族口径，综述后新增的 ${frontierUpdates.length} 条进展可在论文库中按技术族检索。`)} ${storyLink('taxonomy')} · ${storyLink('lanes')}</p>`+guide+switcher(tr('Map views','地图视角'),Object.entries(views).map(([v,label])=>[mapHref(v),t(label),v===mapView]))+
    `<div class="map-view" aria-label="${t(views[mapView])}">${({tree,lanes,time:trajectory})[mapView]()}</div>`+
    inspector(w)+`<div class="links"><a href="#lab/${w.family}">${tr('Trace a representative mechanism','查看该类的代表流程')} →</a>${dossiers.some(d=>d.id===w.id)?`<a href="#models/${w.id}">${tr('Read the full model case','阅读该模型深读')} →</a>`:''}</div>`;
}

function researchDirections(){
  return heading('09',t(chapters.directions),tr(`Updated ${frontierCutoff} · ${directions.length} open design decisions. For each one, compare the published mechanisms, the actual measurement and the experiment that would distinguish them.`,`更新至 ${frontierCutoff} · ${directions.length} 个仍未定论的核心设计选择。每个方向分别看：方法改了什么、现有证据说明什么、下一步怎样验证。`))+
    `<div class="direction-grid">${directions.map((d,i)=>`<article class="card direction">
      ${kicker(`0${i+1} / ${tr('RESEARCH QUESTION','研究问题')}`)}<h3>${t(d.title)}</h3><p>${t(d.changed)}</p>
      <h4>${tr('What the evidence shows','已有证据')}</h4><p>${t(d.observed)}</p>
      <h4>${tr('What to test next','下一步怎样验证')}</h4><p>${t(d.test)}</p>
      <div class="links">${d.refs.map(id=>`<a href="${esc(byId[id].links[0])}">${esc(byId[id].name)} ↗</a>`).join('')}${d.extra?`<a href="${esc(d.extra[1])}">${esc(d.extra[0])} ↗</a>`:''}</div></article>`).join('')}</div>`;
}

function modelCases(){
  const d=dossiers.find(item=>item.id===model), w=byId[d.id];
  const block=(label,copy)=>`<div><h4>${label}</h4><p>${t(copy)}</p></div>`;
  const figures=d.figures.map(f=>{
    const src=esc(f.image||`survey/images/external/${f.file}`), title=esc(t(f.title));
    return `<figure data-plate="${f.number}"><a href="${src}" aria-label="${tr('Enlarge: ','放大：')}${title}"><img src="${src}" alt="${title}" decoding="async"${f.image?' data-hosted referrerpolicy="no-referrer"':''}></a>
      ${f.image?`<p role="status" hidden>${tr('The publisher’s image could not be loaded. Use the source or the offline schematic below.','发布方原图未能加载。可从下方打开图源，或查看离线示意图。')}</p>`:''}
      <figcaption><strong>${tr('Fig. ','图 ')}${f.number} · ${title}</strong><p>${esc(t(f.caption))}</p>
      <p>${esc(t(f.credit))}</p><div class="links"><a href="${src}">${tr('Full-size original','放大原图')} ↗</a>
      <a href="${esc(f.source)}">${tr('Source: ','图源：')}${esc(linkType(f.source))} ↗</a>${f.offline?`<a href="${esc(f.offline)}">${tr('Atlas schematic (offline)','本站示意图（离线）')}</a>`:''}</div></figcaption></figure>`;
  }).join('');
  return heading('§7.3',t(chapters.models),tr('Read the five architectures side by side: where do the weights repeat, what passes between visits, and when does the model read a prediction? Each figure is paired with the comparison its authors actually ran.','对照阅读五种架构：权重在哪里重用，两遍之间传递什么，什么时候读出预测？每张图都配有读图说明，并区分作者实际做过的实验。'))+
    switcher(tr('Choose a model','选择模型'),dossiers.map(row=>[`#models/${row.id}`,caseName(row.id),row.id===model]))+
    `<article class="plate dossier"><div class="meta">${w.date} · ${t(d.role)}</div><h2>${caseName(d.id)}</h2><p class="lede">${t(d.question)}</p>
      <div class="survey-figure case-figures">${figures}</div>
      <details class="survey-text"><summary>${tr('Read the original §7.3 notes and captions (Chinese)','展开 §7.3 对本模型的原文与图注')}</summary><div lang="zh-CN">${modelNotes[d.figures[0].file]}</div></details>
      <ol class="model-path" aria-label="${tr('Forward path','一次前向路径')}">${d.path.map(s=>`<li>${t(s)}</li>`).join('')}</ol><div class="case-grid">
      ${block(tr('01 · What changes between passes?','01 · 轮次之间什么在变？'),d.state)}
      ${block(tr('02 · What is trained, stored or recomputed?','02 · 学什么、存什么、重算什么？'),d.budget)}
      ${block(tr('03 · What did the authors measure?','03 · 作者实际测了什么？'),d.result)}
      ${block(tr('04 · What cannot be inferred?','04 · 哪些结论不能推出？'),d.limit)}</div>
      <p class="hint">${t(d.locator)}</p>${sources(w)}<div class="links"><a class="boxlink" href="${mapHref('tree',w.id)}">${tr('Locate this work on the map','在地图中定位该模型')} →</a>
      <a class="boxlink" href="#survey/industry">${tr('Read the illustrated survey · §7','回到图解综述 · §7')} →</a></div></article>
    <section><h3>${tr('Compare the experiments, not the headlines','五个案例究竟在比较什么？')}</h3><div class="compare-scroll"><table class="comparison"><thead><tr>${[tr('Case','案例'),tr('Starting point','起点'),tr('Repeated work','重复哪部分'),tr('Comparison behind the claim','证据的比较口径')].map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${dossiers.map(row=>`<tr><th scope="row"><a href="#models/${row.id}">${caseName(row.id)}</a></th><td>${t(row.comparison)}</td><td>${t(row.schedule)}</td><td>${t(row.control)}</td></tr>`).join('')}</tbody></table></div></section>`;
}

function lab(){
  const r=families[labFamily], w=byId[r.example], pos=[115,315,515,715];
  let g=`<defs><marker id="arr" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="m0 0 6 3-6 3z" fill="${r.color}"/></marker></defs>`;
  for(let i=0;i<3;i++)g+=line(`M${pos[i]+77} 100H${pos[i+1]-80}`,r.color,'marker-end="url(#arr)"');
  const edge=r.id==='F'?'M555 72V46Q555 35 544 35H485Q475 35 475 46V71':
    r.id==='E'?'M315 72V46Q315 35 326 35H503Q515 35 515 46V71':'M515 70V46Q515 35 504 35H326Q315 35 315 46V71';
  g+=line(edge,r.color,`marker-end="url(#arr)" ${step===2?'class="running"':''}`);
  g+=txt(r.id==='F'?515:416,23,t(r.feedback),'class="small" text-anchor="middle"');
  if(r.id==='C')g+=line('M315 128V154H715V131',r.color,'stroke-dasharray="4 4" marker-end="url(#arr)"')+txt(515,177,tr('tokens that exit bypass the next recursion','已退出的位置跳过下一轮'),'class="small" text-anchor="middle"');
  if(r.id==='F')g+=line('M715 128V154H115V131',r.color,'stroke-dasharray="4 4" marker-end="url(#arr)"')+txt(415,177,tr('outer rollout: next action, next time step','外层展开：下一个动作、下一个时间步'),'class="small" text-anchor="middle"');
  r.stages.forEach((s,i)=>g+=action('step',i,t(s.label),rect(pos[i]-76,73,152,55,r.color,i===step)+txt(pos[i],95,`0${i+1}`,'class="small" text-anchor="middle"')+txt(pos[i],116,t(s.label),'text-anchor="middle" font-size="15"')));
  return heading('07',tr('Mechanism lab','方法实验室'),tr('Each plate traces one representative design, not a universal algorithm for its family. Select a stage or play the explanation.','每幅图追踪一种代表性设计，而非整个家族的通用算法。可选择步骤或播放解说。'))+
    `<div class="tools">${routeSelect()} <b>${w.name}</b></div><div class="plate">${svg(830,['C','F'].includes(r.id)?192:149,t(r.title),g)}
    <div class="tools">${btn('play',timer?tr('Pause','暂停'):tr('Play','播放'))}${btn('next',tr('Next stage →','下一步 →'))} <b>${step+1}/4 · ${t(r.stages[step].label)}</b></div>
    <p class="readout">${t(r.stages[step].note)}</p><p class="hint">${t(r.contrast)}</p></div>    ${inspector(w)}<a href="${repo}docs/routes.${lang()}.md#route-${r.id.toLowerCase()}">${tr('Read the full route and its comparison cases →','阅读完整路线与同类对照 →')}</a>`;
}

function filterRows(){
  const key=query.trim().toLowerCase();
  const cards=dates.map(w=>({title:w.name,meta:`${w.date} · ${w.venue} · ${t(families[w.family].title)}`,url:`#tree/${w.family}/${w.id}`,text:[...w.finding,...w.limit].join(' ')}));
  const frontier=[...frontierUpdates]
    .filter(u=>(!shelfFamily||u.families.includes(shelfFamily))&&(!shelfKind||u.kind===shelfKind))
    .sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id))
    .map(u=>({
      title:`${u.name} — ${u.title}`,
      kind:u.kind,
      meta:`${u.date} · ${u.paperId} · ${u.families.join('/')} · ${tr('Route','路线')} ${u.route}`,
      url:u.url,
      codeUrl:u.codeUrl,
      summary:t(u.summary),
      limit:t(u.limit),
      text:[u.id,u.kind,u.name,u.title,u.paperId,...u.families,u.route,...u.summary,...u.limit].join(' ')
    }));
  const seed=(archive||[]).map(a=>({title:a.title,meta:`${a.year} · ${tr('Discovery index','检索索引')} · ${a.category}${a.titleReview?' · '+tr('Check current title: ','请核对当前标题：')+a.observedTitle:''}`,url:a.url,text:[...a.tags,a.observedTitle].join(' ')}));
  const book=(corpus||[]).filter(r=>(!shelfFamily||r.family===shelfFamily)&&(shelfScope!=='reading'||r.reading)&&(shelfScope!=='recent'||r.recent));
  if(shelfScope==='recent')book.sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
  const papers=book.map(r=>({title:r.title,meta:`${r.date} · ${r.family} · ${t(story.find(s=>s.id===r.family).title)}`,url:`https://arxiv.org/abs/${r.reading?.version||r.recent||r.id}`,text:[r.id,r.method,r.reading?.method||''].join(' ')}));
  const rows=(shelfScope==='frontier'?frontier:shelfScope==='cards'?cards:shelfScope==='seed'?seed:papers).filter(r=>(r.title+' '+r.meta+' '+r.text).toLowerCase().includes(key));
  const slice=rows.slice(shelfPage*20,shelfPage*20+20);
  return `<p class="hint">${rows.length} ${tr('matching records in this collection','条记录符合当前集合与筛选')}</p><ul class="shelf">${slice.map(v=>`<li>${v.kind?`<span class="kind-pill kind-${esc(v.kind)}">${esc(v.kind.toUpperCase())}</span> `:''}<a href="${esc(v.url)}"${/^https:/.test(v.url)?' target="_blank" rel="noopener"':''}>${esc(v.title)}</a>${v.codeUrl?` · <a class="shelf-code" href="${esc(v.codeUrl)}" target="_blank" rel="noopener">${tr('Code ↗','代码 ↗')}</a>`:''}<br><small>${esc(v.meta)}</small>${v.summary?`<p class="shelf-summary">${esc(v.summary)}</p><p class="shelf-limit"><b>${tr('Boundary','边界')}:</b> ${esc(v.limit)}</p>`:''}</li>`).join('')}</ul><div class="tools">${btn('prev-page',tr('Previous','上一页'),shelfPage===0?'disabled':'')} ${shelfPage+1}/${Math.max(1,Math.ceil(rows.length/20))} ${btn('next-page',tr('Next','下一页'),(shelfPage+1)*20>=rows.length?'disabled':'')}</div>`;
}
async function loadArchive(){
  if(archive||loading||archiveError)return;
  loading=true;
  try{
    const res=await fetch('data/seed-index.json');if(!res.ok)throw new Error(`HTTP ${res.status}`);
    archive=await res.json();
  }catch(error){archiveError=String(error);}
  finally{loading=false;if(tab==='library')render();}
}
function library(){
  const bookScope=['survey','reading','recent'].includes(shelfScope);
  const familyScope=bookScope||shelfScope==='frontier';
  if(bookScope)void loadSurvey();else if(shelfScope==='seed')void loadArchive();
  return heading('§11',tr('Paper library','论文库'),tr(`Browse the pinned 376-paper workbook by F family, switch to the ${frontierUpdates.length} post-survey updates (through ${frontierCutoff}), or explore ${works.length} curated case notes and the 333-entry discovery seed. Collections overlap and must not be added together.`,`按工作簿主族浏览定格的 376 篇综述主库，或切换到更新至 ${frontierCutoff} 的 ${frontierUpdates.length} 条综述后前沿增量、${works.length} 条精读案例与 333 条种子索引。各集合存在重叠，不能直接相加。`))+sourceLinks()+
  `<div class="links"><a href="${repo}EVIDENCE.md">${tr('Search & audit method','检索与审阅方法')}</a><a href="data/visits.csv">${tr('Per-URL ledger (CSV)','逐链接审计表（CSV）')}</a><a href="${repo}docs/routes.${lang()}.md">${tr('Offline casebook','离线案例手册')}</a></div>
  <div class="tools"><label>${tr('Search','搜索')} <input id="search" type="search" value="${esc(query)}" placeholder="Marlin / 2DSD / KV / F08"></label><label>${tr('Collection','集合')} <select id="scope">${options([['survey',tr('Survey · 376','综述 · 376')],['frontier',tr(`Post-survey frontier · ${frontierUpdates.length}`,`综述后前沿增量 · ${frontierUpdates.length}`)],['reading',tr('Reading selection · 130','精选 · 130')],['recent',tr('Recent releases · 43','近期增量 · 43')],['cards',tr(`Case notes · ${works.length}`,`案例 · ${works.length}`)],['seed',tr('Discovery seed · 333','种子索引 · 333')]],shelfScope)}</select></label>
  ${familyScope?`<label>${tr('Family','主族')} <select id="shelf-family">${options([['',tr('All families','全部技术族')],...story.filter(s=>/^F\d\d$/.test(s.id)).map(s=>[s.id,`${s.id} · ${t(s.title)}`])],shelfFamily)}</select></label>`:''}${shelfScope==='frontier'?`<label>${tr('Type','类型')} <select id="shelf-kind">${options([['',tr('All types','全部类型')],['paper',tr('Paper','论文')],['release',tr('Release','模型发布')],['repo',tr('Repo','开源代码')],['survey',tr('Survey','独立综述')]],shelfKind)}</select></label>`:''}</div>
  ${bookScope&&!reader?surveyStatus():shelfScope==='seed'&&archiveError?`<p role="alert">${tr('Could not load the discovery index','无法载入种子索引')}: ${esc(archiveError)} ${btn('retry',tr('Retry','重试'))}</p>`:shelfScope==='seed'&&loading?`<p>${tr('Loading discovery index…','正在载入种子索引…')}</p>`:''}<div id="results">${filterRows()}</div>`;
}
function render(){
  const focus=document.activeElement;
  const id=focus.id, cmd=focus.dataset.do, value=focus.dataset.value;
  const focusedHref=focus.closest('#nav a, .switcher a')?.getAttribute('href');
  const treeScroll=main.querySelector('.tree-paper .chart')?.scrollLeft;
  const keyOpen=main.querySelector('.route-key')?.open;
  document.documentElement.lang=zh?'zh-CN':'en';
  document.title=`${tab==='map'?t(views[mapView])+' · ':tab==='models'?caseName(model)+' · ':tab==='deepdives'&&diveId?(deepDives.find(d=>d.id===diveId)?.name||'')+' · ':''}${t(chapters[tab])} · Loop Transformer Atlas`;
  document.querySelector('#language').textContent=tr('中文','English');
  const nav=document.querySelector('#nav');
  nav.setAttribute('aria-label',tr('Atlas chapters','图谱章节'));
  nav.innerHTML=Object.entries(chapters).map(([id,p])=>`<a href="#${id==='deepdives'?'deep-dives':id}" ${id===tab?'aria-current="page"':''}>${t(p)}</a>`).join('');
  main.innerHTML=({overview,survey:illustrated,deepdives:deepDivesView,map:researchMap,directions:researchDirections,models:modelCases,lab,library})[tab]();
  if(tab==='map'&&keyOpen)main.querySelector('.route-key').open=true;
  const chart=main.querySelector('.tree-paper .chart');
  if(chart&&treeScroll!==undefined)chart.scrollLeft=treeScroll;
  else if(chart&&location.hash.startsWith('#tree/')){
    const selectedRect=chart.querySelector('.tree-chip.chosen').getBoundingClientRect();
    chart.scrollLeft=selectedRect.left-chart.getBoundingClientRect().left+(selectedRect.width-chart.clientWidth)/2;
  }
  if(id)document.getElementById(id)?.focus({preventScroll:true});
  else if(cmd)Array.from(main.querySelectorAll('[data-do]')).find(el=>el.dataset.do===cmd&&el.dataset.value===value)?.focus({preventScroll:true});
  else if(focusedHref)Array.from(document.querySelectorAll('#nav a,.switcher a')).find(el=>el.getAttribute('href')===focusedHref)?.focus({preventScroll:true});
}
function navigate(){
  const previous=tab, previousSection=section, previousModel=model;
  stop();const route=readRoute(location.hash);
  tab=route?.tab||'overview';
  if(tab==='map'){
    mapView=route.view||mapView;
    selected=route.work||(!previous&&mapView==='time'?dates[0].id:selected);
    if(!route.work)history.replaceState(null,'',mapHref(mapView));
  }
  if(tab==='lab'){labFamily=route.family||byId[selected].family;step=0;}
  if(tab==='models'){
    model=route.model;
    if(location.hash!==`#models/${model}`)history.replaceState(null,'',`#models/${model}`);
  }
  if(tab==='survey'){section=route.section;plate=0;}
  if(tab==='deepdives'){diveId=route.dive||'';}
  if(tab==='library'){shelfFamily=route.family||'';shelfScope=route.scope||'survey';shelfKind='';shelfPage=0;query='';}
  render();
  if(previous&&(previous!==tab||(tab==='survey'&&section!==previousSection)||(tab==='models'&&model!==previousModel))){main.focus({preventScroll:true});window.scrollTo(0,0);}
}
function handle(key,val){
  if(key==='play'){
    if(timer)stop();
    else{
      if(tab==='map'&&selected===dates.at(-1).id)chooseWork(dates[0].id);
      if(tab==='lab'&&step===3)step=0;
      timer=setInterval(()=>{
        if(tab==='map')chooseWork(dates[dates.indexOf(byId[selected])+1].id);else step++;
        if((tab==='map'&&selected===dates.at(-1).id)||(tab==='lab'&&step===3))stop();
        render();
      },tab==='map'?950:2600);
    }
  }else{
    stop();
    if(key==='round')rounds=Number(val);
    if(key==='family'){location.hash=`tree/${val}`;return;}
    if(key==='work'){location.hash=`tree/${byId[val].family}/${val}`;return;}
    if(key==='tree-fit')treeFit=!treeFit;
    if(key==='grow'){
      const paper=main.querySelector('.tree-paper');
      paper.classList.remove('growing');void paper.offsetWidth;paper.classList.add('growing');return;
    }
    if(key==='tree-evidence'){const card=main.querySelector('.inspector');card.tabIndex=-1;card.focus();return;}
    if(key==='lane-work')chooseWork(val);
    if(key==='cell'){const [family,cellYear]=val.split(':');chooseWork(routeWorks(family).find(w=>year(w)===cellYear).id);}
    if(key==='tick')chooseWork(dates[Number(val)].id);
    if(key==='step')step=Number(val);
    if(key==='next')step=(step+1)%4;
    if(key==='prev-page')shelfPage--;
    if(key==='next-page')shelfPage++;
    if(key==='retry')archiveError=undefined;
    if(key==='retry-survey')surveyError='';
    if(key==='retry-dives')diveError='';
  }
  render();
}
main.addEventListener('error',e=>{
  if(!e.target.matches?.('img[data-hosted]'))return;
  e.target.closest('figure').querySelector('[role=status]').hidden=false;
  e.target.closest('a').remove();
},true);
main.addEventListener('click',e=>{
  const jump=e.target.closest('a[data-scroll]');
  if(jump){e.preventDefault();document.getElementById(jump.dataset.scroll)?.scrollIntoView({behavior:'smooth',block:'start'});return;}
  const el=e.target.closest('[data-do]');if(el)handle(el.dataset.do,el.dataset.value);
});
main.addEventListener('keydown',e=>{const el=e.target.closest('svg [role=button]');if(el&&['Enter',' '].includes(e.key)){e.preventDefault();handle(el.dataset.do,el.dataset.value);}});
main.addEventListener('input',e=>{
  if(e.target.id==='scrub')stop();
  if(e.target.id==='search'){query=e.target.value;shelfPage=0;document.querySelector('#results').innerHTML=filterRows();}
});
main.addEventListener('change',e=>{
  if(e.target.id==='survey-section')location.hash=`survey/${e.target.value}`;
  if(e.target.id==='survey-plate'){plate=Number(e.target.value);render();}
  if(e.target.id==='shelf-family'||e.target.id==='scope'||e.target.id==='shelf-kind'){
    if(e.target.id==='shelf-family')shelfFamily=e.target.value;
    else if(e.target.id==='shelf-kind')shelfKind=e.target.value;
    else{shelfScope=e.target.value;shelfKind='';if(['cards','seed'].includes(shelfScope))shelfFamily='';}
    shelfPage=0;
    history.replaceState(null,'',`#library/${shelfFamily||'all'}/${shelfScope}`);render();
  }
  if(e.target.id==='scrub')handle('tick',e.target.value);
  if(e.target.id==='route')location.hash=`lab/${e.target.value}`;
});
document.querySelector('#language').addEventListener('click',()=>{
  zh=!zh;const u=new URL(location.href);if(zh)u.searchParams.set('lang','zh');else u.searchParams.delete('lang');
  history.replaceState(null,'',u);render();
});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();});
window.addEventListener('hashchange',navigate);
navigate();
