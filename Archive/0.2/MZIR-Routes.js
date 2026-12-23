// MZIR-Routes 0.2 | Smart Core Override → MZIR-Routes → Windows UU
function main(config) {
  const old = config['proxy-groups'] || [];
  const smart = old.find(g => g.type === 'smart' && g.name === 'Smart Group') ||
                old.find(g => g.type === 'smart');
  const nodes = (config.proxies || []).map(p => p.name);
  const providers = Object.keys(config['proxy-providers'] || {});
  if (!nodes.length && !providers.length) throw Error('MZIR-Routes 缺少节点来源');
  const choices = {};
  if (nodes.length) choices.proxies = nodes;
  if (providers.length) choices.use = providers;
  const auto = smart || Object.assign({name:'MZIR-Auto', type:'url-test',
    url:'https://www.gstatic.com/generate_204', interval:600, tolerance:80, lazy:true}, choices);
  const selector = Object.assign({}, choices, {name:'MZIR-Proxy',type:'select',
    proxies:[auto.name].concat(nodes)});
  const policies = {
  "MZIR-AI": [
    "MZIR-Proxy",
    "DIRECT"
  ],
  "MZIR-Game": [
    "DIRECT",
    "MZIR-Proxy"
  ],
  "MZIR-Download": [
    "DIRECT",
    "MZIR-Proxy"
  ],
  "MZIR-Final": [
    "MZIR-Proxy",
    "DIRECT"
  ]
};
  const groups = [selector];
  for (const name of Object.keys(policies)) {
    groups.push({name, type:'select', proxies:policies[name]});
  }
  const reserved = groups.map(g=>g.name);
  if (!smart) reserved.push(auto.name);
  if (nodes.concat(old.map(g=>g.name)).some(n=>reserved.includes(n)))
    throw Error('MZIR-Routes 名称冲突，请停用重复覆写');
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
    "DOMAIN-SUFFIX,github.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,github.io,MZIR-Proxy",
    "DOMAIN-SUFFIX,githubassets.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,githubusercontent.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,githubcopilot.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,ghcr.io,MZIR-Proxy",
    "DOMAIN-SUFFIX,gitlab.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,docker.io,MZIR-Proxy",
    "DOMAIN-SUFFIX,docker.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,quay.io,MZIR-Proxy",
    "DOMAIN-SUFFIX,npmjs.org,MZIR-Proxy",
    "DOMAIN-SUFFIX,npmjs.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,pypi.org,MZIR-Proxy",
    "DOMAIN-SUFFIX,pythonhosted.org,MZIR-Proxy",
    "DOMAIN-SUFFIX,crates.io,MZIR-Proxy",
    "DOMAIN-SUFFIX,rustup.rs,MZIR-Proxy",
    "DOMAIN-SUFFIX,nuget.org,MZIR-Proxy",
    "DOMAIN-SUFFIX,flathub.org,MZIR-Proxy",
    "DOMAIN-SUFFIX,brew.sh,MZIR-Proxy",
    "DOMAIN-SUFFIX,huggingface.co,MZIR-Proxy",
    "DOMAIN-SUFFIX,openrouter.ai,MZIR-Proxy",
    "DOMAIN,mirrors.tuna.tsinghua.edu.cn,DIRECT",
    "DOMAIN,mirrors.ustc.edu.cn,DIRECT",
    "DOMAIN,mirrors.aliyun.com,DIRECT",
    "DOMAIN,mirrors.cloud.tencent.com,DIRECT",
    "DOMAIN-SUFFIX,steampipe.steamcontent.tnkjmec.com,MZIR-Download",
    "DOMAIN-SUFFIX,steampowered.com.8686c.com,MZIR-Download",
    "DOMAIN-SUFFIX,steamcontent.com,MZIR-Download",
    "DOMAIN-SUFFIX,steamserver.net,MZIR-Download",
    "DOMAIN,steamcdn-a.akamaihd.net,MZIR-Download",
    "DOMAIN-SUFFIX,steampowered.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,steamcommunity.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,steamstatic.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,steamusercontent.com,MZIR-Proxy",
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
    "DOMAIN-SUFFIX,youtube.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,youtu.be,MZIR-Proxy",
    "DOMAIN-SUFFIX,googlevideo.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,ytimg.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,youtube-nocookie.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,youtubei.googleapis.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,youtube.googleapis.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,netflix.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,nflxvideo.net,MZIR-Proxy",
    "DOMAIN-SUFFIX,nflximg.net,MZIR-Proxy",
    "DOMAIN-SUFFIX,nflxso.net,MZIR-Proxy",
    "DOMAIN-SUFFIX,nflxext.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,disneyplus.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,dssott.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,spotify.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,scdn.co,MZIR-Proxy",
    "DOMAIN-SUFFIX,spotifycdn.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,telegram.org,MZIR-Proxy",
    "DOMAIN-SUFFIX,t.me,MZIR-Proxy",
    "DOMAIN-SUFFIX,telegram.me,MZIR-Proxy",
    "DOMAIN-SUFFIX,discord.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,discord.gg,MZIR-Proxy",
    "DOMAIN-SUFFIX,discordapp.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,discordapp.net,MZIR-Proxy",
    "DOMAIN-SUFFIX,discord.media,MZIR-Proxy",
    "DOMAIN-SUFFIX,x.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,twitter.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,twimg.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,t.co,MZIR-Proxy",
    "DOMAIN-SUFFIX,reddit.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,redd.it,MZIR-Proxy",
    "DOMAIN-SUFFIX,pixiv.net,MZIR-Proxy",
    "DOMAIN-SUFFIX,pximg.net,MZIR-Proxy",
    "DOMAIN-SUFFIX,fanbox.cc,MZIR-Proxy",
    "DOMAIN-SUFFIX,google.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,googleapis.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,gstatic.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,googleusercontent.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,google.co.jp,MZIR-Proxy",
    "DOMAIN-SUFFIX,google.com.hk,MZIR-Proxy",
    "DOMAIN-SUFFIX,gmail.com,MZIR-Proxy",
    "DOMAIN-SUFFIX,googlevideo.net,MZIR-Proxy",
    "DOMAIN-SUFFIX,ggpht.com,MZIR-Proxy",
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
  return config;
}

