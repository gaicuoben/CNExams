# 题目数据 Schema

CNExams 使用 JSONL 作为主要交换格式：每行一个完整 JSON 对象。机器可读定义见 [`schema/question.schema.json`](../schema/question.schema.json)。

## 顶层字段

| 字段 | 类型 | 说明 |
|---|---|---|
| `schema_version` | string | 当前为 `1.0` |
| `id` | string | 仓库内唯一、稳定的题目 ID |
| `exam` | string | 中考、高考、模考、会考等 |
| `year` | integer | 考试年份 |
| `province` | string | 省份或命题区域 |
| `subject` | string | 学科 |
| `question_type` | string | 选择题、填空题、解答题等 |
| `content_md` | string | Markdown 题干，公式使用 `$...$` 或 `$$...$$` |
| `options` | array | 选项列表；非选择题可为空 |
| `answer` | object/null | 结构化答案；未知时为 `null` |
| `analysis` | string/null | 解析；未知时为 `null` |
| `figures` | array | 配图元数据 |
| `knowledge_points` | array[string] | 知识点标签 |
| `difficulty` | number/null | 可选的 0～1 难度值 |
| `source` | object | 来源与授权信息 |
| `quality` | object | OCR 与人工复核状态 |

## 选项

```json
{
  "key": "A",
  "content_md": "$2$"
}
```

选项应按原卷顺序排列。图形选项应通过 `figures` 建立关联。

## 答案

```json
{
  "value": "B",
  "source": "official"
}
```

`source` 可选值：

- `official`：官方答案；
- `teacher`：教师复核答案；
- `publisher`：教辅或出版社答案；
- `unknown`：来源不明。

没有可靠答案时应使用 `null`，不要猜测。

## 配图

```json
{
  "id": "fig-0001",
  "path": "figures/sample-math-2026-0001-1.png",
  "alt": "函数图像",
  "source": "original"
}
```

图片文件应与数据分开管理，并确认再分发授权。`source` 可选值包括 `original`、`official`、`transcribed`、`unknown`。

## 来源

```json
{
  "url": "https://example.com/source",
  "source_type": "synthetic",
  "license_status": "authorized",
  "title": "人工构造示例",
  "accessed_at": "2026-12-10"
}
```

真实题目必须填写可追溯来源。`license_status` 的规则见 [数据与授权政策](data-policy.md)。

## 质量状态

```json
{
  "ocr_confidence": 1.0,
  "review_status": "reviewed",
  "reviewed_by": "maintainer",
  "notes": null
}
```

`review_status` 可选值：

- `pending`：待复核；
- `reviewed`：已完成人工复核；
- `disputed`：存在争议，需要进一步处理。

## 校验

```bash
python tools/validate.py data/samples/sample.jsonl
python tools/validate.py --require-authorized path/to/data.jsonl
```

`--require-authorized` 会拒绝 `license_status` 不是 `authorized` 的记录，适合发布前检查。
