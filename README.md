# ZeehoX HUD theme preview

静态网页预览 ZeehoX（几何面板 HarmonyOS）投屏「虚拟码表」的 6 套自绘码表样式。
绘制逻辑与 App 内 ArkTS 版 `HudRenderer` 保持 1:1，便于在浏览器里直观对照每套主题。

A static web preview of the six self-drawn virtual-meter styles that ZeehoX casts
to the dashboard. The canvas drawing logic mirrors the app's ArkTS `HudRenderer`
one-to-one.

## 样式 Styles

| key | 中文 | English |
| --- | --- | --- |
| classic | 赛博运动 | Cyber Sport |
| sport | 竞速仪表 | Moto Sport |
| minimal | 极简日间 | Daylight Clean |
| lexus | 雷克萨斯 F | Lexus F Sport |
| ktm | KTM 橙带 | KTM Tape |
| rush | 极速光轨 | Light Rush |

## 说明 Notes

- 这些码表由 App 本机绘制（样式参考 [zeewho-labs/themes](https://github.com/zeewho-labs/themes)），**与仪表自带的官方主题无关**。
- 网页上的速度 / 电量 / 续航 / 时间为示例值；App 没有的数据（功率、胎压等）不显示，无数据时显示 `--`。
- 纯静态站点，无需构建；本地预览：`python3 -m http.server` 后打开 `http://localhost:8000/`。
- 适合直接作为 GitHub Pages（仓库根目录即站点根）。

开发者 arter · arterforyou1206@gmail.com
