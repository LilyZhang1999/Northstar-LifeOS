/*
 Northstar Personal OS v1 — no external JavaScript dependencies.
 Extend by adding fields to INITIAL_STATE, controls in renderX(), and event handlers in handleAction().
 Local-only storage; export your data regularly. No seeded activity history or fabricated progress.
*/
(() => {
  'use strict';
  const KEY = 'northstar-life-os-v1'; // Intentionally unchanged: v1.0/v1.1 data compatibility.
  const Notion = window.NorthstarNotionBridge;
  const PILLARS = {
    phd: {label:'PhD & Publications', short:'博士 · 论文', cls:'phd'},
    career:{label:'Career & Immigration', short:'美国工作 · 身份',cls:'career'},
    builder:{label:'Python · AI · Product', short:'Python · 产品',cls:'builder'},
    life:{label:'Wellbeing & Relationships',short:'生活 · 边界',cls:'life'}
  };
  const HORIZONS={'6m':'短期 · 2027年5月','3y':'中期 · 2027–2030','10y':'长期 · 2030–2036'};
  const JOB_STAGES={saved:'收藏',applied:'已投递',screening:'HR 筛选',interview:'面试中',offer:'Offer',rejected:'未通过',withdrawn:'已撤回'};
  const METRICS={deepWork:['深度工作','分钟'],applications:['求职投递','份'],python:['Python / AI 练习','分钟'],product:['产品开发','分钟'],sleep:['睡眠','小时'],energy:['精力','/5'],mood:['情绪','/5'],agency:['自主感','/5'],connection:['连接感','/5'],gatesDone:['完成里程碑','项']};
  const PRINCIPLES=[
    ['01','Vision over lists','先确定你想成为什么样的人，再倒推具体项目和每日行动。'],
    ['02','Protect attention','每天把状态最好的时间留给最重要、最需要思考的任务。'],
    ['03','Build to learn','遇到实际问题时学习必要技能；把输入变成代码、测试或成果。'],
    ['04','Make it measurable','把抽象愿望转成可完成的里程碑与可以验证的证据。'],
    ['05','Design your environment','减少碎片化信息与消耗性对话，同时保护睡眠和关系。'],
    ['06','Experiment & iterate','每周记录成果、阻碍和一个小实验，而不是羞辱自己。']
  ];
  const viewNames={overview:'Overview',daily:'Daily Log',goals:'Goals & Gates',notion:'Notion Projects',career:'Career Pipeline',reviews:'Weekly Reviews',vision:'Vision & System',data:'Data & Settings'};
  const $=(sel,root=document)=>root.querySelector(sel);
  const $$=(sel,root=document)=>[...root.querySelectorAll(sel)];
  const uid=()=>`n_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`;
  const localDate=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const formatDate=s=>s?`${String(s).slice(0,4)}.${String(s).slice(5,7)}.${String(s).slice(8,10)}`:'—';
  const dateFrom=s=>new Date(`${s}T12:00:00`);
  const addDays=(date,n)=>{const d=dateFrom(date);d.setDate(d.getDate()+n);return localDate(d);};
  const weekStart=(date=localDate())=>{const d=dateFrom(date);const w=d.getDay();d.setDate(d.getDate()-((w+6)%7));return localDate(d);};
  const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  const nl=v=>esc(v).replace(/\n/g,'<br>');
  const find=(arr,id)=>arr.find(x=>x.id===id);
  const safeUrl=s=>{try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';}};
  const numberOrNull=v=>v===''||v===null||v===undefined?null:Number(v);
  const val=(v,dec=0)=>v===null||v===undefined?'—':Number(v).toFixed(dec);
  const pct=(n,d)=>d?Math.round(n/d*100):0;
  const clamp=(a,mi,ma)=>Math.max(mi,Math.min(ma,a));
  const card=(body,extra='')=>`<section class="card ${extra}">${body}</section>`;
  const button=(action,label,cls='button button-outline',id='')=>`<button type="button" data-action="${action}" ${id?`data-id="${esc(id)}"`:''} class="${cls}">${label}</button>`;
  const pill=(text,cls='neutral')=>`<span class="pill ${cls}">${esc(text)}</span>`;
  const metricHtml=(label,value,desc,mark)=>`<section class="card stat-card"><span class="stat-mark">${mark}</span><div class="stat-label">${label}</div><div class="stat-number">${value}</div><div class="stat-desc">${desc}</div></section>`;
  const section=(title,action='')=>`<div class="section-title"><h2>${title}</h2>${action}</div>`;
  const page=(label,title,desc,tools='')=>`<div class="page-head"><div><p class="eyebrow">${label}</p><h1>${title}</h1><p>${desc}</p></div>${tools?`<div class="toolbar">${tools}</div>`:''}</div>`;
  const fInput=(label,name,value='',type='text',placeholder='',extra='')=>`<div class="field ${extra}"><label for="f_${name}">${label}</label><input id="f_${name}" name="${name}" type="${type}" value="${esc(value??'')}" placeholder="${esc(placeholder)}" ${type==='number'?'min="0" step="any"':''}></div>`;
  const fText=(label,name,value='',placeholder='',extra='full')=>`<div class="field ${extra}"><label for="f_${name}">${label}</label><textarea id="f_${name}" name="${name}" placeholder="${esc(placeholder)}">${esc(value??'')}</textarea></div>`;
  const fSelect=(label,name,value,options,extra='')=>`<div class="field ${extra}"><label for="f_${name}">${label}</label><select id="f_${name}" name="${name}">${Object.entries(options).map(([k,v])=>`<option value="${esc(k)}" ${k===value?'selected':''}>${esc(v)}</option>`).join('')}</select></div>`;
  const inputNum=(label,name,value,placeholder,max,step='1')=>`<div class="field"><label for="daily_${name}">${label}</label><input id="daily_${name}" type="number" min="0" ${max?`max="${max}"`:''} step="${step}" name="${name}" value="${esc(value??'')}" placeholder="${esc(placeholder)}"></div>`;

  const makeGoal=(id,title,pillar,horizon,desc,priority='P1',due='')=>({id,title,pillar,horizon,description:desc,priority,due,created:'2026-11-25'});
  const makeGate=(id,goalId,title,due='')=>({id,goalId,title,due,done:false,evidence:'',completedAt:null});
  function emptyNotion(){return {projects:[],tasks:[],snapshots:[],sources:{projects:null,tasks:null}};}
  function compatibleNotion(n){
    if(!n||typeof n!=='object')return emptyNotion();
    return {projects:Array.isArray(n.projects)?n.projects:[],tasks:Array.isArray(n.tasks)?n.tasks:[],snapshots:Array.isArray(n.snapshots)?n.snapshots:[],sources:n.sources&&typeof n.sources==='object'?n.sources:{projects:null,tasks:null}};
  }
  function initialState(){
    const goals=[
      makeGoal('g_gsl','Great Salt Lake 论文关闭','phd','6m','模型验证、图表定稿、论文写作与正式稿件交付。','P0'),
      makeGoal('g_defense','Dissertation & 博士毕业','phd','6m','完成论文整合、委员会确认、最终答辩和毕业流程。','P0'),
      makeGoal('g_pubs','Roadmap / Agentic AI 论文推进','phd','6m','保持既有成果的投稿、反馈和必要科研输出。','P1'),
      makeGoal('g_jobs','美国工业界 / 咨询工作','career','6m','保留每天固定投递的习惯，并提高重点岗位匹配度和面试转化。','P0'),
      makeGoal('g_status','合法工作授权与 NIW 证据','career','6m','向学校和律师确认个人路径；建立真实、有出处的证据包。','P0'),
      makeGoal('g_skills','Python / AI 工程能力','builder','6m','Git、模块化、测试、SQL、应用开发和 LLM 评估。','P1'),
      makeGoal('g_mvp','Water–Energy Scenario Explorer MVP','builder','6m','一个可复现、有测试和文档的交互式环境决策工具。','P1'),
      makeGoal('g_balance','稳定节奏、睡眠与个人边界','life','6m','在持续工作之外守护休息、运动、关系与自己的选择权。','P0'),
      makeGoal('g_industry','行业经验和职业稳定','career','3y','建立美国行业或咨询经验；学习真实项目交付与客户问题。','P1'),
      makeGoal('g_product','拥有真实用户的独立技术产品','builder','3y','获得独立用户反馈，在合法和许可范围内迭代产品。','P1'),
      makeGoal('g_world','The World · 能力与自主','career','10y','专业能力、经济韧性、身份规划与自主选择权。','P1'),
      makeGoal('g_cups','Ten of Cups · 关系与生活','life','10y','亲密关系、安全感、真实的自我与可持续的幸福。','P1')
    ];
    const gates=[
      makeGate('k1','g_gsl','核对水量平衡及关键参数、记录模型验证证据'),
      makeGate('k2','g_gsl','整理最终图表和完整 Manuscript 初稿'),
      makeGate('k3','g_gsl','完成导师反馈并推进投稿/提交'),
      makeGate('k4','g_defense','确认委员会、毕业要求与官方日期'),
      makeGate('k5','g_defense','Dissertation 章节整合及答辩材料'),
      makeGate('k6','g_defense','完成要求的答辩、修订与最终提交'),
      makeGate('k7','g_pubs','核实 Roadmap 最新稿件状态并处理下一步'),
      makeGate('k8','g_pubs','明确 Agentic AI 方法、评价与毕业所需交付'),
      makeGate('k9','g_jobs','整理针对水资源、能源和数据岗位的简历版本'),
      makeGate('k10','g_jobs','完成 AGU 职业交流与后续跟进'),
      makeGate('k11','g_status','向 ISSC 确认 OPT / STEM 资格和时间线'),
      makeGate('k12','g_status','建立 NIW 学术成果与独立证据目录'),
      makeGate('k13','g_skills','掌握一个可复用的 Git + pytest + Python 模块工作流'),
      makeGate('k14','g_skills','完成与研究相关的真实代码改进和文档'),
      makeGate('k15','g_mvp','确认论文代码和数据的公开/使用许可'),
      makeGate('k16','g_mvp','交付一个本地可运行的 MVP 与 README'),
      makeGate('k17','g_balance','建立每周复盘与休息边界'),
      makeGate('k18','g_industry','获得适合的行业职位并形成成长计划'),
      makeGate('k19','g_product','获得真实用户反馈并据此改进'),
      makeGate('k20','g_world','定期审视工作、技能、经济与自主选择权'),
      makeGate('k21','g_cups','定期审视关系、健康、休息与自我感受')
    ];
    return {
      schemaVersion:1,
      settings:{vision:'在美国建立与水资源、能源系统和环境数据相关的专业事业，同时拥有独立技术产品、经济自主、真实的关系和可持续的幸福。',northStar:'专业自主 × 内在安宁 · The World × Ten of Cups',sixMonth:'2027年春季完成博士转型，形成清晰的美国工作路径与一个真实可展示的软件作品。',midTerm:'2027–2030：进入工业界/咨询公司，积累工程交付和专业影响力；稳步发展自己的产品。',longTerm:'2030–2036：专业能力与生活选择权并重，有稳定工作/事业、经济韧性、健康的关系与生活。',focusRule:'每周先守住博士与合法身份时间线；已经固定的岗位投递继续；技术学习围绕真实作品。',dailyApplicationsTarget:''},
      goals,gates,daily:[],jobs:[],reviews:[],events:[],notion:emptyNotion()
    };
  }
  let storageEnabled=true;
  function loadState(){
    try{
      const raw=localStorage.getItem(KEY);
      if(!raw)return initialState();
      return validated(JSON.parse(raw));
    }catch(e){storageEnabled=false;return initialState();}
  }
  function validated(x){
    if(!x||x.schemaVersion!==1||!x.settings||!Array.isArray(x.goals)||!Array.isArray(x.gates)||!Array.isArray(x.daily)||!Array.isArray(x.jobs)||!Array.isArray(x.reviews))throw Error('不是 Northstar v1 数据备份');
    return {...x,events:Array.isArray(x.events)?x.events:[],notion:compatibleNotion(x.notion)};
  }
  let state=loadState();
  let view='overview',goalHorizon='all',goalPillar='all',chartMetric='deepWork',chartRange=30,toastTimer=null;
  let selectedDailyDate=localDate(),dailyHistoryLimit=12;
  const notionDrafts={projects:null,tasks:null};
  let notionTaskLimit=50;
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(state));storageEnabled=true;$('#saveStatus').textContent='本地自动保存';return true;}
    catch(e){storageEnabled=false;$('#saveStatus').textContent='存储不可用，请导出备份';return false;}
  }
  function notify(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2800);}
  function recordEvent(type,title,goalId=''){state.events.unshift({id:uid(),timestamp:new Date().toISOString(),date:localDate(),type,title,goalId});state.events=state.events.slice(0,2500);}
  function getGoalGates(id){return state.gates.filter(x=>x.goalId===id);}
  function progress(id){const g=getGoalGates(id);return {done:g.filter(x=>x.done).length,total:g.length,pct:pct(g.filter(x=>x.done).length,g.length)};}
  function loggedThisWeek(){const start=weekStart();const end=addDays(start,6);return state.daily.filter(x=>x.date>=start&&x.date<=end);}
  function sum(arr,k){return arr.reduce((s,x)=>s+(typeof x[k]==='number'&&Number.isFinite(x[k])?x[k]:0),0);}
  function mean(arr,k){const vs=arr.map(x=>x[k]).filter(x=>typeof x==='number'&&Number.isFinite(x));return vs.length?vs.reduce((a,b)=>a+b,0)/vs.length:null;}
  function render(){
    $$('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.view===view));
    $('#currentCrumb').innerHTML=`Workspace <span>/ ${esc(viewNames[view])}</span>`;
    $('#todayLabel').textContent=new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'short'}).format(new Date());
    const views={overview:renderOverview,daily:renderDaily,goals:renderGoals,notion:renderNotion,career:renderCareer,reviews:renderReviews,vision:renderVision,data:renderData};
    $('#main').innerHTML=views[view]();
    if(view==='overview')drawChart();
  }
  function renderOverview(){
    const week=loggedThisWeek();const deep=sum(week,'deepWork'),apps=sum(week,'applications'),builder=sum(week,'python')+sum(week,'product');
    const agency=mean(week,'agency');const monthLogs=state.daily.filter(x=>x.date>=addDays(localDate(),-29));
    const active=state.gates.filter(x=>!x.done).filter(x=>{const g=find(state.goals,x.goalId);return g&&g.horizon==='6m';});
    const priorities=active.sort((a,b)=>{const ga=find(state.goals,a.goalId),gb=find(state.goals,b.goalId);return (ga.priority==='P0'?-1:1)-(gb.priority==='P0'?-1:1);}).slice(0,4);
    const tracked=[['g_gsl','博士论文',''],['g_defense','毕业准备','blue'],['g_jobs','美国求职','orange'],['g_mvp','独立产品','purple']];
    const cards=tracked.map(([id,label,cls])=>{const p=progress(id);return `<div class="progress-row"><div class="progress-head"><strong>${label}</strong><span>${p.done} / ${p.total} Gates</span></div><div class="progress-track"><div class="progress-fill ${cls}" style="width:${p.pct}%"></div></div></div>`;}).join('');
    return `${page('YOUR 2026—2036 JOURNEY','把未来变成可以看见的进展','不是为了把每一分钟都填满，而是记录真正属于自己的成长。',button('go-daily','+ 今日 Check-in','button button-dark'))}
      <section class="hero"><div><p class="eyebrow">NORTH STAR · THE WORLD × TEN OF CUPS</p><h2>${esc(state.settings.northStar)}</h2><p>${esc(state.settings.vision)}</p><div class="hero-tag"><span class="dot"></span> 六个月行动 · 三年建设 · 十年人生</div></div><div class="hero-graphic"><span>✳</span></div></section>
      <div class="stat-grid">
        ${metricHtml('本周深度工作',week.some(x=>x.deepWork!==null)?(deep/60).toFixed(1)+'h':'—','只统计有记录的时长','◷')}
        ${metricHtml('本周岗位投递',week.some(x=>x.applications!==null)?String(apps):'—','已记录的投递数量','▤')}
        ${metricHtml('本周技能与产品',week.some(x=>x.python!==null||x.product!==null)?(builder/60).toFixed(1)+'h':'—','Python / AI + 产品开发','⌘')}
        ${metricHtml('本周自主感',agency===null?'—':agency.toFixed(1)+'/5','自我评价，不用于评判自己','✧')}
      </div>
      ${section('Progress over time','<span class="right-caption">有数据才有曲线 · 不自动填补缺失日期</span>')}
      <div class="two-col"><section class="card"><div class="card-head"><h3>你的真实时间序列</h3><div class="toolbar"><select class="metric-select" id="chartMetric" aria-label="指标">${Object.entries(METRICS).map(([k,v])=>`<option value="${k}" ${chartMetric===k?'selected':''}>${v[0]}</option>`).join('')}</select><select id="chartRange" class="metric-select" aria-label="区间"><option value="30" ${chartRange===30?'selected':''}>30 天</option><option value="90" ${chartRange===90?'selected':''}>90 天</option><option value="180" ${chartRange===180?'selected':''}>180 天</option></select></div></div><div class="chart-wrap" id="chartArea" aria-label="时间序列图"></div><div class="chart-caption">图表仅使用你真实输入的日期和数值；没有记录的日期不会被伪造为零。</div></section>
      ${card(`<div class="card-head"><h3>关键成果 Gates</h3>${button('go-goals','全部目标 →','subtle-link')}</div>${cards}<div class="notice space-top">完成率只反映你勾选的里程碑。难度不同的任务不应被当作相同价值的分数。</div>`)}</div>
      ${section('Next meaningful actions',button('go-goals','管理里程碑 →','subtle-link'))}
      <div class="two-col">${card(`<ul class="focus-list">${priorities.length?priorities.map(k=>{const g=find(state.goals,k.goalId);return `<li><div style="flex:1"><strong>${esc(k.title)}</strong><p>${esc(g.title)} ${k.due?`· ${formatDate(k.due)}`:''}</p></div>${pill(PILLARS[g.pillar].short,g.pillar)}</li>`;}).join(''):`<li><strong>近期 Gate 已全部完成。可以为下一阶段添加新里程碑。</strong></li>`}</ul>`)}
      ${card(`<div class="card-head"><h3>最近的记录</h3></div><div class="card-subtitle">最近30天有 <strong>${monthLogs.length}</strong> 个日期进行了 Check-in；目前有 <strong>${state.jobs.length}</strong> 条求职 Pipeline 记录、<strong>${state.reviews.length}</strong> 次周复盘。</div><div class="notice space-top"><strong>六个月任务：</strong> ${esc(state.settings.sixMonth)}</div><div class="actions-right">${button('go-review','写每周复盘','button button-outline')}${button('go-vision','编辑愿景','button button-ghost')}</div>`)}
      </div>`;
  }
  function drawChart(){
    const el=$('#chartArea');if(!el)return;
    const start=addDays(localDate(),-(chartRange-1));
    const series=chartMetric==='gatesDone'?Object.values(state.events.filter(x=>x.type==='gate'&&x.date>=start&&x.date<=localDate()).reduce((byDay,e)=>{if(!byDay[e.date])byDay[e.date]={date:e.date,gatesDone:0};byDay[e.date].gatesDone++;return byDay;},{})).sort((a,b)=>a.date.localeCompare(b.date)):state.daily.filter(x=>x.date>=start&&x.date<=localDate()&&typeof x[chartMetric]==='number'&&Number.isFinite(x[chartMetric])).sort((a,b)=>a.date.localeCompare(b.date));
    if(!series.length){el.innerHTML='<div class="empty-chart"><div class="empty-icon">⌁</div><strong>还没有这个指标的记录</strong><span>从今天开始记录，未来的曲线会从真实数据长出来。</span></div>';return;}
    const W=740,H=246,margin={top:17,right:17,bottom:40,left:54},plotW=W-margin.left-margin.right,plotH=H-margin.top-margin.bottom;
    const values=series.map(x=>x[chartMetric]);const maxVal=Math.max(...values,1);const minVal=Math.min(...values,0);const yMax=(['agency','mood','energy','connection'].includes(chartMetric))?5:Math.ceil(maxVal*1.12*10)/10;
    const yMin=0;const y=v=>margin.top+plotH-(v-yMin)/(yMax-yMin)*plotH;
    const span=Math.max(1,chartRange-1);const x=d=>margin.left+(dateFrom(d)-dateFrom(start))/86400000/span*plotW;
    const ticks=[0,.25,.5,.75,1];const axes=ticks.map(f=>`<line x1="${margin.left}" y1="${y(yMax*f)}" x2="${W-margin.right}" y2="${y(yMax*f)}" stroke="#e6ebe5" stroke-width="1"/><text x="${margin.left-11}" y="${y(yMax*f)+4}" text-anchor="end" font-size="11" fill="#a1aca3">${Math.round(yMax*f*10)/10}</text>`).join('');
    const dates=[0,Math.round(span/3),Math.round(2*span/3),span].map(d=>addDays(start,d));
    const axisLabels=dates.map(d=>`<text x="${x(d)}" y="${H-12}" font-size="10" fill="#99a59b" text-anchor="middle">${d.slice(5).replace('-','/')}</text>`).join('');
    const points=series.map(v=>`${x(v.date)},${y(v[chartMetric])}`).join(' ');
    const circles=series.map(v=>`<circle cx="${x(v.date)}" cy="${y(v[chartMetric])}" r="3.8" fill="#527f6a" stroke="white" stroke-width="1.6"><title>${v.date} · ${METRICS[chartMetric][0]} ${v[chartMetric]} ${METRICS[chartMetric][1]}</title></circle>`).join('');
    const lines=series.slice(1).map((v,i)=>{const prev=series[i];const gap=(dateFrom(v.date)-dateFrom(prev.date))/86400000>1;return `<line x1="${x(prev.date)}" y1="${y(prev[chartMetric])}" x2="${x(v.date)}" y2="${y(v[chartMetric])}" stroke="#527f6a" stroke-width="2.5" ${gap?'stroke-dasharray="4 5" opacity=".55"':''} stroke-linecap="round"/>`;}).join('');
    el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${METRICS[chartMetric][0]}，${series.length} 个记录点">${axes}${axisLabels}${lines}${circles}<text x="${W-18}" y="12" text-anchor="end" font-size="10" fill="#a1aca3">${METRICS[chartMetric][1]}</text></svg>`;
  }
  function renderDaily(){
    const requested=selectedDailyDate;
    const savedDaily=state.daily.find(x=>x.date===requested);
    const d=savedDaily||{date:requested,deepWork:null,applications:null,python:null,product:null,sleep:null,energy:null,mood:null,agency:null,connection:null,win:'',friction:'',tomorrow:''};
    const rows=[...state.daily].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,dailyHistoryLimit);
    const dailySelect=(name,label,value)=>`<div class="field"><label for="daily_${name}">${label}</label><select id="daily_${name}" name="${name}"><option value="">未记录</option>${[1,2,3,4,5].map(i=>`<option value="${i}" ${value===i?'selected':''}>${i} / 5</option>`).join('')}</select></div>`;
    return `${page('DAILY PRACTICE','每日记录 · Daily check-in','工作有量化记录，生活也有自己的指标。只记事实，不用补记假数据。')}
      <div class="two-col"><section class="card"><div class="card-head"><h3>记录一天</h3><span class="card-subtitle">可回填真实历史日期，空白表示未记录</span></div>
      <div class="notice" id="dailyRecordStatus" role="status">${savedDaily?'已加载 '+formatDate(requested)+' 的历史记录。修改后点击「更新当天记录」。':'该日期尚未保存记录。填写后点击「保存当天记录」。'}</div>
      <form id="dailyForm"><div class="form-grid"><div class="field full"><label for="dailyDate">日期 Date</label><input type="date" id="dailyDate" name="date" value="${esc(d.date)}" max="${localDate()}"></div>
      ${inputNum('深度工作 Deep Work（分钟）','deepWork',d.deepWork,'例如 90')}
      ${inputNum('岗位投递 Applications（份）','applications',d.applications,'按实际数量')}
      ${inputNum('Python / AI 学习（分钟）','python',d.python,'真实练习时长')}
      ${inputNum('个人产品（分钟）','product',d.product,'开发或测试时长')}
      ${inputNum('睡眠 Sleep（小时）','sleep',d.sleep,'例如 7.5',24,'0.25')}
      ${dailySelect('energy','精力 Energy',d.energy)}
      ${dailySelect('mood','情绪 Mood',d.mood)}
      ${dailySelect('agency','自主感 Agency',d.agency)}
      ${dailySelect('connection','连接感 Connection',d.connection)}
      ${fText('今天真正推进了什么？（Win）','win',d.win,'产出、验证或完成的动作')}
      ${fText('主要阻碍（Friction）','friction',d.friction,'系统 / 疲劳 / 逃避 / 外部依赖 / 价值不清')}
      ${fText('明天的一件最重要的事','tomorrow',d.tomorrow,'一个具体、可执行的下一步')}
      </div><div class="actions-right"><button class="button button-dark" id="dailySaveButton" type="submit">${savedDaily?'更新当天记录':'保存当天记录'}</button></div></form></section>
      ${card(`<h3>记录原则</h3><div class="stack space-top"><div class="notice"><strong>1 · 数据不是成绩。</strong><br>休息、睡眠和人际边界是长期可持续性的一部分。</div><div class="notice"><strong>2 · 不要求天天满格。</strong><br>可以记录一个较低投入的日子；真正的 0 和没记录是两件事。</div><div class="notice"><strong>3 · 关注时间序列，而不是单日波动。</strong><br>每周复盘“哪些调整有效”，避免和别人比较。</div><div class="notice"><strong>4 · 已有求职习惯不必增加。</strong><br>只记录你实际投了多少；重点职位进 Pipeline 单独跟进。</div></div>`)}
      </div>${section('历史记录 · 可查看与编辑')}${rows.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>深度工作</th><th>投递</th><th>Python</th><th>产品</th><th>自主感</th><th>操作</th></tr></thead><tbody>${rows.map(r=>`<tr><td><strong>${formatDate(r.date)}</strong></td><td>${val(r.deepWork)} min</td><td>${val(r.applications)}</td><td>${val(r.python)} min</td><td>${val(r.product)} min</td><td>${val(r.agency)}/5</td><td><button class="mini-btn" data-action="load-day" data-id="${r.date}">查看/编辑</button> <button class="mini-btn" data-action="delete-day" data-id="${r.date}">删除</button></td></tr>`).join('')}</tbody></table></div>`:`<div class="empty-state"><strong>还没有记录</strong>完成第一个每日 Check-in 后，数据就会显示在这里。</div>`}${state.daily.length>rows.length?`<div class="actions-right">${button('show-more-days',`查看更多历史记录（已显示 ${rows.length} / ${state.daily.length}）`,'button button-outline')}</div>`:''}`;
  }
  function renderGoals(){
    const goals=state.goals.filter(g=>(goalHorizon==='all'||g.horizon===goalHorizon)&&(goalPillar==='all'||g.pillar===goalPillar));
    return `${page('FROM VISION TO EVIDENCE','目标与里程碑','所有目标均可编辑、添加或删除。初始项目只是可调整的建议，并非已完成的事实。',button('new-goal','+ 新建目标','button button-dark'))}
      <div class="toolbar" style="margin-bottom:19px"><span class="mini-note">时间尺度</span>${Object.entries({all:'全部',...HORIZONS}).map(([k,v])=>`<button class="chip ${goalHorizon===k?'active':''}" data-action="filter-horizon" data-id="${k}">${esc(v)}</button>`).join('')}</div>
      <div class="toolbar" style="margin-bottom:24px"><span class="mini-note">主线</span>${Object.entries({all:{short:'全部'},...PILLARS}).map(([k,v])=>`<button class="chip ${goalPillar===k?'active':''}" data-action="filter-pillar" data-id="${k}">${esc(v.short)}</button>`).join('')}</div>
      <div class="goal-grid">${goals.map(g=>{const p=progress(g.id);const ks=getGoalGates(g.id);return `<section class="goal-card"><div class="meta">${pill(PILLARS[g.pillar]?.short||g.pillar,g.pillar)}${pill(HORIZONS[g.horizon]||g.horizon)}${pill(g.priority)}</div><h3>${esc(g.title)}</h3><p>${esc(g.description)}</p><div class="progress-head"><strong>可验证的 Gates</strong><span>${p.done} / ${p.total}</span></div><div class="progress-track"><div class="progress-fill" style="width:${p.pct}%"></div></div><ul class="gate-list">${ks.length?ks.map(k=>`<li class="${k.done?'done':''}"><div class="gate-main"><input id="gate_${k.id}" type="checkbox" data-action="toggle-gate" data-id="${k.id}" ${k.done?'checked':''} aria-label="完成 ${esc(k.title)}"><div><label for="gate_${k.id}">${esc(k.title)}</label>${k.evidence?`<div class="mini-note">证据：${esc(k.evidence)}</div>`:''}${k.completedAt?`<div class="mini-note">完成：${formatDate(k.completedAt.slice(0,10))}</div>`:''}</div></div><div class="gate-controls"><button class="mini-btn" title="编辑" data-action="edit-gate" data-id="${k.id}">✎</button><button class="mini-btn" title="删除" data-action="delete-gate" data-id="${k.id}">×</button></div></li>`).join(''):`<li><span class="mini-note">尚未添加里程碑</span></li>`}</ul><div class="goal-actions"><button class="mini-btn" data-action="new-gate" data-id="${g.id}">+ 添加 Gate</button><div class="btn-group"><button class="mini-btn" data-action="edit-goal" data-id="${g.id}">编辑目标</button><button class="mini-btn" data-action="delete-goal" data-id="${g.id}">删除</button></div></div></section>`;}).join('')}</div>${goals.length?'':`<div class="empty-state">这个筛选下还没有目标。可以切换筛选或添加新目标。</div>`}`;
  }
  function renderCareer(){
    const statuses=Object.entries(JOB_STAGES).map(([k,v])=>{const count=state.jobs.filter(j=>j.stage===k).length;return `${pill(`${v} ${count}`,(k==='offer'?'phd':k==='interview'?'builder':k==='applied'?'career':'neutral'))}`;}).join('');
    const rows=[...state.jobs].sort((a,b)=>(b.applied||'').localeCompare(a.applied||''));
    return `${page('CAREER ENGINE','美国工作 · Application pipeline','你已经在持续投递。这里专门跟踪重点岗位、面试和跟进动作，不替代每日记录。',button('new-job','+ 添加岗位','button button-dark'))}
      ${card(`<div class="card-head"><h3>招聘流程概览</h3><span class="mini-note">共 ${state.jobs.length} 条岗位记录</span></div><div class="chip-row">${statuses}</div><div class="notice space-top">建议关注：职位匹配度、工作授权要求、材料版本、联系人和下一次跟进。不要只以投递总数评价求职进展。</div>`)}
      ${section('Job tracker')}
      ${rows.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>公司 / 职位</th><th>方向</th><th>阶段</th><th>申请日期</th><th>身份 / Visa</th><th>下一步</th><th>操作</th></tr></thead><tbody>${rows.map(j=>`<tr><td><strong>${esc(j.company)}</strong><br>${esc(j.role)}${safeUrl(j.link)?`<br><a href="${esc(safeUrl(j.link))}" target="_blank" rel="noopener noreferrer">职位链接 ↗</a>`:''}</td><td>${pill(PILLARS[j.pillar]?.short||'其他',j.pillar)}</td><td><span class="status ${esc(j.stage)}">${esc(JOB_STAGES[j.stage]||j.stage)}</span></td><td>${formatDate(j.applied)}</td><td>${esc(j.visa||'待确认')}</td><td>${esc(j.nextAction||'—')}</td><td><div class="toolbar"><button data-action="edit-job" data-id="${j.id}" class="mini-btn">编辑</button><button data-action="delete-job" data-id="${j.id}" class="mini-btn">删除</button></div></td></tr>`).join('')}</tbody></table></div>`:`<div class="empty-state"><strong>还没有保存重点岗位</strong>添加投递记录后，可以按招聘阶段和跟进行动查看。每日投递数量依旧在 Daily Log 中记录。</div>`}`;
  }
  function renderReviews(){
    const reviews=[...state.reviews].sort((a,b)=>b.week.localeCompare(a.week));
    const reasons={system:'系统设计',fatigue:'疲劳/负荷',avoidance:'逃避/不确定',external:'外部依赖',value:'项目价值/方向',mixed:'多因素',none:'无明显阻碍'};
    return `${page('REFLECT & ITERATE','每周复盘 · Weekly review','六原则的第六项：把调整当实验。复盘的是系统是否有效，而不是审判自己。',button('new-review','+ 新建周复盘','button button-dark'))}
      <div class="notice" style="margin-bottom:20px"><strong>每周五或周末，回答五个问题：</strong> 本周产出了什么？哪些 Gate 真正关闭？阻碍来自哪里？是否还有足够休息与自主感？下周只改变哪一件事？</div>
      ${reviews.length?reviews.map(r=>`<section class="review-card"><div class="title-row"><div><p class="eyebrow">WEEK OF ${formatDate(r.week)}</p><h3>${esc(r.oneThing||'本周系统校准')}</h3></div><div class="toolbar">${pill(reasons[r.cause]||'未分类')}${button('edit-review','编辑','mini-btn',r.id)}${button('delete-review','删除','mini-btn',r.id)}</div></div><div class="review-grid"><div class="review-item"><label>Evidence / 本周成果</label><p>${nl(r.wins||'—')}</p></div><div class="review-item"><label>Closed gates / 关键里程碑</label><p>${nl(r.gates||'—')}</p></div><div class="review-item"><label>Friction / 阻碍</label><p>${nl(r.friction||'—')}</p></div><div class="review-item"><label>Experiment / 下周小实验</label><p>${nl(r.experiment||'—')}</p></div></div></section>`).join(''):`<div class="empty-state"><strong>还没有周复盘</strong>第一周只需要写出真实产出、最大阻碍和下一周的一项调整即可。</div>`}`;
  }
  function renderVision(){
    return `${page('DESIGN YOUR LIFE','愿景与系统 · Vision','以 Dan Koe 六原则作为工作方法，同时用“世界 × 圣杯十”衡量长期自由与幸福。',button('save-vision','保存愿景','button button-dark'))}
      <form id="visionForm"><section class="vision-block"><p class="eyebrow">NORTH STAR</p><h2>世界正位 × 圣杯十正位</h2><div class="form-grid">${fInput('愿景标题','northStar',state.settings.northStar,'text','','full')}${fText('十年总体愿景','vision',state.settings.vision,'','','full')}${fText('短期 · 6个月','sixMonth',state.settings.sixMonth,'','','full')}${fText('中期 · 2027–2030','midTerm',state.settings.midTerm,'','','full')}${fText('长期 · 2030–2036','longTerm',state.settings.longTerm,'','','full')}${fText('每周的优先级 / 边界原则','focusRule',state.settings.focusRule,'','','full')}${fInput('自选：每日投递目标（可留空）','dailyApplicationsTarget',state.settings.dailyApplicationsTarget,'number','不要为自己编造目标','full')}</div><div class="actions-right"><button type="submit" class="button button-dark">保存我的方向</button></div></section></form>
      ${section('Six principles · 六项实践原则')}
      <div class="principle-grid">${PRINCIPLES.map(p=>`<section class="principle"><div class="n">${p[0]} / 06</div><h3>${p[1]}</h3><p>${p[2]}</p></section>`).join('')}</div>
      ${section('短 · 中 · 长期目标')}
      <div class="vision-horizon">${Object.entries(HORIZONS).map(([key,label])=>card(`<p class="eyebrow">${label}</p><h3>${key==='6m'?'交付与过渡':key==='3y'?'建立专业资产':'自由与幸福'}</h3><div class="card-subtitle">${esc(key==='6m'?state.settings.sixMonth:key==='3y'?state.settings.midTerm:state.settings.longTerm)}</div><div class="space-top">${button('go-horizon','查看阶段目标 →','subtle-link',key)}</div>`)).join('')}</div>`;
  }
  function notionMapForm(kind) {
    const draft=notionDrafts[kind];
    if(!draft)return '';
    const labels={title:'名称 Title',status:'状态 Status',project:'所属项目 Relation',due:'截止时间 Due date',priority:'优先级 Priority',url:'Notion 页面链接 URL',id:'记录 ID（可选）'};
    const opts=draft.table.headers.map((h,i)=>`<option value="${i}">${esc(h)}</option>`).join('');
    const selector=(field)=>`<div class="field"><label>${labels[field]}</label><select data-notion-mapping="${kind}" data-field="${field}"><option value="-1">不使用此列</option>${draft.table.headers.map((h,i)=>`<option value="${i}" ${draft.mapping[field]===i?'selected':''}>${esc(h)}</option>`).join('')}</select></div>`;
    const sample=draft.table.rows.slice(0,3).map(row=>`<tr>${row.slice(0,5).map(c=>`<td>${esc(c.slice(0,110))}</td>`).join('')}</tr>`).join('');
    return `<div class="notion-mapping"><div class="notice"><strong>准备导入 ${esc(draft.name)}</strong> · ${draft.table.rows.length} 行。请核对下面的字段映射，不会修改 Notion 原数据库。</div><div class="form-grid space-top">${Notion.FIELDS[kind].map(selector).join('')}</div>
      <div class="table-wrap notion-preview"><table class="data-table"><thead><tr>${draft.table.headers.slice(0,5).map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${sample}</tbody></table></div>
      <div class="actions-right">${button(`notion-cancel-${kind}`,'取消预览','button button-ghost')}${button(`notion-commit-${kind}`,'确认导入到 Northstar','button button-dark')}</div></div>`;
  }
  function notionGraph() {
    const ss=state.notion.snapshots.filter(x=>Number.isFinite(x.percent)).sort((a,b)=>a.at.localeCompare(b.at));
    if(!ss.length)return `<div class="empty-state">导入带有状态列的 Tasks CSV 后，才会出现真实观察数据。</div>`;
    const daily=new Map(ss.map(v=>[v.at.slice(0,10),v]));
    const points=[...daily.values()].sort((a,b)=>a.at.localeCompare(b.at));
    if(points.length===1)return `<div class="notice">${esc(points[0].at.slice(0,10))}：已识别状态的任务完成率 ${points[0].percent}%。只有一个日期的记录，暂时不绘制趋势线。</div>`;
    const min=Date.parse(points[0].at),max=Date.parse(points[points.length-1].at),span=Math.max(1,max-min);
    const x=v=>54+(Date.parse(v.at)-min)/span*608;
    const y=v=>163-v.percent/100*130;
    const pts=points.map(v=>`${x(v).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 720 195" role="img" aria-label="Notion Tasks 导入时的真实完成率时间序列"><line x1="54" y1="33" x2="662" y2="33" stroke="#e7ece7"/><line x1="54" y1="98" x2="662" y2="98" stroke="#e7ece7"/><line x1="54" y1="163" x2="662" y2="163" stroke="#e7ece7"/><text x="44" y="37" text-anchor="end" font-size="11" fill="#98a99d">100%</text><text x="44" y="102" text-anchor="end" font-size="11" fill="#98a99d">50%</text><text x="44" y="167" text-anchor="end" font-size="11" fill="#98a99d">0%</text><polyline points="${pts}" fill="none" stroke="#477b68" stroke-width="2.8"/>${points.map(v=>`<circle cx="${x(v)}" cy="${y(v)}" r="4.5" fill="#477b68"><title>${esc(v.at.slice(0,10))}: ${v.percent}% (${v.done}/${v.classified})</title></circle>`).join('')}<text x="54" y="188" font-size="10" fill="#93a297">${points[0].at.slice(0,10)}</text><text x="662" y="188" font-size="10" text-anchor="end" fill="#93a297">${points[points.length-1].at.slice(0,10)}</text></svg>`;
  }
  function renderNotion(){
    const n=state.notion,aggregate=Notion.aggregate(n.tasks);
    const items=n.tasks.slice(0,notionTaskLimit);
    const source=k=>n.sources[k]?`上次导入 ${esc(n.sources[k].at.slice(0,16).replace('T',' '))} · ${esc(n.sources[k].filename)}`:'尚未导入';
    const projectRows=n.projects.map(p=>{
      const matching=n.tasks.filter(t=>Notion.matchProject(t,n.projects)?.id===p.id);
      const a=Notion.aggregate(matching);const progress=a.percent===null?'—':a.percent+'%';
      return `<tr><td><strong>${esc(p.title)}</strong>${p.url?`<br><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">在 Notion 打开 ↗</a>`:''}</td><td>${esc(p.status||'—')}</td><td>${a.done} / ${a.classified}${a.unknown?` <span class="mini-note">(${a.unknown} 状态未识别)</span>`:''}</td><td><strong>${progress}</strong></td><td>${esc(p.due||'—')}</td></tr>`;
    }).join('');
    const taskRows=items.map(t=>{
      const linked=Notion.matchProject(t,n.projects);const text=linked?linked.title:t.project||'未关联';
      return `<tr><td><strong>${esc(t.title)}</strong>${t.url?`<br><a href="${esc(t.url)}" target="_blank" rel="noopener noreferrer">在 Notion 打开 ↗</a>`:''}</td><td>${esc(text)}</td><td>${esc(t.status||'未知')}</td><td>${esc(t.due||'—')}</td><td>${esc(t.priority||'—')}</td></tr>`;
    }).join('');
    return `${page('NOTION BRIDGE · V1.2','Notion 项目与任务','使用已有 Notion 数据库的 CSV 导出，不重建 Notion、不改变任务状态。当前是本地手动同步；不是自动实时同步。')}
      <div class="notice warning"><strong>只读 · 本地导入：</strong>Notion 内容不会从 Northstar 上传到 GitHub，也不会写回 Notion。请先到「数据与设置」导出 Northstar JSON 备份；未来接入 Notion API 时不要在浏览器或公开仓库放入密钥。</div>
      <div class="stat-grid space-top">${metricHtml('Notion Projects',n.projects.length,'来自导入的 Projects CSV','◈')}${metricHtml('Notion Tasks',aggregate.total,'不含已取消任务','▤')}${metricHtml('已完成',aggregate.done,'状态已识别的完成任务','✓')}${metricHtml('识别状态任务完成率',aggregate.percent===null?'—':aggregate.percent+'%',aggregate.unknown?`${aggregate.unknown} 项状态未知，不计入百分比`:'根据已识别状态计算','↗')}</div>
      ${section('连接已有 Notion 数据库 · CSV 导入')}
      <div class="two-col">
        ${card(`<h3>① Projects 数据库</h3><p class="card-subtitle">在 Notion 打开现有 Projects 数据库 → ••• → Export → Markdown & CSV → 解压后选择 Projects CSV。</p><div class="field space-top"><label for="notionFile_projects">Projects CSV</label><input id="notionFile_projects" type="file" accept=".csv,text/csv"></div><div class="mini-note space-top">${source('projects')}</div>${notionMapForm('projects')}`)}
        ${card(`<h3>② Tasks 数据库</h3><p class="card-subtitle">从现有 Tasks 数据库导出 CSV，至少包含任务名和状态。可以选择项目关联、截止日期等列。</p><div class="field space-top"><label for="notionFile_tasks">Tasks CSV</label><input id="notionFile_tasks" type="file" accept=".csv,text/csv"></div><div class="mini-note space-top">${source('tasks')}</div>${notionMapForm('tasks')}`)}
      </div>
      ${section('Progress over time · 导入快照')}
      ${card(`<h3>已识别任务状态的完成率</h3><p class="card-subtitle">仅显示你真实导入 Tasks CSV 的日期。没有导入的日子不会生成记录。状态未识别的任务不纳入分母。</p><div class="notion-chart">${notionGraph()}</div>`)}
      ${section('Projects · 现有项目')}
      ${n.projects.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>项目</th><th>状态</th><th>任务完成数</th><th>完成率</th><th>截止时间</th></tr></thead><tbody>${projectRows}</tbody></table></div>`:`<div class="empty-state"><strong>暂无已导入 Projects</strong>选择 Projects CSV，确认列名映射，再导入。</div>`}
      ${section('Tasks · 现有任务')}
      ${n.tasks.length?`<div class="table-wrap"><table class="data-table"><thead><tr><th>任务</th><th>所属项目</th><th>状态</th><th>截止时间</th><th>优先级</th></tr></thead><tbody>${taskRows}</tbody></table></div>${notionTaskLimit<n.tasks.length?`<div class="actions-right">${button('notion-more','显示更多任务','button button-outline')}</div>`:''}`:`<div class="empty-state"><strong>暂无已导入 Tasks</strong>选择 Tasks CSV，确认列名映射，再导入。</div>`}
      <div class="notice space-top">如果 Tasks 的 Project 关联列在 Notion CSV 中导出为页面链接，本应用会尝试根据项目链接匹配；如果没有匹配成功，将保留原始关联文本，不会猜测归属。<br>如需真正自动同步，下一阶段需要已授权的 Notion API 服务端连接。</div>`;
  }
  async function readNotionCSV(kind,file){
    if(!file)return;
    if(file.size>3*1024*1024){notify('CSV 超过 3 MB；请缩小导出范围');return;}
    try{
      const table=Notion.parseCSV(await file.text());
      notionDrafts[kind]={table,name:file.name,mapping:Notion.guessMapping(table.headers,kind)};
      if(view==='notion')render();
      notify(`${kind==='projects'?'Projects':'Tasks'} CSV 已读取，请检查字段映射`);
    }catch(e){notionDrafts[kind]=null;notify(`CSV 无法读取：${e.message}`);}
  }
  function commitNotion(kind){
    const draft=notionDrafts[kind];if(!draft)return;
    let rows;
    try{rows=Notion.normalize(kind,draft.table,draft.mapping,draft.name);}
    catch(e){notify(e.message);return;}
    if(!rows.length){notify('没有可导入的非空名称记录');return;}
    if(state.notion[kind].length && !confirm(`将更新 Northstar 中的 ${kind==='projects'?'Projects':'Tasks'} 快照（${state.notion[kind].length} 条 → ${rows.length} 条）。Notion 原数据库和 Northstar 的其他数据不会改变。你已备份 Northstar JSON 吗？`))return;
    const previous=state.notion,previousEvents=state.events.slice();
    const now=new Date().toISOString();
    const next={...previous,[kind]:rows,sources:{...previous.sources,[kind]:{filename:draft.name,at:now,rows:rows.length}},snapshots:previous.snapshots.slice()};
    if(kind==='tasks'){
      const a=Notion.aggregate(rows);
      next.snapshots.push({at:now,done:a.done,classified:a.classified,unknown:a.unknown,total:a.total,percent:a.percent});
    }
    state.notion=next;
    recordEvent('notion',`导入 Notion ${kind}：${rows.length} 条`);
    if(!save()){
      state.notion=previous;state.events=previousEvents;
      notify('浏览器存储不足，未应用此导入。请导出 JSON 备份或缩小 CSV。');return;
    }
    notionDrafts[kind]=null;notionTaskLimit=50;render();
    notify(`成功导入 ${rows.length} 条 Notion ${kind}；未修改 Notion 原数据库`);
  }
  function renderData(){return `${page('CONTROL YOUR INFORMATION','数据与设置','默认保存在当前浏览器本地，包括可选的 Notion CSV 快照。可以导出 JSON 备份或 CSV。')}
      <div class="data-actions">${card(`<h3>导出完整数据 · JSON</h3><p class="card-subtitle">包含目标、里程碑、每日记录、求职 Pipeline、周复盘、愿景、事件和导入的 Notion 快照。建议每周备份一次。</p><div class="space-top">${button('export-json','↓ 下载 JSON','button button-dark')}</div>`)}
      ${card(`<h3>导出每日数据 · CSV</h3><p class="card-subtitle">适合用 Excel、Python 或其他分析软件绘制更长的时间序列图。包含实际输入的日期与指标。</p><div class="space-top">${button('export-csv','↓ 下载 CSV','button button-outline')}</div>`)}
      ${card(`<h3>恢复备份 · Import</h3><p class="card-subtitle">从本应用导出的 JSON 文件恢复。导入将覆盖当前数据；请先导出现有数据。</p><div class="space-top"><label class="button button-outline upload-label">↑ 选择 JSON 文件<input id="importFile" type="file" accept="application/json,.json" hidden></label></div>`)}
      ${card(`<h3>本地数据与隐私</h3><p class="card-subtitle">当前记录保存在浏览器 localStorage。不同浏览器、不同设备或清除浏览器数据后，记录不会自动同步。</p><div class="space-top">${button('reset-data','重置为初始模板','button button-danger')}</div>`)}
      </div><div class="notice warning space-top"><strong>重要：</strong>不提供账户同步，也不是法律、医疗或移民系统。不要在这里保存护照号码、SEVIS 号码、证件影像、完整移民材料或其他敏感文件。只记录相应任务已确认/待办即可。</div>
      <div class="section-title"><h2>当前数据概况</h2></div><div class="stat-grid">${metricHtml('目标',state.goals.length,'可编辑的目标','◇')}${metricHtml('里程碑',state.gates.length,'含已完成和未完成','✓')}${metricHtml('每日记录',state.daily.length,'日期条目','◷')}${metricHtml('每周复盘',state.reviews.length,'真实复盘','◎')}</div>`;}
  function go(v){view=v;$('#sidebar').classList.remove('open');render();$('#main').focus({preventScroll:true});window.scrollTo(0,0);}
  function dialogFields(type,obj={},goalId=''){
    if(type==='goal')return fInput('目标名称','title',obj.title,'text','要达到什么？','full')+fText('具体说明','description',obj.description,'如何判断它有价值？')+fSelect('时间尺度','horizon',obj.horizon||'6m',HORIZONS)+fSelect('所属主线','pillar',obj.pillar||'phd',Object.fromEntries(Object.entries(PILLARS).map(([k,v])=>[k,v.short])))+fSelect('优先级','priority',obj.priority||'P1',{P0:'P0 · 关键',P1:'P1 · 重要',P2:'P2 · 可后置'})+fInput('建议完成日期（可留空）','due',obj.due,'date');
    if(type==='gate')return fSelect('所属目标','goalId',obj.goalId||goalId,Object.fromEntries(state.goals.map(g=>[g.id,g.title])),'full')+fInput('可以明确确认的里程碑','title',obj.title,'text','例如：模型误差检查完成','full')+fInput('日期（选填）','due',obj.due,'date')+fText('完成证据 / 链接 / 版本（选填）','evidence',obj.evidence,'例如：commit hash、文件名或日期');
    if(type==='job')return fInput('公司 / 机构','company',obj.company,'text','Company','full')+fInput('岗位名','role',obj.role,'text','Position','full')+fSelect('主要职业方向','pillar',obj.pillar||'career',{career:'水资源 / 能源 / 咨询',builder:'AI / Data / Software',phd:'研究型 / Research',life:'其他'})+fSelect('招聘阶段','stage',obj.stage||'saved',JOB_STAGES)+fInput('申请日期（可留空）','applied',obj.applied,'date')+fInput('职位链接（可留空）','link',obj.link,'url','https://...')+fInput('工作签证 / 资格（可留空）','visa',obj.visa,'text','待确认')+fText('下一步行动','nextAction',obj.nextAction,'例如：联系招聘人员、准备面试')+fText('备注 / 简历版本','notes',obj.notes,'申请材料、岗位要求等');
    if(type==='review')return fInput('周开始日期（建议周一）','week',obj.week||weekStart(),'date','','full')+fInput('下周最重要的一件事','oneThing',obj.oneThing,'text','One thing','full')+fText('本周可验证的成果','wins',obj.wins,'论文、模型、求职、技能和生活')+fText('真正关闭的 Gates','gates',obj.gates,'可附链接或文件名')+fText('主要阻碍','friction',obj.friction,'描述事实而不是自责')+fSelect('主要原因','cause',obj.cause||'mixed',{system:'系统设计',fatigue:'疲劳/负荷',avoidance:'逃避/不确定',external:'外部依赖',value:'项目价值/方向',mixed:'多因素',none:'无明显阻碍'})+fText('下周一个实验 / 调整','experiment',obj.experiment,'小而可验证的改变');
    return '';
  }
  function showDialog(type,id='',goalId=''){
    const target={goal:state.goals,gate:state.gates,job:state.jobs,review:state.reviews}[type];if(!target)return;
    if(type==='gate'&&!state.goals.length){notify('请先添加一个目标');return;}
    const obj=id?find(target,id):{};if(id&&!obj)return;
    const titles={goal:'目标',gate:'Gate 里程碑',job:'岗位',review:'周复盘'};
    $('#editorTitle').textContent=(id?'编辑':'新增')+titles[type];
    $('#editorFields').innerHTML=dialogFields(type,obj,goalId);
    const form=$('#editorForm');form.dataset.type=type;form.dataset.id=id;$('#editorDialog').showModal();
  }
  function handleEditorSubmit(ev){ev.preventDefault();const form=ev.currentTarget;const type=form.dataset.type,id=form.dataset.id;const f=new FormData(form);let obj={};for(const [k,v] of f.entries())obj[k]=String(v).trim();
    if(!obj.title&&['goal','gate'].includes(type)){notify('需要填写名称');return;}
    if(type==='job'&&(!obj.company||!obj.role)){notify('请填写公司和职位');return;}
    const arr={goal:state.goals,gate:state.gates,job:state.jobs,review:state.reviews}[type];
    if(!arr)return;
    if(id){const index=arr.findIndex(x=>x.id===id);if(index<0)return;arr[index]={...arr[index],...obj};}
    else {arr.push({id:uid(),...obj,...(type==='gate'?{done:false,completedAt:null}:{}),...(type==='goal'?{created:localDate()}:{} )});recordEvent(type,`新增${({goal:'目标',gate:'Gate',job:'岗位',review:'周复盘'})[type]}：${obj.title||obj.role||obj.oneThing||''}`);}
    if(type==='job'&&obj.stage==='offer')recordEvent('career',`取得 Offer：${obj.company} · ${obj.role}`);
    save();$('#editorDialog').close();render();notify('已保存');
  }
  function download(filename,body,mime){const blob=new Blob([body],{type:mime});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
  function csvCell(x){const s=String(x??'');return /[,"\r\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s;}
  function exportCsv(){const cols=['date','deepWork','applications','python','product','sleep','energy','mood','agency','connection','win','friction','tomorrow'];const data=[cols.join(','),...([...state.daily].sort((a,b)=>a.date.localeCompare(b.date)).map(r=>cols.map(c=>csvCell(r[c])).join(',')))].join('\r\n');download(`northstar-daily-${localDate()}.csv`,'\ufeff'+data,'text/csv;charset=utf-8');}
  function handleAction(action,id){
    if(action==='notion-more'){notionTaskLimit+=50;render();return;}
    if(action==='notion-commit-projects'){commitNotion('projects');return;}
    if(action==='notion-commit-tasks'){commitNotion('tasks');return;}
    if(action==='notion-cancel-projects'){notionDrafts.projects=null;render();return;}
    if(action==='notion-cancel-tasks'){notionDrafts.tasks=null;render();return;}
    if(action==='go-daily'){selectedDailyDate=localDate();go('daily');return;}
    if(action==='go-goals'){go('goals');return;}
    if(action==='go-review'){go('reviews');return;}
    if(action==='go-vision'){go('vision');return;}
    if(action==='go-horizon'){goalHorizon=id;go('goals');return;}
    if(action==='filter-horizon'){goalHorizon=id;render();return;}
    if(action==='filter-pillar'){goalPillar=id;render();return;}
    if(action==='new-goal'){showDialog('goal');return;}
    if(action==='edit-goal'){showDialog('goal',id);return;}
    if(action==='new-gate'){showDialog('gate','',id);return;}
    if(action==='edit-gate'){showDialog('gate',id);return;}
    if(action==='new-job'){showDialog('job');return;}
    if(action==='edit-job'){showDialog('job',id);return;}
    if(action==='new-review'){showDialog('review');return;}
    if(action==='edit-review'){showDialog('review',id);return;}
    if(action==='load-day'){selectedDailyDate=id;go('daily');$('#dailyDate')?.focus({preventScroll:true});return;}
    if(action==='show-more-days'){dailyHistoryLimit+=12;render();return;}
    if(action==='export-json'){download(`northstar-backup-${localDate()}.json`,JSON.stringify(state,null,2),'application/json;charset=utf-8');notify('JSON 备份已下载');return;}
    if(action==='export-csv'){exportCsv();notify('CSV 已下载');return;}
    if(action==='delete-day'){if(!confirm(`确定删除 ${id} 的 Daily Log？`))return;state.daily=state.daily.filter(x=>x.date!==id);save();render();notify('记录已删除');return;}
    if(action==='delete-gate'){if(!confirm('确定删除这个 Gate？'))return;state.gates=state.gates.filter(x=>x.id!==id);save();render();notify('Gate 已删除');return;}
    if(action==='delete-goal'){if(!confirm('删除目标也会删除其全部 Gates。确定继续？'))return;state.goals=state.goals.filter(x=>x.id!==id);state.gates=state.gates.filter(x=>x.goalId!==id);save();render();notify('目标已删除');return;}
    if(action==='delete-job'){if(!confirm('确定删除这个岗位记录？'))return;state.jobs=state.jobs.filter(x=>x.id!==id);save();render();notify('已删除');return;}
    if(action==='delete-review'){if(!confirm('确定删除这次周复盘？'))return;state.reviews=state.reviews.filter(x=>x.id!==id);save();render();notify('已删除');return;}
    if(action==='reset-data'){if(!confirm('这会清除所有当前记录，恢复初始模板。建议先导出 JSON。确认重置？'))return;if(!confirm('最后确认：重置以后，未备份的数据将无法恢复。'))return;state=initialState();save();go('overview');notify('已恢复初始模板');return;}
  }
  function loadDateIntoForm(day){
    selectedDailyDate=day;
    const saved=state.daily.find(x=>x.date===day);
    const d=saved||{date:day};
    const form=$('#dailyForm');if(!form)return;
    for(const key of ['deepWork','applications','python','product','sleep','energy','mood','agency','connection','win','friction','tomorrow']){
      const input=form.elements.namedItem(key);if(input)input.value=d[key]??'';
    }
    $('#dailyDate').value=day;
    $('#dailyRecordStatus').textContent=saved?`已加载 ${formatDate(day)} 的历史记录。修改后点击「更新当天记录」。`:'该日期尚未保存记录。填写后点击「保存当天记录」。';
    $('#dailySaveButton').textContent=saved?'更新当天记录':'保存当天记录';
  }
  function dailySubmit(ev){ev.preventDefault();const f=new FormData(ev.target);const date=String(f.get('date')||'');if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date>localDate()){notify('请选择今天或过去的真实日期');return;}
    const props=['deepWork','applications','python','product','sleep','energy','mood','agency','connection'];const x={date};for(const k of props){const v=numberOrNull(f.get(k));if(v!==null&&(!Number.isFinite(v)||v<0||(['mood','energy','agency','connection'].includes(k)&& (v<1||v>5)))){notify('请检查输入数值范围');return;}x[k]=v;}
    for(const k of ['win','friction','tomorrow'])x[k]=String(f.get(k)||'').trim();const old=state.daily.findIndex(q=>q.date===date);if(old<0)state.daily.push(x);else state.daily[old]=x;selectedDailyDate=date;save();render();notify(storageEnabled?`${old<0?'已保存':'已更新'} ${date} 的记录`:'保存到浏览器失败，请检查存储设置并导出备份');
  }
  function saveVision(ev){ev.preventDefault();const f=new FormData(ev.target);for(const k of ['northStar','vision','sixMonth','midTerm','longTerm','focusRule','dailyApplicationsTarget'])state.settings[k]=String(f.get(k)||'').trim();save();render();notify('愿景已保存');}
  function toggleGate(id,checked){const g=find(state.gates,id);if(!g)return;g.done=checked;g.completedAt=checked?new Date().toISOString():null;if(checked)recordEvent('gate',`完成里程碑：${g.title}`,g.goalId);save();render();notify(checked?'Gate 已完成':'Gate 已恢复为待办');}
  document.addEventListener('click',ev=>{
    const nav=ev.target.closest('[data-view]');if(nav){if(nav.dataset.view==='daily')selectedDailyDate=localDate();go(nav.dataset.view);return;}
    const action=ev.target.closest('[data-action]');if(action){if(action.dataset.action==='toggle-gate')return;handleAction(action.dataset.action,action.dataset.id||'');}
  });
  document.addEventListener('change',ev=>{
    const el=ev.target;
    if(el.matches('[data-action="toggle-gate"]')){toggleGate(el.dataset.id,el.checked);return;}
    if(el.id==='chartMetric'){chartMetric=el.value;drawChart();return;}
    if(el.id==='chartRange'){chartRange=Number(el.value);drawChart();return;}
    if(el.id==='dailyDate'){const d=el.value;if(!d)return;loadDateIntoForm(d);return;}
    if(el.id==='notionFile_projects'){readNotionCSV('projects',el.files?.[0]);return;}
    if(el.id==='notionFile_tasks'){readNotionCSV('tasks',el.files?.[0]);return;}
    if(el.matches('[data-notion-mapping]')){
      const kind=el.dataset.notionMapping,field=el.dataset.field;
      if(notionDrafts[kind]&&Notion.FIELDS[kind].includes(field))notionDrafts[kind].mapping[field]=Number(el.value);
      return;
    }
    if(el.id==='importFile'){
      const file=el.files?.[0];if(!file)return;
      file.text().then(raw=>{const x=validated(JSON.parse(raw));if(!confirm('导入会覆盖当前数据。是否已备份并确认继续？'))return;state=x;save();go('overview');notify('已从备份恢复');}).catch(()=>notify('导入失败：请确认是 Northstar v1 JSON 备份'));
    }
  });
  document.addEventListener('submit',ev=>{if(ev.target.id==='dailyForm')dailySubmit(ev);if(ev.target.id==='visionForm')saveVision(ev);});
  $('#editorForm').addEventListener('submit',handleEditorSubmit);
  $('#dialogClose').addEventListener('click',()=>$('#editorDialog').close());
  $('#dialogCancel').addEventListener('click',()=>$('#editorDialog').close());
  $('#quickLog').addEventListener('click',()=>{selectedDailyDate=localDate();go('daily');});
  $('#menuToggle').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
  render();
  if(!storageEnabled)notify('当前浏览器可能不支持本地持久保存，请及时导出 JSON。');
})();