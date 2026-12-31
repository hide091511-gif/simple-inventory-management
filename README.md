# かんたん備品管理

**備品の数量と保管場所をひと目で確認できるアプリ。**

実装版 V1.0.0 / 提出資料 V1.1（2026年12月31日）

## 概要と開発背景

PC周辺機器や事務用品を管理する人が、備品の名称・数量・保管場所を簡単に確認できるローカルWebアプリです。紙や複数の記録に頼らず、登録した情報を検索・更新できます。単一の管理担当者によるローカル運用を想定しています。

職業訓練の修了制作として、また個人の研究・学習の一環として、企画から要件定義、設計、実装、DB接続、試験、Git版管理までを一通り実践することを目的としました。既存の共通開発環境を利用した構築・検証の再現性も検討しました。

## 主な機能と工夫

- 備品の一覧・詳細表示、新規登録、検索、編集、削除。
- 名称は部分一致、分類は完全一致。両方指定した場合はAND検索。
- 必須入力と数量の検証、編集キャンセル、削除前の確認。
- 変更内容はMySQLへ保存し、画面を閉じて再表示しても保持。
- 操作を単純にし、余白・文字の大きさ・色を揃え、削除などの操作を見分けやすくした。
- 今回はローカル単一利用者向け。ログイン、貸出管理、複数テーブルの関連付け、外部への本番公開は対象外。

## 使用技術

| 層 | 技術 |
| --- | --- |
| フロントエンド | React 19.3.1 / React DOM 19.3.1、TypeScript 7.1.2、Vite 8.4.6 |
| バックエンド | Java 21対象、Spring Boot 4.2.0、Spring Security（CSRF）、JDBC |
| データベース | MySQL 8.4（Docker）、Flywayマイグレーション |
| ビルド・版管理 | Maven、npm、Git、GitHub |
| 実動作環境 | Windows・Ubuntu WSL2、ローカルブラウザー |

Reactは依存ライブラリとしてnpmで取得・固定し、Viteのビルド成果物へ組み込まれます。実行時に別途React専用サーバーは不要です。

## システム構成・ER図

ブラウザー（React） → Viteの同一オリジンAPIプロキシ → Spring Boot REST API → MySQL。
全接続はローカル環境に限定しています。DBの初期スキーマはFlywayで管理します。

![ER図](docs/er-diagram.png)

備品は `items` 1テーブルで管理します。主キーは自動採番の `item_id`。他テーブルとのリレーションは設けていません。

## 起動方法（新規のローカル検証環境）

以下は既存の開発環境とは別に、新規環境で再構築するための手順です。開発環境での実動作は確認済みですが、この手順での第三者環境からの再構築試験は未実施です。

必要：Git、Java JDK 21、Maven 3.9系推奨、Node.js（Viteの対応条件 ^20.19.0 または >=22.12.0、24系推奨）、npm、Docker。以下はUbuntu/WSLのBashを使用します。初回の依存取得にはネット接続が必要です。

### 1. ソースを取得

```bash
git clone https://github.com/hide091511-gif/simple-inventory-management.git
cd simple-inventory-management
```

### ポートが使用中の場合（環境ごとの変更）

本アプリには空きポートを自動探索・選択する機能はありません。13307（MySQLのPC側）、18080（Java API）、15173（React画面）は今回の標準設定値です。別環境で競合する場合は、空いているポートを確認し、環境変数および関係する接続設定を変更してください。

- MySQL：例えばPC側を13308へ変更する場合、後述の新規コンテナー作成コマンドの `-p 127.0.0.1:13307:3306` を `-p 127.0.0.1:13308:3306` に変更し、Java起動時の環境変数 `APP_DB_URL` も `jdbc:mysql://127.0.0.1:13308/inventory` に合わせます。コンテナー内部のMySQLポート3306はそのままです。既存コンテナーを無断で削除・作り直さないでください。
- Java API：18080を変更する場合、Javaのサーバーポート設定と `frontend/vite.config.ts` のAPIプロキシ接続先を同じ値に変更する必要があります。
- React：起動オプションの `--port 15173` とブラウザーで開くURLのポートを合わせて変更します。

ポート変更後は、変更した環境でDB接続・API・画面表示を確認してください。代替ポートでの実機動作は今回未検証です。

### 2. DockerとMySQLを起動

Docker Desktopを起動し、Ubuntuから `docker info` が成功することを確認します。ポート13307、18080、15173が空いていることを確認してください。以下は新規専用コンテナー・新規専用ボリュームの場合のみ実行します。既存の同名コンテナーやボリュームがある場合は上書きせず、既存環境を確認してください。

```bash
read -r -s -p 'MySQL root password: ' MYSQL_ROOT_PASSWORD; printf '\n'
read -r -s -p 'MySQL app password: ' MYSQL_PASSWORD; printf '\n'
export MYSQL_ROOT_PASSWORD MYSQL_PASSWORD
docker run -d --name inventory-demo-db \
  -p 127.0.0.1:13307:3306 \
  --mount type=volume,source=inventory-demo-data,target=/var/lib/mysql \
  -e MYSQL_ROOT_PASSWORD -e MYSQL_PASSWORD \
  -e MYSQL_DATABASE=inventory -e MYSQL_USER=inventory_app \
  mysql:8.4
unset MYSQL_ROOT_PASSWORD MYSQL_PASSWORD
```

MySQLの起動完了後、アプリユーザーで接続できることを確認します（上で設定したアプリ用パスワードを入力）。

```bash
docker exec -it inventory-demo-db mysql --protocol=TCP -h 127.0.0.1 -u inventory_app -p inventory -e 'SELECT 1;'
```

### 3. Java APIを起動（端末1）

リポジトリのルートから実行します。パスワードは手順2のアプリ用を使用してください。

```bash
cd backend
export APP_DB_URL='jdbc:mysql://127.0.0.1:13307/inventory'
export APP_DB_USER='inventory_app'
read -r -s -p 'MySQL app password: ' APP_DB_PASSWORD; printf '\n'
export APP_DB_PASSWORD
mvn -DskipTests package && java -jar target/simple-inventory-management-1.0.0.jar
```

Flywayが必要なDBテーブルを作成します。APIは127.0.0.1:18080で待ち受けます。

### 4. React画面を起動（端末2）

別のBash端末でリポジトリのルートから実行します。

```bash
cd frontend
npm ci && npm run build && ./node_modules/.bin/vite preview --host 127.0.0.1 --port 15173 --strictPort
```

ブラウザーで [http://127.0.0.1:15173/items](http://127.0.0.1:15173/items) を開きます。

### 5. 終了・再開・保守

- 使用中はDockerエンジンとMySQL、Java、Viteを稼働させます。画面だけ閉じてもバックエンドが停止するとは限りません。
- アプリ終了時はJava/Viteを各端末でCtrl+C。必要に応じて専用MySQLを `docker stop inventory-demo-db` で停止します。
- 再利用時はDockerを起動し、停止済みの専用コンテナーを `docker start inventory-demo-db` で開始して、DB接続を確認してから手順3・4を実行します。データは専用ボリュームに残ります。コンテナーやボリュームを削除しないでください。
- 開発環境ではMySQLの自動再起動（restart policy: always）を実際に確認しましたが、提出物の必須設定にはしていません。Java/Viteの自動復帰は組み込んでいません。
- 障害時はDockerエンジン・DB接続・Java API・画面の順に確認し、起動ログを参照します。秘密値は環境変数で管理し、共有・Git登録しません。

## 実装・動作確認結果

| 試験 | 結果 |
| --- | --- |
| Java JAR・Reactビルド | PASS（実機） |
| API経由の登録・一覧・詳細・検索・更新・削除、入力検証、CSRF拒否 | PASS（実機、API試験7項目） |
| GUI登録・検索・詳細・編集・削除 | PASS（実機画面） |
| 編集キャンセル、ブラウザー再表示、APIとDB照合 | PASS（実機） |
| Docker完全停止・再起動後の同一MySQLデータ・API応答の確認 | PASS（開発環境） |
| Java/Viteの個別再起動後の追加検証 | 未実施 |
| 100件の一覧・検索3秒以内 | 目標、未計測 |
| Mavenの自動テスト | コンパイル済み、実行未実施 |

API試験ではテスト専用データを使用し、削除後に既存データが変更されていないことを確認しました。画面試験の検索は初回に不成立の申告がありましたが、再操作で名称・分類の併用検索が成立したことを確認しています。原因は未特定です。

## 開発中の課題とAIの利用

- Maven設定の形式確認で停止したため、既存設定を改変せずビルド用設定のみ修正し、Javaビルドを通しました。
- TypeScriptのCSS型宣言が不足して停止した際は、Viteの型宣言を1件追加し、成功済みJavaビルド・npm依存を再利用してReact側だけ再ビルドしました。
- Dockerのバックグラウンド稼働・WSLのソケット権限を切り分け、既存グループを使用する実行経路の確認後、専用MySQLに接続しました。
- AI（ChatGPT/ナビ）は設計整理、コード・試験手順の作成、エラー分析、記録の整理に使用しました。利用者自身が要求・対象範囲・採用判断を行い、実機画面とターミナル結果で確認しました。未確認の項目は合格扱いにしていません。

## 設計資料・版管理

- 企画書（初版の目的を維持）：[Markdown](docs/planning.md) / [PDF原本](docs/planning.pdf)
- 要件定義書：[Markdown](docs/requirements.md) / [PDF原本](docs/requirements.pdf)
- 基本設計書：[Markdown](docs/basic-design.md) / [PDF原本](docs/basic-design.pdf) / [編集用drawio](docs/basic-design.drawio)
- API一覧：[Markdown](docs/api-list.md) / [PDF原本](docs/api-list.pdf)
- [編集用設計仕様](docs/design-spec.md) / [実装版の範囲](docs/prototype.md) / [変更履歴](docs/CHANGELOG.md)

**資料の閲覧方法**：Markdown版はGitHub上で直接読めます。学校指定様式・図の正式なレイアウトはPDF原本を参照してください。

**PDFの閲覧について**：GitHub内のプレビューでは、閲覧環境によって「コードブロックをレンダリングできません」と表示される場合があります。この場合もPDFファイルはダウンロードできます。上記のPDFリンクを開き、ファイル画面右上のダウンロードボタン（↓）から保存し、PDF閲覧ソフトやブラウザーで開いてください。開発環境でダウンロード後の閲覧を確認しています。

PDF・編集資料は実装版V1.0.0に合わせて改訂し、旧版はGitの履歴に保持しています。正式な外部公開や本番リリースは今回の対象外です。

## 実機デモ（2026年12月31日）

Windowsでローカルアプリを操作して撮影したスクリーンショットです。画面の備品はすべて動作確認用のサンプルデータです。

### 1. 備品一覧

登録済み備品の名称、分類、数量、保管場所を一覧表示できます。

![備品一覧](docs/screenshots/01_list.png)

### 2. 新規登録

名称・分類・数量・保管場所・備考を入力して、新しい備品を登録できます。

![新規登録](docs/screenshots/02_create.png)

### 3. 登録後の一覧

テスト用ノート（数量5）を追加し、一覧が1件から2件になりました。

![登録後の一覧](docs/screenshots/03_registered.png)

### 4. 検索・絞り込み

名称「ノート」（部分一致）と分類「事務用品」（完全一致）を組み合わせ、該当する1件を表示しています。

![検索・絞り込み](docs/screenshots/04_search.png)

### 5. 備品詳細

一覧から詳細画面を開き、登録内容や備考を確認できます。

![備品詳細](docs/screenshots/05_detail.png)

### 6. 備品編集

ノートの数量を5から7に変更しています。

![備品編集](docs/screenshots/06_edit.png)

### 7. 編集保存後

変更を保存すると、ノートの数量が7になり、既存マウスの数量3は維持されます。

![編集保存後](docs/screenshots/07_updated.png)

### 8. 削除確認

削除対象の名称を確認画面に表示し、誤操作を防ぐために確定・キャンセルを選択できます。

![削除確認](docs/screenshots/08_delete_confirm.png)

### 9. 削除後の一覧

テスト用ノートだけを削除し、既存マウスが数量3で残っていることを確認しました。

![削除後の一覧](docs/screenshots/09_deleted.png)
