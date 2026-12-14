# 数据表：公告(bulletin)

- 物理表名：bulletin
- 中文名：公告；英文名：Bulletin
- 所属系统：物联网连接管理平台
- 用途：A company announcement/bulletin record from the source table 'bulletin' (公告表). Represents a published or draft announcement with title, rich-text content, validity window, attachment, and lifecycle status.
- 主键：bulletin_id
- 被引用（其他表引用本表）：
  - bulletin_rcv_obj_rel.bulletin_id = bulletin.bulletin_id（公告接收对象表(bulletin_rcv_obj_rel)）
  - read_bulletin.bulletin_id = bulletin.bulletin_id（公告查阅(read_bulletin)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| attachement | 附件路径 | attachement；attachment path | string |  | Storage path/URL of the bulletin attachment (bulletin.attachement). |
| attachement_name | 附件名称 | attachement name；attachment name | string |  | Display name of the bulletin attachment (bulletin.attachement_name). |
| bulletin_content | 公告内容 | bulletin content | string |  | Rich-text content of the bulletin (bulletin.bulletin_content). |
| bulletin_id | 公告id | bulletin id | integer | 主键 | Primary key identifier of the bulletin (bulletin.bulletin_id). |
| bulletin_title | 公告标题 | bulletin title | string |  | Title of the bulletin (bulletin.bulletin_title). |
| bulletin_type | 公告类型 | bulletin type；bulletin type code | integer | 枚举：公告类型 | Integer code for the bulletin category (bulletin.bulletin_type). 0 = enterprise announcement (企业公告); only 0 currently supported. See class BulletinType and object property bulletin_hasType. 源系统注释：公告类型，0-企业公告，只支持0 |
| create_staff | 创建人 | create staff | integer |  | Identifier of the staff member who created the bulletin (bulletin.create_staff). |
| create_time | 创建时间 | create time | dateTime |  | Creation timestamp of the bulletin record (bulletin.create_time). |
| exp_date | 失效时间 | exp date；expiration date | dateTime |  | Expiration/end date-time of the bulletin (bulletin.exp_date). |
| force_pop | 是否强制弹出 | force pop | integer |  | Flag indicating whether the bulletin is forced to pop up (bulletin.force_pop). |
| pic_url | 公告图片 | pic url；picture url | string |  | URL of the bulletin image (bulletin.pic_url). |
| publish_date | 生效时间 | publish date | dateTime |  | Effective/start date-time of the bulletin (bulletin.publish_date). |
| publish_type | 发布类型 | publish type；publish type code | integer | 枚举：发布类型 | Integer code for the audience scope (bulletin.publish_type). 0 = everyone (所有人), 1 = normal accounts (普通账号); only 0 currently supported. See class PublishType and object property bulletin_hasPublishType. 源系统注释：发布类型，0-所有人，1-普通账号，目前只支持0-所有人 |
| remark | 备注 | remark | string |  | Free-text remark for the bulletin (bulletin.remark). |
| remark1 | 备注1 | remark1 | string |  | Reserved remark field 1 (bulletin.remark1). |
| remark2 | 备注2 | remark2 | string |  | Reserved remark field 2 (bulletin.remark2). |
| remark3 | 备注3 | remark3 | string |  | Reserved remark field 3 (bulletin.remark3). |
| remark4 | 备注4 | remark4 | string |  | Reserved remark field 4 (bulletin.remark4). |
| remark5 | 备注5 | remark5 | string |  | Reserved remark field 5 (bulletin.remark5). |
| status_cd | 状态 | status cd；status code | string | 枚举：公告状态 | Lifecycle status code of the bulletin (bulletin.status_cd), stored as string. '999' = pending review (待审核), '1000' = valid (有效), '2000' = invalid (无效), '2100' = revoked (撤销), '2200' = deleted (删除). See class BulletinStatus and object property bulletin_hasStatus. 源系统注释：状态，999-待审核，1000-有效，2000-无效，2100-撤销，2200-删除 |
| timing | 是否定时发布 | timing | integer |  | Flag indicating whether the bulletin is scheduled for timed publication (bulletin.timing). |
| top | 是否置顶 | top | integer |  | Flag indicating whether the bulletin is pinned to top (bulletin.top); reserved for future use. 源系统注释：是否置顶，预留 |
| update_staff | 更新人 | update staff | integer |  | Identifier of the staff member who last updated the bulletin (bulletin.update_staff). |
| update_time | 更新时间 | update time | dateTime |  | Last update timestamp of the bulletin record (bulletin.update_time). |
