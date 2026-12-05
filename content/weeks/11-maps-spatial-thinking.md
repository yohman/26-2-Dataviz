---
week: 11
act: MAKE
course_date: 2026-12-11
opens_at: 2026-12-10T00:00:00+09:00
date: Fri 11 Dec 2026 · P2 · 10:40–12:20
date_ja: 2026年12月11日（金） · 2限 · 10:40–12:20
title: Maps and Spatial Thinking
title_ja: 地図と空間的思考
look: From John Snow’s cholera map to the bear-sightings project. What changes when we put observations on a map?
look_ja: ジョン・スノーのコレラ地図から、クマの目撃情報の作品へ。記録を地図にすると、何が見えてくるか。
learn: Recreate two earthquake maps in Kepler.gl, then make a web map in MapLibre.
learn_ja: Kepler.glで二つの地震地図を再現し、MapLibreでWeb地図をつくる。
schedule: 10:40–11:00|GIS lecture|John Snow and the bear-sightings project;11:00–11:45|Two mapping challenges|20 minutes in Kepler.gl, then 25 minutes in MapLibre;11:45–12:20|Individual mapping studio|Draft your own map
schedule_ja: 10:40–11:00|GIS講義|ジョン・スノーとクマの目撃情報;11:00–11:45|二つの地図チャレンジ|Kepler.gl 20分、MapLibre 25分;11:45–12:20|個人制作|自分の地図を試作する
homework: Each student makes and submits their own map. You can map one aspect of your group project, use the class earthquake data, or choose another topic.
homework_ja: 一人ひとりが自分で地図を作り、個人で提出します。班のプロジェクトの一面、授業の地震データ、または別のテーマを選べます。
requirements: Submit one image of your map (a screenshot is fine) and its data-source link.;In two sentences, explain one finding and one limit. A live map link is optional.
requirements_ja: 自分の地図の画像（スクリーンショットでも可）1枚と、データの出典リンクを提出する。;発見したことと、この地図だけでは言えないことを各1文。公開地図のリンクは任意。
challenge: Spatial view
challenge_ja: 空間ビュー
tools: Kepler.gl or MapLibre
tools_ja: Kepler.gl または MapLibre
image: assets/images/week11/snow-detail.webp
---

## Materials

- [Lecture slides](lecture.html?week=11) {slides}

## In Class Activities

### Activity 1
title: Kepler.gl — Recreate the maps
title_ja: Kepler.gl ― 地震地図を再現する
text: 20 min · Use 30 days of worldwide USGS earthquake records to recreate the two maps on screen, including the moving time window.
text_ja: 20分 · 世界の地震30日分のUSGSデータで、画面の二つの地図を再現する。動く時間範囲にも挑戦。
link: week11-gis-guide.html#kepler
link_label: Reference maps and time demo
link_label_ja: 見本の地図と時間フィルターのデモ

### Activity 2
title: MapLibre — Make a web map
title_ja: MapLibre ― Web地図をつくる
text: 25 min · Use the Japan-region earthquake sample to make a map someone else can read.
text_ja: 25分 · 日本周辺の地震サンプルで、他の人が読める地図をつくる。
steps:
- Open the sample and click an earthquake. Try the M5+ filter.
- Edit the starter HTML by hand or with an AI prompt. Change one design choice so your finding reads more clearly.
- Check the map still shows 24 events at M5+ and that the points still reveal their original values.
steps_ja:
- サンプルを開いて点をクリックし、M5以上に絞る。
- 手作業またはAIでひな形を編集し、発見が伝わるようにデザインを一つ変える。
- M5以上で24件になるか、点をクリックして元の数値が読めるか確かめる。
link: week11-gis-guide.html#maplibre
link_label: MapLibre guide, starter, and prompts
link_label_ja: MapLibreの手順・ひな形・プロンプト

### Activity 3
title: Individual mapping studio
title_ja: 個人制作 ― 自分の地図
text: 35 min · Pick one question a map could answer. Your group’s data is an option, but the map is your own.
text_ja: 35分 · 地図で答えられる問いを一つ選ぶ。班のデータを使ってもよいが、地図は自分で作る。
steps:
- Work on your own map using the group project, the class earthquake data, or another topic.
- In the final five minutes, note one finding and one limitation. Refine this map for homework.
steps_ja:
- 班のプロジェクト、授業の地震データ、または別のテーマから、自分の地図を試作する。
- 最後の5分で、発見と限界を一つずつメモする。この地図を宿題で仕上げる。

## Activity 1 Materials

- [USGS earthquakes · worldwide, 30 days](data/usgs-earthquakes-30-days.csv) {data}
- [Kepler.gl](https://kepler.gl/demo) {reference}

## Activity 2 Materials

- [Live MapLibre example](data/week11-map-starter.html) {reference}
- [Japan-region earthquake sample](data/japan-earthquakes-week11.geojson) {data}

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
