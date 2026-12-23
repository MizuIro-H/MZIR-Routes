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
  if (!pool.length) console.log('MZIR: 日本候选为空，自动模式暂停，请在 MZIR-Manual 手选节点。');
  const selector = Object.assign({}, choices, {name:'MZIR-Manual',type:'select',
    proxies:[auto.name].concat(nodes)});
  const policies = {
  "MZIR-AI": [
    "MZIR-Manual",
    "DIRECT"
  ],
  "MZIR-Game": [
    "DIRECT",
    "MZIR-Manual"
  ],
  "MZIR-Download": [
    "DIRECT",
    "MZIR-Manual"
  ],
  "MZIR-Final": [
    "MZIR-Manual",
    "DIRECT"
  ]
};
  const groups = [auto, selector];
  for (const name of Object.keys(policies)) {
    groups.push({name, type:'select', proxies:policies[name]});
  }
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
  config.rules = [
    "DOMAIN,localhost,DIRECT",
    "DOMAIN-SUFFIX,local,DIRECT",
    "DOMAIN-SUFFIX,lan,DIRECT",
    "DOMAIN-SUFFIX,home.arpa,DIRECT",
    "IP-CIDR,127.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
    "IP-CIDR,172.16.0.0/12,DIRECT,no-resolve",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,169.254.0.0/16,DIRECT,no-resolve",
    "IP-CIDR6,::1/128,DIRECT,no-resolve",
    "IP-CIDR6,fc00::/7,DIRECT,no-resolve",
    "IP-CIDR6,fe80::/10,DIRECT,no-resolve",
    "DOMAIN-SUFFIX,uu.163.com,DIRECT",
    "DOMAIN,uu.fp.ps.netease.com,DIRECT",
    "DOMAIN,uuo.fp.ps.netease.com,DIRECT",
    "DOMAIN,uu.gdl.netease.com,DIRECT",
    "DOMAIN,uu.res.netease.com,DIRECT",
    "DOMAIN-SUFFIX,office.com,DIRECT",
    "DOMAIN-SUFFIX,office.net,DIRECT",
    "DOMAIN-SUFFIX,officeapps.live.com,DIRECT",
    "DOMAIN-SUFFIX,dl.delivery.mp.microsoft.com,DIRECT",
    "DOMAIN-SUFFIX,windowsupdate.com,DIRECT",
    "DOMAIN-SUFFIX,windowsupdate.microsoft.com,DIRECT",
    "DOMAIN-SUFFIX,update.microsoft.com,DIRECT",
    "DOMAIN-SUFFIX,delivery.mp.microsoft.com,DIRECT",
    "DOMAIN-SUFFIX,push.apple.com,DIRECT",
    "DOMAIN-SUFFIX,mzstatic.com,DIRECT",
    "DOMAIN,swcdn.apple.com,DIRECT",
    "DOMAIN,updates.cdn-apple.com,DIRECT",
    "DOMAIN,appldnld.apple.com,DIRECT",
    "DOMAIN-SUFFIX,openai.com,MZIR-AI",
    "DOMAIN-SUFFIX,chatgpt.com,MZIR-AI",
    "DOMAIN-SUFFIX,oaistatic.com,MZIR-AI",
    "DOMAIN-SUFFIX,oaiusercontent.com,MZIR-AI",
    "DOMAIN-SUFFIX,chatgpt.live,MZIR-AI",
    "DOMAIN-SUFFIX,anthropic.com,MZIR-AI",
    "DOMAIN-SUFFIX,claude.ai,MZIR-AI",
    "DOMAIN-SUFFIX,claude.com,MZIR-AI",
    "DOMAIN-SUFFIX,claudeusercontent.com,MZIR-AI",
    "DOMAIN-SUFFIX,claudeassets.com,MZIR-AI",
    "DOMAIN-SUFFIX,gemini.google.com,MZIR-AI",
    "DOMAIN-SUFFIX,aistudio.google.com,MZIR-AI",
    "DOMAIN-SUFFIX,ai.google.dev,MZIR-AI",
    "DOMAIN-SUFFIX,antigravity.google,MZIR-AI",
    "DOMAIN-SUFFIX,antigravity.google.com,MZIR-AI",
    "DOMAIN-SUFFIX,generativelanguage.googleapis.com,MZIR-AI",
    "DOMAIN-SUFFIX,cloudaicompanion.googleapis.com,MZIR-AI",
    "DOMAIN-SUFFIX,cloudcode-pa.googleapis.com,MZIR-AI",
    "DOMAIN-SUFFIX,daily-cloudcode-pa.googleapis.com,MZIR-AI",
    "DOMAIN-SUFFIX,aiplatform.googleapis.com,MZIR-AI",
    "DOMAIN-SUFFIX,grok.com,MZIR-AI",
    "DOMAIN-SUFFIX,x.ai,MZIR-AI",
    "DOMAIN-SUFFIX,deepseek.com,DIRECT",
    "DOMAIN-SUFFIX,bigmodel.cn,DIRECT",
    "DOMAIN-SUFFIX,zhipuai.cn,DIRECT",
    "DOMAIN-SUFFIX,kimi.com,DIRECT",
    "DOMAIN-SUFFIX,moonshot.cn,DIRECT",
    "DOMAIN-SUFFIX,qwen.ai,DIRECT",
    "DOMAIN-SUFFIX,doubao.com,DIRECT",
    "DOMAIN,dl.flathub.org,MZIR-Download",
    "DOMAIN-SUFFIX,github.com,MZIR-Manual",
    "DOMAIN-SUFFIX,github.io,MZIR-Manual",
    "DOMAIN-SUFFIX,githubassets.com,MZIR-Manual",
    "DOMAIN-SUFFIX,githubusercontent.com,MZIR-Manual",
    "DOMAIN-SUFFIX,githubcopilot.com,MZIR-Manual",
    "DOMAIN-SUFFIX,ghcr.io,MZIR-Manual",
    "DOMAIN-SUFFIX,gitlab.com,MZIR-Manual",
    "DOMAIN-SUFFIX,docker.io,MZIR-Manual",
    "DOMAIN-SUFFIX,docker.com,MZIR-Manual",
    "DOMAIN-SUFFIX,quay.io,MZIR-Manual",
    "DOMAIN-SUFFIX,npmjs.org,MZIR-Manual",
    "DOMAIN-SUFFIX,npmjs.com,MZIR-Manual",
    "DOMAIN-SUFFIX,pypi.org,MZIR-Manual",
    "DOMAIN-SUFFIX,pythonhosted.org,MZIR-Manual",
    "DOMAIN-SUFFIX,crates.io,MZIR-Manual",
    "DOMAIN-SUFFIX,rustup.rs,MZIR-Manual",
    "DOMAIN-SUFFIX,nuget.org,MZIR-Manual",
    "DOMAIN-SUFFIX,flathub.org,MZIR-Manual",
    "DOMAIN-SUFFIX,brew.sh,MZIR-Manual",
    "DOMAIN-SUFFIX,huggingface.co,MZIR-Manual",
    "DOMAIN-SUFFIX,openrouter.ai,MZIR-Manual",
    "DOMAIN,mirrors.tuna.tsinghua.edu.cn,DIRECT",
    "DOMAIN,mirrors.ustc.edu.cn,DIRECT",
    "DOMAIN,mirrors.aliyun.com,DIRECT",
    "DOMAIN,mirrors.cloud.tencent.com,DIRECT",
    "DOMAIN-SUFFIX,steampipe.steamcontent.tnkjmec.com,MZIR-Download",
    "DOMAIN-SUFFIX,steampowered.com.8686c.com,MZIR-Download",
    "DOMAIN-SUFFIX,steamcontent.com,MZIR-Download",
    "DOMAIN-SUFFIX,steamserver.net,MZIR-Download",
    "DOMAIN,steamcdn-a.akamaihd.net,MZIR-Download",
    "DOMAIN-SUFFIX,steampowered.com,MZIR-Manual",
    "DOMAIN-SUFFIX,steamcommunity.com,MZIR-Manual",
    "DOMAIN-SUFFIX,steamstatic.com,MZIR-Manual",
    "DOMAIN-SUFFIX,steamusercontent.com,MZIR-Manual",
    "DOMAIN-SUFFIX,steamgames.com,MZIR-Game",
    "DOMAIN-SUFFIX,steam-chat.com,MZIR-Game",
    "DOMAIN,epicgames-download1.akamaized.net,MZIR-Download",
    "DOMAIN,epicgames-download2.akamaized.net,MZIR-Download",
    "DOMAIN,epicgames-download3.akamaized.net,MZIR-Download",
    "DOMAIN,epicgames-download4.akamaized.net,MZIR-Download",
    "DOMAIN,epicgames-download5.akamaized.net,MZIR-Download",
    "DOMAIN,epicgames-download6.akamaized.net,MZIR-Download",
    "DOMAIN,epicgames-download7.akamaized.net,MZIR-Download",
    "DOMAIN,epicgames-download8.akamaized.net,MZIR-Download",
    "DOMAIN,epicgames-download9.akamaized.net,MZIR-Download",
    "DOMAIN-SUFFIX,download.epicgames.com,MZIR-Download",
    "DOMAIN-SUFFIX,download2.epicgames.com,MZIR-Download",
    "DOMAIN-SUFFIX,download3.epicgames.com,MZIR-Download",
    "DOMAIN-SUFFIX,download4.epicgames.com,MZIR-Download",
    "DOMAIN-SUFFIX,osu.ppy.sh,MZIR-Game",
    "DOMAIN-SUFFIX,ppy.sh,MZIR-Game",
    "DOMAIN-SUFFIX,epicgames.com,MZIR-Game",
    "DOMAIN-SUFFIX,xboxlive.com,MZIR-Game",
    "DOMAIN-SUFFIX,xbox.com,MZIR-Game",
    "DOMAIN-SUFFIX,youtube.com,MZIR-Manual",
    "DOMAIN-SUFFIX,youtu.be,MZIR-Manual",
    "DOMAIN-SUFFIX,googlevideo.com,MZIR-Manual",
    "DOMAIN-SUFFIX,ytimg.com,MZIR-Manual",
    "DOMAIN-SUFFIX,youtube-nocookie.com,MZIR-Manual",
    "DOMAIN-SUFFIX,youtubei.googleapis.com,MZIR-Manual",
    "DOMAIN-SUFFIX,youtube.googleapis.com,MZIR-Manual",
    "DOMAIN-SUFFIX,netflix.com,MZIR-Manual",
    "DOMAIN-SUFFIX,nflxvideo.net,MZIR-Manual",
    "DOMAIN-SUFFIX,nflximg.net,MZIR-Manual",
    "DOMAIN-SUFFIX,nflxso.net,MZIR-Manual",
    "DOMAIN-SUFFIX,nflxext.com,MZIR-Manual",
    "DOMAIN-SUFFIX,disneyplus.com,MZIR-Manual",
    "DOMAIN-SUFFIX,dssott.com,MZIR-Manual",
    "DOMAIN-SUFFIX,spotify.com,MZIR-Manual",
    "DOMAIN-SUFFIX,scdn.co,MZIR-Manual",
    "DOMAIN-SUFFIX,spotifycdn.com,MZIR-Manual",
    "DOMAIN-SUFFIX,telegram.org,MZIR-Manual",
    "DOMAIN-SUFFIX,t.me,MZIR-Manual",
    "DOMAIN-SUFFIX,telegram.me,MZIR-Manual",
    "DOMAIN-SUFFIX,discord.com,MZIR-Manual",
    "DOMAIN-SUFFIX,discord.gg,MZIR-Manual",
    "DOMAIN-SUFFIX,discordapp.com,MZIR-Manual",
    "DOMAIN-SUFFIX,discordapp.net,MZIR-Manual",
    "DOMAIN-SUFFIX,discord.media,MZIR-Manual",
    "DOMAIN-SUFFIX,x.com,MZIR-Manual",
    "DOMAIN-SUFFIX,twitter.com,MZIR-Manual",
    "DOMAIN-SUFFIX,twimg.com,MZIR-Manual",
    "DOMAIN-SUFFIX,t.co,MZIR-Manual",
    "DOMAIN-SUFFIX,reddit.com,MZIR-Manual",
    "DOMAIN-SUFFIX,redd.it,MZIR-Manual",
    "DOMAIN-SUFFIX,pixiv.net,MZIR-Manual",
    "DOMAIN-SUFFIX,pximg.net,MZIR-Manual",
    "DOMAIN-SUFFIX,fanbox.cc,MZIR-Manual",
    "DOMAIN-SUFFIX,google.com,MZIR-Manual",
    "DOMAIN-SUFFIX,googleapis.com,MZIR-Manual",
    "DOMAIN-SUFFIX,gstatic.com,MZIR-Manual",
    "DOMAIN-SUFFIX,googleusercontent.com,MZIR-Manual",
    "DOMAIN-SUFFIX,google.co.jp,MZIR-Manual",
    "DOMAIN-SUFFIX,google.com.hk,MZIR-Manual",
    "DOMAIN-SUFFIX,gmail.com,MZIR-Manual",
    "DOMAIN-SUFFIX,googlevideo.net,MZIR-Manual",
    "DOMAIN-SUFFIX,ggpht.com,MZIR-Manual",
    "DOMAIN-SUFFIX,apple.com,DIRECT",
    "DOMAIN-SUFFIX,icloud.com,DIRECT",
    "DOMAIN-SUFFIX,icloud.net,DIRECT",
    "DOMAIN-SUFFIX,icloud-content.com,DIRECT",
    "DOMAIN-SUFFIX,me.com,DIRECT",
    "DOMAIN-SUFFIX,apple-cloudkit.com,DIRECT",
    "DOMAIN-SUFFIX,microsoft.com,DIRECT",
    "DOMAIN-SUFFIX,microsoftonline.com,DIRECT",
    "DOMAIN-SUFFIX,live.com,DIRECT",
    "DOMAIN-SUFFIX,onedrive.com,DIRECT",
    "DOMAIN-SUFFIX,1drv.com,DIRECT",
    "DOMAIN-SUFFIX,1drv.ms,DIRECT",
    "DOMAIN-SUFFIX,sharepoint.com,DIRECT",
    "DOMAIN-SUFFIX,outlook.com,DIRECT",
    "DOMAIN-SUFFIX,netease.com,DIRECT",
    "DOMAIN-SUFFIX,cn,DIRECT",
    "DOMAIN-SUFFIX,qq.com,DIRECT",
    "DOMAIN-SUFFIX,gtimg.com,DIRECT",
    "DOMAIN-SUFFIX,wechat.com,DIRECT",
    "DOMAIN-SUFFIX,weixin.com,DIRECT",
    "DOMAIN-SUFFIX,bilibili.com,DIRECT",
    "DOMAIN-SUFFIX,bilivideo.com,DIRECT",
    "DOMAIN-SUFFIX,biliapi.net,DIRECT",
    "DOMAIN-SUFFIX,biliapi.com,DIRECT",
    "DOMAIN-SUFFIX,hdslb.com,DIRECT",
    "DOMAIN-SUFFIX,acgvideo.com,DIRECT",
    "DOMAIN-SUFFIX,iqiyi.com,DIRECT",
    "DOMAIN-SUFFIX,qiyi.com,DIRECT",
    "DOMAIN-SUFFIX,youku.com,DIRECT",
    "DOMAIN-SUFFIX,163.com,DIRECT",
    "DOMAIN-SUFFIX,126.com,DIRECT",
    "DOMAIN-SUFFIX,baidu.com,DIRECT",
    "DOMAIN-SUFFIX,bdstatic.com,DIRECT",
    "DOMAIN-SUFFIX,taobao.com,DIRECT",
    "DOMAIN-SUFFIX,tmall.com,DIRECT",
    "DOMAIN-SUFFIX,jd.com,DIRECT",
    "DOMAIN-SUFFIX,alipay.com,DIRECT",
    "DOMAIN-SUFFIX,alicdn.com,DIRECT",
    "DOMAIN-SUFFIX,zhihu.com,DIRECT",
    "DOMAIN-SUFFIX,zhimg.com,DIRECT",
    "DOMAIN-SUFFIX,douyin.com,DIRECT",
    "DOMAIN-SUFFIX,weibo.com,DIRECT",
    "DOMAIN-SUFFIX,sina.com.cn,DIRECT",
    "DOMAIN-SUFFIX,mi.com,DIRECT",
    "DOMAIN-SUFFIX,xiaomi.com,DIRECT",
    "DOMAIN-SUFFIX,huawei.com,DIRECT",
    "DOMAIN-SUFFIX,csdn.net,DIRECT",
    "DOMAIN-SUFFIX,gitee.com,DIRECT",
    "GEOIP,CN,DIRECT",
    "MATCH,MZIR-Final"
];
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
