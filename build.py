"""Python 3.9+ | 仅生成离线配置，不连接客户端。"""
from pathlib import Path
import json
root = Path(__file__).resolve().parent
def read(name):
    return (root/name).read_text(encoding='utf-8-sig')
def write(name, data):
    (root/name).write_text(data+'\n', encoding='utf-8')
policies = {
    'MZIR-AI':['MZIR-Proxy','DIRECT'],
    'MZIR-Game':['DIRECT','MZIR-Proxy'],
    'MZIR-Download':['DIRECT','MZIR-Proxy'],
    'MZIR-Final':['MZIR-Proxy','DIRECT']
}
def policy_name(policy):
    return 'MZIR-Select' if policy == 'MZIR-Proxy' else policy
clash_policies = {name: list(map(policy_name, opts)) for name, opts in policies.items()}
def qname(p):
    return p.lower() if p in ('DIRECT','REJECT') else policy_name(p)
qx = ['[policy]', 'static = MZIR-Select, MZIR-Auto, server-tag-regex=.+']
for name, options in policies.items():
    qx.append('static = '+', '.join([name]+list(map(qname,options))))
qx += ['available = MZIR-Auto, 🇯🇵 日本S01 | IEPL, 🇯🇵 日本S02 | IEPL, 🇯🇵 日本S03 | IEPL, 🇯🇵 日本S04 | IEPL, 🇯🇵 日本S07 | IEPL, 🇯🇵 日本S08 | IEPL, 🇯🇵 日本S09 | IEPL, 🇯🇵 日本S10 | IEPL, 🇯🇵 日本S11 | IEPL, 🇯🇵 免费-日本1-Ver.7, 🇯🇵 免费-日本2-Ver.8, 🇯🇵 免费-日本3-Ver.7, 🇯🇵 免费-日本4-Ver.8, 🇯🇵 免费-日本5-Ver.9, 🇯🇵 免费-日本6-Ver.8, 🇯🇵 免费-日本7-Ver.2', '', '[filter_local]']
remote_qx = []
rules = []
for line in read('routes.txt').splitlines():
    fields = line.partition('#')[0].split()
    if not fields:
        continue
    policy, category, *targets = fields
    qx.append('# '+category)
    if category == 'OsuBeatmaps':
        # Mihomo matches all numeric mirrors. QX uses explicit host names.
        rules.append('DOMAIN-REGEX,^bm[0-9]+[.]ppy[.]sh$,' + policy_name(policy))
        for i in range(1, int(targets[0]) + 1):
            entry = f'host, bm{i}.ppy.sh, {qname(policy)}'
            qx.append(entry)
            remote_qx.append(entry)
        continue
    for t in targets:
        if category == 'Final':
            rules.append('MATCH,'+policy_name(policy))
            qx.append('final, '+qname(policy))
            continue
        if category == 'Geo':
            m,q = 'GEOIP','geoip'
        elif '/' in t:
            m,q = ('IP-CIDR6','ip6-cidr') if ':' in t else ('IP-CIDR','ip-cidr')
        elif t.startswith('='):
            m,q,t = 'DOMAIN','host',t[1:]
        else:
            m,q = 'DOMAIN-SUFFIX','host-suffix'
        rules.append(f'{m},{t},{policy_name(policy)}'+(',no-resolve' if '/' in t else ''))
        qx.append(f'{q}, {t}, {qname(policy)}')
        # 局域网和大陆 IP 兜底随本机配置保留，Final 已在上方单独处理。
        if category not in ('LAN', 'Geo'):
            remote_qx.append(qx[-1])
write('MZIR-QX-Select.list','\n'.join(remote_qx))
# Older profiles still reference MZIR-Proxy.
write('MZIR-QX.list','\n'.join(r.removesuffix('MZIR-Select')+'MZIR-Proxy' if r.endswith(', MZIR-Select') else r for r in remote_qx))
write('QuantumultX.conf','\n'.join(qx))
write('MZIR-ClashParty-v1.js', read('MZIR-ClashParty-v1.template.js').replace('__POLICIES__',json.dumps(clash_policies,indent=2)).replace('__RULES__',json.dumps(rules,indent=4)).rstrip())
write('Mihomo-rules.yaml','rules:\n'+'\n'.join('  - '+json.dumps(r) for r in rules))
