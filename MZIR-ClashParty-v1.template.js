// MZIR-ClashParty-v1 | 2026-12-23 | Clash Party + mihomo-smart
// 作为唯一的本地 JS 覆写启用。关闭内置 Smart Core Override，保留 Smart 内核。
// 规则为导出时的快照。手选全部节点，自动组只使用本订阅内联日本节点。
function main(config) {
  const paid = /^(🇯🇵\s*)?日本S(0[1-47-9]|1[01])\s*\|\s*IEPL\s*$/;
  const free = /^(🇯🇵\s*)?免费-日本[1-7]-Ver\.\d+\s*$/;
  const old = config['proxy-groups'] || [];
  const nodes = (config.proxies || []).map(p => p.name).filter(Boolean);
  const providers = Object.keys(config['proxy-providers'] || {});
  if (!nodes.length && !providers.length) throw Error('MZIR-ClashParty-v1 缺少节点来源');
  const choices = {};
  if (providers.length) choices.use = providers;
  const pool = nodes.filter(n=>paid.test(n)).concat(nodes.filter(n=>free.test(n)));
  const autoName = 'MZIR-Auto(Smart Group)';
  const auto = pool.length ? {
    name:autoName, type:'smart', proxies:pool, tolerance:80,
    'policy-priority':'免费-日本:0.1', uselightgbm:false, collectdata:false
  } : {name:autoName,type:'select',proxies:['REJECT']};
  if (!pool.length) console.log('MZIR: 日本候选为空，自动模式暂停，请在 MZIR-Proxy 手选节点。');
  const selector = Object.assign({}, choices, {name:'MZIR-Proxy',type:'select',
    proxies:[auto.name].concat(nodes)});
  const policies = __POLICIES__;
  const groups = [selector];
  for (const name of Object.keys(policies)) {
    groups.push({name, type:'select', proxies:policies[name]});
  }
  const reserved = groups.map(g=>g.name);
  reserved.push(auto.name);
  if (nodes.concat(old.map(g=>g.name)).some(n=>reserved.includes(n)))
    throw Error('MZIR-ClashParty-v1 名称冲突，请停用重复覆写');
  groups.push(auto);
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
