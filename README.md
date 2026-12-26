# 众：一万个人的政治学

同一个广场，同一万个人。换一种站法，就是换一种政体。

## 打开

```sh
npm install      # 第一次
npm run build
npm start        # http://127.0.0.1:4680
```

`npm start` 会顺便去读九家媒体的公开 RSS，给“世界”里的“今天的新闻”用，十五分钟刷新一次。断网时用 `public/data/news.json` 里存好的那份，更新它用 `node server.mjs snapshot`。改代码时用 `npm run dev`。

## 六个入口

| 入口 | 做什么 |
| --- | --- |
| 政体 | 十五种站法。每一种都用同样六个问题拆开，也可以两种并排比 |
| 概念 | 一百个概念连成一张网，任意两个之间都能找出一条说得通的路 |
| 世界 | 1789 到 2025 年的政体变化、每个国家的页面、2026 年的大事、今天的新闻 |
| 放映厅 | 六部可以插手的短片，会停下来问你怎么选 |
| 演练 | 选票实验室、立宪工坊、危机七日、无知之幕、政体侦探 |
| 开口 | 二十一天路线、一分钟讲给别人听、到期复习 |

学习进度存在浏览器的 localStorage 里，不上传。

## 要改东西，看这里

- `src/content/` 是全部内容：政体、概念、短片脚本、演练题目、大事记
- `src/content/forms.ts` 是每一种队形怎么站；`lab.html` 可以单独看队形
- `src/stage/` 是那一万个人的舞台
- `tools/world.ts` 由原始数据生成世界数据
- `tools/voice.py` 合成旁白并对齐字幕，改了 `episodes.ts` 里的旁白要重跑
- `tools/film.mjs` 把短片逐帧导出成视频，`--sheet 图.jpg` 先出一张分镜表
- `tools/check.mjs` 把主要交互走一遍

## 仓库里没有的东西

- `public/film/ep1.mp4` 到 `ep6.mp4`：六集普通视频版，每个约 80 到 100 MB。放映厅里的互动短片不需要它们，只有“普通视频版”的链接会用到。要重做，先运行 `npx vite --port 5199 --strictPort --host 127.0.0.1`，再对每一集运行 `node tools/film.mjs ep1`，需要 ffmpeg 和 Chrome。
- `art-raw/`、`tools/voice-raw/`：插画原图和旁白原始录音。网页用的是 `public/` 里处理好的版本。

数据、配乐、字体的来源和许可写在页面的“来源”里（`#/credits`）。
