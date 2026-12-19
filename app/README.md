# 巴公礼宾 · 互动网页版

[打开项目](https://yizhongzhang1227-ops.github.io/saig-32-bagong-13/app/) · [桌面版源码](https://github.com/yizhongzhang1227-ops/saig-32-bagong-13)

可试问「周六十点十五还能吃早餐吗？」。选择转前台后，可在顶部切换到前台接单、回复或编辑酒店动态。

双语问答和前台工单仅在本页演练，请勿填写个人信息。 本页采用原项目的前端和 Python 业务模块，Web Worker 中通过 Pyodide 0.27.7 执行。运行时与源码同站提供。用户操作由 bridge.js 在浏览器中交给本页的 worker，不向网站发送业务表单。公共版不调用云端大模型，也不附带任何密钥。

住客与前台共用当前标签内的工单和动态。刷新会重置，两种视图均为演练，不会联系酒店。双语知识库、时间解析和转接均在本机运行。原版模型和资料引用可从住客帮助及评审资料查看。

在此目录运行 `python3 -m http.server 8080 --bind 127.0.0.1`，用现代浏览器访问本机端口 8080。Python 只提供静态文件。运行时来自 [Pyodide](https://github.com/pyodide/pyodide/tree/0.27.7)，许可见 runtime 目录。
