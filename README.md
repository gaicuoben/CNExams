# CNExams

> 可追溯、可校验、开放维护的中高考真题结构化数据集与处理工具。

CNExams 致力于把分散在中考、高考、模考与会考试卷中的题目，整理为统一、可验证、可追溯的结构化数据。项目关注的不只是“收集题目”，还包括来源记录、授权状态、公式与图形表示、答案依据、人工复核和版本发布。

## 项目状态

当前处于 **v0.1 初始化阶段**：

- 已建立题目数据规范与最小校验工具。
- 仓库暂不包含真实考试题目数据。
- 示例数据均为人工构造，不对应任何真实考试。
- 首批数据范围、来源授权和发布方式仍在规划中。

## 特性

- **来源可追溯**：每题记录原始链接、来源类型和授权状态。
- **结构清晰**：题干、选项、答案、解析、图形和知识点分离存储。
- **质量可控**：区分待审核、已复核和存在争议的数据。
- **工具友好**：使用 JSONL 作为主交换格式，便于检索、统计和模型评测。
- **社区维护**：通过 Issue、Pull Request 和纠错流程持续改进。

## 快速开始

要求 Python 3.10 或更高版本。

```bash
git clone https://github.com/Chengchengya/CNExams.git
cd CNExams

python tools/validate.py data/samples/sample.jsonl
python -m unittest discover -s tests -v
```

也可以使用 Makefile：

```bash
make check
```

## 项目结构

```text
CNExams/
├── data/               # 示例数据与后续发布数据
├── docs/               # 数据规范、授权政策和路线图
├── schema/             # JSON Schema
├── tools/              # 数据校验与处理工具
├── tests/              # 自动化测试
└── .github/            # Issue、PR 与 CI 配置
```

## 数据与许可证

本仓库中的原创源代码和文档采用 MIT License，详见 [LICENSE](LICENSE)。

**MIT License 不授予任何第三方考试题目的使用权。** 真题数据必须逐题记录来源和授权状态；在获得明确授权前，不应将真实题目正文视为可自由再分发的数据。详细规则见 [数据与授权政策](docs/data-policy.md)。

## 参与贡献

欢迎参与数据规范讨论、工具开发、错误报告和文档改进。提交真实题目数据前，请务必阅读：

- [贡献指南](CONTRIBUTING.md)
- [数据与授权政策](docs/data-policy.md)
- [题目 Schema](docs/schema.md)

## 路线图

- [ ] 确定首批试点范围：1 个省 × 1 个学科 × 3 年
- [ ] 完成 500～1000 道人工复核题目
- [ ] 增加 PDF/OCR 预处理工具
- [ ] 增加近重复题目检测
- [ ] 增加浏览与纠错页面
- [ ] 发布首个版本化数据集

详见 [路线图](docs/roadmap.md)。

## 行为准则

参与本项目时请遵守 [行为准则](CODE_OF_CONDUCT.md)。
