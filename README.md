# CNExams

> 纯前端中高考真题数据集：结构化题干、选项、答案、解析、配图与原卷 PDF/Word。

CNExams 以真题数据本身为核心，使用 HTML、CSS、JavaScript 构建静态浏览页面，无后端、无构建步骤。所有图片和原卷均使用数据集内的相对路径，可直接部署到 GitHub Pages、Cloudflare Pages、Netlify 或任意静态服务器。

## 当前数据

| 考试 | 年份 | 地区 | 学科 | 题数 | 原卷 |
|---|---:|---|---|---:|---|
| 高考 | 2026 | 广东 | 化学 | 20 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 全国 1 卷 | 数学 | 19 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 全国 2 卷 | 数学 | 19 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 上海春考 | 数学 | 21 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 上海秋考 | 数学 | 21 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 北京 | 数学 | 21 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 天津 | 数学 | 20 | 空白卷 PDF、解析卷 PDF |

合计 **7 套试卷、141 题、14 份原卷 PDF**。

当前未找到 Word 原卷；如后续获得 Word 文件，将放入对应数据集的 `originals/` 目录并在 `paper.json` 中登记。

## 在线浏览

打开根目录 `index.html` 即可浏览。若浏览器限制本地脚本，可启动任意静态服务器：

```bash
python -m http.server 8000
```

然后访问：

```text
http://localhost:8000
```

公式渲染使用 MathJax CDN；题干、答案、解析、图片和原卷均来自站内文件。

## 目录结构

```text
CNExams/
├── index.html
├── styles.css
├── app.js
├── data/
│   ├── catalog.json
│   ├── catalog.js
│   └── gaokao/
│       └── 2026/
│           ├── guangdong/chemistry/
│           ├── national/math/paper-1/
│           ├── national/math/paper-2/
│           ├── shanghai/math/spring/
│           ├── shanghai/math/autumn/
│           ├── beijing/math/
│           └── tianjin/math/
├── docs/
├── schema/
└── .github/
```

每套试卷目录包含：

```text
paper.json
questions.json
data.js
originals/
  blank.pdf
  solutions.pdf
assets/
  ...
```

## 数据格式

- `catalog.json`：全部数据集目录。
- `catalog.js`：供静态页面直接加载的目录版本。
- `paper.json`：试卷元数据、原卷路径、来源信息。
- `questions.json`：结构化题目数组，是数据源文件。
- `data.js`：由同一份数据生成的浏览器直载版本，避免本地 `file://` 打开时 fetch 限制。
- 图片路径均为相对路径，例如 `assets/figures/q15-fig1.png`。
- 原卷路径均为相对路径，例如 `originals/blank.pdf`。

详细字段见 [题目 Schema](docs/schema.md)。

## 页面功能

- 多试卷切换
- 按题号浏览与搜索
- 结构化选项展示
- 切换“题目 / 答案与解析 / 原卷对照”
- 数学公式渲染
- 查看题目配图与解析配图
- 下载空白卷和解析卷 PDF
- 支持键盘左右方向键切题
- 支持通过 `#dataset=<id>&q=<number>` 链接定位数据集和题目

## 数据与许可证

本仓库的原创前端代码和文档采用 MIT License，详见 [LICENSE](LICENSE)。

**MIT License 不授予第三方考试题目的使用权。** 真题数据必须逐套记录来源和授权状态，详见 [数据与授权政策](docs/data-policy.md)。

## 贡献数据

欢迎按统一结构补充新的年份、地区或学科。提交前请阅读：

- [贡献指南](CONTRIBUTING.md)
- [数据与授权政策](docs/data-policy.md)
- [题目 Schema](docs/schema.md)

## 路线图

- [x] 2026 广东高考化学 20 题
- [x] 2026 高考数学 6 套卷 121 题
- [x] 多试卷切换与公式渲染
- [x] 图片与原卷相对路径
- [ ] 补充 Word 原卷（如可获得）
- [ ] 增加更多年份、省份和学科
- [ ] 增加数据集统计页面

详见 [路线图](docs/roadmap.md)。
