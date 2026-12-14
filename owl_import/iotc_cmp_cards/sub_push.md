# 数据表：订阅推送记录(sub_push)

- 物理表名：sub_push
- 中文名：订阅推送记录；英文名：Sub Push；Subscription Push Record
- 所属系统：物联网连接管理平台
- 用途：A record of a subscription push event (订阅推送记录表). Represents an ADD (subscribe) or DEL (unsubscribe) action for a customer subscription topic, including the callback URL, push status and lifecycle timestamps.
- 主键：record_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| action | 操作 | action | string |  | Subscription action (action, VARCHAR(128)). Categorical encoding: 'ADD' = subscribe (订阅), 'DEL' = unsubscribe (退订). |
| callback_url | 订阅推送地址 | callback url | string |  | Subscription push callback address (callback_url, VARCHAR(255)), URL-encoded. 源系统注释：订阅推送地址，UrlEncode转码 |
| create_date | 创建时间 | create date | dateTime |  | Record creation timestamp (create_date, DATETIME). |
| create_user | 创建人 | create user | integer |  | Identifier of the user who created the record (create_user, BIGINT). |
| cust_id | 客户id | cust id；customer id | string |  | Identifier of the customer owning the subscription (cust_id, VARCHAR(128)). |
| end_date | 订阅结束时间 | end date | dateTime |  | Subscription end time (end_date, DATETIME, format YYYYMMDDHH24MISS). Defaults to one year after the start time. 源系统注释：订阅结束时间，格式为YYYYMMDDHH24MISS，默认为系统当前时间后一年 |
| push_date | 最近一次推送时间 | push date | dateTime |  | Timestamp of the most recent push attempt (push_date, DATETIME). |
| push_status | 最近一次推送状态 | push status | string |  | Status of the most recent push attempt (push_status, VARCHAR(128)). |
| record_id | 主键 | record id | integer | 主键 | Primary key of the subscription push record (record_id, BIGINT UNSIGNED). Uniquely identifies each push record. |
| remark | 备注 | remark | string |  | Free-text remark (remark, VARCHAR(255)). |
| remark1 | 备注1 | remark1；remark 1 | string |  | Reserved remark field 1 (remark1, VARCHAR(255)). 源系统注释：备注1，预留字段 |
| remark2 | 备注2 | remark2；remark 2 | string |  | Reserved remark field 2 (remark2, VARCHAR(255)). 源系统注释：备注2，预留字段 |
| start_date | 订阅起始时间 | start date | dateTime |  | Subscription start time (start_date, DATETIME, format YYYYMMDDHH24MISS). Defaults to the current system time. 源系统注释：订阅起始时间，格式为YYYYMMDDHH24MISS，默认为系统当前时间 |
| status | 状态 | status | string |  | Record status (status, VARCHAR(32)). Categorical encoding: 'ON' = enabled (启用), 'OFF' = disabled (禁用). |
| sub_name | 订阅主题名称 | sub name；subscription name | string |  | Name of the subscription topic (sub_name, VARCHAR(128)). |
| sub_type | 订阅类型 | sub type；subscription type | integer |  | Subscription type (sub_type, BIGINT). Categorical integer encoding: 1 = 三码及卡状态 (three-code and card status). Consult source documentation for additional values. |
| transaction_id | 请求流水号 | transaction id | string |  | Request transaction serial number (transaction_id, VARCHAR(128)). |
| update_date | 更新时间 | update date | dateTime |  | Record last-update timestamp (update_date, DATETIME). |
| update_user | 更新人 | update user | integer |  | Identifier of the user who last updated the record (update_user, BIGINT). |
