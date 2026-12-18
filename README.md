# 🎹 智慧和弦轉調與組成音查詢工具 (Chord Transposer & Voicing Analyzer)

專為電子琴／編曲機簡譜（含級數方框和弦與英文字母和弦）設計的轉調、組成音視覺化與 AI 樂譜判讀工具。

---

## 📁 專案文件與追蹤架構（跨電腦同步核心）

為了確保在**公司**與**家裡**兩台電腦切換開發時，所有的討論脈絡、開發進度與問題追蹤保持 100% 一致，本專案將所有紀錄直接納管於 Git 版本控制中：

| 檔案路徑 | 用途說明 |
| :--- | :--- |
| [`README.md`](./README.md) | 專案架構總覽、環境說明與跨電腦 Git 同步作業流程 |
| [`TASKS.md`](./TASKS.md) | **任務清單**：記錄各階段開發項目、目前進度狀態與完成紀錄 |
| [`ISSUES.md`](./ISSUES.md) | **問題追蹤清單**：記錄辨識誤差、樂理特例、UI 調整需求與解決方案 |
| [`docs/DISCUSSION_LOG.md`](./docs/DISCUSSION_LOG.md) | **討論與執行日誌**：完整保存每次的需求討論、技術決策與實作變更紀錄 |

> 💡 **換電腦時的 AI 接續方式（可直接複製貼給 AI）**：
>
> **情况 A：家裡電腦「第一次」使用（還沒下載過專案）**
> 打開您想放專案的資料夾，直接複製這段話貼給 AI：
> ```text
> 請幫我把 https://github.com/CMChen59/chord-transposer.git 專案 git clone 下來，並讀取裡面的 README.md、TASKS.md、ISSUES.md 與 docs/DISCUSSION_LOG.md 同步所有討論紀錄與目前進度。
> ```
>
> **情況 B：之後在公司或家裡切換電腦時（已有專案資料夾）**
> 用編輯器打開專案資料夾後，直接複製這段話貼給 AI：
> ```text
> 請先執行 git pull 同步最新檔案，並讀取 README.md、TASKS.md、ISSUES.md 與 docs/DISCUSSION_LOG.md，跟我確認目前的任務進度，我們繼續往下執行。
> ```
> AI 就會瞬間讀完我們所有的討論脈絡、任務清單與 Issue，100% 無縫接軌！

---

## 🏗️ 系統架構設計

```
d:\Vibe Coding\和弦轉調工具\
├── index.html               # 主應用程式介面 (單頁式 Web App，免安裝 Node 環境直接開啟)
├── css/
│   └── style.css            # 介面樣式、鋼琴鍵盤與原譜覆蓋標籤樣式
├── js/
│   ├── music-theory.js      # 核心樂理引擎 (英文/簡譜級數互轉、五度圈升降記號、組成音計算)
│   ├── piano-visualizer.js  # 互動式鋼琴鍵盤繪製模組 (左右手分區、顯示根音與和弦組成音)
│   ├── sheet-viewer.js      # PDF.js 多頁高解析渲染、畫布縮放預覽與覆蓋圖層管理
│   ├── sheet-parser.js      # Gemini Vision API 智慧抓譜與本機快取模組 (預設 gemini-3.6-flash，含跨模型 × 多金鑰自動備援)
│   ├── sheet-exporter.js    # 轉調琴譜另存高解析 JPG / 全曲 PDF (jsPDF) 與專案檔 (.json) 存取
│   ├── sample-sheets-data.js# 內建《償還》與《川の流れのように》離線 Base64 樂譜資料
│   └── app.js               # 全域狀態管理、事件綁定與多模式連動主控制器
├── samples/                 # 測試用範例樂譜實體檔案 (PDF / JPG)
├── tests/
│   └── test-music-theory.js # 核心樂理解析與轉調單元測試腳本 (node tests/test-music-theory.js)
├── docs/
│   └── DISCUSSION_LOG.md    # 討論記錄與執行過程日誌 (完整記錄每次決策與實作細節)
├── TASKS.md                 # 任務進度追蹤清單
└── ISSUES.md                # Issue 問題追蹤清單
```

---

## 🔄 公司 ↔ 家裡 Git 同步標準流程

1. **結束當前電腦的工作前**：
   ```powershell
   git add .
   git commit -m "進度更新：簡述本次完成的任務或討論"
   git push
   ```
2. **切換到另一台電腦開始工作前**：
   ```powershell
   git pull
   ```
3. **安全性提醒**：
   - 個人申請的 `Gemini API Key` 將儲存在瀏覽器本機的 `localStorage` 中，**不會**寫入程式碼或上傳至 Git，確保帳號安全。
