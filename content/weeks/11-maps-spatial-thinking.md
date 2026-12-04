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
learn: Explore Earthquake Catalog data in Kepler.gl, then make a web map from the same data in MapLibre.
learn_ja: Kepler.glで地震データを探索し、同じデータでMapLibreのWeb地図をつくる。
schedule: 10:40–11:00|GIS lecture|John Snow and the bear-sightings project;11:00–11:45|Two mapping challenges|20 minutes in Kepler.gl, then 25 minutes in MapLibre;11:45–12:20|Group studio|One spatial view for your midterm project
schedule_ja: 10:40–11:00|GIS講義|ジョン・スノーとクマの目撃情報;11:00–11:45|二つの地図チャレンジ|Kepler.gl 20分、MapLibre 25分;11:45–12:20|グループ制作|中間発表の作品に空間ビューを一つ
homework: Add one spatial view to your group project. One representative submits for the group.
homework_ja: 班のプロジェクトに空間ビューを一つ加える。代表者が班で1回提出する。
requirements: Submit one spatial graphic or annotated screenshot and its data-source link.;In two sentences, explain one finding and one limit. A live map link is optional.;If your topic has no usable location data, the class earthquake dataset is fine.
requirements_ja: 空間可視化または注釈付き画像を1枚と、データの出典リンクを提出する。;発見したことと、この図だけでは言えないことを各1文。公開地図のリンクは任意。;位置情報が使えないテーマなら、授業の地震データでも構いません。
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
title: Kepler.gl — Japan earthquakes
title_ja: Kepler.gl ― 日本周辺の地震
text: 20 min · Does the same place stand out when you only show earthquakes of magnitude 5 or higher?
text_ja: 20分 · M5以上に絞っても、同じ場所が目立つだろうか？
steps:
- Download the GeoJSON and drop it into Kepler.gl.
- Compare all events with magnitude ≥ 5.0 at the same zoom.
- Save both views and write one observation with a place name.
steps_ja:
- GeoJSONをダウンロードし、Kepler.glに読み込む。
- 縮尺を変えず、全件とM5以上を見比べる。
- 二つの状態を保存し、場所の名前を挙げて気づきを一文にする。
link: week11-gis-guide.html#kepler
link_label: Kepler.gl step-by-step
link_label_ja: Kepler.glの手順

### Activity 2
title: MapLibre — Make a web map
title_ja: MapLibre ― Web地図をつくる
text: 25 min · Use the same data to make a map someone else can read.
text_ja: 25分 · 同じデータで、他の人が読める地図をつくる。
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
title: Group studio — What does location explain?
title_ja: グループ制作 ― 場所から何が分かる？
text: 35 min · Use a spatial comparison to answer one question about your project.
text_ja: 35分 · 班のプロジェクトから問いを一つ選び、空間的な比較で答える。
steps:
- Agree on a question that needs a map. Identify the location data you actually have.
- Build or sketch one view using points, a route, or areas. Use the class data if your project has no usable locations.
- In the final five minutes, agree on one finding and one limitation. Refine this graphic for homework.
steps_ja:
- 地図が必要な問いを一つ決め、使える位置データを確認する。
- 点・経路・面のどれかで図を一つ試作する。位置情報がなければ授業のデータを使う。
- 最後の5分で発見と限界を一つずつ確認する。この図を宿題で仕上げる。

## Activity 1 Materials

- [Japan earthquake data](data/japan-earthquakes-week11.geojson) {data}
- [Kepler.gl](https://kepler.gl/demo) {reference}

## Activity 2 Materials

- [Live MapLibre example](data/week11-map-starter.html) {reference}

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
