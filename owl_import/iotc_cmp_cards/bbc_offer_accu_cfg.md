# 数据表：BBC套餐累积量类型表(bbc_offer_accu_cfg)

- 物理表名：bbc_offer_accu_cfg
- 中文名：BBC套餐累积量类型表；英文名：Bbc Offer Accu Cfg；BBC Offer Accumulation Configuration
- 所属系统：物联网连接管理平台
- 用途：Configuration of accumulation (accu) types for a BBC offer. Each row defines an accumulation type, its cycle type, in/out-of-package indicator (rn), tag and default value for a given offer.
- 源系统表注释：BBC套餐累积量类型表
- 主键：id
- 外键（本表引用其他表）：
  - bbc_offer_accu_cfg.offer_id = offer.offer_id（销售品/优惠方案(offer)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| accu_type_id | 累积量类型ID | accu type id；accumulation type id | integer |  | Identifier of the accumulation type (bbc_offer_accu_cfg.accu_type_id). Datatype xsd:integer; non-nullable. |
| accu_type_name | 累积量类型名称 | accu type name；accumulation type name | string |  | Human-readable name of the accumulation type (bbc_offer_accu_cfg.accu_type_name). Datatype xsd:string; non-nullable. |
| cycle_type_name | 周期类型名称 | cycle type name | string |  | Name of the accumulation cycle type (bbc_offer_accu_cfg.cycle_type_name). Datatype xsd:string; non-nullable. |
| default_value | 默认值 | default value | string |  | Default value applied for this accumulation configuration (bbc_offer_accu_cfg.default_value). Datatype xsd:string; non-nullable. |
| id | 主键ID | id | integer | 主键 | Primary key identifier of the BBC offer accumulation configuration row. Datatype xsd:integer; non-nullable. |
| offer_name | 套餐名 | offer name | string |  | Denormalized name of the owning offer (bbc_offer_accu_cfg.offer_name). Datatype xsd:string; non-nullable. |
| rn | 套内套外标识 | rn | string |  | Categorical indicator (bbc_offer_accu_cfg.rn) distinguishing in-package vs out-of-package accumulation: '1' = in-package, '2' = out-of-package. Datatype xsd:string; non-nullable. 源系统注释：1：套内，2：套外 |
| tag | 类型 | tag | string |  | Categorical type tag of the accumulation configuration (bbc_offer_accu_cfg.tag). Datatype xsd:string; non-nullable. |
| offer_id | 套餐ID | bbc offer accu cfg has Offer；has offer | integer | 外键→offer.offer_id | Foreign-key relationship from bbc_offer_accu_cfg.offer_id to offer.offer_id, linking the accumulation configuration to its owning offer. Non-nullable. |
