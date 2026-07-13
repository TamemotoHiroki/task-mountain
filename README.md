# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# 山も削れば塵となる

タスクを「積み上がった山」として可視化するToDoアプリ。

## 課題

ToDoリストは項目の羅列で、全体の重さが見えない。
1つ消化しても数字が1減るだけで、山を崩している実感が残らない。
だから開くのが億劫になり、リストは「終わっていないものの山」として放置される。

## 解決

タスクを1つのブロックとして下から積み上げ、山を描く。
ブロックをクリックするとタスクが表示され、完了ボタンを押すと山がわずかに沈む。
1回の変化は小さいが、こつこつ削れば確実に低くなる。

「塵も積もれば山となる」の逆をやる、というのがアプリ名の由来。

## 機能

- タスク追加（タイトルのみ）
- ブロックをクリックしてタスクを表示、完了ボタンで山が沈む
- localStorage による永続化

## 意図的に作らなかったもの

- カテゴリ・タグ：分類は先延ばしの言い訳になるため
- 締切・優先度：山の総量を見せることが主眼で、個別タスクの属性は焦点ではない
- 統計・グラフ：山そのものが統計であり、二重に持つ必要がない

## 技術構成

Vite / React / TypeScript / Tailwind CSS / localStorage / Vercel