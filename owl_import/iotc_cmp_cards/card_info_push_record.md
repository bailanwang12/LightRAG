# 数据表：号卡信息推送记录表(card_info_push_record)

- 物理表名：card_info_push_record
- 中文名：号卡信息推送记录表；英文名：Card Info Push Record
- 所属系统：物联网连接管理平台
- 用途：Record of a push of SIM card information to an external supplier/system (号卡信息推送记录表). Each instance captures one push attempt for a card identified by ICCID, including the payload, status, retry count and response.
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| ac | AC码 | ac | string |  | AC code / activation code information associated with the card push (ac). |
| create_date | 创建时间 | create date | dateTime |  | Timestamp when the push record was created (创建时间). |
| cust_id | 终端客户标识 | cust id；customer id | integer |  | Identifier of the end customer (终端客户标识) that owns the card being pushed (cust_id). |
| iccid | ICCID | iccid | string |  | Integrated Circuit Card Identifier of the SIM/eSIM card the push concerns (iccid). |
| id | 主键ID | id；card info push record id | integer | 主键 | Primary key identifier of the push record (id; BIGINT UNSIGNED). |
| push_date | 推送时间 | push date | dateTime |  | Timestamp when the push was performed (推送时间). |
| push_msg | 推送报文 | push msg；push message | string |  | Serialized payload/message body sent in the push (推送报文). |
| push_result | 响应结果 | push result | string |  | Response result returned by the receiving system for the push (响应结果). |
| push_status | 推送状态 | push status | string |  | Categorical code of the push status (推送状态). Encoding: '0' = not pushed (未推送), '1' = pushed (已推送), '2' = push failed (推送失败). 源系统注释：推送状态：0：未推送  1已推送  2推送失败 |
| retry_time | 重试次数 | retry time；retry count | integer |  | Number of retries performed for this push (重试次数); default maximum is 3 retries. 源系统注释：重试次数-默认最多重试3次 |
| supplier_id | 供应商ID | supplier id | string |  | Identifier of the supplier the card information is pushed to (供应商id). Stored as string in this table. |
| type | 推送类型 | type；push type | string |  | Categorical code of the push type (推送类型). Known encoding: '1' = synchronize Changan eSIM AC code information (同步长安eSIM-AC码信息). 源系统注释：推送类型：1.同步长安eSIM-AC码信息 |
