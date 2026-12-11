# CNExams

> 纯前端中高考真题数据集：结构化题干、选项、答案、解析、配图与原卷 PDF/Word。

CNExams 以真题数据本身为核心，使用 HTML、CSS、JavaScript 构建静态浏览页面，无后端、无构建步骤。所有图片和原卷均使用数据集内的相对路径，可直接部署到 GitHub Pages、Cloudflare Pages、Netlify 或任意静态服务器。

## 当前数据

| 考试 | 年份 | 学科 | 试卷数 | 题数 | 原卷 |
|---|---:|---|---:|---:|---|
| 高考 | 2026 | 语文 | 2 | 12 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 数学 | 6 | 121 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 英语 | 3 | 30 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 物理 | 14 | 226 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 化学 | 1 | 20 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 生物 | 12 | 265 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 政治 | 3 | 61 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 历史 | 8 | 158 | 空白卷 PDF、解析卷 PDF |
| 高考 | 2026 | 地理 | 9 | 86 | 空白卷 PDF、解析卷 PDF |
| 中考 | 2026 | 数学 | 7 | 173 | 空白卷 PDF、解析卷 PDF（江西暂缺独立解析卷） |

合计 **65 套试卷、1152 题、129 份原卷 PDF**。具体地区与试卷清单见 `data/catalog.json`。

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
│   ├── gaokao/
│   │   └── 2026/
│           ├── guangdong/chemistry/
│           ├── national/math/paper-1/
│           ├── national/math/paper-2/
│           ├── shanghai/math/spring/
│           ├── shanghai/math/autumn/
│           ├── beijing/math/
│           ├── tianjin/math/
│           └── ...
│   └── zhongkao/
│       └── 2026/
│           ├── jiangxi/math/
│           ├── shanxi/math/
│           ├── yunnan/math/
│           ├── anhui/math/
│           ├── jiangsu/suzhou/math/
│           ├── henan/math/
│           └── gansu/math/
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

- 首页通过「高考 / 中考」Tab 分组，再按年份、地区与学科展示数据集
- 多试卷切换
- 试卷内题目连续展示
- 点击题目在右侧抽屉查看答案、解析与知识点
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
- [x] 2026 语文、英语、物理、生物、政治、历史、地理 51 套卷 838 题
- [x] 2026 中考数学 7 套卷 173 题
- [x] 按年份、地区与学科分组的数据集首页
- [x] 多试卷切换与公式渲染
- [x] 图片与原卷相对路径
- [ ] 补充 Word 原卷（如可获得）
- [ ] 增加更多年份、省份和学科
- [ ] 增加数据集统计页面

详见 [路线图](docs/roadmap.md)。
