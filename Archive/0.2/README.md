# MZIR-Routes 0.2

> 本目录为个人自用规则的历史版本，不推荐直接套用。详见[免责声明](../../README.md#免责声明)。

适用于 Clash Party 和 Quantumult X 的个人分流配置。订阅提供节点，公共分流规则由此目录维护。仅需调整域名或网段时，编辑 `routes.txt` 并运行 `python build.py`，将生成文件与源文件一起提交。请勿提交订阅链接、账号密钥或客户端运行目录。

- `party.template.js` 管理策略组与订阅合并逻辑。
- `build.py` 定义业务组默认出口，生成 `MZIR-Routes.js`、`Mihomo-rules.yaml`、`QuantumultX.conf` 和 `MZIR-QX.list`。
- `MZIR-Routes-Windows-UU.js` 单独维护 Windows 进程规则。


## 多设备使用

保留自己的节点订阅。下列链接跟随 main 分支更新。Windows 已安装本地覆写时不要同时启用同名远程脚本。

| 文件 | 用途 |
| --- | --- |
| [MZIR-Routes.js](https://raw.githubusercontent.com/MizuIro-H/MZIR-Routes/main/MZIR-Routes.js) | Clash Party 公共 JS 覆写，排在 Smart Core Override 后 |
| [MZIR-Routes-Windows-UU.js](https://raw.githubusercontent.com/MizuIro-H/MZIR-Routes/main/MZIR-Routes-Windows-UU.js) | Windows 可选，放在公共覆写之后 |
| [QuantumultX.conf](https://raw.githubusercontent.com/MizuIro-H/MZIR-Routes/main/QuantumultX.conf) | 合并策略和本地分流片段，不含节点，不可作为完整配置覆盖 |
| [Mihomo-rules.yaml](https://raw.githubusercontent.com/MizuIro-H/MZIR-Routes/main/Mihomo-rules.yaml) | 仅供已有同名策略组的配置合并，不是 rule-provider |
| [routes.txt](https://raw.githubusercontent.com/MizuIro-H/MZIR-Routes/main/routes.txt) | 编辑规则的源文件 |

## Windows · 现有 Clash Party 环境

解压后完全退出托盘中的 Clash Party，双击 Install.cmd，再打开客户端，使用规则模式。无需管理员权限。脚本只适用于已有 Smart Core Override 和 MZIR-Routes Windows UU 的本机目录结构，会在 %APPDATA%\mihomo-party 中备份 override.yaml 并插入全局覆写。影响切换到的其他订阅。不会改订阅源、现有 UU 文件、系统代理或 TUN。若 PowerShell 策略阻止脚本，直接采用下方手动方式。

回退时退出客户端并运行 Rollback.cmd，再启动客户端。该操作只移除本版新增的覆写项并归档 JS，保留其他配置。也可在客户端停用 MZIR-Routes Base 0.2。

## 手动安装 · Windows / Linux

在 Clash Party 添加本地 JS 覆写 MZIR-Routes.js，启用全局，按以下顺序执行。自动安装和手动安装二选一。

1. Office CN Direct 可保留，公共规则已覆盖该部分。
2. Smart Core Override
3. MZIR-Routes.js
4. 仅 Windows 使用 MZIR-Routes-Windows-UU.js。已有此项无需重复添加。自定义 UU 目录时同步修改 root。Linux 暂不启用 UU 进程规则。

重新加载配置，保持规则模式。若界面显示的顺序和执行顺序不同，以生成的规则中 UU 进程优先、末尾 MATCH,MZIR-Final 为准。原订阅的规则和广告拦截不再生效。保留节点、节点提供器及 Smart 引用，其他有依赖的旧组会尝试隐藏。规则提供器仍可能更新。没有 Smart 时使用 MZIR-Auto 延迟选择，可能向 Google 204 发起探测。

## 五个选择器

| 名称 | 初始选择 | 用途 |
|---|---|---|
| MZIR-Proxy | Smart Group 或 MZIR-Auto | 统一代理，可手动选节点。开发、媒体、Google、Steam 商店和社区共用 |
| MZIR-AI | MZIR-Proxy | 境外 AI |
| MZIR-Game | DIRECT | 已列出的游戏服务域名 |
| MZIR-Download | DIRECT | Flathub 仓库入口、已列出的 Steam 和 Epic 下载域名 |
| MZIR-Final | MZIR-Proxy | 未匹配流量 |

后四组仅在 DIRECT 和 MZIR-Proxy 之间切换。Smart 可因目标不同选择不同节点。需要同一节点时在 MZIR-Proxy 选具体节点。客户端可能记住旧选择。

国内 AI、常用国内域名、大陆 IP、Office、常用 Apple 和 Microsoft 服务、局域网及 UU 域名默认直连。详细范围见 routes.txt。更具体的服务例外在通用域名前。未覆盖的联机 IP、UDP 或 CDN 仍可能进入兜底组。UU 直连不保证绕过 TUN。客户端 DNS 设置可能覆盖 UU 的 Fake-IP 例外。

## Linux 软件更新

在 Clash Party 中将公共覆写放在 Smart Core Override 之后。若最终规则仍以 `MATCH,Smart Group` 收尾，公共规则没有接管分流。仅添加 Smart Core Override 不会加载本项目。公共覆写会替换订阅规则，使用全局覆写会影响所有订阅。

- QQ 更新由大陆网站规则统一直连，覆盖 `cn`、`qq.com` 和 `gtimg.com`。TUN 下解析到 Fake-IP 不能说明实际出口，保留原有 DNS 设置。
- Flatpak 从 `dl.flathub.org` 拉取仓库内容时使用 MZIR-Download，默认直连。若直连不稳定，可将 MZIR-Download 切至 MZIR-Proxy，Steam 和 Epic 下载会一同切换。Flathub 网页仍走 MZIR-Proxy，跳转到其他主机后按目标域名重新匹配。
- 更新 Discord 时访问 Flathub 与运行 Discord 是两类流量。无需为此将 Discord 整体改为直连。

## Quantumult X

### 远程分流

保留个人订阅、DNS、重写和证书。使用 `QuantumultX.conf` 中的策略组，在 `[filter_remote]` 顶部加入以下一行：

```ini
https://raw.githubusercontent.com/MizuIro-H/MZIR-Routes/main/MZIR-QX.list, tag=MZIR-Routes, update-interval=86400, opt-parser=false, enabled=true
```

不要指定 force-policy，列表中的每条规则都有自己的出口。首次导入后更新该资源，后续更新间隔为一天。保留本地 LAN、个人例外、GeoIP CN 及唯一的 final，移除已迁移的同名本地业务规则。首次下载失败时，未匹配流量可能走兜底策略。策略组名称和本地规则不会随列表更新。

维护时修改 routes.txt，执行 python build.py，将生成的 MZIR-QX.list 一同提交。请勿提交个人 Profile。

### 本地分流（备用）

先复制现有配置留作回退。QuantumultX.conf 是合并片段，保留原服务器、DNS 及通用设置。把 [policy] 合入同名区段，移除冲突的旧组，将 [filter_local] 替换成片段的本地规则，只保留一个 final。停用先于本地规则命中的旧远程分流。MZIR-Auto 使用延迟选择，默认正则涵盖所有带标签节点。无 Windows 进程规则。恢复原配置即可回退。

## 维护

编辑 routes.txt，按顺序写策略、类别、目标。默认匹配域名后缀，等号表示精确主机，CIDR 表示网段。使用 Python 3.9+ 运行 python build.py 重新生成两个客户端配置和 Mihomo-rules.yaml。后者只包含规则，依赖同名策略组。重新导入时避免重复启用。独立 Windows UU 模块不参与生成。

## 从 PersonalRoutes 迁移

将已有远程覆写的地址改为上方新链接，避免重复启用。旧文件名仅作兼容，运行 build.py 时自动生成。Windows 安装器保留原有内部 ID，使用旧版安装脚本的用户先用原 Rollback.cmd 回退，再安装新版。策略组前缀从 PR- 改为 MZIR-，请同步调整自定义引用并重新选择固定节点。Quantumult X 需同时替换旧策略和分流，避免混用两套名称。
