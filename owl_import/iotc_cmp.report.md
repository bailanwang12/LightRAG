# 本体转换报告

## 统计

- tables: 79
- columns: 1297
- foreign_keys: 20
- enums: 6
- subsets: 3
- chunks: 81
- entities: 937
- relationships: 902
- column_entities: 849
- relation_vectors_after_prune: 54
- max_chunk_tokens: 2875

## 中文名来源

- 本体自带：370
- LLM 补全：1015
- 仍缺中文名：0

## 带源系统补充说明的条目

- B2B2C主套餐配置表(b2b2c_offer_config)：源系统表注释：B2B2C主套餐配置表
- 批量查询参数(batch_param)：源系统表注释：批量查询参数
- 批量查询(batch_query)：源系统表注释：批量查询
- 批量任务明细(batch_task_list)：源系统表注释：批量任务明细表，主任务上传excel记录落表到子任务表，进行子任务处理记录
- 批量主任务表(batch_task_order)：源系统表注释：批量主任务表,用来记录客户发起的批量主任务
- BBC套餐累积量类型表(bbc_offer_accu_cfg)：源系统表注释：BBC套餐累积量类型表
- 计费订购可选包(billing_optional_package)：源系统表注释：计费订购可选包表
- 计费充值日志表(billing_recharge_log)：源系统表注释：计费充值日志表
- 批量模板字段定义(cmp_batch_field)：源系统表注释：批量模板字段定义表
- 批量模板字段关系表(cmp_battmpl_field)：源系统表注释：批量模板字段关系表
- MTS套餐配置(cmp_mts_offer_config)：源系统表注释：mts套餐配置
- webbing套餐配置(cmp_webbing_offer_config)：源系统表注释：webbing套餐配置
- yoocar套餐配置(cmp_yoocar_offer_config)：源系统表注释：yoocar套餐配置
- SFTP推送MVNE用量数据配置表(data_push_sftp_config)：源系统表注释：sftp推送mvne用量数据配置表
- eSIM卡实例表(esim_inst)：源系统表注释：esim卡实例表
- eSIM操作记录表(esim_record)：源系统表注释：esim操作记录表
- API网关服务(gw_service)：源系统表注释：API网关服务
- API网关账号(gw_user)：源系统表注释：API网关账号
- IoT-CMP接口执行日志表(iotc_cmp_api_log)：源系统表注释：IoT-CMP 接口/方法执行日志表
- 菜单(menu)：源系统表注释：菜单表
- 国家供应商编码字典(network_country_operator_code)：源系统表注释：国家供应商编码字典表
- 产销品关系表(offer_prod_rel)：源系统表注释：产销品关系表
- 操作表(operation)：源系统表注释：操作表
- 套餐达量提醒日志表(package_threshold_alert)：源系统表注释：套餐达量提醒日志表
- 转商号卡记录(prod_inst_commercial_record)：源系统表注释：转商号卡记录
- 产品关系表(prod_rel)：源系统表注释：产品关系表
- 推送失败重试记录(push_fail_retry)：源系统表注释：推送失败重试记录表
- 短信发送记录表(sms_record)：源系统表注释：短信发送记录表
- 系统账号第三方平台绑定(sys_user_platform_bind)：源系统表注释：系统账号第三方平台绑定表
- 账号表(system_user)：源系统表注释：账号表
- Webhook推送记录表(webhook_record)：源系统表注释：webhook推送记录表
- attr_spec.is_display(是否显示)：源系统注释：0：不显示 1：显示
- attr_spec.is_edit(是否可编辑)：源系统注释：0：不可编辑 1：可编辑
- attr_spec.is_only_cmp(是否CMP内部属性)：源系统注释：CMP内部属性，0：不是，1：是
- attr_spec.shard1(分片键1)：源系统注释：分片键1，固定值-1。
- attr_spec.shard2(分片键2)：源系统注释：分片键2，固定值-1。
- attr_value.par_attr_value_id(上级属性值标识)：源系统注释：上级属性值标识，默认
- attr_value.shard1(分片键1)：源系统注释：分片键1，固定值-1。
- attr_value.shard2(分片键2)：源系统注释：分片键2，固定值-1。
- b2b2c_offer_config.offer_type(套餐类型)：源系统注释：套餐类型 11:主套餐,12:可选包
- batch_item_inst.row_params(查询行参数)：源系统注释：查询行参数,多列以分隔符“|#|”隔开
- batch_param.required(是否必填)：源系统注释：是否必填(1是，0否)
- batch_query.delimiter(分隔符)：源系统注释：分隔符(当文件类型为txt时，分隔符需要设置)
- batch_sheet.output_fields(输出属性列)：源系统注释：输出属性列,多列以分隔符“|#|”隔开
- batch_sheet.sheet_id(sheet序号)：源系统注释：sheet序号(从0开始递增)
- batch_sheet.sheet_name(sheet名称)：源系统注释：sheet名称(与查询类型一致)
- batch_task.retry_count(重试次数)：源系统注释：重试次数，默认是0，不大于任务配置重试次数
- batch_task.shard(分片键)：源系统注释：分片键，对应create_staff
- batch_task.task_content(任务内容)：源系统注释：导入、批量查询是URL 导出是参数内容
- batch_task.task_priority(任务优先级)：源系统注释：任务优先级 1 普通（默认） 2 高 3 紧急
- batch_task.task_status(任务状态)：源系统注释：任务状态 1 已接受 2 处理中 3 处理完成 4 处理失败
- batch_task.task_type(任务类型)：源系统注释：任务类型
- batch_task_config.shard(分片键)：源系统注释：分片键，对应create_staff
- batch_task_config.task_type(任务类型)：源系统注释：1 导出 2 受理 3 批量查询
- bbc_offer_accu_cfg.rn(套内套外标识)：源系统注释：1：套内，2：套外
- billing_recharge_log.state(充值状态)：源系统注释：充值状态：0：初始  1完成 2错单
- bulletin.bulletin_type(公告类型)：源系统注释：公告类型，0-企业公告，只支持0
- bulletin.publish_type(发布类型)：源系统注释：发布类型，0-所有人，1-普通账号，目前只支持0-所有人
- bulletin.status_cd(状态)：源系统注释：状态，999-待审核，1000-有效，2000-无效，2100-撤销，2200-删除
- bulletin.top(是否置顶)：源系统注释：是否置顶，预留
- busi_attr_link_rela.a_type(源对象类型)：源系统注释：1000:销售品 2000:产品
- busi_attr_link_rela.shard1(分片键1)：源系统注释：分片键1，固定值-1。
- busi_attr_link_rela.shard2(分片键2)：源系统注释：分片键2，固定值-1。
- busi_attr_link_rela.z_type(目标对象类型)：源系统注释：1000:销售品 2000:产品
- busi_entry_rstr.address_id(供应商ID)：源系统注释：供应商id，默认 0通用
- busi_entry_rstr.ext_cust_id(外部供应商ID)：源系统注释：外部供应商id,默认0通用
- busi_entry_rstr.use_cust_id(终端客户ID)：源系统注释：终端客户id，默认0 通用
- busi_entry_rstr_template.data_type(值类型)：源系统注释：值类型 1 新增 2 回填 默认 1
- busi_entry_rstr_template.obj_type(对象类型)：源系统注释：对象类型 1000=主套餐类 1001=主套餐属性类 1200=附属套餐类 1201=附属套餐属性类 1300=接入产品类 1301=接入产品属性类 1500=功能产品类 1501=功能产品属性类
- busi_entry_rstr_template.oper_type(操作方式)：源系统注释：订购配置1000，退订配置1100，修改配置1200
- busi_entry_rstr_template.status_cd(状态)：源系统注释：状态 1000有效 1100无效
- card_info_push_record.push_status(推送状态)：源系统注释：推送状态：0：未推送  1已推送  2推送失败
- card_info_push_record.retry_time(重试次数)：源系统注释：重试次数-默认最多重试3次
- card_info_push_record.type(推送类型)：源系统注释：推送类型：1.同步长安eSIM-AC码信息
- cmp_battmpl_field.action_trans(业务转换规则)：源系统注释：业务转换规则字段用于记录当前模板对应字段是否涉及业务转换，业务转换即通过excel录入字段类型转换成对应的服务提供标识，例如达量断网业务，excel录入的action字段为，表示新增，2表示修改，3表示删除，则该字段配置为 1=1031000116#2=1031000118#3=1031000118
- cmp_yoocar_offer_config.crm_offer_id(CRM销售品ID)：源系统注释："IOTC-CRM系统销售品ID"
- data_push_sftp_config.status_cd(记录状态)：源系统注释：记录状态,1000有效,其他无效
- esim_cmp_manage_card.profile_type(卡类型)：源系统注释：类型
- esim_cmp_manage_card.status_cd(卡状态)：源系统注释：状态 0:未使用 1:已使用
- esim_record.req_type(请求类型)：源系统注释：请求类型 0 Profile下载操作请求 1 Profile启用/禁用/删除操作请求 2 EID状态同步通知
- esim_record.seed_status(种子号状态)：源系统注释：种子号状态: 0 非种子号; 1 种子号
- gw_user.status(状态)：源系统注释：状态（ON-启用，OFF-禁用）
- gw_user.user_type(用户类型)：源系统注释：用户类型：1-企业用户(默认)，2-平台用户
- menu.remark1(备注1)：源系统注释：备注1，预留字段，初始化为0，0-非独立菜单，1-独立菜单(不在左侧菜单列表出现的菜单，如下载管理在右上角)
- mts_auth_info.remark1(备注1)：源系统注释：备注1，预留字段
- offer_prod_rel.prod_exist_type(产品入网限制类型)：源系统注释：标识产品入网限制，1000:新装  1100:在用 1200:新装&在用
- offer_prod_rel.rel_type(关系类型)：源系统注释：关系类型   1000：构成 1100：使用
- offer_rel_rely.address_id(供应商ID)：源系统注释：供应商id 默认0表示通用
- offer_rel_rely.ext_cust_id(外部客户编码)：源系统注释：外部客户编码 默认0表示通用
- offer_rel_rely.use_cust_id(终端客户ID)：源系统注释：终端客户id 默认0表示通用
- offer_serv_priv_cfg.address_id(供应商ID)：源系统注释：供应商id 默认0表示通用
- offer_serv_priv_cfg.ext_cust_id(外部客户编码)：源系统注释：外部客户编码 默认0表示通用
- offer_serv_priv_cfg.use_cust_id(终端客户ID)：源系统注释：终端客户id 默认0表示通用
- offer_sku_attr.attr_id(属性ID)：源系统注释：88220
- oper_log.result_code(结果编码)：源系统注释：结果编码，0-成功，1-失败
- oper_log.shard(分片键)：源系统注释：分片键，用账号id分片
- priv_grant.platform_type(平台类型)：源系统注释：平台类型：1001-飞书
- priv_grant.status_cd(状态)：源系统注释：状态，1000-有效，1100-无效
- privilege.can_grant(是否允许授权)：源系统注释：是否允许授权，0不允许，1允许
- privilege.priv_type(权限类型)：源系统注释：权限类型(操作权限)，菜单：1000 控件：2000
- privilege.remark1(备注1)：源系统注释：备注1，预留字段
- privilege.remark2(备注2)：源系统注释：备注2，预留字段
- privilege.remark3(备注3)：源系统注释：备注3，预留字段
- privilege.remark4(备注4)：源系统注释：备注4，预留字段
- privilege.remark5(备注5)：源系统注释：备注5，预留字段
- prod_inst_commercial_record.push_status_cd(推送状态)：源系统注释：0 未推送，1 推送成功，2推送失败
- prod_rel.address_id(供应商ID)：源系统注释：供应商id 默认0表示通用
- prod_rel.ext_cust_id(外部客户编码)：源系统注释：外部客户编码 默认0表示通用
- prod_rel.rel_type(产品关系类型)：源系统注释：产品关系类型：主从关系、互斥关系、构成关系、依赖关系等等。 attr_nbr = PRD-0007 100100 可选依赖关系 100300 构成关系 100500 群子关系 100600 主从关系 200000 互斥关系 100000 强制依赖关系 101100 绑定关系 101200 共线关系 101300 代付费关系 101400 同号关系 101500 同前缀关系
- prod_rel.use_cust_id(终端客户ID)：源系统注释：终端客户id 默认0表示通用
- role.role_level(角色级别)：源系统注释：1-一级管理员，2-二级普通用户
- role.role_type(角色类型)：源系统注释：预留字段，角色类型，0-超级管理员，1-运营商角色，2-企业客户角色，国际CMP只有2-企业客户角色，默认值2
- rule_record.send_num(发送次数)：源系统注释：发送次数，重试次数不超过3次
- rule_strategy.rule_state(规则状态)：源系统注释：规则状态：1000 启用；2000 停用 默认启用
- service_offer.oper_type(对象操作方式)：源系统注释：对象操作方式，增删改
- service_offer.service_offer_type(服务作用对象类型)：源系统注释：服务作用对象类型，客户/产品/帐户/销售品/订单
- service_offer.shard1(分片键1)：源系统注释：分片键1，固定值-1。
- service_offer.shard2(分片键2)：源系统注释：分片键2，固定值-1。
- sim_card_active_report.remark1(备注1)：源系统注释：备注1,预留字段
- sms_config.status(状态)：源系统注释：状态（ON-启用，OFF-禁用）
- sms_record.esm_class(短消息类型)：源系统注释：短消息类型，submit_sm消息来说，该字段必须为0
- sms_record.priority_flag(短消息优先级)：源系统注释：短消息的优先级,0 = lowest priority, 1..2..3 = highest priority
- sms_record.protocol_id(GSM协议类型)：源系统注释：GSM协议类型，默认为0
- sms_record.registered_delivery(是否需要回执报告)：源系统注释：是否需要回执报告 0-不需要，1-需要
- sms_record.replace_if_present_flag(替换短消息标志)：源系统注释：字段表示替换短消息标志，0-不替换，1-替换
- sms_record.schedule_delivery_time(计划下发时间)：源系统注释：计划下发该短消息的时间,默认为空，立即发送
- sms_record.service_type(消息服务类型)：源系统注释：消息的服务类型 Default 空 默认不指定
- sms_record.sms_direction(短信发送方向)：源系统注释：短信发送方向 0 下行 1上行 默认0
- sms_record.source_addr_npi(源地址编码方案)：源系统注释：源地址编码方案 0-未知，1-ISDN或电话号码编码方案（E164/E163），对于任意实体SC，MSC或MS，都有效
- sms_record.source_addr_ton(源地址编码类型)：源系统注释：源地址编码类型 1-国际号码，2-国内号码
- sms_record.validity_period(短消息有效期)：源系统注释：自营短信,该字段表示短消息的最后生存期限，空代表默认有效期，对转售表示有效时常-秒
- sub_push.callback_url(订阅推送地址)：源系统注释：订阅推送地址，UrlEncode转码
- sub_push.end_date(订阅结束时间)：源系统注释：订阅结束时间，格式为YYYYMMDDHH24MISS，默认为系统当前时间后一年
- sub_push.remark1(备注1)：源系统注释：备注1，预留字段
- sub_push.remark2(备注2)：源系统注释：备注2，预留字段
- sub_push.start_date(订阅起始时间)：源系统注释：订阅起始时间，格式为YYYYMMDDHH24MISS，默认为系统当前时间
- supplier_account_config.account_type(账号类型)：源系统注释：账号类型：1、查询；2、受理；3、发短信；4、自动化规则；
- supplier_account_config.remark1(备注1)：源系统注释：备注1，预留字段
- supplier_apn_attr_config.remark1(备注1)：源系统注释：备注1，预留字段
- supplier_customer_config.remark1(备注1)：源系统注释：备注1，预留字段
- system_user.create_from(账号来源)：源系统注释：账号来源，0-CMP，1-CRM
- system_user.del_flag(删除标记)：源系统注释：删除标记，0-未删除，1-已删除
- system_user.status_cd(状态)：源系统注释：状态，1000-有效，1100-无效
- system_user.status_date(启用停用时间)：源系统注释：启用/停用时间，默认当前时间
- system_user.super_admin(是否运营商账号)：源系统注释：是否运营商账号，0-否，1-是
- webhook_record.busi_type(业务类型)：源系统注释：业务类型，0-卡状态变更，其他枚举后续扩充
- webhook_record.status_cd(处理状态)：源系统注释：状态0-未处理,1-处理中,2-成功,3-失败
- webhook_record.sync_flag(同步状态)：源系统注释：同步状态，0-未同步，1-同步成功，2-同步失败
- webhook_record_detail.status_cd(状态)：源系统注释：状态0-未处理,1-处理中,2-成功,3-失败

## 外键关联

- b2b2c_offer_config.offer_id = offer.offer_id（b2b2c_offer_config_hasOffer）
- bbc_offer_accu_cfg.offer_id = offer.offer_id（bbc_offer_accu_cfg_hasOffer）
- billing_optional_package.offer_id = offer.offer_id（billing_optional_package_hasOffer）
- bulletin_rcv_obj_rel.bulletin_id = bulletin.bulletin_id（bulletin_rcv_obj_rel_hasBulletin）
- busi_attr_link_rela.service_offer_id = service_offer.service_offer_id（busi_attr_link_rela_hasServiceOffer）
- busi_entry_rstr.offer_id = offer.offer_id（busi_entry_rstr_hasOffer）
- busi_entry_rstr.service_offer_id = service_offer.service_offer_id（busi_entry_rstr_hasServiceOffer）
- busi_entry_rstr_template.busi_entry_rstr_id = busi_entry_rstr.busi_entry_rstr_id（busi_entry_rstr_template_hasBusiEntryRstr）
- offer_prod_rel.offer_id = offer.offer_id（offer_prod_rel_hasOffer）
- offer_prod_rel.role_id = role.role_id（offer_prod_rel_hasRole）
- offer_rel_rely.role_id = role.role_id（offer_rel_rely_hasRole）
- offer_serv_priv_cfg.offer_id = offer.offer_id（offer_serv_priv_cfg_hasOffer）
- offer_serv_priv_cfg.service_offer_id = service_offer.service_offer_id（offer_serv_priv_cfg_hasServiceOffer）
- oper_log.role_id = role.role_id（oper_log_hasRole）
- priv_grant.role_id = role.role_id（priv_grant_hasRole）
- privilege.menu_id = menu.menu_id（privilege_hasMenu）
- prod_rel.role_id = role.role_id（prod_rel_hasRole）
- read_bulletin.bulletin_id = bulletin.bulletin_id（read_bulletin_hasBulletin）
- role.parent_role_id = role.role_id（role_parent_role）
- system_user.role_id = role.role_id（system_user_hasRole）

## 枚举字段

- 公告状态(bulletin.status_cd)
- 公告类型(bulletin.bulletin_type)
- 发布类型(bulletin.publish_type)
- 服务作用对象类型(service_offer.service_offer_type)
- 对象操作方式(service_offer.oper_type)
- 记录状态(service_offer.status_cd)

## 由外键对象属性还原的字段

- b2b2c_offer_config.offer_id、bbc_offer_accu_cfg.offer_id、billing_optional_package.offer_id、bulletin_rcv_obj_rel.bulletin_id、busi_attr_link_rela.service_offer_id、busi_entry_rstr.offer_id、busi_entry_rstr.service_offer_id、busi_entry_rstr_template.busi_entry_rstr_id、offer_prod_rel.offer_id、offer_prod_rel.role_id、offer_rel_rely.role_id、offer_serv_priv_cfg.offer_id、offer_serv_priv_cfg.service_offer_id、oper_log.role_id、priv_grant.role_id、privilege.menu_id、prod_rel.role_id、read_bulletin.bulletin_id、system_user.role_id

## 被丢弃的未声明父类引用

- Concept、b2b2c_offer_config_config_id_exactly_1_xsd_integer、batch_query_inst_query_inst_id_exactly_1_xsd_integer、batch_query_query_id_exactly_1_xsd_integer、batch_task_order_batch_task_id_exactly_1_xsd_integer、batch_task_task_id_exactly_1_xsd_integer、billing_optional_package_id_exactly_1_xsd_integer、busi_entry_rstr_busi_entry_rstr_id_exactly_1_xsd_integer、busi_entry_rstr_template_busi_entry_rstr_template_id_exactly_1_xsd_integer、carrier_code_config_id_exactly_1_xsd_integer、cmp_batch_field_field_id_exactly_1_xsd_integer、cmp_batch_template_tmpl_id_exactly_1_xsd_integer、cmp_battmpl_field_tmpl_field_id_exactly_1_xsd_integer、cmp_mts_offer_config_id_exactly_1_xsd_integer、country_code_dictionary_id_exactly_1_xsd_integer、gw_user_record_id_exactly_1_xsd_integer、menu_menu_id_exactly_1_xsd_integer、network_country_operator_code_code_exactly_1_xsd_integer、offer_offer_id_exactly_1_xsd_integer、offer_rel_rely_offer_rel_id_exactly_1_xsd_integer、oper_log_oper_log_id_exactly_1_xsd_integer、param_param_id_exactly_1_xsd_integer、priv_grant_grant_id_exactly_1_xsd_integer、privilege_priv_id_exactly_1_xsd_integer、prod_inst_commercial_record_id_exactly_1_xsd_integer、prod_rel_prod_rel_id_exactly_1_xsd_integer、read_bulletin_read_id_exactly_1_xsd_integer、rule_sim_record_record_id_exactly_1_xsd_integer、rule_strategy_rule_id_exactly_1_xsd_integer、sim_card_active_report_report_id_exactly_1_xsd_integer、sms_config_config_id_exactly_1_xsd_integer、sms_record_record_id_exactly_1_xsd_integer、sub_push_record_id_exactly_1_xsd_integer、supplier_account_config_config_id_exactly_1_xsd_integer、supplier_customer_config_config_id_exactly_1_xsd_integer、sys_document_doc_id_exactly_1_xsd_integer、system_user_user_id_exactly_1_xsd_integer、webhook_record_detail_detail_id_exactly_1_xsd_integer

## 问题

- 无

## 最长的文本块（tokens, o200k 估算）

- catalog: 2875
- card:sms_record: 2274
- card:attr_spec: 1733
- card:offer: 1576
- card:offer_serv_priv_cfg: 1480
