# EOL情報.jp — 統一ドメイン移行 preflight（提案・未承認）

## 目的・範囲
2026-12-13 Human指示により、親サイトの承認済み [統一ドメイン設計](https://github.com/slothwright/slothwright.com/blob/9a74b48a8d2c57d0b9d61d5e5486da4a9b4e5fff/docs/DOMAIN_ARCHITECTURE.md) のPhase 4として事前調査を開始する。EOL基準main: `299d58453d234490b2854f630c7332f315e66378`。親基準main: `9a74b48a8d2c57d0b9d61d5e5486da4a9b4e5fff`。共通規約: `ed5327a9656db8901ea4e05db29f727a1b1fad22`。親側のリポジトリ・個別デプロイ単位・ブランド分類は維持する。本PRは静的な設計準備のみで、配信方式採用・実装・本番移行を承認済みとしない。

## URL契約案
旧origin: https://eol.slothwright.com 、新origin: https://slothwright.com 、prefix: /products/eol 。親の承認済み規則に従い旧パスをそのまま付加する。製品ページを /products/eol/nodejs/ 等に短縮しない。

| 旧パス | 新パス候補 |
|---|---|
| / | /products/eol/ |
| /eol/ | /products/eol/eol/ |
| /eol/nodejs/ | /products/eol/eol/nodejs/ |
| /category/{category}/ | /products/eol/category/{category}/ |
| /upcoming/、/upcoming/{window}/ | /products/eol/upcoming/、/products/eol/upcoming/{window}/ |
| /my-eol/、/my-eol/github-import/ | /products/eol/my-eol/、/products/eol/my-eol/github-import/ |
| /api/v1/products/nodejs | /products/eol/api/v1/products/nodejs |
| /badge/nodejs.svg?version=22 | /products/eol/badge/nodejs.svg?version=22 |
| /feed.xml、/calendar.ics、/sitemap.xml | 各パスに /products/eol を付加 |

旧API・badge・通知解除URL・POSTはHTMLと同じ一律301を前提としない。クエリ、パーセントエンコード、末尾slash、fragment、Content-Type、cache、HTTP method/body、404の互換性を別々に検証する。ルートrobots.txtは親側責務。完全なURL対応表は固定build出力・旧sitemap・非indexableページ・静的データ・asset・動的routeを突合して次工程で生成する。現表は代表例であり網羅証明ではない。

## 静的棚卸し（固定mainからの直接取得）
- astro.config.mjs: siteはPUBLIC_SITE_URL、既定は旧origin。base未指定。BaseLayout.astroにroot絶対パスのリンク・canonical/OGP・favicon・表示条件・履歴判定あり。Astro base追加だけでは移行できない。
- src/pages: 製品・カテゴリ・期限別・trust・releases・マイEOL・GitHub import・通知解除・404・JSON・RSS・ICS・sitemap等。public/robots.txt、public/_headers、生成ブランドasset、CSS/JSも対象。sitemap.xml.tsはnew URL(path,site)にroot絶対パスを渡すのでprefix対応が必要。
- wrangler.jsonc: 既存Worker eol-jp、ASSETS binding、/api/notifications/*・/api/v1/*・/badge/* をWorker優先、NOTIFICATION_SUBSCRIPTIONS KV、cron 15 1 * * *。worker/index.tsはrootパスでdispatchし、scheduledは外部通知とメールの双方を処理。security-runtime.tsは応答セキュリティヘッダを付加する。
- localStorage: マイEOL、閲覧履歴、GitHub import等。origin変更で旧データは新ページから直接読めない。同一originの他サービスとのキー衝突と、同一origin上でのスクリプトアクセス範囲拡大も確認する。
- RUNBOOK: Turnstile許可hostname、通知設定API、メール解除、Analytics/ランキング、データ同期、外部サービスを確認対象とする。既存の通知KV binding・cron・資格情報は変更しない。現時点でCloudflare実設定/無料枠/利用量は未取得。

## 配信方式の候補（未確定）
A 推奨の調査順: 既存独立EOL Workerを維持し、まずroot/配下の二系統buildと隔離runtimeの契約を検証する。その後、厳密prefix Routeまたは親側のService Bindingによる分岐の成立性を比較する。別Workerが必要なら、追加費用0円・必要性・状態分離を確認して別承認とする。隔離PoCは本番KV・通知送信・cronを接続しない。実Route候補のwildcard近接一致は親へ安全にfallbackし、再帰・無関係パス奪取を防ぐ。
B 既存Workerへの追加Routeで一元運用: 同一Workerのassets・二系統build・旧host互換・設定変更影響が未解決。単純proxyはcanonical・絶対パス・Cookie・CSP等が不整合となるため不可。
C 親に静的配信を統合: 独立デプロイやデータ鮮度・APIと整合しない恐れがあり、第一候補にしない。
いずれも同じ本番KVを複製・初期化しない。cronは現行1実行主体を維持し、同一通知を二重送信しない。APIの公開仕様、通知token/解除リンク、Turnstile/CORS/CSP/CSRF等の確認が終わるまで本番通知機能の切替をHOLD。保存データは既存バックアップ機能を用いた明示的export/importを優先候補とし、内容・互換性・説明・失敗時保持を検証する。無断移送・消去なし。

## Gate（段階別、未実施）
| Gate | 合格条件 | 今回 |
|---|---|---|
| G0 棚卸し | 全URL/動的契約/保存キー/外部依存/親Route/旧基準の網羅、未確認を区別 | 部分実施 |
| G1 base-path | 旧root buildと新prefix build、全既存品質gate、生成物・リンク・asset・canonical・OGP・JSON-LD・RSS/ICS・sitemap・noindex・404・ブラウザの検証。通常既存配信に差分なし | HOLD |
| G2 runtime隔離 | GET/HEAD/POST、prefix厳密性・近接誤一致・fallback、公開API/badge、通知のmock、CSP/security、保存データ契約、cron二重起動なし、無課金、dry-run | HOLD |
| G3 実Route/二重配信 | 親root、Easy IT・せかいノート、旧EOL無影響、新URL live smoke、日次snapshot同期・片側失敗検知、復旧方法、無料枠確認。親側観測Gateと個別本番承認 | HOLD |
| G4 Discovery/cutover | 新URL 200・対応表全件・自己canonical・robots・sitemap・親リンク、既存API互換・通知/保存データ対応、旧HTMLの対応先1:1恒久redirectとrollback。Search Console操作は別承認 | HOLD |
| G5 観測 | D+3/7/14/30等でcrawl/index/redirect/エラー/同期/通知を確認し旧資産保持。移行効果は保証しない | HOLD |

G1は実装承認後、既存npm check/build/test、browser smoke・SEO・sitemap・security・performance・snapshot安全性を維持し、root/prefix両方で実行する。テスト失敗・未取得・費用不明・親の既存STOP/FIX・既存サービスへの影響・状態破損・二重通知・redirect loop・API互換破損・切戻し不能は該当段階HOLD。実Route/DNS/Custom Domain/robots/Discovery/旧URL redirect/GSC変更・手動deployは別の明示承認。旧公開は停止しない。

## 既存条件・次工程
親 [CURRENT_STATE](https://github.com/slothwright/slothwright.com/blob/9a74b48a8d2c57d0b9d61d5e5486da4a9b4e5fff/docs/CURRENT_STATE.md)、[Issue24](https://github.com/slothwright/slothwright.com/issues/24)・[Issue28](https://github.com/slothwright/slothwright.com/issues/28) は移行観測中・open。STOP/FIXの解消状況は未確認。本番cutoverに先行しない。EOL Issue134のGrowth gate（473未登録は2026-11-21観測値）、PR140のランキング保留、PR150既存条件、F01/F02、全残存HOLDを維持。SEO仮説を採用済みとしない。移行前後のGSCは別系列として記録する。既存自動マージは指定3データファイルのみ、変更しない。
次はG0の残件（全URL/参照・保存キー・API/通知・親観測状況・実Route/無料枠の読み取り）とG1限定実装計画の独立レビューを推奨。今回の完了は設計準備でありG0 PASSや移行完了ではない。追加費用0円、設定変更・本番操作・追加CI手動起動・マージ禁止。既存文書/コード/データ/CIは変更しない。
