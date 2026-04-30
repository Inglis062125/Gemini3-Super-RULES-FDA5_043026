import { Ruleset } from "./types";

export const DEFAULT_RULESET: Ruleset = {
  "ruleset_name": "TFDA 醫材查驗登記智慧審核規則庫 (擴充版)",
  "version": "2.2",
  "rules": [
    { "id": "C51", "name": "D1 蓋章一致性", "logic": "D1_stamp_consistent == false", "msg": "申請書公司大小章與原登記資料不符。", "severity": "ERROR" },
    { "id": "C52", "name": "D1 變更項目勾選", "logic": "D1_checkbox_missing == true", "msg": "申請書變更項目勾選不全，未涵蓋實際變更範圍。", "severity": "ERROR" },
    { "id": "C53", "name": "D2 補發專用格式", "logic": "path == 'REISSUE' and D2_format_standard == false", "msg": "遺失補發應使用註13規定之專用申請書格式。", "severity": "WARNING" },
    { "id": "C54", "name": "D3 許可證背面空間", "logic": "D3_back_space == 'FULL'", "msg": "許可證背面註記空間已滿，建議申請換發新證。", "severity": "INFO" },
    { "id": "C55", "name": "D4 標籤清晰度", "logic": "D4_clarity == 'LOW'", "msg": "原標籤核定本掃描件不清晰，可能影響比對。", "severity": "WARNING" },
    { "id": "C56", "name": "D5 標籤翻譯準確性", "logic": "D5_translation_quality == false", "msg": "標籤擬稿之中文譯文與原廠英文內容不符。", "severity": "ERROR" },
    { "id": "C57", "name": "D5 法定標註缺項", "logic": "not exists(D5_license_no) or not exists(D5_mfg_date)", "msg": "標籤擬稿缺少許可證字號或製造日期標示位。", "severity": "ERROR" },
    { "id": "C58", "name": "D6 醫材商營業項目", "logic": "D6_business_item_match == false", "msg": "藥商執照營業項目未包含醫療器材批發或零售。", "severity": "ERROR" },
    { "id": "C59", "name": "D7 FSC 六個月時效", "logic": "D7_issue_date < today - 180 days", "msg": "輸入案 FSC 核發日期已超過六個月，不符審則要求。", "severity": "ERROR" },
    { "id": "C60", "name": "D7 廠址字元精確匹配", "logic": "D7_addr_exact_match == false", "msg": "FSC 地址與許可證登載地址有微小字元差異。", "severity": "WARNING" },
    { "id": "C61", "name": "D7 駐外館處驗證", "logic": "D7_notarized == false", "msg": "出產國許可製售證明(FSC)未經我國駐外館處驗證。", "severity": "CRITICAL" },
    { "id": "C62", "name": "D8 LOA 代理商指定", "logic": "D8_agent_authorized == false", "msg": "原廠授權書未明確指定受託辦理變更之藥商。", "severity": "ERROR" },
    { "id": "C63", "name": "D8 LOA 變更項目對應", "logic": "D8_item_match == false", "msg": "授權書載明之變更項目與申請書內容不一致。", "severity": "ERROR" },
    { "id": "C64", "name": "D9 QMS 登錄範圍", "logic": "D9_scope_check == false", "msg": "QMS/GMP 證明文件之登錄範圍未包含本產品。", "severity": "ERROR" },
    { "id": "C65", "name": "D9 遷廠前置登錄", "logic": "is_move == true and D9_new_site_registered == false", "msg": "新廠址尚未取得我國 QMS 認可登錄。", "severity": "CRITICAL" },
    { "id": "C66", "name": "D10 測試成品代表性", "logic": "D10_sample_source != 'FINAL_PRODUCT'", "msg": "物理化學測試報告非以最終成品進行檢測。", "severity": "WARNING" },
    { "id": "C67", "name": "D10 生物相容性覆蓋", "logic": "change_material == true and D10_bio_match == false", "msg": "生物相容性報告未包含變更後的所有新材料。", "severity": "ERROR" },
    { "id": "C68", "name": "D11 結構圖標示", "logic": "change_structure == true and not exists(D11_diff_chart)", "msg": "缺少變更前後之產品結構對照圖。", "severity": "WARNING" },
    { "id": "C69", "name": "D12 臨床證據族群", "logic": "D12_population_match == false", "msg": "臨床資料受試族群與擬變更之適應症不符。", "severity": "ERROR" },
    { "id": "C70", "name": "D13 輻射人員簽署", "logic": "is_rad == true and D13_sign_role != 'RSO'", "msg": "輻射安全資料未經原廠輻射防護人員簽署。", "severity": "WARNING" },
    { "id": "C71", "name": "D14 原廠函件日期", "logic": "D14_date_range == 'INVALID'", "msg": "原廠說明函日期與變更事件發生時間邏輯不合。", "severity": "WARNING" },
    { "id": "C72", "name": "D15 側對側比對格式", "logic": "D15_side_by_side == false", "msg": "變更對照表建議採 Side-by-side 格式以利審查。", "severity": "INFO" },
    { "id": "C73", "name": "D16 讓與人簽章", "logic": "change_item == 'OWNER_TRANSFER' and D16_assignor_sign == false", "msg": "讓與聲明書缺少原許可證所有人(讓與人)之簽章。", "severity": "ERROR" },
    { "id": "C74", "name": "D17 受讓人責任聲明", "logic": "change_item == 'OWNER_TRANSFER' and D17_responsibility == false", "msg": "受讓人聲明書未提及負擔上市後品質監測責任。", "severity": "ERROR" },
    { "id": "C75", "name": "D18 名稱變更執照登記", "logic": "D18_local_health_dept_reg == false", "msg": "更名後之藥商執照尚未完成地方局登記。", "severity": "ERROR" },
    { "id": "C76", "name": "D19 僅更名切結", "logic": "D19_no_transfer_claim == false", "msg": "缺少未涉及讓與或負責人變更之聲明聲明。", "severity": "ERROR" },
    { "id": "C77", "name": "D20 陸貨輸入許可", "logic": "origin == 'CHINA' and not exists(D20_import_permit)", "msg": "產地為中國大陸，缺少國貿局輸入准許文件。", "severity": "CRITICAL" },
    { "id": "C78", "name": "D21 樣品數量充足性", "logic": "D21_sample_qty < 3", "msg": "送驗樣品數量不足以支應三次重複檢驗。", "severity": "ERROR" },
    { "id": "C79", "name": "D22 非英日文譯本公證", "logic": "D22_notarized == false", "msg": "授權書中文譯本未經公證或翻譯社簽證。", "severity": "WARNING" },
    { "id": "C80", "name": "D23 門牌整編正本", "logic": "D23_is_original == false", "msg": "門牌整編證明需提交政府機關核發之正本。", "severity": "ERROR" },
    { "id": "C81", "name": "D24 IVD 批次穩定性", "logic": "category == 'IVD' and risk == 'CLASS_3' and D24_lot_stability == false", "msg": "三級 IVD 缺少不同批次間的穩定性測試資料。", "severity": "ERROR" },
    { "id": "C82", "name": "D25 遺失尋獲承諾", "logic": "path == 'REISSUE_LOST' and D25_return_promise == false", "msg": "聲明書缺少『若尋獲舊證將立即交回』之文字。", "severity": "WARNING" },
    { "id": "C83", "name": "D26 標籤遺失原因", "logic": "path == 'LABEL_LOST' and not exists(D26_reason)", "msg": "標籤說明書遺失聲明未敘明具體遺失原因。", "severity": "INFO" },
    { "id": "C84", "name": "D27 檢驗費抬頭", "logic": "D27_payee_check == false", "msg": "檢驗費匯票抬頭不正確，應為『衛生福利部食品藥物管理署』。", "severity": "ERROR" },
    { "id": "C85", "name": "D28 委製品質協議", "logic": "is_contract == true and D28_quality_agreement == false", "msg": "委託製造契約書未包含品質協議條款。", "severity": "WARNING" },
    { "id": "C86", "name": "D29 FSC 譯本對應", "logic": "D29_translation_full == false", "msg": "FSC 中文譯本未完整翻譯官方戳記與官銜。", "severity": "WARNING" },
    { "id": "C87", "name": "D30 受讓人地址核對", "logic": "D30_addr_match_D1 == false", "msg": "受讓人執照地址與申請書不一致。", "severity": "ERROR" },
    { "id": "C88", "name": "註1-18 特殊標記", "logic": "note_requirement_met == false", "msg": "未依註記1-18之特殊要求標記證明文件。", "severity": "INFO" },
    { "id": "C89", "name": "標籤電子檔格式", "logic": "D5_electronic_file == false", "msg": "未提供可編輯之標籤說明書擬稿電子檔。", "severity": "INFO" },
    { "id": "C90", "name": "SaMD 風險報告", "logic": "attr_software == true and not exists(D11_risk_mgmt)", "msg": "軟體醫材變更缺少風險管理與評估報告。", "severity": "ERROR" },
    { "id": "C91", "name": "滅菌確效重測", "logic": "change_sterile_method == true and D10_sterile_valid == false", "msg": "變更滅菌方式未附最新之滅菌確效報告。", "severity": "ERROR" },
    { "id": "C92", "name": "藥轉醫證件關聯", "logic": "is_med_to_md == true and not exists(D20_med_license)", "msg": "藥轉醫案件未附原藥品許可證關聯證明。", "severity": "WARNING" },
    { "id": "C93", "name": "無菌包裝完整性", "logic": "change_sterile_pkg == true and D10_pkg_integrity == false", "msg": "變更包裝材質缺少包裝完整性測試資料。", "severity": "ERROR" },
    { "id": "C94", "name": "效期縮短測試", "logic": "shelf_life_reduce == true and not exists(D10_stability)", "msg": "因安全性縮短效期需提供安定性試驗支持。", "severity": "ERROR" },
    { "id": "C95", "name": "原廠合併證明", "logic": "event == 'MERGER' and not exists(D20_merger_docs)", "msg": "因併購更名缺少當地政府出具之合併證明。", "severity": "ERROR" },
    { "id": "C96", "name": "IVD 溯源路徑", "logic": "category == 'IVD' and D24_traceability == false", "msg": "校正物變更缺少溯源至國際標準品之說明。", "severity": "WARNING" },
    { "id": "C97", "name": "型號刪除清理性", "logic": "change_item == 'SPEC_DEL' and D5_contains_deleted_spec == true", "msg": "標籤擬稿仍留有已刪除之規格資訊。", "severity": "ERROR" },
    { "id": "C98", "name": "含藥醫材藥物安定性", "logic": "is_combination == true and change_drug == true and D10_drug_stability == false", "msg": "含藥醫材變更藥物成分缺少藥品安定性資料。", "severity": "CRITICAL" },
    { "id": "C99", "name": "製造國別 QMS 時效", "logic": "change_country == true and D9_country_valid == false", "msg": "變更後之製造國 QMS 認可已過期。", "severity": "ERROR" },
    { "id": "C100", "name": "原廠簽署權限", "logic": "D14_signer_auth == false", "msg": "說明函簽署人非原廠授權之品質保證主管。", "severity": "WARNING" }
  ]
};

export const DEFAULT_AGENTS_YAML = `
agents:
  - id: "reg_consultant"
    name: "TFDA Regulatory Consultant"
    role: "Senior Auditor"
    instructions: "Provide deep insights into TFDA regulations. Focus on document consistency and risk assessment."
  - id: "data_architect"
    name: "Data Architect"
    role: "JSON Schema Specialist"
    instructions: "Ensure all rules follow the standard JSON schema. Validate logic syntax."
`;

export const DEFAULT_SKILL_MD = `
# Regulatory Audit Skill

This skill allows the agent to audit medical device applications against TFDA rules.

## Capabilities
- Rule Validation
- Risk Level Analysis
- Document Mapping
`;
