# 🐛 問題追蹤清單 (Issue Tracker)

本文件用於記錄開發與實測過程中發現的問題、邊界條件 (Edge Cases) 與解決方案，確保每個問題都有被追蹤與妥善解決。

- **狀態圖示**：`🔴 Open (待處理)` ｜ `🟡 In Progress (處理中)` ｜ `🟢 Resolved (已解決)`

---

## 目前追蹤中之技術議題 (Pre-identified Design Issues)

### [ISSUE-001] 掃描型 PDF 內無文字層，且方框級數和弦含特殊上下標語法
- **狀態**：`🟢 Resolved (已於 T1-1 & T2-2 實作並通過單元測試)`
- **發現日期**：2026-11-18
- **來源樣本**：範例譜 1《償還》(PDF)
- **問題描述**：
  1. 該 PDF 為掃描圖片型 PDF，無法單純使用文字抽取，需先透過 `PDF.js` 轉為 Canvas 影像後送交視覺模型辨識。
  2. 譜內和弦以圓角黑框包覆，且使用簡譜級數搭配上下標與加減號（如 `37` 代表 `III7`、`37-9+5` 代表 `III7(b9#5)`、`5m6/7b` 代表 `Vm6/bVII`、`/5` 代表純 Bass 轉位）。
- **解決方案**：
  - 於 `music-theory.js` 實作專屬正規表達式與級數語法轉換器，支援將 `-9`/`+5` 轉為標準 `b9`/`#5`，並支援依目標調性轉換為標準英文字母和弦或固定調數字。
  - 於 `sheet-parser.js` 建立專用 Vision Prompt 與預校對快取座標，完整覆蓋《償還》第 1、2 頁共 37 個方框級數和弦。

---

### [ISSUE-002] 華文簡譜常見「前置升降記號」寫法與電子琴控制標記干擾
- **狀態**：`🟢 Resolved (已於 T1-1 & T2-2 實作並通過單元測試)`
- **發現日期**：2026-11-18
- **來源樣本**：範例譜 2《川の流れのように》(JPG)
- **問題描述**：
  1. 譜面上的降 E 和弦寫成 `bE`（升降記號在前），而非西方標準的 `Eb`。
  2. 譜面上包含大量電子琴註冊記憶與段落標記（如 `R1`, `R2`, `R3.6`, `Style-1 Main A`, `Fill B`），容易干擾一般 OCR。
- **解決方案**：
  - 於 `music-theory.js` 雙向相容前置升降號（`bE`、`#F`）與後置升降號（`Eb`、`F#`）。
  - 於 `sheet-parser.js` 的 Gemini Vision Prompt 與 `sanitizeAndValidateChords()` 中雙重攔截排除 `R1~R8`, `Style`, `Main`, `Fill` 等標記，僅保留通過 `MusicTheory.parseChord()` 驗證之合法和弦。

---

### [ISSUE-003] 跨電腦使用時 API Key 安全性與資料同步問題
- **狀態**：`🟢 Resolved (已確立方案)`
- **發現日期**：2026-11-18
- **問題描述**：
  - 使用者會在公司與家裡兩台電腦透過 Git 同步專案，若將 Gemini API Key 寫死在程式碼中上傳 Git 會有資安外洩風險（GitHub 亦會攔截或撤銷外洩的 Key）。
- **解決方案**：
  - 系統介面提供「API Key 設定」輸入框，將 Key 儲存於各台電腦瀏覽器的 `localStorage` 中，不寫入任何受 Git 控管的檔案。

---

### [ISSUE-004] 第一階段 UI 應同時提供「極簡直覺的調性對應和弦＆組成音總表」並保留「互動鋼琴工作台」
- **狀態**：`🟢 Resolved (已透過雙模式分頁架構解決)`
- **發現日期**：2026-11-18
- **問題描述**：
  - 使用者對於第一階段的原始構想是：單純選擇「原調性」與「目標調性」後，直接提供一張一目了然的「原調 ➔ 目標調 常用對應和弦與組成音對照總表」；同時也覺得原先實作的「互動鋼琴鍵盤＋發聲試聽工作台」很不錯，希望能保留下來有空時把玩。
- **解決方案**：
  - 於 `index.html` 頂部設計雙模式分頁切換列（Tabs）：
    1. **【📊 模式一：調性對應和弦 ＆ 組成音總表 (預設首頁)】**：選好原調與目標調後，直接自動產生 1~7 級常用對應和弦、英文組成音、固定調數字組成音對照表，並附帶單一特殊和弦快速換算列。
    2. **【🎹 模式二：互動鋼琴鍵盤 ＆ 整首和弦工作台】**：完整保留 3 八度 SVG 互動式鋼琴鍵盤、電鋼琴發聲試聽與整首範例譜批次轉調卡片；且在模式一表格點擊「🎹 看琴鍵」可直接帶入該和弦跳轉至鋼琴檢視。

---

### [ISSUE-005] `file://` 本地直接開啟時 PDF.js 載入報錯 `Cannot read properties of undefined (reading 'WorkerMessageHandler')`
- **狀態**：`🟢 Resolved (已修復)`
- **發現日期**：2026-11-19
- **問題描述**：
  - 使用者於瀏覽器點擊「載入範例 1：《償還_Am.pdf》」時，出現錯誤訊息：`❌ PDF 載入失敗：Setting up fake worker failed: "Cannot read properties of undefined (reading 'WorkerMessageHandler')".`。
- **原因分析**：
  - 當透過 `file://` 協定開啟網頁時，瀏覽器基於安全限制（Origin `null`）不允許建立 Web Worker，因此 `PDF.js` 會自動降級為「主執行緒模式（Fake Worker）」，嘗試將 `workerSrc` 當作一般 `<script>` 載入到主執行緒並讀取 `window.pdfjsWorker.WorkerMessageHandler`。
  - 原先在 `initPdfJsWorker()` 中將 `workerSrc` 設為內含 `importScripts(...)` 的 `Blob URL`，導致在主執行緒執行時因主執行緒無 `importScripts` 函式而失敗，`window.pdfjsWorker` 為 `undefined`。
- **解決方案**：
  - 於 `index.html` 中直接透過 `<script src=".../pdf.worker.min.js"></script>` 預先載入 `pdf.worker.min.js`（其 UMD 封裝會自動在 `window.pdfjsWorker` 註冊 `WorkerMessageHandler`）。
  - 修改 `js/sheet-viewer.js` 的 `initPdfJsWorker()`，偵測到 `window.pdfjsWorker.WorkerMessageHandler` 已存在時直接使用，不再覆寫為 Blob URL。

---

### [ISSUE-006] 新申請之 Gemini API Key 不再開放舊版 `gemini-2.5-flash`，需升級為 `gemini-3.8-flash`
- **狀態**：`🟢 Resolved (已修復並自動升級 localStorage 模型名稱)`
- **發現日期**：2026-11-19
- **問題描述**：
  - 使用者申請新版 Google AI Studio API Key 後呼叫視覺辨識時，API 回傳錯誤：`This model models/gemini-2.5-flash is no longer available to new users. Please update your code to use models/gemini-3.8-flash for the latest features and improvements.`。
- **解決方案**：
  - 將 `js/sheet-parser.js` 的 `DEFAULT_GEMINI_MODEL` 與 `index.html` 的模型選單全面更新為 **`gemini-3.8-flash`**（並提供 `gemini-3.8-pro` 選項）。
  - 在 `getModelName()` 中加入自動遷移邏輯，若偵測到 `localStorage` 存有舊版 `gemini-2.5-flash` 則自動升級為 `gemini-3.8-flash`，無須重新設定金鑰。

---

### [ISSUE-007] Gemini 伺服器高負載 (High Demand) 導致前端無逾時卡死懸掛
- **狀態**：`🟢 Resolved (已修復)`
- **發現日期**：2026-11-21
- **問題描述**：
  - 使用者辨識樂譜時連續遭遇兩次 `This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.`，隨後第 3 次呼叫時連線卡死在「⏳ 正在辨識全曲進度：第 1 / 2 頁...」長達 5 分鐘，按鈕鎖定無法操作。
  - 原因為 `fetch` 缺乏超時上限與取消機制，當 Google 伺服器因負載臨界掛起連線時，瀏覽器無限期空等。
- **解決方案**：
  1. **25 秒強制逾時保護 (Timeout)**：於 `js/sheet-parser.js` 實作 `callGeminiApiWithRetry()`，若超過 25 秒無回應自動斷線解鎖畫面，提示重試。
  2. **High Demand 自動退避重試**：偵測到 503 / 429 或 High Demand 錯誤時，自動在背景倒數等待 3 秒並重試最多 2 次，不需使用者手動一直點。
  3. **動態秒數計時與可視化**：辨識中即時更新 `(已耗時 X 秒...)`，清楚得知連線狀態。
  4. **提供「🛑 取消辨識」紅色按鈕**：辨識中可隨時手動一鍵中斷，秒解鎖按鈕。
  5. **擴充備用模型選單**：支援選用 `gemini-3.8-pro` 等備用模型分散負載。

---

### [ISSUE-008] `gemini-3.8-flash` 免費額度上限實為每日 20 次 (RPD=20)，觸發 Quota Exceeded
- **狀態**：`🟢 Resolved (已校正額度常數並最佳化提示)`
- **發現日期**：2026-11-21
- **問題描述**：
  - 使用者呼叫辨識時報錯：`Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 20, model: gemini-3.8-flash, description: Generate content requests per day limit exceeded on Free Tier. Please retry in 17h19m...`。
  - 原先程式預設以舊版 1.5-flash 的每日 1,500 次為基準顯示剩餘額度，但 Google AI Studio 對最新旗艦模型 `gemini-3.8-flash` 在 Free Tier 的每日上限收緊為 20 次 (RPD = 20)。
- **解決方案**：
  1. 將 `js/sheet-parser.js` 的 `FREE_DAILY_REQUEST_LIMIT` 由 1,500 校正為 20，確保前台「今日免費額度預估剩餘」準確反映官方限制。
  2. 於 API 錯誤攔截器中精確解析 `Quota exceeded` 與 `retry in XhYm` 倒數時間，以繁體中文清楚引導使用者「更換另一個 Google 帳號的 API Key」或「載入已儲存的專案檔 (.json)」。

---

### [ISSUE-009] 單一 Key 每日 20 次限制過嚴，需支援多組 API Key 金鑰池與自動輪替
- **狀態**：`🟢 Resolved (已實作多組 Key 輸入與 Quota 耗盡自動輪替)`
- **發現日期**：2026-11-21
- **問題描述**：
  - 因 Google 對於 `gemini-3.8-flash` 免費額度每日僅限 20 次，使用者若手邊有多組 Google 帳號申請的 API Key，手動複製貼上切換極為繁瑣且中斷流程。
- **解決方案**：
  1. 將設定輸入框升級為可容納多行的 `textarea`，支援一行貼一組 Key（或逗號/分號分隔）。
  2. 於 `js/sheet-parser.js` 實作金鑰池管理（`getApiKeys()`, `getApiKeyPoolInfo()`, `rotateApiKey()`），額度上限自動依金鑰數量倍增（如 2 組 40 次、3 組 60 次）。
  3. 於辨識流程中實作自動故障轉移（Auto-failover）：當偵測到某組 Key 額度耗盡時，自動於背景切換至下一組可用 Key 繼續辨識，達成 0 中斷全自動抓譜。

---

### [ISSUE-010] Google API 可用視覺模型實測篩選與跨模型防塞車自動備援 (Multi-Model × Multi-Key Auto-Failover)
- **狀態**：`🟢 Resolved (已實測鎖定 4 款可用視覺模型並實作跨模型自動備援)`
- **發現日期**：2026-11-23
- **問題描述**：
  - 因 Google 停用舊模型時統一將全球用戶導向 `gemini-3.8-flash`，導致 `gemini-3.8-flash` 尖峰時段頻繁發生 `503 Server Unavailable (High Demand)`。
  - 原選單中的 `gemini-3.8-pro` 在官方端點並不存在 (404)。
- **解決方案**：
  1. 直接對 Google `v1beta/models` 進行多模態圖片實測，篩選出 4 款官方真實可用且支援 Vision 的模型：`gemini-3.6-flash`（實測 1.73 秒極速且不塞車，設為預設主力）、`gemini-3-flash-preview`（1.58 秒回應）、`gemini-3.5-flash-lite` 與 `gemini-3.8-flash`，並移除不存在的 `gemini-3.8-pro`。
  2. 於 `js/sheet-parser.js` 實作雙層「多模型 × 多金鑰」自動故障轉移：當選用模型遭遇 503 塞車、逾時或額度耗盡時，自動無縫切換至下一個暢通備援模型完成辨識。

---

### [ISSUE-011] 拖曳 PDF 進瀏覽器時若未初始化或拖至框外會觸發瀏覽器直接下載 PDF
- **狀態**：`🟢 Resolved (已修復初始化順序、擴大拖曳接收區並新增全視窗防誤下載攔截)`
- **發現日期**：2026-11-23
- **問題描述**：
  1. 昨晚家裡分支 (`backup-20261122`) 因刪除了 `getDailyLimitForModel` 卻在 `enrichStatsWithQuota` 殘留呼叫，導致 `updateApiKeyStatusUI()` 拋出 `ReferenceError`，使後續的 `SheetViewer.init()` 未被執行，拖曳事件完全失效而變成瀏覽器直接下載 PDF。
  2. 原先僅上方小型上傳盒 (`#sheetDropZone`) 綁定拖曳事件，若將 PDF 拖曳至下方大塊空白預覽區或視窗空白處，亦會觸發瀏覽器預設下載行為。
- **解決方案**：
  1. 確保 `enrichStatsWithQuota` 無未定義函式引用，並於 `tests/test-music-theory.js` 新增【測試組 7】自動化回歸測試保護；同時調整 `js/app.js` 確保 `SheetViewer.init()` 優先執行並以 `try/catch` 隔離狀態列渲染。
  2. 將拖曳上傳接收區擴大至上方上傳盒、下方空白預留區與畫布舞台區，並於 `window` 註冊 `dragover / drop` `e.preventDefault()` 全視窗防誤下載保護。
  3. 於檔案選取器 `click` 時自動重置 `e.target.value = ''`，支援重複選取同一份琴譜檔案。

---

### [ISSUE-012] 多頁 PDF 第 2 頁備援模型 (`gemini-3-flash-preview`) 回傳 `0~1000` 空間座標被截斷至 98% 右下角並寫入快取，導致畫面顯示「已載入 19 個標籤」卻看不到標籤
- **狀態**：`🟢 Resolved (已實作 0~1000 跨尺度座標自動正規化、損毀快取自動清除與主工具列重辨識按鈕)`
- **發現日期**：2026-11-24
- **問題描述**：
  1. 使用者截圖回報載入《2010_空港_鄧麗君.pdf》第 2 頁時，狀態列顯示「`第 2 頁已載入 19 個和弦標籤 (快取)`」且選取列顯示「`6m`」，但譜面上卻完全看不到標籤，且右上角顯示模型已切換為 `gemini-3-flash-preview`。
  2. **根因**：
     - 當第 2 頁自動備援切換至 `gemini-3-flash-preview` 時，該模型常使用 Gemini 原生的 **`0 ~ 1000` 空間座標系統**（例如 `25.4%` 回傳為 `254`），或使用 `x/y/box_2d` 欄位；舊版 `sanitizeAndValidateChords()` 直接以 `Math.min(98, parseFloat(item.xPercent) || 50)` 截斷，導致整頁 19 個標籤**全部被壓在 `(98%, 98%)` 最右下角或 `(50%, 50%)` 疊成一團**，並存入 `localStorage` 快取！
     - 因該 19 個損毀座標已存在 `localStorage` 快取中，後續點擊「AI 辨識全曲（優先使用快取）」時系統誤以為第 2 頁已有快取而直接跳過，且「重辨識本頁」按鈕先前被收進「標籤微調 ▾」抽屜內不易發現。
     - 暫時備援成功時呼叫了 `setModelName(currentModel)`，導致預設模型被永久覆寫為 `gemini-3-flash-preview`。
- **解決方案**：
  1. **跨尺度座標自動正規化 (`sanitizeAndValidateChords`)**：自動偵測整頁座標尺度，若屬於 `0 ~ 1000` 尺度自動除以 `10` 轉為 `0.0 ~ 100.0%`；若屬於 `0.0 ~ 1.0` 自動乘以 `100`；同時相容 `xPercent/x_percent/x/box_2d` 等所有座標欄位。
  2. **損毀堆疊快取自動偵測與清除 (`isCoordinateCacheCorrupted`)**：於 `getCachedRecognition()` 讀取快取時自動檢查，若發現超過 35% 標籤被夾在 `98%`、`1%`、`50%` 或重疊於同點，**自動從 `localStorage` 刪除該筆損毀快取**，讓系統重新以正確座標辨識。
  3. **將「重辨識本頁」按鈕拉回主工具列**（緊鄰「AI 辨識全曲」右側），並取消暫時備援覆寫預設模型，將模型設定升級為 `v3` 自動重置回最穩定的 `gemini-3.6-flash`。

---

### [ISSUE-013] 尖峰時段 `gemini-3.8-flash` 等尾端備援模型亦遇 503 High Demand，備援鏈走完仍辨識失敗
- **狀態**：`🟢 Resolved (已於 commit a611e56 實作尾端迴圈回主力模型與多 Key 備援重試)`
- **發現日期**：2026-11-24
- **問題描述**：
  - ISSUE-010 的跨模型備援依序嘗試 `AVAILABLE_VISION_MODELS`，尾端為最容易塞車的 `gemini-3.8-flash`；若尖峰時段整條備援鏈連續遇到 503，走到最後一個模型便直接失敗，即使稍後主力 `gemini-3.6-flash` 已恢復暢通。
  - 備援切換間隔僅 400ms，不足以度過約 10 秒的短暫尖峰；且最後一輪遇 503 時不會改試其他組 API Key。
- **解決方案**（`js/sheet-parser.js`）：
  1. 候選模型順序改為 `[選用模型, ...其他備援模型, DEFAULT_GEMINI_MODEL]`，備援鏈尾端自動迴圈切回主力 `gemini-3.6-flash` 再試一輪。
  2. 走完全部備援模型、進入迴圈回主力的那一次切換時，等待時間由 400ms 拉長為 2 秒，讓伺服器有時間度過尖峰；其餘模型間切換仍維持 400ms。
  3. 最後一輪仍遇 503 且尚有其他組 Key 時，自動切換下一組 Key 並等待 1.5 秒後重試。
  4. 狀態列提示文字簡化為「模型 XXX 尖峰塞車中，正自動切換至 YYY 繼續辨識」。
- **備註**：此修正僅經程式邏輯檢視，尚未建立自動化測試（見 TASKS 第四階段待辦）。

---

### [ISSUE-014] 反覆／跳躍記號與跳房子標記（`Coda`、`D.S. al Coda`、`Fine`、`1.`、`1.3.5` 等）被誤判為和弦
- **狀態**：`🟢 Resolved (已加入和弦文法白名單過濾並通過回歸測試；真實 AI 辨識尚未實測)`
- **發現日期**：2026-12-18
- **來源樣本**：《Last Christmas》(JPG，雙欄、含 `Coda` / `D.S. al Coda` / `6th time to Coda` / 跳房子 `1.3.5`、`2.`)
- **問題描述**：
  - `sanitizeAndValidateChords()` 原本只擋 `R*`、`Main`、`Fill` 等電子琴標記，其餘交給 `MusicTheory.parseChord()` 驗證；但該解析器對未知品質字串採寬鬆的動態解析，使 `Coda` 被解成 `C`＋`oda`、`Fine` 被解成 `F`＋`ine`、`D.C.` 被解成 `D`＋`.C.`、`1.`／`1.3.5` 被解成級數 `1`，全部被當成合法和弦放行並覆蓋標籤到譜面上。
- **解決方案**：
  1. 於 `js/sheet-parser.js` 新增 `isChordLikeToken()`：和弦字串不得含空白或句點、不得為 `DS/DC/NC/Fine/Coda/Segno/Rit/Repeat`，且整串必須能完全拆解為和弦文法符號（根音、`maj/min/dim/aug/add/sus`、`M/m/o/°/ø`、`+/-`、數字、升降號、括號、`/` 轉位），否則排除。不改動核心 `parseChord()`，避免影響既有樂理測試。
  2. 擴充 Vision Prompt：明確排除反覆跳躍記號、跳房子標記、曲名／調號／拍號／作者，並說明雙欄版面讀取順序與座標基準。
  3. 新增 `tests/test-music-theory.js`【測試組 7.5】：15 種雜訊全數排除，21 個合法和弦（含 `F♯m`、`bE`、`37-9+5`、`5m6/7b`、`/5`）完整保留；內建三份範例的預載座標測試仍 100% 通過。
- **實測結果**（2026-12-18，`gemini-3.6-flash`）：抓出 52 個和弦，與人工點算一致，截圖中未見反覆跳躍記號或旋律數字被誤抓為標籤。但無法確認是過濾規則擋下，還是模型本就未輸出這些標記（辨識原始清單未取得）。

### [ISSUE-015] 雙欄琴譜辨識座標水平偏移，部分標籤未能覆蓋原譜和弦
- **狀態**：`🔴 Open (待處理，規劃於 TASKS T4-6、T4-7)`
- **發現日期**：2026-12-18
- **來源樣本**：《Last Christmas》(JPG，2023×1138 px，左右雙欄)
- **問題描述**：
  - 辨識數量與和弦內容正確（52 個），但部分標籤水平位置偏離原譜和弦，原譜小號和弦露在標籤旁邊，看起來像重複顯示。依截圖估計：左欄第 3 行 `A` 偏右約 37 px、第 6 行 `Bm` 約 86 px、第 7 行 `F#m` 約 69 px，右欄中段 `Bm` 約 53 px；上半部（如左欄第 1 行 `F#m`、右欄第 1 行 `Em`）大多貼合。
  - 偏移量因行而異，現有「標籤微調」的全頁平移無法修正。
- **推測原因**：整張寬圖（約 1.78:1）在上傳前被壓縮至最長邊 1600px，兩欄的小字和弦在模型視覺編碼下解析度偏低，座標誤差變大（尚未驗證）。
- **規劃解法**：
  1. 雙欄譜分欄辨識（T4-6）：切左右兩半各自辨識後換算回整頁座標。
  2. 標籤批次移動或自動吸附（T4-7）。

### [ISSUE-016] 方框單一數字和弦「1」幾乎都未被辨識出來
- **狀態**：`🟢 Resolved (使用者真實辨識確認；標籤位置仍需微調)`
- **發現日期**：2026-12-31
- **問題描述**：簡譜譜面上的方框「1」（主和弦）多數沒有轉調標籤，其他方框和弦正常。該「1」常緊鄰 `Sty-2 Main D`、`EP` 等標記，框線為淡色點狀。
- **原因（推測，未取得模型原始回傳）**：Prompt 要求排除旋律數字、註冊記憶、段落標記與跳房子 `1.`，且僅描述「黑色圓角方框」，模型可能把單一「1」當成雜訊略過。程式端測試顯示乾淨的 `1` 本來就會保留；帶方框符號的 `□1`、`⬚1` 則會被丟棄。
- **解決方案**（`js/sheet-parser.js`）：
  1. Prompt 明確說明方框單一數字是和弦，緊鄰段落／音色標記也要提取；淡色或點狀框線亦算方框；旋律音符與跳房子沒有方框。
  2. 清洗階段先移除 `□ ⬚` 等方框符號再驗證。
  3. 新增測試組 7.6。
- **驗證方式**：對同一張譜按「重辨識本頁」（舊快取不會自動更新）。
- **重辨識後新問題**（2026-12-31，《愛我到今生》第 2 頁，26 個和弦）：多個標籤擠在譜面左側互相重疊。推測模型回傳 X 為 0~100、Y 為 0~1000 的混合尺度，舊邏輯兩軸共用除數使 X 被縮小 10 倍（依截圖推斷，未取得原始回傳；個別標籤如 `Eb` 的位置此假設無法完全解釋）。已改為兩軸分開判定尺度，快取另存 `modelX`/`modelY` 供排查，新增測試組 7.7。
- **使用者觀察與後續修正**（2026-12-31）：重疊都發生在伺服器忙碌兩次之後。程式在主力模型第二次失敗時會自動改用 `gemini-3-flash-preview`（座標表現較不穩，見 ISSUE-012），狀態列又未顯示實際模型。推測與此有關，尚未以原始回傳證實。已修改：
  1. 主力模型忙碌／瞬斷改為重試 3 次（間隔 3、6、10 秒；逾時仍只重試 1 次）。
  2. 離開主力模型前詢問使用者，取消則停止並保留原標籤（同一次辨識只問一次）。
  3. 狀態列顯示實際使用模型（備援加 ⚠️），快取記錄 `model`，手動微調回存時保留。
  4. 測試組 7.8 通過；瀏覽器以模擬 503 驗證取消／同意兩條路徑。
- **實測結果**：使用者重新辨識，主力模型一次成功（未切換備援），方框「1」皆有辨識出來；部分標籤位置仍需手動微調（另見 T4-7）。僅此一次成功樣本，重疊是否全由備援模型造成尚未以原始回傳證實。

---

## 歷史已解決問題紀錄 (Resolved Issues)
*(待開發階段實測後陸續歸檔於此)*
