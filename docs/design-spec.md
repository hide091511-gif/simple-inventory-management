# かんたん備品管理 — 設計概要（編集用）
作成時点：2026-12-30。既存の企画・要件・基本設計・API一覧の記載を整理した編集用索引。提出指定PDFと詳細設計を置き換えるものではない。

## 目的と利用範囲
備品の数量と保管場所をひと目で確認できる、ローカルPC向けの単一管理担当者用アプリ。
登録、一覧、詳細、検索、編集、削除、DB保存を対象とする。貸出管理、バーコード、通知、AI分析、細かなアクセス権、外部公開は今回の対象外。

## 画面・API
| 画面ID | 操作 | API |
| --- | --- | --- |
| SCR-01 | 一覧・検索 | GET /api/items |
| SCR-02 | 詳細 | GET /api/items/{id} |
| SCR-03 | 登録 | POST /api/items |
| SCR-04 | 編集 | GET /api/items/{id}, PUT /api/items/{id} |
| SCR-01 | 削除確認 | DELETE /api/items/{id} |

検索パラメータは任意の name、category。対象IDなしや入力不正は明示し、削除前に確認する。

## データ（基本設計案）
| 項目 | 型 | 条件 |
| --- | --- | --- |
| item_id | BIGINT | 主キー、自動採番 |
| name | VARCHAR(100) | 必須、空白不可 |
| category | VARCHAR(50) | 必須、空白不可 |
| quantity | INT UNSIGNED | 必須、0以上 |
| location | VARCHAR(100) | 必須、空白不可 |
| memo | VARCHAR(500) | 任意 |

ER図の編集原本は [basic-design.drawio](basic-design.drawio)。PDFの提出版は [basic-design.pdf](basic-design.pdf)。

## 受入条件
- Java/Spring BootのAPIがMySQLに接続し保存・取得・変更・削除が成立。
- React/TypeScriptから実APIを呼び、登録された内容が再起動後にも保持される。
- 100件一覧・検索3秒以内は目標（未計測）。
- 入力検証・通信エラー表示、秘密値をソースやログに含めない。
- 詳細設計書の学校指定原本、具体的なJSON/HTTPエラー契約、実装、実機検証は今後確定。

## 資料版管理
学校用PDFは固定ファイル名で更新し、旧版はGitコミットで参照する。基本設計のdrawio原本やこの編集用概要、関連する提出PDFを同一変更コミットで整合させる。PDF生成用の既存原本・学校配布様式は学校制作台帳の許可済み領域で管理し、このリポジトリへ無断転記しない。
