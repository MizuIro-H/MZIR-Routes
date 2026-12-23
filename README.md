# MZIR-Route

[下载整合覆写](https://raw.githubusercontent.com/MizuIro-H/MZIR-Routes/main/MZIR-ClashParty-v1.js) · [旧版归档](Archive/README.md) · [Quantumult X 远程分流](https://raw.githubusercontent.com/MizuIro-H/MZIR-Routes/main/MZIR-QX-Select.list)

## Clash Party

适用于 Windows 的普通 Mihomo 或 Smart 内核，包含公共分流、Office 直连、网易 UU 进程直连及日本节点筛选。需要自备节点订阅。脚本替换订阅规则，原订阅的广告拦截和其他自定义分流将不再生效。

1. 关闭内置 Smart Core Override。停用 Office CN Direct、MZIR-Routes、MZIR-Routes-Windows-UU 和 MZIR Japan IEPL。保留旧条目方便回退。
2. 在覆写页面只启用一份 `MZIR-ClashParty-v1.js`，命名为 `MZIR-ClashParty-v1`。推荐下载到本地导入，开机时无需在线获取脚本。也可以使用上方下载链接作为远程覆写。
3. 使用规则模式。在 MZIR-Select 中选择任意订阅节点，选回 MZIR-Auto 即可回到日本候选池。请勿在自动组内固定节点。
4. 回退时停用 v1，恢复之前启用的覆写。旧版远程地址需在 main/ 后添加 Archive/0.2/。旧版安装器仅用于旧版布局。

自动组从内联节点中匹配日本 IEPL S01–S04、S07–S11 和免费日本 1–7。Fallback 启用懒检测，检查间隔 300 秒，超时 5 秒。连接失败阈值为 2，触发额外健康检查。先按编号选择首个可用的付费节点，再按编号选择免费节点。高优先级节点恢复后可切回。自动组排除下载专用节点和其他地区，MZIR-Select 可手选全部节点。名称不匹配或只有 provider 时，自动组会拒绝连接，可在 MZIR-Select 手选节点或调整模板。UU 默认路径为 `C:\Program Files (x86)\Netease\UU`。

Clash 和 QX 将 `spectator.ppy.sh`、`spectator.osu.ppy.sh` 和谱面下载流量交给 `MZIR-Select`。Clash 匹配 `bm` 后接数字的 `bm数字.ppy.sh`，QX 精确匹配 `bm1.ppy.sh` 至 `bm20.ppy.sh`（上限由 `routes.txt` 的 `OsuBeatmaps` 指定）。其余 `ppy.sh` 流量继续跟随 `MZIR-Game`。

## 策略组顺序

| 名称 | 初始选择 | 用途 |
|---|---|---|
| MZIR-Select | MZIR-Auto | 统一选择自动或任意订阅节点 |
| MZIR-AI | MZIR-Select | 境外 AI |
| MZIR-Game | DIRECT | 已列出的游戏服务域名 |
| MZIR-Download | DIRECT | Flathub 仓库入口、已列出的 Steam 和 Epic 下载域名 |
| MZIR-Final | MZIR-Select | 未匹配流量 |
| MZIR-Auto | Fallback | 日本节点按顺序故障转移 |

中间四个业务组仅在 DIRECT 和 MZIR-Select 之间切换。手选具体节点时不自动接管。升级后请留意业务组选择，游戏和下载默认直连。

国内 AI、常用国内域名、大陆 IP、Office、常用 Apple 和 Microsoft 服务、局域网及 UU 域名默认直连。详细范围见 routes.txt。更具体的服务例外在通用域名前。未覆盖的联机 IP、UDP 或 CDN 仍可能进入兜底组。UU 直连不保证绕过 TUN。客户端 DNS 设置可能覆盖 UU 的 Fake-IP 例外。

## Quantumult X

Clash 与 QX 使用相同的六个组。在 MZIR-Select 选 MZIR-Auto 可自动接管，也可以直接指定订阅节点。旧版 MZIR-QX.list 仅供使用 MZIR-Proxy 的旧配置。迁移时同时替换 [policy] 和远程列表地址，不要同时启用两个列表。

QX 使用 available。有请求且当前节点不可用时，QX 按候选顺序选择首个可用节点，空闲时不定时检测。请按实际订阅核对完整节点名（含国旗、空格和免费节点版本号）。节点改名后需更新 [policy]，远程分流不会更新候选名单。

### 远程分流

保留个人订阅、DNS、重写和证书。使用 `QuantumultX.conf` 中的策略组，在 `[filter_remote]` 顶部加入以下一行：

```ini
https://raw.githubusercontent.com/MizuIro-H/MZIR-Routes/main/MZIR-QX-Select.list, tag=MZIR-Routes, update-interval=86400, opt-parser=false, enabled=true
```

不要指定 force-policy，列表中的每条规则都有自己的出口。首次导入后更新该资源，后续更新间隔为一天。保留本地 LAN、个人例外、GeoIP CN 及唯一的 final，移除已迁移的同名本地业务规则。首次下载失败时，未匹配流量可能走兜底策略。策略组名称和本地规则不会随列表更新。

维护时修改 routes.txt，执行 python build.py，将生成的新旧两份 QX 列表 一同提交。请勿提交个人 Profile。

### 本地分流（备用）

先复制现有配置留作回退。QuantumultX.conf 是合并片段，保留原服务器、DNS 及通用设置。把 [policy] 合入同名区段，移除冲突的旧组，将 [filter_local] 替换成片段的本地规则，只保留一个 final。停用先于本地规则命中的旧远程分流。无 Windows 进程规则。恢复原配置即可回退。

## 维护

使用 Python 3.9+ 运行 `python build.py`。编辑 `routes.txt` 管理公共规则，编辑 `MZIR-ClashParty-v1.template.js` 管理自动组和 UU 逻辑。提交生成的 JS、Mihomo-rules.yaml 和 QX 文件。仅导入生成的 JS。不要上传个人订阅、账号或完整 Profile。归档目录不参与当前版本构建。
