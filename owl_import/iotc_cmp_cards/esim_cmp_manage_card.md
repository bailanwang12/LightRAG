# 数据表：eSIM代管卡资源表(esim_cmp_manage_card)

- 物理表名：esim_cmp_manage_card
- 中文名：eSIM代管卡资源表；英文名：Esim Cmp Manage Card；eSIM Managed Card Resource
- 所属系统：物联网连接管理平台
- 用途：Represents a managed eSIM card resource record from the source table 'esim_cmp_manage_card' (esim代管卡资源表). Each instance describes a managed card with its ICCID, EID, MSISDN, IMSI, supplier, terminal customer, usage direction, profile type, and lifecycle status.
- 主键：record_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date | dateTime |  | Creation timestamp of the record (create_date, DATETIME). |
| create_user | 创建人 | create user | integer |  | Identifier of the user who created the record (create_user, BIGINT). |
| direction | 使用方向 | direction；usage direction | string |  | Usage direction of the card (direction, VARCHAR(32)). |
| eid | EID | eid；EID | string |  | eUICC Identifier of the device associated with the card (eid, VARCHAR(256)). |
| iccid | 卡ICCID | iccid；ICCID | string |  | Integrated Circuit Card Identifier of the card (iccid, VARCHAR(256)). |
| msisdn | 卡号码 | msisdn；MSISDN | string |  | Mobile subscriber number of the card (msisdn, VARCHAR(256)). |
| oimsi | 卡IMSI | oimsi；IMSI | string |  | International Mobile Subscriber Identity of the card (oimsi, VARCHAR(256)). |
| profile_type | 卡类型 | profile type | string |  | Card profile type (profile_type, VARCHAR(32)). Categorical encoding, e.g. 1:bootstrap, 2:operation. 源系统注释：类型 |
| record_id | 主键 | record id | integer | 主键 | Primary key of the managed card record (record_id, BIGINT UNSIGNED). Uniquely identifies each EsimCmpManageCard instance. |
| remark | 备注 | remark | string |  | Free-text remark for the record (remark, VARCHAR(255)). |
| status_cd | 卡状态 | status cd；status code | string |  | Lifecycle status code of the card (status_cd, VARCHAR(32)). Categorical encoding: 0 = unused (未使用), 1 = used (已使用). 源系统注释：状态 0:未使用 1:已使用 |
| supplier_id | 代管供应商ID | supplier id；managed supplier id | integer |  | Identifier of the managed-card supplier (supplier_id, BIGINT) providing this card. |
| sync_time | 同步时间 | sync time | dateTime |  | Timestamp of the last synchronization of the card record (sync_time, DATETIME). |
| update_date | 更新时间 | update date | dateTime |  | Last update timestamp of the record (update_date, DATETIME). |
| update_user | 更新人 | update user | integer |  | Identifier of the user who last updated the record (update_user, BIGINT). |
| use_cust_id | 终端客户ID | use cust id；terminal customer id | integer |  | Identifier of the terminal customer (use_cust_id, BIGINT) that uses this managed card. |
