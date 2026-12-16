"""Python 3.9+ | 仅生成离线配置，不连接客户端。"""
from pathlib import Path
import json
root = Path(__file__).resolve().parent
def read(name):
    return (root/name).read_text(encoding='utf-8-sig')
def write(name, data):
    (root/name).write_text(data+'\n', encoding='utf-8')
policies = {
    'PR-AI':['PR-Proxy','DIRECT'],
    'PR-Game':['DIRECT','PR-Proxy'],
    'PR-Download':['DIRECT','PR-Proxy'],
    'PR-Final':['PR-Proxy','DIRECT']
}
def qname(p):
    return p.lower() if p in ('DIRECT','REJECT') else p
qx = ['[policy]', 'url-latency-benchmark = PR-Auto, server-tag-regex=.+, check-interval=600, tolerance=80',
      'static = PR-Proxy, PR-Auto, server-tag-regex=.+']
for name, options in policies.items():
    qx.append('static = '+', '.join([name]+list(map(qname,options))))
qx += ['', '[filter_local]']
rules = []
for line in read('routes.txt').splitlines():
    fields = line.partition('#')[0].split()
    if not fields:
        continue
    policy, category, *targets = fields
    qx.append('# '+category)
    for t in targets:
        if category == 'Final':
            rules.append('MATCH,'+policy)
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
        rules.append(f'{m},{t},{policy}'+(',no-resolve' if '/' in t else ''))
        qx.append(f'{q}, {t}, {qname(policy)}')
write('QuantumultX.conf','\n'.join(qx))
write('PersonalRoutes.js', read('party.template.js').replace('__POLICIES__',json.dumps(policies,indent=2)).replace('__RULES__',json.dumps(rules,indent=4)))
write('Mihomo-rules.yaml','rules:\n'+'\n'.join('  - '+json.dumps(r) for r in rules))