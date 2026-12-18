---
week: 12
act: MAKE
course_date: 2026-12-18
opens_at: 2026-12-17T00:00:00+09:00
date: Fri 18 Dec 2026 · P2
date_ja: 2026年12月18日（金） · 2限
title: Network Visualization
title_ja: ネットワークの可視化
look: How many links connect you to Kevin Bacon through Yoh’s UCLA colleague?
look_ja: YohのUCLA時代の同僚を通ると、あなたからケヴィン・ベーコンまで線は何本？
learn: Create a network graph on any topic you choose.
learn_ja: 好きなテーマでネットワーク図を作ります。
schedule: |Connections|Kevin Bacon, 3.11 Twitter and graph theory;|Moriumi’s Corner|Network visualization tools;|Studio|Make a network graph on any topic
schedule_ja: |つながり|ケヴィン・ベーコンから3.11のTwitter、グラフ理論へ;|モリウミのコーナー|ネットワークを描くツール;|制作|好きなテーマでネットワーク図を作る
homework: Submit your own network graph on any topic. Collect your own data or use an existing dataset. You can refine the graph you started in class.
homework_ja: 好きなテーマで、各自が作ったネットワーク図を提出してください。データは自分で集めても、既存のものを使ってもOK。授業で作り始めた図を仕上げても構いません。
requirements: Upload one image. Label what the nodes and edges represent.;Credit your data source or describe how you collected the data.;Write two sentences. What question did you ask? What connection or pattern did you find?
requirements_ja: 点と線の意味を明記した画像を1枚提出する。;データの出典、または自分で集めた方法を記す。;どんな問いを立てたか、どんなつながりやパターンが見えたかを各1文で書く。
challenge: Your network graph
challenge_ja: 自分のネットワーク図
tools: Any tool · NetGraph Studio or Gephi Lite
tools_ja: ツールは自由（NetGraph Studio、Gephi Liteなど）
image: assets/images/week12/bacon.png
---

## Materials

- [Lecture slides](lecture.html?week=12) {slides}

## In Class Activities

### Activity 1
title: Make a network graph on any topic.
title_ja: 好きなテーマでつながりを描こう。
text: Choose what your dots and lines mean. Collect your own data, use an existing dataset or try Tokyo Metro in Gephi Lite.
text_ja: 点と線の意味を決めて、ネットワーク図を1枚作ろう。データを自分で集めても、東京メトロの例など既存のデータを使ってもOK。
steps:
- Open Tokyo Metro in Gephi Lite. Each dot is a station. A line connects adjacent stations.
- Select Layout → ForceAtlas2 → Start. Press Stop when the stations spread out.
- Click 大手町 to see its neighbors. Which other stations connect several lines?
- Choose Workspace → Export image, or take a screenshot.
steps_ja:
- 東京メトロの例を開く。点は駅、線は隣り合う駅どうしのつながり。
- Layout → ForceAtlas2 → Start の順に選び、駅が広がったら Stop を押す。
- 大手町をクリックして、隣の駅を確認する。ほかに複数の路線が集まる駅はどこ？
- Workspace → Export image で画像を保存する。スクリーンショットでもOK。
link: https://lite.gephi.org/?file=https%3A%2F%2Fyohman.github.io%2F26-2-Dataviz%2Fdata%2Ftokyo-metro.gexf
link_label: Open Tokyo Metro in Gephi Lite
link_label_ja: 東京メトロをGephi Liteで開く
results_link: data/tokyo-metro.gexf
results_label: Download GEXF
results_label_ja: GEXFをダウンロード

## Activity 1 Materials

- [NetGraph Studio（Moriumiコーナー）](https://novelsavage.github.io/network-graph-studio/) {reference}
- [Playlists · Sample connections](data/week12-playlists.csv) {data}
- [Minami-Kashiwa to Reitaku University · Colab](https://colab.research.google.com/github/yohman/26-2-Dataviz/blob/main/data/week12-streets.ipynb) {reference}
- [Minami-Kashiwa to Reitaku University · Python notebook](data/week12-streets.ipynb) {data}

## Mori's Corner

title: NetGraph Studio
title_ja: NetGraph Studio
text: Build a network in your browser. Mute one node. Which connections disappear? Open the thumbnail at the top right to revisit the workshop slides.
text_ja: ブラウザでネットワーク図を作り、点を一つミュートしてみよう。どのつながりが消える？ 右上のサムネイルから授業のスライドも見られます。
link: https://novelsavage.github.io/network-graph-studio/
link_label: Open NetGraph Studio ↗
link_label_ja: NetGraph Studioを開く ↗
file: https://github.com/yohman/26-2-Dataviz/pull/1
file_label: Moriumi’s contribution on GitHub ↗
file_label_ja: モリウミのプルリクエスト（GitHub） ↗
