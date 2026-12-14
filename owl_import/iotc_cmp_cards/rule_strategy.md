# 数据表：规则策略表(rule_strategy)

- 物理表名：rule_strategy
- 中文名：规则策略表；英文名：Rule Strategy
- 所属系统：物联网连接管理平台
- 用途：A rule strategy instance (规则策略表). Defines a supplier-side rule that monitors a usage metric for an object (enterprise, package, or SIM card) and triggers an action when a threshold is reached.
- 主键：rule_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| action_dest | 动作地址 | action dest；action destination | string |  | Action destination (action_dest); stores a URL according to the action type. |
| action_type | 动作类型 | action type | integer |  | Action type (action_type), integer-encoded: 1 = API reminder (API提醒). |
| create_staff | 创建账号ID | create staff | integer |  | Identifier of the account that created the record (create_staff). |
| create_time | 创建时间 | create time | dateTime |  | Creation timestamp (create_time). |
| cust_id | 归属企业ID | cust id；customer id | integer |  | Owning enterprise identifier (cust_id). |
| ext_cust_id | 外部供应商客户标识 | ext cust id；external customer id | string |  | External supplier customer identifier (ext_cust_id). |
| obj_desc | 对象描述 | obj desc；object description | string |  | Object description (obj_desc) used as the supplier-side object identifier. |
| obj_id | 对象ID | obj id；object id | integer |  | Identifier of the monitored object (obj_id); interpretation depends on obj_type. |
| obj_type | 对象类型 | obj type；object type | integer |  | Type of the monitored object (obj_type), integer-encoded: 1 = enterprise (企业); 2 = package (套餐); 3 = SIM card (SIM卡). |
| remark | 备注 | remark | string |  | Free-text remark (remark). |
| rule_id | 规则策略ID | rule id | integer | 主键 | Primary key of the rule strategy (rule_id); globally sequenced identifier. Unique per RuleStrategy. |
| rule_name | 规则策略名称 | rule name | string |  | Instance name of the rule strategy (rule_name); spaces are not permitted. |
| rule_state | 规则状态 | rule state | string |  | Rule state (rule_state), string-encoded: 1000 = enabled (启用); 2000 = disabled (停用); defaults to enabled. 源系统注释：规则状态：1000 启用；2000 停用 默认启用 |
| rule_sub_type | 规则子类型 | rule sub type | integer |  | Rule sub-type (rule_sub_type), integer-encoded: 101 = monthly data usage (月数据用量); 201 = monthly SMS usage (月短信用量); 301 = monthly voice usage (月语音用量). |
| rule_type | 规则类别 | rule type | integer |  | Rule category (rule_type), integer-encoded: 1 = data (数据); 2 = SMS (短信); 3 = voice (语音). |
| rule_value | 阈值 | rule value | string |  | Threshold value(s) (rule_value); multiple values are comma-separated, up to three values. |
| state_time | 状态修改时间 | state time | dateTime |  | Timestamp of the last rule state change (state_time). |
| supplier_nbr | 供应商标识 | supplier nbr；supplier number | string |  | Supplier identifier (supplier_nbr) that owns the rule. |
| supplier_rule_name | 供应商侧规则名称 | supplier rule name | string |  | Rule name as created on the supplier side (supplier_rule_name), formatted as iotc_ruleName_ruleId. |
| supplier_rule_no | 供应商侧规则标识 | supplier rule no；supplier rule number | string |  | Supplier-side rule identifier (supplier_rule_no). |
| update_staff | 更新账号ID | update staff | integer |  | Identifier of the account that last updated the record (update_staff). |
| update_time | 最近更新时间 | update time | dateTime |  | Last update timestamp (update_time). |
| value_type | 阈值类型 | value type | integer |  | Threshold value type (value_type), integer-encoded: 1 = fixed value (固定值). |
