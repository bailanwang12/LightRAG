# 数据表：参数(param)

- 物理表名：param
- 中文名：参数；英文名：Param；Parameter
- 所属系统：物联网连接管理平台
- 用途：A configurable parameter record (参数表). Each instance represents one named parameter with a code, value, scope type, ownership (user/corporation), lifecycle status and audit fields.
- 主键：param_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| corp_id | 企业客户id | corp id | integer |  | Corporate customer identifier owning the parameter (企业客户id). |
| create_staff | 创建人 | create staff | integer |  | Staff id of the creator (创建人). |
| create_time | 创建时间 | create time | dateTime |  | Creation timestamp of the parameter record (创建时间). |
| param_code | 参数编码 | param code | string |  | Business code identifying the parameter (参数编码). |
| param_desc | 参数描述 | param desc；param description | string |  | Description of the parameter (参数描述). |
| param_id | 参数id | param id | integer | 主键 | Primary key identifier of the parameter (参数id). Unique per parameter record. |
| param_name | 参数名称 | param name | string |  | Human-readable name of the parameter (参数名称). |
| param_type | 参数类型 | param type | boolean |  | Scope type of the parameter (参数类型). Source encoding: 0 = ordinary/global, 1 = customer-level, 2 = account-level; currently only 0 is used. Stored as xsd:boolean in the direct mapping; note the boolean datatype cannot represent the documented value 2. |
| param_value | 参数值 | param value | string |  | Configured value of the parameter (参数值). |
| remark | 备注 | remark | string |  | Free-text remark (备注). |
| remark1 | 备注1 | remark1；remark 1 | string |  | Reserved remark field 1 (备注1，预留字段). |
| remark2 | 备注2 | remark2；remark 2 | string |  | Reserved remark field 2 (备注2，预留字段). |
| remark3 | 备注3 | remark3；remark 3 | string |  | Reserved remark field 3 (备注3，预留字段). |
| remark4 | 备注4 | remark4；remark 4 | string |  | Reserved remark field 4 (备注4，预留字段). |
| remark5 | 备注5 | remark5；remark 5 | string |  | Reserved remark field 5 (备注5，预留字段). |
| status_cd | 状态 | status cd；status code | string |  | Lifecycle status code of the parameter (状态). Source encoding: 1000 = valid/effective, 1100 = invalid/ineffective. |
| update_staff | 更新人 | update staff | integer |  | Staff id of the last updater (更新人). |
| update_time | 更新时间 | update time | dateTime |  | Last update timestamp of the parameter record (更新时间). |
| user_id | 运营商账号id | user id | integer |  | Operator account id owning the parameter (运营商账号id); -1 indicates an ordinary/global parameter. |
