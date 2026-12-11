# 真题数据

`data/` 是 CNExams 的核心内容，按考试、年份、地区和学科分层存放。

```text
data/
├── catalog.json
├── catalog.js
├── gaokao/
│   └── 2026/
│       ├── guangdong/chemistry/
│       ├── national/math/paper-1/
│       ├── national/math/paper-2/
│       ├── shanghai/math/spring/
│       ├── shanghai/math/autumn/
│       ├── beijing/math/
│       ├── tianjin/math/
│       └── ...
└── zhongkao/
    └── 2026/
        ├── jiangxi/math/
        ├── shanxi/math/
        ├── yunnan/math/
        ├── anhui/math/
        ├── jiangsu/suzhou/math/
        ├── henan/math/
        └── gansu/math/
```

## 每套试卷包含

- `paper.json`：试卷元数据与原卷清单。
- `questions.json`：结构化题干、选项、答案、解析和配图路径。
- `data.js`：供静态页面直接加载的浏览器数据版本。
- `originals/`：空白卷、解析卷等原卷 PDF/Word。
- `assets/`：题目页、解析页、题目配图和解析配图。

所有图片和原卷路径都必须是相对路径，并使用 ASCII 文件名，避免静态部署时的编码问题。

## 当前数据集

当前共 **65 套 2026 中考试卷、1152 道题**：

- 语文：2 套，12 题。
- 数学：6 套，121 题。
- 英语：3 套，30 题。
- 物理：14 套，226 题。
- 化学：1 套，20 题。
- 生物：12 套，265 题。
- 政治：3 套，61 题。
- 历史：8 套，158 题。
- 地理：9 套，86 题。
- 中考数学：7 套，173 题。

完整清单见 `catalog.json`。

新增数据集前请阅读 [数据与授权政策](../docs/data-policy.md)。
