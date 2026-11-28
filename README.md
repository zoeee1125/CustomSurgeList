# CustomSurgeList

Surge 個人規則清單。三個檔案，各司其職。

## 檔案

| 檔案 | 策略 | 用途 |
|---|---|---|
| `AllowList.list` | `DIRECT` | 直連白名單，**優先於**所有封鎖規則 |
| `BlockList.list` | `REJECT-DROP` | 廣告、追蹤、分析 |
| `Blackhole.list` | `REJECT` | 已知連不上的域名（防重試風暴） |

## 格式

每行一條 Surge 規則，**不需寫 policy**（由 config 的 `RULE-SET` 行統一指定）：

```
DOMAIN,ads.example.com
DOMAIN-SUFFIX,tracker.example.com
```

`#` 開頭為註解。

## 在 Surge 中引用

```ini
RULE-SET,https://raw.githubusercontent.com/zoeee1125/CustomSurgeList/main/AllowList.list,DIRECT,update-interval=3600
RULE-SET,https://raw.githubusercontent.com/zoeee1125/CustomSurgeList/main/BlockList.list,REJECT-DROP,update-interval=3600
RULE-SET,https://raw.githubusercontent.com/zoeee1125/CustomSurgeList/main/Blackhole.list,REJECT,update-interval=3600
```

**順序很重要**：`AllowList` 必須放最前面，才能覆蓋後面的封鎖規則。

## 為什麼分成三個

`BlockList` 用 `REJECT-DROP`（主動丟包）而 `Blackhole` 用 `REJECT`（回拒絕）是刻意的：

- **REJECT-DROP**：連線直接丟棄，App 拿不到任何回應。適合「會一直重試」的廣告 SDK。
- **REJECT**：回一個 RST，讓 App 立刻知道失敗並停止。適合「連不上就是連不上」的黑洞域名，避免它們反覆重試拖垮 Surge。

兩者用錯地方都會讓 App 卡住或耗電，所以分開管理。
