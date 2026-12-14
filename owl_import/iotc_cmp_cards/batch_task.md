# 数据表：批量任务表(batch_task)

- 物理表名：batch_task
- 中文名：批量任务表；英文名：Batch Task
- 所属系统：物联网连接管理平台
- 用途：A batch task record from the batch_task table (批量任务表). Represents an individual unit of batch work with type, business type, status, priority, scheduling metadata, and result statistics.
- 主键：task_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| CREATE_DATE | 创建时间 | CREATE DATE；create date | dateTime |  | Creation time (创建时间). |
| CREATE_STAFF | 创建人 | CREATE STAFF；create staff | integer |  | Creator identifier (创建人). |
| UPDATE_DATE | 更新时间 | UPDATE DATE；update date | dateTime |  | Update time (更新时间). |
| UPDATE_STAFF | 更新人 | UPDATE STAFF；update staff | integer |  | Updater identifier (更新人). |
| busi_type | 业务类型 | busi type；business type | integer |  | Business type (业务类型). Integer code denoting the business domain of the task; consult source documentation for value meanings. |
| file_type | 文件类型 | file type | string |  | File type (文件类型). |
| finish_date | 完成时间 | finish date | dateTime |  | Task completion time (完成时间). |
| ip_info | 操作IP | ip info；operation IP | string |  | Operation IP address (操作ip). |
| refresh_date | 任务刷新时间 | refresh date | dateTime |  | Task refresh time (任务刷新时间). |
| remark | 备注 | remark | string |  | Record remark (记录备注信息). |
| result_fail | 失败数量 | result fail；result fail count | integer |  | Number of failed records (失败数量). |
| result_file | 文件导出路径 | result file；result file path | string |  | File export path (文件导出路径). |
| result_msg | 结果描述 | result msg；result message | string |  | Result description (结果描述). |
| result_success | 成功数量 | result success；result success count | integer |  | Number of successful records (成功数量). |
| result_total | 结果总条数 | result total | integer |  | Total number of result records (结果总条数). |
| retry_count | 重试次数 | retry count | integer |  | Number of retries (重试次数). Defaults to 0 and does not exceed the configured maximum retry count. 源系统注释：重试次数，默认是0，不大于任务配置重试次数 |
| shard | 分片键 | shard | integer |  | Shard key (分片键), corresponding to create_staff. 源系统注释：分片键，对应create_staff |
| start_date | 任务开始时间 | start date | dateTime |  | Task start time (任务开始时间). |
| task_content | 任务内容 | task content | string |  | Task content (任务内容). For import/batch query this is a URL; for export it is the parameter content. 源系统注释：导入、批量查询是URL 导出是参数内容 |
| task_id | 任务ID | task id；task ID | integer | 主键 | Primary key task_id (任务ID). Uniquely identifies a batch task. |
| task_priority | 任务优先级 | task priority | integer |  | Task priority (任务优先级). Integer code: 1 = normal/default (普通), 2 = high (高), 3 = urgent (紧急). 源系统注释：任务优先级 1 普通（默认） 2 高 3 紧急 |
| task_result | 任务结果 | task result | string |  | Task result (任务结果). |
| task_status | 任务状态 | task status | integer |  | Task status (任务状态). Integer code: 1 = accepted (已接受), 2 = processing (处理中), 3 = completed (处理完成), 4 = failed (处理失败). 源系统注释：任务状态 1 已接受 2 处理中 3 处理完成 4 处理失败 |
| task_type | 任务类型 | task type | integer |  | Task type (任务类型). Integer code; per batch_task_config documentation: 1 = export (导出), 2 = acceptance (受理), 3 = batch query (批量查询). 源系统注释：任务类型 |
| task_weight | 任务权重 | task weight | integer |  | Task weight (任务权重) used for scheduling. |
| upload_file | 文件上传路径 | upload file；upload file path | string |  | File upload path (文件上传路径). |
