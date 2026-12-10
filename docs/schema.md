# 数据 Schema

CNExams 的数据按“试卷 → 题目 → 资源”组织。所有路径均为相对路径。

## 试卷元数据：`paper.json`

```json
{
  "id": "gaokao-2026-guangdong-chemistry",
  "title": "2026 广东高考化学",
  "exam": "高考",
  "year": 2026,
  "province": "广东",
  "subject": "化学",
  "question_count": 20,
  "originals": [
    {"title": "空白卷", "format": "pdf", "path": "originals/blank.pdf"},
    {"title": "解析卷", "format": "pdf", "path": "originals/solutions.pdf"}
  ],
  "source": {
    "type": "user_provided",
    "license_status": "authorized",
    "note": "由仓库所有者提供并确认纳入 CNExams 项目。"
  },
  "updated_at": "2026-12-10"
}
```

机器可读定义见 [`schema/paper.schema.json`](../schema/paper.schema.json)。

## 题目：`questions.json`

```json
{
  "id": "gaokao-2026-guangdong-chemistry-q01",
  "number": 1,
  "type": "选择题",
  "question": "题干文本",
  "options": [
    {"key": "A", "content_md": "$2$"},
    {"key": "B", "content_md": "$3$"}
  ],
  "answer": "A",
  "explanation": "解析文本",
  "question_page": 2,
  "answer_page": 3,
  "question_image": "assets/questions/q01.jpg",
  "answer_image": "assets/answers/q01.jpg",
  "figures": [
    {"src": "assets/extracted/img-000.jpg", "label": "题目配图"}
  ],
  "answer_figures": [
    {"src": "assets/answer-originals/q01-img-01.jpg", "label": "解析配图"}
  ]
}
```

机器可读定义见 [`schema/question.schema.json`](../schema/question.schema.json)。

`options` 为可选项；没有结构化选项的化学生物等题目可以不传。`question_page`、`answer_page`、`question_image`、`answer_image` 允许为 `null`，表示暂无逐题页图，此时页面会引导用户下载原卷 PDF 对照。

## 路径规则

- 只能使用相对路径。
- 不能以 `/` 开头。
- 不能包含 `..`。
- 图片建议使用 `.jpg`、`.png`、`.webp` 或 `.svg`。
- 原卷使用 `.pdf`、`.doc` 或 `.docx`。
- 文件名建议使用 ASCII，避免静态部署时的 URL 编码问题。

## 浏览器数据：`data.js`

`data.js` 与 `questions.json`、`paper.json` 内容一致，只改变包装形式：

```js
window.CNEXAMS_DATASET = {
  "paper": {},
  "questions": []
};
```

这样页面在 `file://` 协议下也能直接加载数据。更新数据时必须同步更新 `questions.json`、`paper.json` 和 `data.js`。
