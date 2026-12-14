# 数据表：规则证书表(rule_certificate)

- 物理表名：rule_certificate
- 中文名：规则证书表；英文名：Rule Certificate
- 所属系统：物联网连接管理平台
- 用途：A certificate file (name and path) attached to a rule. Source table 'rule_certificate' (规则证书表). Identified by the associated rule id.
- 主键：rule_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_staff | 创建账号ID | create staff | integer |  | Account id of the user who created the certificate record (column rule_certificate.create_staff; 创建账号ID). |
| create_time | 创建时间 | create time | dateTime |  | Timestamp when the certificate record was created (column rule_certificate.create_time; 创建时间). |
| file_name | 文件名称 | file name | string |  | Name of the certificate file (column rule_certificate.file_name; 文件名称). |
| file_path | 文件路径 | file path | string |  | Storage path of the certificate file (column rule_certificate.file_path; 文件路径). |
| remark | 备注 | remark | string |  | Free-text remark for the certificate record (column rule_certificate.remark; 备注). |
| rule_id | 规则ID | rule id | integer | 主键 | Identifier of the rule the certificate belongs to (column rule_certificate.rule_id; 规则id). Primary key of the source table. |
| update_staff | 更新账号ID | update staff | integer |  | Account id of the user who last updated the certificate record (column rule_certificate.update_staff; 更新账号ID). |
| update_time | 最近更新时间 | update time | dateTime |  | Timestamp of the most recent update of the certificate record (column rule_certificate.update_time; 最近更新时间). |
