# 数据表：公告接收对象表(bulletin_rcv_obj_rel)

- 物理表名：bulletin_rcv_obj_rel
- 中文名：公告接收对象表；英文名：Bulletin Rcv Obj Rel；Bulletin Receiving Object Relation
- 所属系统：物联网连接管理平台
- 用途：Association entity linking a bulletin to a receiving object (recipient). Each row records the delivery/read state of a bulletin for a recipient. Source table comment: 公告接收对象表.
- 主键：bulletin_obj_rel_id
- 外键（本表引用其他表）：
  - bulletin_rcv_obj_rel.bulletin_id = bulletin.bulletin_id（公告(bulletin)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| bulletin_obj_rel_id | 公告接收对象ID | bulletin obj rel id；bulletin receiving object relation id | integer | 主键 | Primary key. Column bulletin_rcv_obj_rel.bulletin_obj_rel_id; datatype xsd:integer. Source comment: 公告接收对象id. |
| create_staff | 创建人 | create staff；created by staff | integer |  | Column bulletin_rcv_obj_rel.create_staff; datatype xsd:integer. Identifier of the creating staff member. Source comment: 创建人. |
| create_time | 创建时间 | create time；creation time | dateTime |  | Column bulletin_rcv_obj_rel.create_time; datatype xsd:datetime. Record creation timestamp. Source comment: 创建时间. |
| rcv_name | 接收对象名称 | rcv name；receiving object name | string |  | Column bulletin_rcv_obj_rel.rcv_name; datatype xsd:string. Human-readable name of the receiving object. Source comment: 接收对象名称. |
| rcv_type | 接收对象类型 | rcv type；receiving object type | integer |  | Column bulletin_rcv_obj_rel.rcv_type; datatype xsd:integer. Categorical encoding: 0 = all people (所有人), 1 = normal account (普通账号); currently only 0 is supported. Source comment: 接收对象类型. |
| recive_obj_id | 接收对象标识 | recive obj id；receiving object identifier | integer |  | Column bulletin_rcv_obj_rel.recive_obj_id; datatype xsd:integer. Identifies the receiving object (recipient). Source comment: 接收对象标识. |
| remark | 备注 | remark | string |  | Column bulletin_rcv_obj_rel.remark; datatype xsd:string. Free-text remark. Source comment: 备注. |
| remark1 | 备注1 | remark1；remark 1 | string |  | Column bulletin_rcv_obj_rel.remark1; datatype xsd:string. Reserved field. Source comment: 备注1，预留字段. |
| remark2 | 备注2 | remark2；remark 2 | string |  | Column bulletin_rcv_obj_rel.remark2; datatype xsd:string. Reserved field. Source comment: 备注2，预留字段. |
| remark3 | 备注3 | remark3；remark 3 | string |  | Column bulletin_rcv_obj_rel.remark3; datatype xsd:string. Reserved field. Source comment: 备注3，预留字段. |
| remark4 | 备注4 | remark4；remark 4 | string |  | Column bulletin_rcv_obj_rel.remark4; datatype xsd:string. Reserved field. Source comment: 备注4，预留字段. |
| remark5 | 备注5 | remark5；remark 5 | string |  | Column bulletin_rcv_obj_rel.remark5; datatype xsd:string. Reserved field. Source comment: 备注5，预留字段. |
| status_cd | 状态 | status cd；status code | string |  | Column bulletin_rcv_obj_rel.status_cd; datatype xsd:string. Categorical status encoding: 1000 = unread (未读), 1100 = read (已读), 2100 = revoked (撤销), 2200 = deleted (删除). Source comment: 状态. |
| status_date | 状态变更时间 | status date；status change date | dateTime |  | Column bulletin_rcv_obj_rel.status_date; datatype xsd:datetime. Timestamp of the last status change. Source comment: 状态变更时间. |
| update_staff | 更新人 | update staff；updated by staff | integer |  | Column bulletin_rcv_obj_rel.update_staff; datatype xsd:integer. Identifier of the updating staff member. Source comment: 更新人. |
| update_time | 更新时间 | update time | dateTime |  | Column bulletin_rcv_obj_rel.update_time; datatype xsd:datetime. Record update timestamp. Source comment: 更新时间. |
| bulletin_id | 公告ID | bulletin rcv obj rel has Bulletin；has bulletin | integer | 外键→bulletin.bulletin_id | Foreign-key relationship from bulletin_rcv_obj_rel.bulletin_id to bulletin.bulletin_id. Links a receiving-object relation to the bulletin it delivers. Source comment: 公告id. |
