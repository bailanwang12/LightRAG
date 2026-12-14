# 数据表：5G连接管理批量模板表(cmp_batch_template)

- 物理表名：cmp_batch_template
- 中文名：5G连接管理批量模板表；英文名：Cmp Batch Template；CMP Batch Template
- 所属系统：物联网连接管理平台
- 用途：A reusable template that defines the structure and metadata for a 5G connection-management batch operation (5G连接管理批量模板表). Each template describes a batch type, header layout, and lifecycle status used when customers submit batch tasks.
- 主键：tmpl_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| batch_type | 批量类型 | batch type | string |  | Categorical code identifying the kind of batch operation the template supports (批量类型). |
| create_date | 创建时间 | create date；creation date | dateTime |  | Timestamp at which the template was created (创建时间). |
| create_staff | 创建人 | create staff；created by staff id | integer |  | Identifier of the staff member who created the template (创建人). |
| display_flag | 前端是否显示 | display flag | integer |  | Ordinal/boolean integer flag indicating whether the template is shown in the front-end (前端是否显示). |
| field1 | 预留字段1 | field1；reserved field 1 | string |  | Reserved extension field 1 (预留字段1). |
| field2 | 预留字段2 | field2；reserved field 2 | string |  | Reserved extension field 2 (预留字段2). |
| field3 | 预留字段3 | field3；reserved field 3 | string |  | Reserved extension field 3 (预留字段3). |
| head_row_number | 表头占用行数 | head row number；header row number | integer |  | Number of rows occupied by the file header in the batch template (表头占用行数). |
| status_cd | 状态 | status cd；status code | string |  | Categorical lifecycle status code of the template (状态). |
| status_date | 状态时间 | status date | dateTime |  | Timestamp at which the current status was set (状态时间). |
| sys_source | 查询系统来源 | sys source；system source | integer |  | Integer code identifying the querying system source (查询系统来源). |
| tmpl_code | 模板编码 | tmpl code；template code | string |  | Business code of the batch template (模板编码). |
| tmpl_desc | 模板描述 | tmpl desc；template description | string |  | Free-text description of the batch template (模板描述). |
| tmpl_id | 模板id | tmpl id；template id | integer | 主键 | Primary key. Unique identifier of the batch template (模板id). |
| tmpl_name | 模板名称 | tmpl name；template name | string |  | Human-readable name of the batch template (模板名称). |
| update_date | 更新时间 | update date | dateTime |  | Timestamp at which the template was last updated (更新时间). |
| update_staff | 更新人 | update staff；updated by staff id | integer |  | Identifier of the staff member who last updated the template (更新人). |
