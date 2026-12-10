# 贡献指南

CNExams 的核心是真题数据，前端页面用于浏览和检索这些数据。欢迎补充新的年份、省份、学科，或修正现有题目。

## 新增一套试卷

1. 按目录结构创建数据集目录：

   ```text
   data/<exam>/<year>/<province>/<subject>/
   ```

2. 添加 `paper.json`，填写试卷元数据、原卷路径和来源信息。
3. 添加 `questions.json`，每道题包含题干、答案、解析和配图路径。
4. 将原卷放入 `originals/`，图片放入 `assets/`。
5. 生成同内容的 `data.js`，供静态页面直接加载。
6. 更新 `data/catalog.json`。
7. 如页面需要展示新数据集，更新前端数据入口。

## 路径要求

- 所有图片和原卷必须使用相对路径。
- 不能使用绝对路径或 `..`。
- 文件名建议使用 ASCII。
- 图片路径必须真实存在。

## 数据授权

提交真实题目前必须阅读 [数据与授权政策](docs/data-policy.md)，并说明：

- 数据来源；
- 授权依据；
- 是否允许公开再分发；
- 是否包含答案、解析和图片；
- 人工复核范围；
- 已知问题。

来源或授权状态不清晰的数据不应合并。

## 本地检查

```bash
python -m json.tool data/catalog.json >/dev/null
python -m json.tool data/gaokao/2026/guangdong/chemistry/paper.json >/dev/null
python -m json.tool data/gaokao/2026/guangdong/chemistry/questions.json >/dev/null
node --check app.js
node --check data/gaokao/2026/guangdong/chemistry/data.js
```

GitHub Actions 还会检查所有 JSON、JavaScript 语法和相对资源路径。

## 行为准则

请遵守 [行为准则](CODE_OF_CONDUCT.md)。
