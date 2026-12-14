# 数据表：API网关服务(gw_service)

- 物理表名：gw_service
- 中文名：API网关服务；英文名：Gw Service；Gateway Service
- 所属系统：物联网连接管理平台
- 用途：An API gateway service registered in the gateway. Represents a service exposed through the API gateway, identified by a gateway service id and name, with lifecycle audit fields (create/update user and date) and an enable/disable status.
- 源系统表注释：API网关服务
- 主键：record_id

## 字段

| 字段 | 中文名 | 英文名 | 类型 | 键/约束 | 说明 |
|---|---|---|---|---|---|
| create_date | 创建时间 | create date | dateTime |  | Timestamp when the record was created. Column gw_service.create_date; datatype xsd:datetime. |
| create_user | 创建人 | create user | integer |  | Identifier of the user who created the record. Column gw_service.create_user; datatype xsd:integer. |
| gw_serv_id | 网关服务id | gw serv id；gateway service id | string |  | Business identifier of the gateway service. Column gw_service.gw_serv_id; datatype xsd:string. |
| gw_serv_name | 网关服务名称 | gw serv name；gateway service name | string |  | Human-readable name of the gateway service. Column gw_service.gw_serv_name; datatype xsd:string. |
| record_id | 主键 | record id | integer | 主键 | Primary key of the gateway service record. Column gw_service.record_id; datatype xsd:integer. |
| remark | 备注 | remark | string |  | Free-text remark for the gateway service. Column gw_service.remark; datatype xsd:string. |
| status | 状态 | status | string |  | Lifecycle status of the gateway service. Categorical string encoding: 'ON' = enabled, 'OFF' = disabled. Column gw_service.status; datatype xsd:string. |
| update_date | 变更时间 | update date | dateTime |  | Timestamp when the record was last modified. Column gw_service.update_date; datatype xsd:datetime. |
| update_user | 修改人 | update user | integer |  | Identifier of the user who last modified the record. Column gw_service.update_user; datatype xsd:integer. |
