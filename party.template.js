// PersonalRoutes 0.2 | Smart Core Override → PersonalRoutes → Windows UU
function main(config) {
  const old = config['proxy-groups'] || [];
  const smart = old.find(g => g.type === 'smart' && g.name === 'Smart Group') ||
                old.find(g => g.type === 'smart');
  const nodes = (config.proxies || []).map(p => p.name);
  const providers = Object.keys(config['proxy-providers'] || {});
  if (!nodes.length && !providers.length) throw Error('PersonalRoutes 缺少节点来源');
  const choices = {};
  if (nodes.length) choices.proxies = nodes;
  if (providers.length) choices.use = providers;
  const auto = smart || Object.assign({name:'PR-Auto', type:'url-test',
    url:'https://www.gstatic.com/generate_204', interval:600, tolerance:80, lazy:true}, choices);
  const selector = Object.assign({}, choices, {name:'PR-Proxy',type:'select',
    proxies:[auto.name].concat(nodes)});
  const policies = __POLICIES__;
  const groups = [selector];
  for (const name of Object.keys(policies)) {
    groups.push({name, type:'select', proxies:policies[name]});
  }
  const reserved = groups.map(g=>g.name);
  if (!smart) reserved.push(auto.name);
  if (nodes.concat(old.map(g=>g.name)).some(n=>reserved.includes(n)))
    throw Error('PersonalRoutes 名称冲突，请停用重复覆写');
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
  return config;
}
