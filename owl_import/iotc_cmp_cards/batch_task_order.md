# 数据表：批量主任务表(batch_task_order)

- 物理表名：batch_task_order
- 中文名：批量主任务表；英文名：Batch Task Order
- 所属系统：物联网连接管理平台
- 用途：Batch master task order recording a customer-initiated batch master task (批量主任务表).
- 源系统表注释：批量主任务表,用来记录客户发起的批量主任务
- 主键：batch_task_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| bat_num | 批量数量 | bat num；batch number | integer |  | Number of records in the batch (批量数量). |
| batch_task_id | 批量任务编号 | batch task id | integer | 主键 | Primary key: batch task identifier (批量任务编号). |
| batch_task_nbr | 批量任务编码 | batch task nbr；batch task number | string |  | Business code of the batch task (批量任务编码). |
| batch_template_id | 批量模板ID | batch template id | integer |  | Identifier of the batch template used (批量模板id); references cmp_batch_template.tmpl_id. |
| corp_id | 企业ID | corp id | integer |  | Customized attribute personalization storage: corporation identifier (自定义属性个性化存储). |
| create_date | 创建时间 | create date | dateTime |  | Creation timestamp of the record (创建时间). |
| create_staff | 创建人 | create staff | integer |  | Identifier of the staff who created the record (创建人). |
| file_head | 文件头 | file head | string |  | Header content of the batch file (文件头). |
| file_path | 文件路径 | file path | string |  | Path of the batch file (文件路径). |
| lan_id | 地市ID | lan id；LAN id | integer |  | Local area (city) identifier (地市id). |
| mod_10 | 模10 | mod 10 | integer |  | Sharding modulus 10 value (模10); derived sharding column. |
| mod_20 | 模20 | mod 20 | integer |  | Sharding modulus 20 value (模20); derived sharding column. |
| mod_3 | 模3 | mod 3 | integer |  | Sharding modulus 3 value (模3); derived sharding column. |
| mod_5 | 模5 | mod 5 | integer |  | Sharding modulus 5 value (模5); derived sharding column. |
| mod_50 | 模50 | mod 50 | integer |  | Sharding modulus 50 value (模50); derived sharding column. |
| pub_param | 公共参数 | pub param；public parameter | integer |  | Public/shared parameter value (公共参数). |
| realtime_flag | 实时标志 | realtime flag | boolean |  | Boolean flag indicating whether the task is realtime (实时标志). |
| region_id | 区域ID | region id | integer |  | Region identifier (区域id). |
| remark | 备注 | remark | string |  | Free-text remark (备注). |
| remark2 | 备注2 | remark2；remark 2 | string |  | Secondary free-text remark (备注2). |
| reserve_date | 保留日期 | reserve date | dateTime |  | Reserved date for the batch task (保留日期). |
| sale_city_id | 销售城市ID | sale city id | integer |  | Customized attribute personalization storage: sale city identifier (自定义属性个性化存储). |
| shard | 分片 | shard | integer |  | Shard assignment value (分片); derived sharding column. |
| status_cd | 状态 | status cd；status code | string |  | Categorical status code of the batch task (状态). Encoded categorical value stored as string; value encoding not documented in source schema. |
| status_date | 状态日期 | status date | dateTime |  | Timestamp when the current status was set (状态日期). |
| status_result | 状态结果 | status result | string |  | Result detail of the batch task status (状态结果). |
| update_date | 更新时间 | update date | dateTime |  | Last update timestamp of the record (更新时间). |
| update_staff | 更新人 | update staff | integer |  | Identifier of the staff who last updated the record (更新人). |
