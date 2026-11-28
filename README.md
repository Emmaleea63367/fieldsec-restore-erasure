# 研学备份恢复中的删档、留存与上线隔离

这里保存本机演练用的合成观测。标识、内容和回执只对应本地样本。

## 资料与字段

`fixtures/observations.json` 保存各来源的观测、目录或回执。演练中的时钟与机器墙钟无关。条目未给时间时属于输入的起始状态。不同来源给出的回执只描述各自看到的事实。

本地备份演练使用 JSON，卷与块以 pack 和 chunk 对应。manifest 的每项依次为班次、对象、记录版本、卷和所需分块。inventory 的条目是位置、块标识及内容摘要，供比较分块证据。share 表示同一块的授权引用可以多于一个，仍以对象版本判适用性。
orders 使用从演练起点开始的整数时间，依次给出时刻、动作和参数。apply-delete、hold、release-hold 来自档案处置台。restore、collected 是恢复和领取的交接记录，purged 必须带原位置。补到的卷在 arrivals 中列出，不属于初始 availablePacks。
blocks 给本地 AES-256-GCM 合成分块和字段。演练密钥字节取 SHA-256(UTF-8 字符串 local-demo-key/ 加 keyLabel)，iv、ciphertext、tag 为十六进制，aad 为空，digest 对原始明文做 SHA-256。密钥仅适用于合成演练。inventory 的摘要和位置记录来自备份库，credentials 是档案台授予的审查者与保管媒介范围。无期限保全由 release-hold 撤销。对象编号只在班次内唯一。

## 本地读取

使用 Node.js 22.23.4，依赖 Node.js 自带模块。

```sh
npm ci --offline --ignore-scripts
npm test
npm run inspect
```

资料查看命令输出各顶层资料项的记录数量。其可选参数是另一个 JSON 观测文件的路径。测试检查合成样本的关系与读取；资料查看不向真实设备或存储提交处置操作。
