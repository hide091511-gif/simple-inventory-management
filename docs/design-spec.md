# かんたん備品管理 — 設計仕様（編集用）
提出資料V1.1 / 実装 V1.0.0 / 2026-12-31。既存の企画、要件、基本設計、APIと実装の照合結果。

## 目的・対象
備品の数量と保管場所をひと目で確認するローカル単一管理担当者用アプリ。登録、一覧、詳細、検索、編集、削除、DB保存が対象。貸出、バーコード、通知、AI分析、ログイン、複数テーブル関連、外部公開は対象外。

## 画面・API
| 画面ID | URL・操作 | API | 成功 |
| --- | --- | --- | --- |
| SCR-01 | /items 一覧・検索 | GET /api/items | 200 |
| SCR-02 | /items/{id} 詳細 | GET /api/items/{id} | 200 |
| SCR-03 | /items/new 登録 | POST /api/items | 201 |
| SCR-04 | /items/{id}/edit 編集 | GET /api/items/{id}, PUT /api/items/{id} | 200 |
| SCR-01 | 一覧内の削除確認パネル | DELETE /api/items/{id} | 204 |

検索パラメータ name（部分一致）、category（完全一致）は任意。併用時AND、空欄は条件から除外する。編集キャンセル時は保存しない。削除は対象名称を表示した確認パネルで確定する。IDは内部識別子、通常の画面入力項目ではない。

## データモデル（実装）
| DB項目 | 型 | 条件 |
| --- | --- | --- |
| item_id | BIGINT | 主キー、自動採番 |
| name | VARCHAR(100) | 必須、空白不可 |
| category | VARCHAR(50) | 必須、空白不可 |
| quantity | INT UNSIGNED | 必須、0以上、上限4,294,967,295の整数 |
| location | VARCHAR(100) | 必須、空白不可 |
| memo | VARCHAR(500) | 任意 |

単一 items テーブル。Flywayで作成。JSONのキーは item_id とその他のDB項目名に対応。主キーの採番はサーバー側で行う。

## APIと検証
登録・編集のJSONは name/category/quantity/location/memo。必須項目・文字数・数量をサーバー側検証。入力不正400、存在しない対象404、CSRF不正403、予期しないサーバーエラー500。入力エラーなどはAPIエラー応答を画面に表示し、スタックトレースの外部出力は無効設定。Spring SecurityのCSRFは有効、ログインなし（ローカル接続限定）。
API試験7項目では登録201、一覧・詳細200、検索、数量0更新、4種の入力不正400、削除204、存在しないID404、CSRFヘッダーなし403を確認。GUIでは登録・検索・詳細・編集・削除、キャンセル・再表示を確認済み。実行時はMySQLに接続する。

## 環境・保守と制約
React/TypeScript/Vite、Java 21/Spring Boot、MySQL8.4/Flyway。起動順はDocker・MySQL、Java API、React画面。接続はループバック限定。秘密値は環境変数で指定。実際の新規外部環境への配布・再構築は未検証。100件3秒以内は目標、未計測。Java/Vite個別再起動試験は未実施、Mavenテストはコンパイル済みだが実行未実施。開発環境のDocker/MySQL自動復帰は実証済み、提出用の必須機能には含めない。
ER図の編集原本は [basic-design.drawio](basic-design.drawio)。提出用PDFは [basic-design.pdf](basic-design.pdf)。起動・操作方法とスクリーンショットは [README](../README.md) に統合。

## 版管理
旧PDF・編集原本はGit履歴に保持。今回の修正は実装差分の説明・資料整合に限り、アプリソースは変更しない。
