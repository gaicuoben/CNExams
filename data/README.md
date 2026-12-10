# 真题数据

`data/` 是 CNExams 的核心内容，按考试、年份、地区和学科分层存放。

```text
data/
├── catalog.json
└── gaokao/
    └── 2026/
        └── guangdong/
            └── chemistry/
                ├── paper.json
                ├── questions.json
                ├── data.js
                ├── originals/
                └── assets/
```

## 每套试卷包含

- `paper.json`：试卷元数据与原卷清单。
- `questions.json`：结构化题干、答案、解析和配图路径。
- `data.js`：供静态页面直接加载的浏览器数据版本。
- `originals/`：空白卷、解析卷等原卷 PDF/Word。
- `assets/`：题目页、解析页、题目配图和解析配图。

所有图片和原卷路径都必须是相对路径，并使用 ASCII 文件名，避免静态部署时的编码问题。

## 当前数据集

- 2026 广东高考化学：20 题，2 份 PDF 原卷。

新增数据集前请阅读 [数据与授权政策](../docs/data-policy.md)。
