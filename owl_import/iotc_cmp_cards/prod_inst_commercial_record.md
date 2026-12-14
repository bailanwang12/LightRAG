# 数据表：转商号卡记录(prod_inst_commercial_record)

- 物理表名：prod_inst_commercial_record
- 中文名：转商号卡记录；英文名：Prod Inst Commercial Record；Product Instance Commercial Record
- 所属系统：物联网连接管理平台
- 用途：Record of converting a product instance to a commercial (business) number card. Each row captures a push attempt of commercial record data to an external target.
- 源系统表注释：转商号卡记录
- 主键：id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date | dateTime |  | Timestamp when the record was created. Column prod_inst_commercial_record.create_date; datatype xsd:dateTime. |
| id | id | id；record id | integer | 主键 | Primary key identifier of the commercial record. Column prod_inst_commercial_record.id; datatype xsd:integer. |
| prod_inst_id | 产品实例id | prod inst id；product instance id | integer |  | Identifier of the product instance being converted. Column prod_inst_commercial_record.prod_inst_id; datatype xsd:integer. |
| push_status_cd | 推送状态 | push status cd；push status code | string |  | Categorical status code of the push attempt. Encoded values: '0' = not pushed (未推送), '1' = push succeeded (推送成功), '2' = push failed (推送失败). Column prod_inst_commercial_record.push_status_cd; datatype xsd:string. 源系统注释：0 未推送，1 推送成功，2推送失败 |
| push_target | 推送目标 | push target | string |  | Identifier or address of the external target to which the record is pushed. Column prod_inst_commercial_record.push_target; datatype xsd:string. |
| push_target_type | 推送目标类型 | push target type | string |  | Categorical type of the push target. Column prod_inst_commercial_record.push_target_type; datatype xsd:string. |
| remark | 备注 | remark | string |  | Free-text remark for the record. Column prod_inst_commercial_record.remark; datatype xsd:string. |
| shard1 | 产品实例分片键 | shard1；product instance shard key | integer |  | Sharding key for the product instance. Column prod_inst_commercial_record.shard1; datatype xsd:integer. |
| update_date | 更新时间 | update date | dateTime |  | Timestamp when the record was last updated. Column prod_inst_commercial_record.update_date; datatype xsd:dateTime. |
