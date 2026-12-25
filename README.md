# 跨体系战力排行榜 · 静态站点

纯前端静态站，无后端、无构建步骤。数据由 `assets/data.js` 中的 `RANK_DATA` 提供，头像/玩具图在 `public/`。

## 本地预览
在 `site/` 目录下任选一种静态服务器：
- `npx serve .`
- 或 VS Code Live Server 打开 `index.html`

## 部署到 Vercel（需要你本人的 Vercel 账号授权）
Vercel CLI 69.10.0 已装好，但当前处于 Logged out 状态，也没有 `VERCEL_TOKEN`，因此最后一步上线需在你授权后完成：

方式一（CLI，交互登录）：
1. 在 `site/` 目录执行 `vercel login`（浏览器授权你的 Vercel 账号）
2. 执行 `vercel --prod`，按提示把项目命名为「跨体系战力排行表」即可。

方式二（Token，免交互）：
1. 在 Vercel 后台生成 Access Token，设置环境变量 `VERCEL_TOKEN`
2. `vercel --prod --token=$VERCEL_TOKEN`

方式三（Git 导入）：把 `site/` 推到 Git 仓库，在 Vercel Dashboard 选择 Add Project → 导入仓库，Framework 选 Other，无需 Build Command，Output Directory 留根目录。

## 目录
- `index.html` 页面骨架
- `assets/style.css` 深色主题样式
- `assets/app.js` 筛选/搜索/卡片渲染
- `assets/data.js` 排行数据（梯队、档位、角色、体系、版本、能力、对位、备注、图片路径）
- `public/avatar/` 头像
- `public/toy/` 量产人偶产品照
