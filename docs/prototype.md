# 実装候補 V1
企画・要件・基本設計・API一覧に沿ったローカル単一管理者用の備品管理です。登録、一覧・詳細、名称部分一致／分類検索、編集、削除確認、MySQL保存を対象とします。

- バックエンド: Java 21 target / Spring Boot / Flyway / MySQL
- フロントエンド: React / TypeScript / Vite
- API: GET/POST /api/items, GET/PUT/DELETE /api/items/{id}
- MySQL専用スキーマ inventory。既存DBとは分離し、秘密値は環境変数で指定。
- 画面: /items, /items/{id}, /items/new, /items/{id}/edit
- ローカル接続限定。ログイン画面は対象外、書込APIのCSRF検証は有効。

これは初期実装候補です。依存ロック・実機Build・DB起動・CRUD・画面操作・永続化試験の受入完了後にREADMEの正式起動方法と画面画像を更新します。学校追加の詳細設計指定が届いた場合は差分を反映します。
