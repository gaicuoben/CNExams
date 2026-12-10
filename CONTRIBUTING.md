# 贡献指南

感谢你参与 CNExams。本项目同时维护工具与数据规范，任何修改都应尽量做到可追溯、可验证、可复现。

## 可以贡献什么

- 数据 Schema 与校验工具改进
- PDF、OCR、公式转换和题目切分工具
- 数据质量问题报告
- 文档、翻译和测试
- 经授权或明确属于公有领域的真实题目数据

## 提交真实题目前

请先阅读 [数据与授权政策](docs/data-policy.md)。提交数据时必须在 Pull Request 中说明：

1. 数据来源 URL 或文件来源；
2. 授权依据；
3. 是否允许公开再分发；
4. 是否包含扫描图、答案或解析；
5. 人工复核范围与已知问题。

来源或授权状态不清晰的数据不应直接合并。

## 开发流程

1. Fork 本仓库并创建分支。
2. 修改代码或数据。
3. 运行检查：

   ```bash
   make check
   ```

4. 提交 Pull Request，并说明修改目的、影响范围和验证方式。

## 数据格式

题目使用 JSONL，每行一个 JSON 对象。最小要求见 [题目 Schema](docs/schema.md)。当前示例位于：

```text
data/samples/sample.jsonl
```

## 提交信息

建议使用清晰、可读的提交信息，例如：

```text
docs: clarify data authorization policy
tools: add duplicate id validation
data: add authorized sample questions
```

## 行为准则

请遵守 [行为准则](CODE_OF_CONDUCT.md)。维护者保留为避免版权风险、数据污染或社区冲突而拒绝合并的权利。
