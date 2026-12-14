# 数据表：SFTP推送MVNE用量数据配置表(data_push_sftp_config)

- 物理表名：data_push_sftp_config
- 中文名：SFTP推送MVNE用量数据配置表；英文名：Data Push Sftp Config
- 所属系统：物联网连接管理平台
- 源系统表注释：sftp推送mvne用量数据配置表
- 主键：record_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date | dateTime |  |  |
| create_staff | 创建员工标识 | create staff | integer |  |  |
| cust_id | 终端客户ID | cust id | integer |  |  |
| push_file_header | 推送文件表头 | push file header | string |  |  |
| push_file_type | 推送文件类型 | push file type | string |  |  |
| push_type | 推送类型 | push type | integer |  |  |
| record_id | 主键ID | record id | integer | 主键 |  |
| remark | 备注信息 | remark | string |  |  |
| remark1 | 备注信息1 | remark1 | string |  |  |
| sftp_info | SFTP配置信息 | sftp info | string |  |  |
| status_cd | 记录状态 | status cd | string |  | 源系统注释：记录状态,1000有效,其他无效 |
| update_date | 修改时间 | update date | dateTime |  |  |
| update_staff | 修改员工标识 | update staff | integer |  |  |
