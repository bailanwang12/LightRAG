# 数据表：公告查阅(read_bulletin)

- 物理表名：read_bulletin
- 中文名：公告查阅；英文名：Read Bulletin
- 所属系统：物联网连接管理平台
- 用途：A record that a user has read (viewed) a bulletin. Maps to source table 'read_bulletin' (公告查阅表).
- 主键：read_id
- 外键（本表引用其他表）：
  - read_bulletin.bulletin_id = bulletin.bulletin_id（公告(bulletin)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_staff | 创建人 | create staff | integer |  | Identifier of the staff member who created the record (read_bulletin.create_staff). |
| create_time | 创建时间 | create time | dateTime |  | Timestamp when the record was created (read_bulletin.create_time). |
| read_id | 公告查阅id | read id | integer | 主键 | Primary key. Identifier of the bulletin-read record (read_bulletin.read_id). |
| read_time | 阅读时间 | read time | dateTime |  | Timestamp when the bulletin was read (read_bulletin.read_time). |
| remark | 备注 | remark | string |  | Free-text remark (read_bulletin.remark). |
| remark1 | 备注1 | remark1 | string |  | Reserved free-text field 1 (read_bulletin.remark1). |
| remark2 | 备注2 | remark2 | string |  | Reserved free-text field 2 (read_bulletin.remark2). |
| remark3 | 备注3 | remark3 | string |  | Reserved free-text field 3 (read_bulletin.remark3). |
| remark4 | 备注4 | remark4 | string |  | Reserved free-text field 4 (read_bulletin.remark4). |
| remark5 | 备注5 | remark5 | string |  | Reserved free-text field 5 (read_bulletin.remark5). |
| update_staff | 更新人 | update staff | integer |  | Identifier of the staff member who last updated the record (read_bulletin.update_staff). |
| update_time | 更新时间 | update time | dateTime |  | Timestamp when the record was last updated (read_bulletin.update_time). |
| user_id | 账号id | user id | integer |  | Identifier of the account/user who read the bulletin (read_bulletin.user_id). |
| bulletin_id | 关联公告 | read bulletin has Bulletin；has Bulletin | integer | 外键→bulletin.bulletin_id | The bulletin that was read. Foreign-key relationship from read_bulletin.bulletin_id to bulletin.bulletin_id. |
