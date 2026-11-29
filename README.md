# CustomSurgeList

Surge for iOS 的自訂規則集與模組。

## 模組（建議訂閱）

| 模組 | 說明 |
|---|---|
| [`Google-IPv6.sgmodule`](https://raw.githubusercontent.com/zoeee1125/CustomSurgeList/main/Google-IPv6.sgmodule) | 讓 Google 搜尋走 IPv6，避開共用 IPv4 出口造成的 CAPTCHA |

訂閱方式：Surge → 首頁 → 模組 → 右上角 `+` → 貼上上面的網址。

## 規則集

| 檔案 | 策略 | 用途 |
|---|---|---|
| `AllowList.list` | `DIRECT` | 直連白名單。**放第一條規則**，可覆蓋下方所有封鎖清單 |
| `BlockList.list` | `REJECT-DROP` | 廣告與追蹤。主動丟包，避免 SDK 無限重試 |
| `Blackhole.list` | `REJECT` | 已知連不上的域名。回 RST 讓客戶端立刻放棄 |

### AllowList vs BlockList vs Blackhole

- **AllowList** — 你信任的域名，永遠直連。放第一條才能真正生效（Surge 規則由上而下、首個命中者勝）。
- **BlockList** — 廣告、追蹤、分析。用 `REJECT-DROP` 是因為這類 SDK 常有暴力重試邏輯，回 RST 反而引發請求風暴。
- **Blackhole** — 不是「廣告」而是「連不上」。有些域名 DNS 不回應、沒有 A 記錄、或 CDN 節點全不可達。放行只會造成重試，曾實測 20 秒內 600 次重試把 Surge 的 socket FD 耗盡。

### 寫法

每行一條 Surge 規則，**不需要寫 policy**（由引用它的 `RULE-SET` 決定）：

```
DOMAIN,ads.example.com
DOMAIN-SUFFIX,example.com
```

以 `#` 開頭為註解。

### 在 profile 中引用

```
[Rule]
RULE-SET,https://raw.githubusercontent.com/zoeee1125/CustomSurgeList/main/AllowList.list,DIRECT,update-interval=3600
RULE-SET,https://raw.githubusercontent.com/zoeee1125/CustomSurgeList/main/BlockList.list,REJECT-DROP,update-interval=3600
RULE-SET,https://raw.githubusercontent.com/zoeee1125/CustomSurgeList/main/Blackhole.list,REJECT,update-interval=3600
```

`update-interval` 單位為秒，**不要加引號**（加了會被靜默忽略，退回預設 86400）。
