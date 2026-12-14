# 数据表：报价服务权限配置(offer_serv_priv_cfg)

- 物理表名：offer_serv_priv_cfg
- 中文名：报价服务权限配置；英文名：Offer Serv Priv Cfg；Offer Service Privilege Configuration
- 所属系统：物联网连接管理平台
- 用途：Configuration granting a service offer (service_offer) to a sales offer (offer) for a specific object (customer/address/region/channel), with validity window and status. Source table comment: 报价服务权限配置.
- 主键：offer_serv_priv_cfg_id
- 外键（本表引用其他表）：
  - offer_serv_priv_cfg.offer_id = offer.offer_id（销售品/优惠方案(offer)）
  - offer_serv_priv_cfg.service_offer_id = service_offer.service_offer_id（受理业务类型配置(service_offer)）

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| address_id | 供应商ID | address id；address ID | string |  | Column offer_serv_priv_cfg.address_id; 供应商id 默认0表示通用 (verify: source gloss says supplier id, property name says address); supplier/address identifier; value 0 denotes a generic configuration; datatype xsd:string. 源系统注释：供应商id 默认0表示通用 |
| apply_region_id | 区域ID | apply region id；apply region ID | integer |  | Column offer_serv_priv_cfg.apply_region_id; 区域ID; region to which the privilege configuration applies; datatype xsd:integer. |
| channel | 渠道 | channel | string |  | Column offer_serv_priv_cfg.channel; 渠道; sales/service channel to which the privilege applies; datatype xsd:string. |
| create_date | 创建时间 | create date | dateTime |  | Column offer_serv_priv_cfg.create_date; 创建时间; record creation timestamp; datatype xsd:datetime. |
| create_staff | 创建工号 | create staff | integer |  | Column offer_serv_priv_cfg.create_staff; 创建工号; staff identifier that created the record; datatype xsd:integer. |
| crt_version | 创建版本号 | crt version；creation version | string |  | Column offer_serv_priv_cfg.crt_version; 版本号; version number at creation; datatype xsd:string. |
| eff_date | 生效时间 | eff date；effective date | dateTime |  | Column offer_serv_priv_cfg.eff_date; 生效时间; start of the validity window; datatype xsd:datetime. |
| exp_date | 失效时间 | exp date；expiration date | dateTime |  | Column offer_serv_priv_cfg.exp_date; 失效时间; end of the validity window; datatype xsd:datetime. |
| ext_cust_id | 外部客户编码 | ext cust id；external customer ID | string |  | Column offer_serv_priv_cfg.ext_cust_id; 外部客户编码 默认0表示通用; external customer code; value 0 denotes a generic configuration; datatype xsd:string. 源系统注释：外部客户编码 默认0表示通用 |
| obj_id | 对象ID | obj id；object ID | string |  | Column offer_serv_priv_cfg.obj_id; 对象ID; identifier of the target object, interpreted according to obj_type; datatype xsd:string. |
| obj_type | 对象类型 | obj type；object type | string |  | Column offer_serv_priv_cfg.obj_type; 对象类型; type of the target object the privilege applies to (e.g. customer/address/region); datatype xsd:string. |
| offer_serv_priv_cfg_id | 销售品主服务配置ID | offer serv priv cfg id；offer service privilege configuration ID | integer | 主键 | Primary key. Column offer_serv_priv_cfg.offer_serv_priv_cfg_id; 销售品主服务配置ID; datatype xsd:integer. |
| oper_type | 操作类型 | oper type；operation type | string |  | Column offer_serv_priv_cfg.oper_type; 操作类型; operation type applied to the target object (e.g. add/delete/modify); datatype xsd:string. |
| remark | 备注 | remark | string |  | Column offer_serv_priv_cfg.remark; 备注; free-text remarks; datatype xsd:string. |
| shard1 | 分片键1 | shard1；shard key 1 | integer |  | Column offer_serv_priv_cfg.shard1; 分片键; first database sharding key; datatype xsd:integer. |
| shard2 | 分片键2 | shard2；shard key 2 | integer |  | Column offer_serv_priv_cfg.shard2; 分片键; second database sharding key; datatype xsd:integer. |
| status_cd | 状态 | status cd；status code | string |  | Column offer_serv_priv_cfg.status_cd; 状态; lifecycle status code of the configuration record; datatype xsd:string. |
| status_date | 状态时间 | status date | dateTime |  | Column offer_serv_priv_cfg.status_date; 状态时间; timestamp of the last status change; datatype xsd:datetime. |
| tenant_id | 租户ID | tenant id；tenant ID | integer |  | Column offer_serv_priv_cfg.tenant_id; 租户ID; tenant (multi-tenancy) identifier; datatype xsd:integer. |
| update_date | 更新时间 | update date | dateTime |  | Column offer_serv_priv_cfg.update_date; 更新时间; last modification timestamp; datatype xsd:datetime. |
| update_staff | 更新工号 | update staff | integer |  | Column offer_serv_priv_cfg.update_staff; 更新工号; staff identifier that last updated the record; datatype xsd:integer. |
| use_cust_id | 终端客户ID | use cust id；use customer ID | integer |  | Column offer_serv_priv_cfg.use_cust_id; 终端客户id 默认0表示通用; end-customer identifier; value 0 denotes a generic (all-customer) configuration; datatype xsd:integer. 源系统注释：终端客户id 默认0表示通用 |
| use_version | 使用版本号 | use version；in-use version | string |  | Column offer_serv_priv_cfg.use_version; 版本号; version number currently in use; datatype xsd:string. |
| offer_id | 销售品ID | offer serv priv cfg has Offer；has offer | integer | 外键→offer.offer_id | Foreign-key relationship from offer_serv_priv_cfg.offer_id to offer.offer_id; the sales offer (销售品) to which this privilege configuration applies. |
| service_offer_id | 服务ID | offer serv priv cfg has Service Offer；has service offer | integer | 外键→service_offer.service_offer_id | Foreign-key relationship from offer_serv_priv_cfg.service_offer_id to service_offer.service_offer_id; the service offer (服务) being granted. Nullable in source. |
