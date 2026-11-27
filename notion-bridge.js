/* Northstar Notion Bridge v1.2 — local, read-only Notion CSV import utilities.
   No API credentials, network requests or writes to Notion. */
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.NorthstarNotionBridge = api;
})(typeof window !== 'undefined' ? window : null, function() {
  'use strict';
  const FIELDS = {
    projects: ['title', 'status', 'due', 'url', 'id'],
    tasks: ['title', 'status', 'project', 'due', 'priority', 'url', 'id']
  };
  const ALIASES = {
    title: ['name', 'title', 'project name', 'task name', 'task', 'project', '项目名称', '任务名称', '名称', '标题', '项目', '任务'],
    status: ['status', 'progress', 'state', '状态', '进度', 'task status', 'project status', '完成状态'],
    project: ['project', 'projects', 'related project', 'parent project', '项目', '所属项目', '关联项目', '项目关联'],
    due: ['due', 'due date', 'deadline', 'target date', 'date', '截止日期', '截止时间', '完成日期', '到期日', '计划日期'],
    url: ['url', 'link', 'notion url', 'page url', '页面链接', '链接', '网址'],
    id: ['id', 'page id', 'notion id', 'unique id', '唯一id', '页面id'],
    priority: ['priority', '重要程度', '优先级', '紧急程度']
  };
  function parseCSV(input) {
    if (typeof input !== 'string') throw Error('CSV 必须是文本');
    const text = input.replace(/^\uFEFF/, '');
    const rows = []; let row = []; let cell = ''; let quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') quoted = false;
        else cell += c;
      } else if (c === '"' && cell === '') quoted = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); cell = '';
        if (row.some(v => v.trim() !== '')) rows.push(row);
        row = [];
      } else cell += c;
    }
    if (quoted) throw Error('CSV 引号未正确闭合');
    if (row.length || cell) { row.push(cell); if (row.some(v => v.trim() !== '')) rows.push(row); }
    if (rows.length < 2) throw Error('CSV 必须至少包含列名和一行数据');
    const headers = rows.shift().map((v, i) => v.trim() || `未命名列 ${i + 1}`);
    if (headers.length > 120) throw Error('CSV 列数过多，请检查文件');
    if (rows.length > 10000) throw Error('CSV 超过 10,000 行，请缩小导出范围');
    return {headers, rows: rows.map(row => headers.map((_, i) => (row[i] || '').trim()))};
  }
  function canon(s) {return String(s || '').trim().toLowerCase().replace(/[\s_\-()（）]+/g, '');}
  function guessMapping(headers, kind) {
    if (!FIELDS[kind]) throw Error('无效数据类型');
    const selected = new Set(); const result = {};
    FIELDS[kind].forEach(field => {
      const alias = ALIASES[field].map(canon).filter(a => !(field === 'title' && kind === 'tasks' && a === 'project'));
      let idx = headers.findIndex((h, i) => !selected.has(i) && alias.includes(canon(h)));
      if (idx < 0) idx = headers.findIndex((h, i) => !selected.has(i) && alias.some(a => canon(h).startsWith(a) && a.length >= 4));
      if (idx < 0 && field === 'title') idx = 0;
      result[field] = idx >= 0 ? idx : -1;
      if (idx >= 0) selected.add(idx);
    });
    return result;
  }
  const status = value => {
    const s = canon(value);
    if (!s) return 'unknown';
    if (['done', 'completed', 'complete', 'finished', 'achieved', 'closed', '已完成', '完成', '完毕', '结束', '✅', '✔️', 'true', 'yes', '100%'].includes(s)) return 'done';
    if (['inprogress', 'doing', 'active', 'started', 'ongoing', 'review', 'inreview', '进行中', '处理中', '审核中', '执行中', '正在做'].includes(s)) return 'in-progress';
    if (['todo', 'notstarted', 'to-do', 'backlog', 'planned', 'pending', 'open', 'false', 'no', '未开始', '待开始', '待办', '计划中', '待处理', '准备中'].includes(s)) return 'not-started';
    if (['canceled', 'cancelled', 'archived', '取消', '已取消', '归档'].includes(s)) return 'canceled';
    return 'unknown';
  };
  function pageId(url) {
    const s = String(url || '');
    const m = s.match(/(?:^|[-/])([0-9a-f]{32})(?:[/?#]|$)/i) || s.match(/\b([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{27})\b/i);
    return m ? m[1].replace(/-/g, '').toLowerCase() : '';
  }
  function normalize(kind, table, mapping, sourceName) {
    if (!FIELDS[kind]) throw Error('不支持的数据类型');
    if (!Number.isInteger(mapping.title) || mapping.title < 0 || mapping.title >= table.headers.length) throw Error('请先选择名称列');
    const get = (row, name) => Number.isInteger(mapping[name]) && mapping[name] >= 0 && mapping[name] < table.headers.length ? row[mapping[name]] || '' : '';
    const stamp = sourceName || '';
    return table.rows.map((row, i) => {
      const title = get(row, 'title').trim();
      if (!title) return null;
      const link = get(row, 'url');
      const safeLink = /^https:\/\/(?:www\.)?notion\.(?:so|site)(?:\/|$)/i.test(link) || /^https:\/\/[^/]+\.notion\.site\//i.test(link) ? link : '';
      const explicitId = get(row, 'id').trim();
      const id = explicitId || pageId(safeLink) || `csv:${kind}:${i + 1}`;
      const rawStatus = get(row, 'status');
      return {
        id, title, status: rawStatus, category: status(rawStatus), due: get(row, 'due'),
        url: safeLink, priority: get(row, 'priority'), project: kind === 'tasks' ? get(row, 'project') : '',
        sourceName: stamp
      };
    }).filter(Boolean);
  }
  function aggregate(tasks) {
    const active = tasks.filter(t => t.category !== 'canceled');
    const classified = active.filter(t => t.category !== 'unknown');
    const done = classified.filter(t => t.category === 'done').length;
    return {total: active.length, classified: classified.length, done, unknown: active.length - classified.length,
      percent: classified.length ? Math.round(done / classified.length * 100) : null};
  }
  function matchProject(task, projects) {
    const raw = String(task.project || '').trim(); if (!raw) return null;
    const pid = pageId(raw);
    if (pid) { const p = projects.find(p => pageId(p.url) === pid || p.id.replace(/-/g, '').toLowerCase() === pid); if (p) return p; }
    const p = projects.find(p => canon(p.title) === canon(raw));
    return p || null;
  }
  return {FIELDS, parseCSV, guessMapping, normalize, aggregate, matchProject, status, pageId};
});