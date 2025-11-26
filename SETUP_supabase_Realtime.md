# Supabase Realtime セットアップガイド

## 概要

このドキュメントは、現在のポーリング処理をSupabase Realtime機能に移行するためのセットアップ手順をまとめています。

## 参考資料（公式ドキュメント）

- **Supabase Realtime公式ドキュメント**: https://supabase.com/docs/guides/realtime
- **Getting Started**: https://supabase.com/docs/guides/realtime/getting-started
- **Postgres Changes**: https://supabase.com/docs/guides/realtime/postgres-changes
- **JavaScript Client**: https://supabase.com/docs/reference/javascript/subscribe

## 1. Supabase Realtimeとは

Supabase Realtimeは、PostgreSQLデータベースの変更をリアルタイムでクライアントに通知する機能です。

### 現在の実装（ポーリング）
- 2秒ごとに`/api/game/state`を呼び出してゲーム状態を取得
- 変更がない場合でも定期的にリクエストが発生
- サーバー負荷とネットワークトラフィックが増加

### Realtimeを使用した場合
- データベースの変更時のみ通知を受信
- リアルタイム性が向上（遅延が少ない）
- サーバー負荷とネットワークトラフィックが削減

## 2. 必要な依存関係のインストール

以下のコマンドを実行して、Supabase JavaScriptクライアントをインストールします。

```bash
npm install @supabase/supabase-js
```

## 3. 環境変数の設定

`.env.local`ファイルに以下の環境変数を追加します。

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 環境変数の取得方法

1. Supabaseダッシュボードにログイン
2. 「Settings」→「API」に移動
3. 「Project URL」と「anon public」キーをコピー

## 4. Supabaseクライアントの初期化

`lib/supabase.ts`ファイルを新規作成し、Supabaseクライアントを初期化します。

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase環境変数が設定されていません');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

## 5. SupabaseダッシュボードでのRealtime有効化

### 手順

1. Supabaseダッシュボードにログイン
2. 「Database」→「Replication」に移動
3. `game_states`テーブルの「Realtime」を有効化（トグルをONにする）

### 注意事項

- Realtime機能を有効化すると、そのテーブルの変更がリアルタイムで通知されます
- セキュリティのため、必要なテーブルのみ有効化してください

## 6. 実装例

### 現在の実装（ポーリング）

```typescript
// 2秒ごとにポーリング
useEffect(() => {
  fetchGameState();
  const interval = setInterval(() => {
    fetchGameState();
  }, 2000);
  return () => clearInterval(interval);
}, []);
```

### Realtimeを使用した実装

```typescript
import { supabase } from '@/lib/supabase';

// Realtimeでゲーム状態を監視
useEffect(() => {
  // 初回読み込み時にゲーム状態を取得
  fetchGameState();

  // game_statesテーブルの変更を監視
  const channel = supabase
    .channel('game-state-changes')
    .on(
      'postgres_changes',
      {
        event: '*', // INSERT, UPDATE, DELETEすべてを監視
        schema: 'public',
        table: 'game_states',
      },
      (payload) => {
        console.log('ゲーム状態変更:', payload);
        // 最新のゲーム状態を取得
        fetchGameState();
      }
    )
    .subscribe();

  // クリーンアップ
  return () => {
    supabase.removeChannel(channel);
  };
}, []);
```

## 7. 移行のメリット

### パフォーマンス
- **リクエスト数の削減**: 変更時のみ通知を受信
- **リアルタイム性の向上**: 最大2秒の遅延が解消
- **サーバー負荷の削減**: 不要なリクエストが発生しない

### スケーラビリティ
- **参加者数が増えても**: WebSocket接続のみで対応可能
- **長時間の運用**: ポーリングによるリクエスト数の増加を回避

### コスト
- **Vercelの無料プラン**: 100,000リクエスト/日
- **30人で1時間のポーリング**: 54,000リクエスト（1日の約54%）
- **Realtime使用時**: 初回1回 + 変更時のみ（大幅に削減）

## 8. 次のステップ

1. ✅ 依存関係のインストール
2. ✅ 環境変数の設定
3. ✅ Supabaseクライアントの初期化
4. ✅ Realtime機能の有効化
5. ⏳ ポーリング処理をRealtimeに置き換え（次のタスク）

## 参考リンク

- [Supabase Realtime公式ドキュメント](https://supabase.com/docs/guides/realtime)
- [Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes)
- [JavaScript Client Reference](https://supabase.com/docs/reference/javascript/subscribe)

