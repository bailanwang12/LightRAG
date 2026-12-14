# 数据表：规则触发记录表(rule_record)

- 物理表名：rule_record
- 中文名：规则触发记录表；英文名：Rule Record
- 所属系统：物联网连接管理平台
- 用途：A record of a rule trigger event. Captures the rule that fired, the target card (msisdn), the notification message, the action destination, delivery state and retry count, plus audit fields. Source table 'rule_record' (规则触发记录表).
- 主键：record_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| action_dest | 动作地址 | action dest；action destination | string |  | Destination of the action, holding a URL or an email address. Column rule_record.action_dest; datatype xsd:string. |
| create_staff | 创建账号ID | create staff | integer |  | Account ID of the creator (stores the rule creator's user_id). Column rule_record.create_staff; datatype xsd:integer. |
| create_time | 创建时间 | create time | dateTime |  | Creation timestamp of the record. Column rule_record.create_time; datatype xsd:datetime. |
| cust_id | 归属企业ID | cust id；customer id | integer |  | Identifier of the owning enterprise/customer. Column rule_record.cust_id; datatype xsd:integer. |
| err_info | 失败原因 | err info；error info | string |  | Failure reason, truncated to 256 characters. Column rule_record.err_info; datatype xsd:string. |
| msg_info | 提醒消息 | msg info；message info | string |  | Notification message content produced by the rule. Column rule_record.msg_info; datatype xsd:string. |
| msisdn | 触发规则卡号 | msisdn | string |  | Card number (MSISDN) that triggered the rule. Column rule_record.msisdn; datatype xsd:string. |
| origin_content | 触发原文 | origin content | string |  | Original content that triggered the rule. Column rule_record.origin_content; datatype xsd:string. |
| record_id | 记录主键 | record id | integer | 主键 | Primary key of the rule trigger record; global sequence value. Column rule_record.record_id; datatype xsd:integer. |
| remark | 备注 | remark | string |  | Free-text remark. Column rule_record.remark; datatype xsd:string. |
| rule_id | 规则主键ID | rule id | integer |  | Identifier of the rule that triggered this record. Column rule_record.rule_id; datatype xsd:integer. |
| send_num | 发送次数 | send num；send number | integer |  | Number of send attempts; retries do not exceed 3. Column rule_record.send_num; datatype xsd:integer. 源系统注释：发送次数，重试次数不超过3次 |
| send_state | 发送状态 | send state | string |  | Delivery state code: 1000 = pending send (待发送); 2000 = sending (发送中); 3000 = send succeeded (发送成功); 4000 = send failed (发送失败). Column rule_record.send_state; datatype xsd:string. |
| send_time | 发送时间 | send time | dateTime |  | Timestamp when the notification was sent. Column rule_record.send_time; datatype xsd:datetime. |
| shard | 分片键 | shard | integer |  | Sharding key; derived from cust_id for sharding logic. Column rule_record.shard; datatype xsd:integer. |
| status_cd | 状态 | status cd；status code | string |  | Record status code: 1000 = valid (有效); 1100 = invalid (无效). Column rule_record.status_cd; datatype xsd:string. |
| supplier_nbr | 供应商标识 | supplier nbr；supplier number | string |  | Supplier identifier associated with the rule. Column rule_record.supplier_nbr; datatype xsd:string. |
| update_staff | 更新账号ID | update staff | integer |  | Account ID of the last updater. Column rule_record.update_staff; datatype xsd:integer. |
| update_time | 最近更新时间 | update time | dateTime |  | Last update timestamp of the record. Column rule_record.update_time; datatype xsd:datetime. |
