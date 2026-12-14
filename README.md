# Tempo — Frontend Playground

一个无需构建工具或第三方依赖的前端测试项目，用于验证 HTML、CSS 和 JavaScript 的基础交互与响应式布局。

## Features

- 25 分钟专注计时器
- Design、Build、Review 三种主题模式
- 深色/浅色主题切换
- 使用 `localStorage` 保存会话和展示数据
- 适配桌面与移动端的响应式布局
- 遵循 `prefers-reduced-motion` 可访问性设置

## Run locally

在项目目录启动任意静态文件服务器：

```bash
python3 -m http.server 8080
```

然后打开 <http://localhost:8080>。

也可以直接打开 `index.html`。浏览器对本地文件的部分存储策略可能不同，因此推荐使用本地服务器预览。
