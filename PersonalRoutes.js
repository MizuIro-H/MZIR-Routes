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
  const policies = {
  "PR-AI": [
    "PR-Proxy",
    "DIRECT"
  ],
  "PR-Game": [
    "DIRECT",
    "PR-Proxy"
  ],
  "PR-Download": [
    "DIRECT",
    "PR-Proxy"
  ],
  "PR-Final": [
    "PR-Proxy",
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
    "DOMAIN-SUFFIX,openai.com,PR-AI",
    "DOMAIN-SUFFIX,chatgpt.com,PR-AI",
    "DOMAIN-SUFFIX,oaistatic.com,PR-AI",
    "DOMAIN-SUFFIX,oaiusercontent.com,PR-AI",
    "DOMAIN-SUFFIX,chatgpt.live,PR-AI",
    "DOMAIN-SUFFIX,anthropic.com,PR-AI",
    "DOMAIN-SUFFIX,claude.ai,PR-AI",
    "DOMAIN-SUFFIX,claude.com,PR-AI",
    "DOMAIN-SUFFIX,claudeusercontent.com,PR-AI",
    "DOMAIN-SUFFIX,claudeassets.com,PR-AI",
    "DOMAIN-SUFFIX,gemini.google.com,PR-AI",
    "DOMAIN-SUFFIX,aistudio.google.com,PR-AI",
    "DOMAIN-SUFFIX,ai.google.dev,PR-AI",
    "DOMAIN-SUFFIX,antigravity.google,PR-AI",
    "DOMAIN-SUFFIX,antigravity.google.com,PR-AI",
    "DOMAIN-SUFFIX,generativelanguage.googleapis.com,PR-AI",
    "DOMAIN-SUFFIX,cloudaicompanion.googleapis.com,PR-AI",
    "DOMAIN-SUFFIX,cloudcode-pa.googleapis.com,PR-AI",
    "DOMAIN-SUFFIX,daily-cloudcode-pa.googleapis.com,PR-AI",
    "DOMAIN-SUFFIX,aiplatform.googleapis.com,PR-AI",
    "DOMAIN-SUFFIX,grok.com,PR-AI",
    "DOMAIN-SUFFIX,x.ai,PR-AI",
    "DOMAIN-SUFFIX,deepseek.com,DIRECT",
    "DOMAIN-SUFFIX,bigmodel.cn,DIRECT",
    "DOMAIN-SUFFIX,zhipuai.cn,DIRECT",
    "DOMAIN-SUFFIX,kimi.com,DIRECT",
    "DOMAIN-SUFFIX,moonshot.cn,DIRECT",
    "DOMAIN-SUFFIX,qwen.ai,DIRECT",
    "DOMAIN-SUFFIX,doubao.com,DIRECT",
    "DOMAIN,qqdl.gtimg.cn,DIRECT",
    "DOMAIN,dldir1.qq.com,DIRECT",
    "DOMAIN,dldir1v6.qq.com,DIRECT",
    "DOMAIN-SUFFIX,gtimg.com,DIRECT",
    "DOMAIN,dl.flathub.org,PR-Download",
    "DOMAIN-SUFFIX,github.com,PR-Proxy",
    "DOMAIN-SUFFIX,github.io,PR-Proxy",
    "DOMAIN-SUFFIX,githubassets.com,PR-Proxy",
    "DOMAIN-SUFFIX,githubusercontent.com,PR-Proxy",
    "DOMAIN-SUFFIX,githubcopilot.com,PR-Proxy",
    "DOMAIN-SUFFIX,ghcr.io,PR-Proxy",
    "DOMAIN-SUFFIX,gitlab.com,PR-Proxy",
    "DOMAIN-SUFFIX,docker.io,PR-Proxy",
    "DOMAIN-SUFFIX,docker.com,PR-Proxy",
    "DOMAIN-SUFFIX,quay.io,PR-Proxy",
    "DOMAIN-SUFFIX,npmjs.org,PR-Proxy",
    "DOMAIN-SUFFIX,npmjs.com,PR-Proxy",
    "DOMAIN-SUFFIX,pypi.org,PR-Proxy",
    "DOMAIN-SUFFIX,pythonhosted.org,PR-Proxy",
    "DOMAIN-SUFFIX,crates.io,PR-Proxy",
    "DOMAIN-SUFFIX,rustup.rs,PR-Proxy",
    "DOMAIN-SUFFIX,nuget.org,PR-Proxy",
    "DOMAIN-SUFFIX,flathub.org,PR-Proxy",
    "DOMAIN-SUFFIX,brew.sh,PR-Proxy",
    "DOMAIN-SUFFIX,huggingface.co,PR-Proxy",
    "DOMAIN-SUFFIX,openrouter.ai,PR-Proxy",
    "DOMAIN,mirrors.tuna.tsinghua.edu.cn,DIRECT",
    "DOMAIN,mirrors.ustc.edu.cn,DIRECT",
    "DOMAIN,mirrors.aliyun.com,DIRECT",
    "DOMAIN,mirrors.cloud.tencent.com,DIRECT",
    "DOMAIN-SUFFIX,steampipe.steamcontent.tnkjmec.com,PR-Download",
    "DOMAIN-SUFFIX,steampowered.com.8686c.com,PR-Download",
    "DOMAIN-SUFFIX,steamcontent.com,PR-Download",
    "DOMAIN-SUFFIX,steamserver.net,PR-Download",
    "DOMAIN,steamcdn-a.akamaihd.net,PR-Download",
    "DOMAIN-SUFFIX,steampowered.com,PR-Proxy",
    "DOMAIN-SUFFIX,steamcommunity.com,PR-Proxy",
    "DOMAIN-SUFFIX,steamstatic.com,PR-Proxy",
    "DOMAIN-SUFFIX,steamusercontent.com,PR-Proxy",
    "DOMAIN-SUFFIX,steamgames.com,PR-Game",
    "DOMAIN-SUFFIX,steam-chat.com,PR-Game",
    "DOMAIN,epicgames-download1.akamaized.net,PR-Download",
    "DOMAIN,epicgames-download2.akamaized.net,PR-Download",
    "DOMAIN,epicgames-download3.akamaized.net,PR-Download",
    "DOMAIN,epicgames-download4.akamaized.net,PR-Download",
    "DOMAIN,epicgames-download5.akamaized.net,PR-Download",
    "DOMAIN,epicgames-download6.akamaized.net,PR-Download",
    "DOMAIN,epicgames-download7.akamaized.net,PR-Download",
    "DOMAIN,epicgames-download8.akamaized.net,PR-Download",
    "DOMAIN,epicgames-download9.akamaized.net,PR-Download",
    "DOMAIN-SUFFIX,download.epicgames.com,PR-Download",
    "DOMAIN-SUFFIX,download2.epicgames.com,PR-Download",
    "DOMAIN-SUFFIX,download3.epicgames.com,PR-Download",
    "DOMAIN-SUFFIX,download4.epicgames.com,PR-Download",
    "DOMAIN-SUFFIX,osu.ppy.sh,PR-Game",
    "DOMAIN-SUFFIX,ppy.sh,PR-Game",
    "DOMAIN-SUFFIX,epicgames.com,PR-Game",
    "DOMAIN-SUFFIX,xboxlive.com,PR-Game",
    "DOMAIN-SUFFIX,xbox.com,PR-Game",
    "DOMAIN-SUFFIX,youtube.com,PR-Proxy",
    "DOMAIN-SUFFIX,youtu.be,PR-Proxy",
    "DOMAIN-SUFFIX,googlevideo.com,PR-Proxy",
    "DOMAIN-SUFFIX,ytimg.com,PR-Proxy",
    "DOMAIN-SUFFIX,youtube-nocookie.com,PR-Proxy",
    "DOMAIN-SUFFIX,youtubei.googleapis.com,PR-Proxy",
    "DOMAIN-SUFFIX,youtube.googleapis.com,PR-Proxy",
    "DOMAIN-SUFFIX,netflix.com,PR-Proxy",
    "DOMAIN-SUFFIX,nflxvideo.net,PR-Proxy",
    "DOMAIN-SUFFIX,nflximg.net,PR-Proxy",
    "DOMAIN-SUFFIX,nflxso.net,PR-Proxy",
    "DOMAIN-SUFFIX,nflxext.com,PR-Proxy",
    "DOMAIN-SUFFIX,disneyplus.com,PR-Proxy",
    "DOMAIN-SUFFIX,dssott.com,PR-Proxy",
    "DOMAIN-SUFFIX,spotify.com,PR-Proxy",
    "DOMAIN-SUFFIX,scdn.co,PR-Proxy",
    "DOMAIN-SUFFIX,spotifycdn.com,PR-Proxy",
    "DOMAIN-SUFFIX,telegram.org,PR-Proxy",
    "DOMAIN-SUFFIX,t.me,PR-Proxy",
    "DOMAIN-SUFFIX,telegram.me,PR-Proxy",
    "DOMAIN-SUFFIX,discord.com,PR-Proxy",
    "DOMAIN-SUFFIX,discord.gg,PR-Proxy",
    "DOMAIN-SUFFIX,discordapp.com,PR-Proxy",
    "DOMAIN-SUFFIX,discordapp.net,PR-Proxy",
    "DOMAIN-SUFFIX,discord.media,PR-Proxy",
    "DOMAIN-SUFFIX,x.com,PR-Proxy",
    "DOMAIN-SUFFIX,twitter.com,PR-Proxy",
    "DOMAIN-SUFFIX,twimg.com,PR-Proxy",
    "DOMAIN-SUFFIX,t.co,PR-Proxy",
    "DOMAIN-SUFFIX,reddit.com,PR-Proxy",
    "DOMAIN-SUFFIX,redd.it,PR-Proxy",
    "DOMAIN-SUFFIX,pixiv.net,PR-Proxy",
    "DOMAIN-SUFFIX,pximg.net,PR-Proxy",
    "DOMAIN-SUFFIX,fanbox.cc,PR-Proxy",
    "DOMAIN-SUFFIX,google.com,PR-Proxy",
    "DOMAIN-SUFFIX,googleapis.com,PR-Proxy",
    "DOMAIN-SUFFIX,gstatic.com,PR-Proxy",
    "DOMAIN-SUFFIX,googleusercontent.com,PR-Proxy",
    "DOMAIN-SUFFIX,google.co.jp,PR-Proxy",
    "DOMAIN-SUFFIX,google.com.hk,PR-Proxy",
    "DOMAIN-SUFFIX,gmail.com,PR-Proxy",
    "DOMAIN-SUFFIX,googlevideo.net,PR-Proxy",
    "DOMAIN-SUFFIX,ggpht.com,PR-Proxy",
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
    "MATCH,PR-Final"
];
  return config;
}

