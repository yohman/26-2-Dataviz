---
week: 12
act: MAKE
course_date: 2026-12-18
opens_at: 2026-12-17T00:00:00+09:00
date: Fri 18 Dec 2026 · P2
date_ja: 2026年12月18日（金） · 2限
title: Networks and Multi-View
title_ja: ネットワークと複数の視点
look: Who connects Ken Watanabe and Kevin Bacon?
look_ja: 渡辺謙とケヴィン・ベーコンをつなぐ俳優は誰？
learn: Trace a path through five film casts and decide what one line means in your project.
learn_ja: 映画5本の共演関係をたどり、自分たちのデータでは線1本が何を表すかを考えます。
schedule: |Six degrees|Connect two actors through films;|Gephi Lite|Find another path;|Studio|Sketch a new view of your project
schedule_ja: |六次の隔たり|共演をたどって2人の俳優をつなぐ;|Gephi Lite|別の経路を探す;|制作|班のデータを別の角度から描く
homework: Each student submits one new graphic using the group’s data. Choose a network or a different view that reveals something the midterm graphic missed.
homework_ja: 班のデータを使い、一人1枚、新しい図を提出します。ネットワーク図、または中間発表の図では見えなかったことが分かる別の図を選びます。
requirements: Upload one image and link to the data source. For a network, label what a node and a line mean.;Write two sentences. Ask your question, then name one finding visible in the graphic.
requirements_ja: 画像1枚とデータの出典リンクを提出。ネットワーク図には点と線の意味を明記する。;説明は2文。1文目に問い、2文目に図から読み取れる具体的な発見を書く。
challenge: A second view
challenge_ja: 別の角度から描く
tools: Gephi Lite, Tableau, Python
tools_ja: Gephi Lite、Tableau、Python
image: assets/images/week12/bacon.png
---

## Materials

- [Lecture slides](lecture.html?week=12) {slides}

## In Class Activities

### Activity 1
title: Can you get there without Tom Cruise?
title_ja: トム・クルーズを通らずにたどり着ける？
tab: Gephi Lite
text: One dot is an actor. One line means the two actors appeared in the same film. The file contains five selected casts.
text_ja: 点は俳優、線は映画での共演を表します。データは映画5本の出演者を一部抜粋したものです。
steps:
- Open the cast network in Gephi Lite. If the graph does not load, download the GEXF below and open it in Gephi Lite.
- Trace a path from Ken Watanabe to Kevin Bacon without Tom Cruise. Write down the names and check each film in the CSV.
- Run ForceAtlas2 under Layout, then stop it. Find the same path again. Did the number of steps change?
steps_ja:
- Gephi Liteで共演ネットワークを開く。表示されなければ下のGEXFをダウンロードしてGephi Liteで開く。
- トム・クルーズを通らずに渡辺謙からケヴィン・ベーコンまでたどる。俳優の名前を順に書き、CSVで各共演作を確かめる。
- LayoutでForceAtlas2を実行し、停止する。同じ経路をもう一度たどる。線の本数は変わった？
link: https://lite.gephi.org/?file=https%3A%2F%2Fyohman.github.io%2F26-2-Dataviz%2Fdata%2Fweek12-cast.gexf
link_label: Open the cast network in Gephi Lite
link_label_ja: 共演ネットワークをGephi Liteで開く
results_link: data/week12-cast.gexf
results_label: Cast network
results_label_ja: 共演ネットワーク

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
link_label: Sketch a network from pairs
link_label_ja: ペアを入力して図を描く

## Activity 1 Materials

- [Cast · 共演記録](data/week12-cast.csv) {data}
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
