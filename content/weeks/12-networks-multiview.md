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
learn: Trace a path through five anime series and decide what one line means in your project.
learn_ja: アニメ5作品の主題歌をたどり、班のデータでは線1本が何を表すかを考えます。
schedule: |Six degrees|From this classroom to Hollywood via UCLA;|Gephi Lite|Find another path to LiSA;|Studio|Sketch a new view of your project
schedule_ja: |六次の隔たり|この教室からUCLAを経てハリウッドへ;|Gephi Lite|LiSAまでの別の経路を探す;|制作|班のデータを別の角度から描く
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
title: From YOASOBI to LiSA without milet
title_ja: miletを通らず、YOASOBIからLiSAへ
tab: Gephi Lite
text: Each dot is an artist. A line connects two artists who performed opening or ending themes for the same TV anime series, even in different seasons. All the song credits you need are in the CSV.
text_ja: 点はアーティスト1組。同じテレビアニメシリーズでOPやEDを歌った2組を線で結びます。別のシーズンでもOK。必要な曲名と作品名はすべてCSVで確認できます。
steps:
- Open the network in Gephi Lite. If it does not load, download the GEXF below and open it in Gephi Lite.
- Start at YOASOBI and reach LiSA without passing through milet. Write down each artist and check the anime and song titles for each link in the CSV.
- Run ForceAtlas2 under Layout, then stop it. Trace the same path. Did the number of links change?
steps_ja:
- Gephi Liteで図を開く。表示されない場合は下のGEXFをダウンロードしてGephi Liteで開く。
- miletを通らずにYOASOBIからLiSAまでたどる。アーティスト名を順に書き、線ごとに作品名と曲名をCSVで確かめる。
- LayoutでForceAtlas2を実行し、停止する。もう一度同じ経路をたどる。線の本数は変わった？
link: https://lite.gephi.org/?file=https%3A%2F%2Fyohman.github.io%2F26-2-Dataviz%2Fdata%2Fweek12-anime.gexf
link_label: Open the anime music network in Gephi Lite
link_label_ja: アニメ主題歌のネットワークをGephi Liteで開く
results_link: data/week12-anime.gexf
results_label: Anime music network
results_label_ja: アニメ主題歌のネットワーク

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

- [Song credits · 主題歌一覧](data/week12-anime.csv) {data}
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
