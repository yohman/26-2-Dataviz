---
week: 12
act: MAKE
course_date: 2026-12-18
opens_at: 2026-12-17T00:00:00+09:00
date: Fri 18 Dec 2026 · P2
date_ja: 2026年12月18日（金） · 2限
title: Networks and Multi-View
title_ja: ネットワークと複数の視点
look: How many links connect you to Kevin Bacon through Yoh’s UCLA colleague?
look_ja: YohのUCLA時代の同僚を通ると、あなたからケヴィン・ベーコンまで線は何本？
learn: Trace the first tweets in the 3.11 archive and turn mentions into a network.
learn_ja: 3.11の記録に残る最初の投稿をたどり、メンションからネットワークを描きます。
schedule: |Connections|Kevin Bacon, 3.11 Twitter and graph theory;|Moriumi’s Corner|Network visualization tools;|Studio|Sketch a new view of your project
schedule_ja: |つながり|ケヴィン・ベーコンから3.11のTwitter、グラフ理論へ;|モリウミのコーナー|ネットワークを描くツール;|制作|班のデータを別の角度から描く
homework: Each student submits one new graphic using the group’s data. Choose a network or a different view that reveals something the midterm graphic missed.
homework_ja: 班のデータを使い、一人1枚、新しい図を提出します。ネットワーク図、または中間発表の図では見えなかったことが分かる別の図を選びます。
requirements: Upload one image and link to the data source. For a network, label what a node and a line mean.;Write two sentences. Ask your question, then name one finding visible in the graphic.
requirements_ja: 画像1枚とデータの出典リンクを提出。ネットワーク図には点と線の意味を明記する。;説明は2文。1文目に問い、2文目に図から読み取れる具体的な発見を書く。
challenge: A second view
challenge_ja: 別の角度から描く
tools: Moriumi’s tools, Gephi Lite (optional)
tools_ja: モリウミのツール、Gephi Lite（任意）
image: assets/images/week12/bacon.png
---

## Materials

- [Lecture slides](lecture.html?week=12) {slides}

- [Class network · クラスのネットワーク](lecture.html?week=12&slide=springs) {reference}
- [ForceAtlas2](lecture.html?week=12&slide=atlas) {reference}
- [OSMnx · 南柏駅 / Minami-Kashiwa](lecture.html?week=12&slide=streets) {reference}
- [Street data · 南柏駅周辺](data/minami-kashiwa.osm.bz2) {data}
- [Python · OSMnx](data/week12-streets.ipynb) {data}

## In Class Activities

### Activity 1
title: Who connects Sora?
title_ja: Soraへの道は誰を通る？
tab: Moriumi’s Corner
text: Try the tools Moriumi introduces. In this fictional example, an arrow goes from the author to the account they mention. Its weight counts how many times.
text_ja: モリウミが紹介するツールを試します。架空の例で、投稿者から呼びかけた相手へ矢印を引きます。重みは呼びかけた回数です。
steps:
- Match the IDs in the two tables. Why is the arrow from Aki to Ren thicker?
- Trace two routes from Aki to Sora. Which account do both routes pass through?
- Remove that account on the interactive slide. What changed? Restore it and check.
steps_ja:
- 二つの表をIDで照合する。AkiからRenへの矢印だけ太いのはなぜ？
- AkiからSoraへの経路を二つたどる。どちらも誰を通る？
- スライドでその人を外す。何が変わった？ 元に戻して確かめる。
link: lecture.html?week=12&slide=tables
link_label: Compare the tables and graph
link_label_ja: 表とグラフを見比べる
results_link: lecture.html?week=12&slide=bridge
results_label: Try removing a node
results_label_ja: 点を一つ外してみる

### Activity 2
title: What would one line mean?
title_ja: その線は何を表す？
tab: Studio
text: Work with your project group. Start with the midterm graphic and one question it leaves unanswered.
text_ja: 班で中間発表の図を見直し、そこからは答えが分からない問いを一つ選びます。
steps:
- Name the dots and define one line. Find three real pairs in the data and sketch them.
- If the data contain no pairs, sketch another view. For example, compare how rankings change over time.
- Show both views to a teammate. What can they see in the new one? Revise one design choice.
steps_ja:
- 点と線の意味を決める。実際のデータで3組のつながりを確認し、描いてみる。
- ペアの記録がなければ、別の図を試す。例えば、順位の変化を時系列で比べる。
- 二つの図を班の仲間に見せる。新しい図から何が読めたかを聞き、1か所直す。
link: lecture.html?week=12&slide=sketch
link_label: Network playground
link_label_ja: ネットワークを作る

## Activity 1 Materials

- [Nodes · 点](data/week12-nodes.csv) {data}
- [Edges · 線と重み](data/week12-edges.csv) {data}
- [Network · 授業用ネットワーク](data/week12-mentions.gexf) {data}
- [Gephi Lite (optional) · 任意で試す](https://lite.gephi.org/?file=https%3A%2F%2Fyohman.github.io%2F26-2-Dataviz%2Fdata%2Fweek12-mentions.gexf) {reference}
- [Gephi Lite · ガイド](https://docs.gephi.org/lite/) {reference}

## Mori's Corner

title:
title_ja:
text:
text_ja:
link:
link_label:
link_label_ja:
file:
file_label:
file_label_ja:
