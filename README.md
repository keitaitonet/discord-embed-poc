# Discord Embed POC

discord.js で Discord のモーダルからタイトルと画像を受け取り、同じチャンネルまたはスレッドに embed を投稿する POC です。

## セットアップ

1. `.env.example` を `.env` にコピーする
2. `DISCORD_TOKEN`, `DISCORD_CLIENT_ID`, `DISCORD_GUILD_ID` を設定する
3. ビルドして bot を起動する

```sh
pnpm build
pnpm start
```

bot は起動時に `DISCORD_GUILD_ID` の guild へ `/embed` コマンドを登録します。`/embed` を実行するとモーダルが開き、ユーザーが任意のタイトルと 0 から 1 枚の画像を入力すると、投稿者の名前・アイコン・入力されたタイトル・画像を含む embed を投稿します。

## 必要な権限

OAuth2 scopes:

- `bot`
- `applications.commands`

Bot permissions:

- `View Channel`
- `Send Messages`
- `Send Messages in Threads`
- `Embed Links`
