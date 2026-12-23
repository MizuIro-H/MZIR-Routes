// MZIR-ClashParty-v1 | 2026-12-23 | Clash Party + Mihomo Fallback
// 作为唯一的本地 JS 覆写启用。关闭内置 Smart Core Override，普通和 Smart 内核均可。
// 规则为导出时的快照。自动仅限日本候选池，MZIR-Select 可手选全部订阅节点。
function main(config) {
  const paid = /^(🇯🇵\s*)?日本S(0[1-47-9]|1[01])\s*\|\s*IEPL\s*$/;
  const free = /^(🇯🇵\s*)?免费-日本[1-7]-Ver\.\d+\s*$/;
  const old = config['proxy-groups'] || [];
  const nodes = (config.proxies || []).map(p => p.name).filter(Boolean);
  const providers = Object.keys(config['proxy-providers'] || {});
  if (!nodes.length && !providers.length) throw Error('MZIR-ClashParty-v1 缺少节点来源');
  const number = n => Number(n.match(/日本S?(\d+)/)[1]);
  const ordered = re => nodes.filter(n=>re.test(n)).sort((a,b)=>number(a)-number(b));
  const pool = ordered(paid).concat(ordered(free));
  const autoName = 'MZIR-Auto';
  const auto = pool.length ? {
    name:autoName, type:'fallback', proxies:pool,
    url:'https://www.gstatic.com/generate_204', interval:300, timeout:5000, lazy:true, 'max-failed-times':2
  } : {name:autoName,type:'select',proxies:['REJECT']};
  if (!pool.length) console.log('MZIR: 日本候选为空，请在 MZIR-Select 手选节点。');
  const selector = {name:'MZIR-Select', type:'select', proxies:[autoName].concat(nodes)};
  if (providers.length) selector.use = providers;
  const policies = __POLICIES__;
  const groups = [selector];
  for (const name of Object.keys(policies)) {
    groups.push({name, type:'select', proxies:policies[name]});
  }
  groups.push(auto);
  const reserved = groups.map(g=>g.name);
  if (nodes.concat(old.map(g=>g.name)).some(n=>reserved.includes(n)))
    throw Error('MZIR-ClashParty-v1 名称冲突，请停用重复覆写');
  // 保留 Smart、链式节点、提供器及 DNS 等仍引用的旧组，避免悬空引用。
  const keep = new Set([auto.name]);
  const remaining = Object.assign({}, config);
  for (const key of ['rules','proxy-groups','sub-rules']) delete remaining[key];
  const refs = JSON.stringify(remaining);
  function retain(name) {
    const g = old.find(x=>x.name===name);
    if (!g || keep.has(name)) return;
    keep.add(name);
    groups.push(Object.assign({},g,{hidden:true}));
    for (const n of g.proxies || []) retain(n);
  }
  for (const n of auto.proxies || []) retain(n);
  for (const g of old) {
    if (refs.includes(JSON.stringify(g.name)) || refs.includes('#'+g.name)) retain(g.name);
  }
  config['proxy-groups'] = groups;
  delete config['sub-rules'];
  config.rules = __RULES__;
  config.rules.unshift('AND,((PROCESS-NAME,apl_ref.exe),(DOMAIN-SUFFIX,ppy.sh)),MZIR-Select');
  return applyWindowsUU(config);
}

function applyWindowsUU(config) {
  if (!config || !Array.isArray(config.rules)) return config
  const root = 'C:\\Program Files (x86)\\Netease\\UU\\'
  const hosts = ['uu.fp.ps.netease.com', 'uuo.fp.ps.netease.com',
                 'uu.gdl.netease.com', 'uu.res.netease.com']
  const direct = [
    'PROCESS-PATH-WILDCARD,' + root + '*\\wintun\\uuwintun.exe,DIRECT',
    'PROCESS-PATH-WILDCARD,' + root + '*\\uu_cloudsyn.exe,DIRECT',
    'PROCESS-PATH-WILDCARD,' + root + '*\\uu_download.exe,DIRECT',
    'PROCESS-PATH-WILDCARD,' + root + '*\\uu_ball.exe,DIRECT',
    ...hosts.map(host => 'DOMAIN,' + host + ',DIRECT'),
    'PROCESS-PATH,' + root + 'uu_agent.exe,DIRECT',
    'PROCESS-PATH,' + root + 'uu_launcher.exe,DIRECT',
    'PROCESS-PATH-WILDCARD,' + root + '*\\uu.exe,DIRECT',
    'PROCESS-PATH-WILDCARD,' + root + '*\\x64\\uu_neths_helper.exe,DIRECT',
    'DOMAIN-SUFFIX,uu.163.com,DIRECT'
  ]
  const dns = config.dns
  if (dns && dns['enhanced-mode'] === 'fake-ip' &&
      (dns['fake-ip-filter-mode'] || 'blacklist') === 'blacklist') {
    const filters = dns['fake-ip-filter'] || []
    if (Array.isArray(filters)) {
      dns['fake-ip-filter'] = filters.concat(['+.uu.163.com', ...hosts].filter(h => !filters.includes(h)))
    }
  }
  config.rules = direct.concat(config.rules.filter(rule => !direct.includes(rule)))
  return config
}
