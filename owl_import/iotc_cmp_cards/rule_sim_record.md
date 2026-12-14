# 数据表：规则卡号集合表(rule_sim_record)

- 物理表名：rule_sim_record
- 中文名：规则卡号集合表；英文名：Rule Sim Record；Rule SIM Record
- 所属系统：物联网连接管理平台
- 用途：A record in the rule SIM card-number set (规则卡号集合表). Represents a SIM card number (msisdn) that triggered a given rule, together with audit metadata and sharding information.
- 主键：record_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_staff | 创建账号ID | create staff | integer |  | Account ID of the creator; stores the user_id of the rule creator (创建账号ID). |
| create_time | 创建时间 | create time | dateTime |  | Timestamp when the record was created (创建时间). |
| msisdn | 触发规则卡号 | msisdn | string |  | The SIM card number (MSISDN) that triggered the rule (触发规则的卡号). |
| record_id | 记录主键 | record id | integer | 主键 | Primary key of the rule SIM record; assigned from a global sequence (主键，取全局序列). |
| remark | 备注 | remark | string |  | Free-text remark for the record (备注). |
| rule_id | 规则主键ID | rule id | integer |  | Identifier of the rule that this SIM record belongs to (规则主键id). |
| shard | 分片键 | shard | integer |  | Sharding key; derived from rule_id and used for sharding logic (分片键，取rule_id). |
| update_staff | 更新账号ID | update staff | integer |  | Account ID of the last updater (更新账号ID). |
| update_time | 最近更新时间 | update time | dateTime |  | Timestamp of the most recent update (最近更新时间). |
