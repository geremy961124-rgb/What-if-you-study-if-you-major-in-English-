# 英語系模擬器

> What if you study, if you major in English? — 國立彰化師範大學英語學系第 11 組互動式校園模擬與課程題庫網頁遊戲。

本專案為純前端網頁應用，無需後端伺服器、資料庫或任何 API Key／環境變數設定，安裝套件後即可於本機執行。

## 環境需求

- **Node.js**：`^20.19.0` 或 `>= 22.12.0`（附帶 `npm`）
- **瀏覽器**：最新版 Chrome、Edge、Firefox 或 Safari（3D 隱藏模式需支援 WebGL）

## 安裝與執行方式

### 1. 取得程式碼並進入專案目錄

```bash
git clone https://github.com/geremy961124-rgb/What-if-you-study-if-you-major-in-English-.git
cd What-if-you-study-if-you-major-in-English-
```

> 亦可於 GitHub 頁面點選 **Code → Download ZIP** 下載並解壓縮，再開啟終端機進入專案資料夾。

### 2. 安裝相依套件

```bash
npm install
```

### 3. 啟動開發伺服器

```bash
npm run dev
```

啟動後於瀏覽器開啟 `http://localhost:3000` 即可開始遊玩（支援同區域網路裝置存取）。

### 4. 建置正式版本與預覽

```bash
npm run build      # 輸出靜態部署檔案至 dist/
npm run preview    # 於本機預覽正式版（預設 http://localhost:4173）
```

### 5. 型別檢查

```bash
npm run typecheck
```

## 常見問題

- **安裝或啟動失敗**：請執行 `node -v` 確認 Node.js 版本符合上述需求。
- **Port 3000 已被佔用**：可使用 `npx vite --port=3001 --host` 改以其他埠號啟動。

## 相關文件

- 產品規格與玩法／操作說明：[SPEC.md](./SPEC.md)
- 開發與架構規範：[AGENTS.md](./AGENTS.md)
