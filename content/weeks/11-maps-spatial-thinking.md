---
week: 11
act: MAKE
course_date: 2026-12-11
opens_at: 2026-12-10T00:00:00+09:00
date: Fri 11 Dec 2026 · P2 · 10:40–12:20
date_ja: 2026年12月11日（金） · 2限 · 10:40–12:20
title: Maps and Spatial Thinking
title_ja: 地図と空間的思考
look: Minard and John Snow open a session on how GIS informs urban planning, fieldwork, and engineering.
look_ja: ミナールとジョン・スノーの地図を出発点に、都市計画、フィールドワーク、エンジニアリングでのGIS活用を考えます。
learn: Build an earthquake map in Kepler.gl, then try a short MapLibre tutorial.
learn_ja: Kepler.glで地震地図をつくり、MapLibreの短いチュートリアルを試します。
schedule: 11:25–12:05|Kepler.gl|Build and animate an earthquake map;12:05–12:20|MapLibre|Explore a web map and change one setting
schedule_ja: 11:25–12:05|Kepler.gl|地震地図をつくり、時間の変化を再生する;12:05–12:20|MapLibre|Web地図を操作し、設定を一つ変える
guest_open_time: 10:40–10:50
guest_open: Minard’s campaign map → John Snow’s cholera map
guest_open_ja: ミナールの遠征地図 → ジョン・スノーのコレラ地図
guest_wrap_time: 11:20–11:25
guest_wrap: How maps have informed my research since the 1990s.
guest_wrap_ja: 1990年代から今まで、地図が私の研究にどう関わってきたか。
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

## Guest Talks

- 10:50–11:00 | AK | AK | Urban planner | 都市計画家 | Designing urban spaces in Los Angeles | ロサンゼルスの都市空間をデザインする
- 11:00–11:10 | Ryunosuke | リュウノスケ | Senior | 4年生 | Mapping his thesis fieldwork journey through Bangladesh | バングラデシュでの卒業研究の旅を地図にする
- 11:10–11:20 | Moriumi | モリウミ | Student assistant | SA | Building map projects to explore engineering ideas | 地図を使ったプロジェクトづくりから技術の関心を広げる

## In Class Activities

### Activity 1
title: Build a map in Kepler.gl
title_ja: Kepler.glで地震地図をつくる
tab: Kepler.gl
text: 40 min · Use 30 days of worldwide USGS earthquake records to build your own map. Use the two example maps as a starting point.
text_ja: 40分 · 世界の地震30日分のUSGSデータで、自分の地図をつくる。二つの見本から始めよう。
steps:
- Load the CSV and recreate the view that shows the whole month.
- Add a time filter, then play a moving window to compare dates.
- Choose one pattern and make a map that helps someone else see it.
steps_ja:
- CSVを読み込み、30日間の全体像を示す見本を再現する。
- 時間フィルターを加え、再生しながら時期による違いを比べる。
- 気づいた傾向を一つ選び、ほかの人にも伝わる地図にする。
link: week11-gis-guide.html#kepler
link_label: Reference maps and time demo
link_label_ja: 見本の地図と時間フィルターのデモ

### Activity 2
title: A quick MapLibre tutorial
title_ja: MapLibreのミニチュートリアル
tab: MapLibre
text: 15 min · Use the Japan-region earthquake sample to see how a web map connects its data, layers, and controls.
text_ja: 15分 · 日本周辺の地震を例に、Web地図のデータ・レイヤー・操作の関係を確認する。
steps:
- Open the sample and click an earthquake. Try the M5+ filter.
- Change the point color in the live map. Find the matching setting in the starter HTML.
steps_ja:
- サンプルを開いて点をクリックし、M5以上に絞る。
- サンプルで点の色を変え、ひな形のHTMLで対応する設定を確認する。
link: week11-gis-guide.html#maplibre
link_label: MapLibre guide, starter, and prompts
link_label_ja: MapLibreの手順・ひな形・プロンプト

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
