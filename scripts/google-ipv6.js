/*
 * google-ipv6.js — Surge DNS 腳本
 *
 * 目的：讓 Google 搜尋強制使用 IPv6 連線。
 *
 * 原理：Surge 的 [Host] 指向此腳本後，Surge 不再自行解析該域名，
 *       改由本腳本查詢 Cloudflare DoH 的 AAAA 記錄並回傳。
 *       因為只回傳 IPv6 位址，連線必然走 IPv6 出口。
 *
 * 安全性：查不到 AAAA 時回傳空物件，Surge 會退回標準解析（IPv4），
 *         因此不會導致域名無法解析。使用 IP 字面值 (1.1.1.1) 作為
 *         DoH 端點，避免遞迴解析。
 *
 * 注意：若裝置的 IPv6 不通（例如 SideStore 相容模組開啟時
 *       ipv6-vif = disabled），本腳本回傳的 AAAA 將無法連線，
 *       請一併停用本模組。
 */

const DOH = 'https://1.1.1.1/dns-query?type=AAAA&name=' + encodeURIComponent($domain);

$httpClient.get(
  {
    url: DOH,
    headers: { accept: 'application/dns-json' },
  },
  function (err, resp, body) {
    if (err || !body) {
      return $done({});
    }

    let list = [];
    try {
      const j = JSON.parse(body);
      if (j.Status === 0 && Array.isArray(j.Answer)) {
        list = j.Answer.filter(function (a) {
          return a.type === 28 && typeof a.data === 'string' && a.data.indexOf(':') >= 0;
        }).map(function (a) {
          return a.data;
        });
      }
    } catch (e) {
      return $done({});
    }

    if (list.length === 0) {
      return $done({});
    }

    $done({ addresses: list, ttl: 300 });
  }
);
