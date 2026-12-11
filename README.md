Tauriを使ったGeminiに作らせたTwitterクライアント

!!!とてもとてもバイブコーディングです!!!

(以下PC初期化時の自分用メモ)
他のWindows PCで編集したい時は、以下の手順ですぐに同じ環境を再現できます
前提として Rust・Node.js・Visual Studio Build Tools が入っている必要があります

1. リポジトリをクローン
```
git clone https://github.com
cd TwitterClient
```
2. Node.jsパッケージを復元
```
npm install
```
3. 開発起動またはインストーラービルド
```
:: これは起動
npm run tauri dev
:: これはインストーラーをビルド
npm run tauri build
```
インストーラーをビルドしたときは\src-tauri\target\release\bundle\nsisにインストーラーが生成されます
