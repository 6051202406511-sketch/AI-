/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  RotateCcw, 
  Brain, 
  LineChart, 
  Database, 
  LayoutDashboard,
  Trophy,
  ArrowLeft,
  Smartphone,
  Timer,
  Share2,
  Copy,
  Medal,
  ListRestart,
  History,
  X
} from 'lucide-react';

// --- Types ---
interface RankingEntry {
  name: string;
  score: number;
  accuracy: number;
  time: number; // in seconds
  date: string;
}

interface CategoryStat {
  correct: number;
  wrong: number;
}

interface QuestionStat {
  correctCount: number;
  wrongCount: number;
  lastAnswered: string | null;
}

interface UserProfile {
  name: string;
  level: number;
  xp: number;
  totalXp: number;
  streak: number;
  lastPlayed: string;
  unlockedTitles: string[];
  achievements: string[];
  categoryStats: Record<string, CategoryStat>;
  questionStats: Record<string, QuestionStat>;
}

const TITLES = [
  "ML見習い", "データ収集家", "モデル訓練士", "パラメータ調整師", "回帰マスター", "AIアーキテクト", "データサイエンティスト"
];

const ACHIEVEMENTS = [
  { id: 'first_clear', title: '初学の第一歩', desc: 'クイズを初めてクリアした', icon: '🌱' },
  { id: 'perfect', title: '完全網羅', desc: '全問正解を達成した', icon: '🏆' },
  { id: "combo_10", title: "集中力MAX", desc: "10連続正解を達成した", icon: "🔥" },
  { id: 'fast_clear', title: '超高速計算', desc: '高精度かつ短時間でクリアした', icon: '⚡' },
  { id: 'streak_3', title: '継続の達人', desc: '3日連続で学習を継続した', icon: '🗓️' },
];

const QUIZ_DATA = [
  // 第1章: 機械学習の基本
  {
    category: "第1章：概要",
    question: "機械学習（Machine Learning：ML）の定義として最も適切な説明はどれですか？",
    options: ["プログラマーが設定したルールに従って計算を行う技術", "コンピュータがデータから学習し、パターンの抽出や予測を自動で行う技術", "インターネット上の情報を人間が整理する手法", "ハードウェアの処理能力を物理的に向上させる技術"],
    correctAnswer: 1,
    explanation: "機械学習は、機械がデータから学習し、パターンや関連性を自動的に見つけ出す技術です。"
  },
  {
    category: "第1章：概要",
    question: "機械学習のプロセスが「人間の学習」に似ている点として、資料で挙げられている例はどれですか？",
    options: ["辞書の単語をすべて暗記すること", "計算ドリルを解くこと", "子供が犬や猫を見て区別できるようになること", "学校に通って教科書を読むこと"],
    correctAnswer: 2,
    explanation: "人間が経験から学ぶ過程に似ており、犬や猫を見て特徴を学ぶのと同じように機械も学習します。"
  },
  {
    category: "第1章：比較",
    question: "ルールベースのアプローチにおける、交通状況の判定ルール例で「すいている」とされる基準は？",
    options: ["時速40km未満", "時速40kmから60km", "時速60km以上", "時速80km以上"],
    correctAnswer: 2,
    explanation: "資料の事例では、時速60km以上は「すいている」と判定されます。"
  },
  {
    category: "第1章：比較",
    question: "ルールベースのアプローチにおいて、ルールが大量に増えた場合に起こる問題として正しいものは？",
    options: ["計算速度が著しく向上する", "全体の把握や管理が困難になる", "AIの意識が芽生える", "ハードウェアが故障しやすくなる"],
    correctAnswer: 1,
    explanation: "複雑化するとルールの管理が煩雑になり、全体把握が困難になるとされています。"
  },
  {
    category: "第1章：比較",
    question: "機械学習ベースのアプローチが「複雑な状況に強い」とされる理由は何ですか？",
    options: ["ルールを手動で修正しやすいから", "複数の要素から複雑なパターンを「自動的に」見つけ出すのが得意だから", "最新のコンピュータを使っているから", "人間が監視しているから"],
    correctAnswer: 1,
    explanation: "スピード、時間帯、天気など複数の要素からパターンを自動習得できるためです。"
  },
  {
    category: "第1章：種別",
    question: "売上予測などの「数値予測」を目的とする機械学習の問題種別は何ですか？",
    options: ["分類", "回帰", "クラスタリング", "次元削減"],
    correctAnswer: 1,
    explanation: "数値を予測する問題は「回帰（Regression）」に分類されます。"
  },
  {
    category: "第1章：種別",
    question: "「ロジスティック回帰」は資料の図3において、どのタスクに分類されていますか？",
    options: ["回帰", "分類", "クラスタリング", "次元削減"],
    correctAnswer: 1,
    explanation: "名前に「回帰」と付きますが、資料の図3（種類判別）では「分類」に分類されています。"
  },
  {
    category: "第1章：種別",
    question: "「k-means（k-平均法）」は機械学習のどのタスクに該当しますか？",
    options: ["回帰", "分類", "クラスタリング", "次元削減"],
    correctAnswer: 2,
    explanation: "k-meansは「クラスタリング（グループ分け）」に該当します。"
  },
  {
    category: "第1章：種別",
    question: "「情報の圧縮」を目的とする機械学習のタスクとその代表例の組み合わせは？",
    options: ["回帰：リッジ回帰", "次元削減：主成分分析（PCA）", "分類：サポートベクターマシン", "クラスタリング：階層的クラスタリング"],
    correctAnswer: 1,
    explanation: "情報を圧縮するのは「次元削減」で、主成分分析（PCA）がその代表例です。"
  },
  {
    category: "第1章：手法",
    question: "分類（種類判別）の手法として挙げられていないものはどれですか？",
    options: ["決定木", "ランダムフォレスト", "主成分分析", "k-近傍法（k-NN）"],
    correctAnswer: 2,
    explanation: "主成分分析は次元削減の手法です。分類には決定木、ランダムフォレスト、SVM、k-NNなどが使われます。"
  },
  {
    category: "第1章：ツール",
    question: "データの読み込み、モデル作成、評価まで幅広く扱う、 scikit-learn の主な役割ではないものは？",
    options: ["データの読み込み・操作", "グラフ化", "機械学習モデルの訓練", "Webサーバーの構築"],
    correctAnswer: 3,
    explanation: "scikit-learnは分析・学習・評価のライブラリであり、サーバー構築機能はありません。"
  },
  {
    category: "第1章：ツール",
    question: "NumPyやpandasの主な利用目的は何ですか？",
    options: ["高度な画像認識", "データの読み込みや前処理", "3Dグラフィックスの表示", "AIの意識のシミュレーション"],
    correctAnswer: 1,
    explanation: "NumPyやpandasは、データの読み込みや加工といった前処理に使用されます。"
  },
  {
    category: "第2章：概要",
    question: "線形回帰において、入力データのことを何と呼びませんか？",
    options: ["特徴量", "説明変数", "独立変数", "目的変数"],
    correctAnswer: 3,
    explanation: "目的変数は「出力結果（ターゲット）」のことです。入力データは説明変数、独立変数、特徴量と呼ばれます。"
  },
  {
    category: "第2章：用語",
    question: "線形回帰における「出力結果」を指す用語として適切なものは？",
    options: ["特徴量", "ターゲット", "独立変数", "説明変数"],
    correctAnswer: 1,
    explanation: "出力結果はターゲット、目的変数、従属変数、ラベルなどと呼ばれます。"
  },
  {
    category: "第2章：活用",
    question: "線形回帰の活用例として挙げられていないものはどれですか？",
    options: ["疾病リスクの予測", "住宅価格の予測", "画像の中の猫の輪郭検出", "需要と供給による価格決定"],
    correctAnswer: 2,
    explanation: "画像認識や検出は分類などのタスクですが、資料の図1（数値予測）には含まれていません。"
  },
  {
    category: "第2章：メリット",
    question: "線形回帰のメリットとして「解釈」についてはどう述べられていますか？",
    options: ["結果の解釈が困難である", "結果の解釈が容易である", "解釈する必要がない", "コンピュータにしか解釈できない"],
    correctAnswer: 1,
    explanation: "線形回帰は結果の解釈が容易であるというメリットがあります。"
  },
  {
    category: "第2章：デメリット",
    question: "線形回帰の大きな弱点（デメリット）として挙げられているのは？",
    options: ["計算コストが非常に高い", "実装が複雑すぎる", "外れ値に弱い", "誰にも理解できない"],
    correctAnswer: 2,
    explanation: "データの線形性が前提であり、外れ値（極端なデータ）の影響を受けやすいのがデメリットです。"
  },
  {
    category: "第2章：モデル",
    question: "「部屋数」や「築年数」など、複数の特徴量を使って「住宅価格」を予測する手法は？",
    options: ["単回帰", "重回帰", "クラスタリング", "次元削減"],
    correctAnswer: 1,
    explanation: "複数の特徴量を用いるのは「重回帰」です。1つなら単回帰です。"
  },
  {
    category: "第2章：モデル",
    question: "重回帰において、ターゲットとの関係はどのようにモデル化されますか？",
    options: ["直線のみ", "平面または超平面", "螺旋", "等高線"],
    correctAnswer: 1,
    explanation: "重回帰は、関係を平面や超平面でモデル化します。"
  },
  {
    category: "第2章：多項式回帰",
    question: "多項式回帰が「線形回帰」に分類される理由として適切なものは？",
    options: ["必ず直線になるから", "係数（パラメーター）に対して線形であるから", "最新の手法だから", "計算が早いから"],
    correctAnswer: 1,
    explanation: "パラメーターに対して線形（一次式）の形をとるため、一般には線形回帰に含まれます。"
  },
  {
    category: "第2章：係数",
    question: "線形回帰における「回帰係数」の大きさが表すものは何ですか？",
    options: ["計算ステップの数", "係る変数の影響の大きさ", "データの信頼度", "学習にかかった時間"],
    correctAnswer: 1,
    explanation: "回帰係数の大きさが、その変数が結果に与える影響の度合いを表します。"
  },
  {
    category: "第2章：係数",
    question: "線形回帰の式において「切片（intercept）」は何に対する係数と考えることができますか？",
    options: ["0", "1", "平均値", "特徴量の数"],
    correctAnswer: 1,
    explanation: "資料の注釈では、切片も「1に対する係数」と考えることができるとされています。"
  },
  {
    category: "第2章：最適化",
    question: "最適な回帰直線を決定する「最適化プロセス」は全部で何ステップですか？",
    options: ["3ステップ", "5ステップ", "6ステップ", "10ステップ"],
    correctAnswer: 2,
    explanation: "訓練セット準備から最適な回帰直線の決定まで、合計6ステップあります。"
  },
  {
    category: "第2章：最適化",
    question: "実際のデータと直線のズレ（残差）を二乗して合計したものを何と呼びますか？",
    options: ["VIF", "RSS（残差の二乗和）", "PCA", "MAE"],
    correctAnswer: 1,
    explanation: "これがRSS（Residual Sum of Squares）です。これを最小化することが目標です。"
  },
  {
    category: "第2章：最適化",
    question: "最適化プロセスのステップ5で行う、最も重要な作業はどれですか？",
    options: ["訓練セットの準備", "残差の計算", "RSS（残差の二乗和）の最小化", "データのグラフ化"],
    correctAnswer: 2,
    explanation: "ステップ5でRSSを最小化し、ステップ6で最適な回帰直線を決定します。"
  },
  {
    category: "第2章：テクニック",
    question: "「駅からの距離」を扱う際、相関を捉えやすくするために推奨される前処理方法は？",
    options: ["距離をそのまま使う", "距離を対数にする", "逆数（1 / 距離）にする", "距離を二乗する"],
    correctAnswer: 2,
    explanation: "「近いほど高い」という関係を考慮し、逆数が推奨されています。"
  },
  {
    category: "第2章：マルチコ",
    question: "複数の説明変数間に強い相関がある状態「多重共線性」を検出する代表的な指標は？",
    options: ["RSS", "VIF（分散膨張係数）", "MAE", "R2"],
    correctAnswer: 1,
    explanation: "相関行列のほか、VIFを用いることで多重共線性を見抜くことができます。"
  },
  {
    category: "第2章：環境",
    question: "資料における検証（Python環境）が行われた具体的な日付は？",
    options: ["2023年12月2日", "2024年1月1日", "2024年12月2日", "2025年4月1日"],
    correctAnswer: 2,
    explanation: "資料には「2024年12月2日時点のColab環境検証に基づき」と記載されています。"
  },
  {
    category: "第2章：環境",
    question: "実装において scikit-learn のバージョンはいくつ以上が必要であると記載されていますか？",
    options: ["1.0以上", "1.2以上", "1.4以上", "2.0以上"],
    correctAnswer: 2,
    explanation: "資料の注釈によると、バージョン1.4以降が必要です。"
  },
  {
    category: "第2章：具体例",
    question: "気温が25.0℃のときの売上予測例として挙げられている数値（万円）は？",
    options: ["38.81", "48.81", "58.81", "68.81"],
    correctAnswer: 1,
    explanation: "資料の図3の計算例では、売上予測は「48.81万円」となっています。"
  },
  {
    category: "第1章：概要",
    question: "「人間よりも複雑な状況に強い」とされる機械学習の特徴を一言で表すと？",
    options: ["精密な記述", "手動のルール更新", "パターンの自動習得", "ハードウェアのパワー"],
    correctAnswer: 2,
    explanation: "複雑なパターンを自動的に見つけ出すのが機械学習の真骨頂です。"
  },
  {
    category: "第1章：概要",
    question: "機械学習（ML）により、何が可能になりますか？",
    options: ["過去のデータの完全な消去", "新しいデータに対する予測や判断", "人間の意識のコピー", "通信料金の自動引き下げ"],
    correctAnswer: 1,
    explanation: "過去のデータから学習し、未知の（新しい）データに対して予測や判断ができるようになります。"
  },
  {
    category: "第2章：概要",
    question: "線形回帰の本質として正しい表現はどれですか？",
    options: ["すべての点を通る曲線を描くこと", "データに最もフィットする直線を引くこと", "データの最大値と最小値を直線で繋ぐこと", "計算結果をすべて1にする数学的操作"],
    correctAnswer: 1,
    explanation: "最も当てはまりのよい直線を引くことが線形回帰の本質です。"
  },
  {
    category: "第1章：種別",
    question: "「数値予測（回帰）」において、リッジ回帰やラッソ回帰は何と呼ばれますか？",
    options: ["近似手法", "正則化手法", "分散手法", "相関手法"],
    correctAnswer: 1,
    explanation: "これらは回帰の「正則化手法」として分類・紹介されています。"
  },
  {
    category: "第1章：ツール",
    question: "scikit-learn を使った実装フローの最後に位置付けられているものはどれですか？",
    options: ["訓練セットの準備", "モデルの訓練", "予測と評価", "データの読み込み"],
    correctAnswer: 2,
    explanation: "読み込み・前処理、モデル作成・訓練、そして最後に「予測と評価」を行います。"
  },
  {
    category: "第2章：仕組み",
    question: "残差の二乗和（RSS）の最小化によって決定されるのはどれですか？",
    options: ["入力データx", "訓練データの数", "最適な回帰直線（係数と切片）", "計算に使用したライブラリ"],
    correctAnswer: 2,
    explanation: "RSSを最小化することで、最適な回帰係数（傾き）と切片が決まります。"
  },
  {
    category: "第2章：活用",
    question: "線形回帰の活用例における「農作物の収穫量予測」で挙げられた特徴量の例は？",
    options: ["肥料の種類", "降水量や日照時間", "市場の価格", "害虫の数"],
    correctAnswer: 1,
    explanation: "資料の図1には降水量や日照時間から収穫量を予測する例が挙げられています。"
  },
  {
    category: "第2章：単回帰",
    question: "単回帰の数式「y = 0.73212 + 1.92318x」の具体例で、xの値は何を表していますか？（例として）",
    options: ["売上", "気温", "係数", "時間"],
    correctAnswer: 1,
    explanation: "この例ではxは気温、yが売上を予測する直線の例として示されています。"
  },
  {
    category: "第2章：重回帰",
    question: "重回帰の数式「y = 1.40805 + 4.62026x1 + 0.00536x2」において、「1.40805」は何ですか？",
    options: ["目的変数", "x1の係数", "x2の係数", "切片"],
    correctAnswer: 3,
    explanation: "定数項である1.40805が切片（intercept）です。"
  },
  {
    category: "第2章：最適化",
    question: "最適化プロセスにおいて、「データと直線のズレ」の計算が行われるのは？",
    options: ["第1ステップ", "第2ステップ", "第3ステップ", "第4ステップ"],
    correctAnswer: 2,
    explanation: "ステップ3で残差（ズレ）を計算し、ステップ4で二乗和を算出します。"
  },
  {
    category: "第1章：手法",
    question: "k-近傍法（k-NN）は何のタスクの例ですか？",
    options: ["回帰", "分類", "クラスタリング", "次元削減"],
    correctAnswer: 1,
    explanation: "資料では「分類（種類判別）」の欄に k-NN が記載されています。"
  },
  {
    category: "第2章：用語",
    question: "回帰における「従属変数（dependent variable）」の別名は？",
    options: ["説明変数", "独立変数", "目的変数", "特徴量"],
    correctAnswer: 2,
    explanation: "従属変数は目的変数（ターゲット、ラベル、出力結果）のことです。"
  },
  {
    category: "第2章：活用",
    question: "広告支出に対する売上の予測は、どの機械学習タスクで行われますか？",
    options: ["分類", "線形回帰（回帰）", "クラスタリング", "次元削減"],
    correctAnswer: 1,
    explanation: "資料の図1では回帰の利用シーンとして挙げられています。"
  },
  {
    category: "第2章：活用",
    question: "「製品価格と需要量の関係性の分析」はどの手法の活用例ですか？",
    options: ["k-means", "ロジスティック回帰", "線形回帰", "主成分分析"],
    correctAnswer: 2,
    explanation: "図1において線形回帰の活用例として記載されています。"
  },
  {
    category: "第2章：最適化",
    question: "RSSを計算する際、なぜ「二乗」を用いるのでしょうか？",
    options: ["計算速度を上げるため", "ズレの大きさを強調し、負の値をなくすため", "最新の流行だから", "特に意味はない"],
    correctAnswer: 1,
    explanation: "実測値が直線の上下どちらにあっても正のズレとして扱い、かつ大きなズレをペナルティとして強調するためです。"
  },
  {
    category: "第1章：比較",
    question: "交通状況のルールベースの例で「通常の交通量」は何km〜何kmの間ですか？",
    options: ["時速20km〜40km", "時速40km〜60km", "時速60km〜80km", "時速0km〜100km"],
    correctAnswer: 1,
    explanation: "時速40kmから60kmが「通常の交通量」です。"
  },
  {
    category: "第2章：数式モデル",
    question: "数式例「y = 0.73212 + 1.92318x」において、1.92318は何を指しますか？",
    options: [
      "偏差",
      "切片",
      "直線の傾き",
      "データの個数"
    ],
    correctAnswer: 2,
    explanation: "この式において、xに掛かっている1.92318が直線の傾きです。0.73212が切片です。"
  },
  {
    category: "第1章：次元削減",
    question: "資料の図3において、次元削減（情報圧縮）の例として挙げられている具体的手法はどれですか？",
    options: [
      "k-means（k-平均法）",
      "主成分分析（PCA）",
      "k-近傍法（k-NN）",
      "リッジ回帰"
    ],
    correctAnswer: 1,
    explanation: "次元削減（情報圧縮）の代表として「主成分分析（PCA）」が挙げられています。"
  },
  {
    category: "総括：用語の別名",
    question: "「目的変数」として正しくない呼び方はどれですか？",
    options: [
      "従属変数",
      "ターゲット",
      "ラベル",
      "独立変数"
    ],
    correctAnswer: 3,
    explanation: "独立変数は「入力データ（説明変数）」の別名です。"
  },
  {
    category: "総括：制度と手順",
    question: "実装フローにおいて、データの読み込みと前処理のために使用するライブラリはどれですか？",
    options: [
      "scikit-learnのみ",
      "pandas, NumPy",
      "Vite",
      "Python本体のみ"
    ],
    correctAnswer: 1,
    explanation: "データの読み込みと前処理（データエンジニアリング）には、pandasやNumPyを使用します。"
  },
  {
    category: "第1章：機械学習の概要",
    question: "機械学習が新しいデータに対して可能にする主なことは何ですか？",
    options: [
      "データの完全な削除",
      "予測や判断",
      "プログラミング言語の自動生成",
      "ハードウェアの冷却"
    ],
    correctAnswer: 1,
    explanation: "機械学習により、新しいデータに対して予測や判断が可能になると説明されています。"
  },
  {
    category: "第1章：ルールベース",
    question: "ルールベースの例で、時速60km以上の交通状況は何と判定されますか？",
    options: [
      "渋滞",
      "通常の交通量",
      "すいている",
      "事故"
    ],
    correctAnswer: 2,
    explanation: "時速60km以上は「すいている」と判定される例が示されています。"
  },
  {
    category: "第1章：問題種別",
    question: "ロジスティック回帰は、資料の図3においてどの種別に分類されていますか？",
    options: [
      "回帰（数値予測）",
      "分類（種類判別）",
      "クラスタリング",
      "次元削減"
    ],
    correctAnswer: 1,
    explanation: "名称に「回帰」と付いていますが、資料の図3では「分類（種類判別）」に分類されています。ここが引っかけポイントです。"
  },
  {
    category: "第2章：線形回帰のモデル",
    question: "重回帰において、ターゲットとの関係をモデル化する際に用いられる概念はどれですか？",
    options: [
      "直線のみ",
      "屈折した線",
      "平面や超平面",
      "確率的な点"
    ],
    correctAnswer: 2,
    explanation: "重回帰は、複数の特徴量と1つのターゲットの関係を平面や超平面でモデル化します。"
  },
  {
    category: "第2章：回帰係数",
    question: "回帰係数の「大きさ」は何を表すとされていますか？",
    options: [
      "データの処理速度",
      "係る変数の影響の大きさ",
      "予測の誤差の大きさ",
      "使用するライブラリのバージョン"
    ],
    correctAnswer: 1,
    explanation: "回帰係数の大きさが、その変数（特徴量）の影響の大きさを表すと説明されています。"
  },
  {
    category: "第2章：最適化プロセス",
    question: "RSS（残差の二乗和）を「最小化」するのは、6ステップのうちの何番目ですか？",
    options: [
      "ステップ2",
      "ステップ4",
      "ステップ5",
      "ステップ6"
    ],
    correctAnswer: 2,
    explanation: "ステップ5が「残差の二乗和（RSS）の最小化」です。"
  },
  {
    category: "第2章：環境条件",
    question: "資料における検証はGoogle Colab環境で行われていますが、その日付はいつですか？",
    options: [
      "2023年12月2日",
      "2024年1月1日",
      "2024年12月2日",
      "2025年4月1日"
    ],
    correctAnswer: 2,
    explanation: "2024年12月2日時点のColab環境検証に基づくと記載されています。非常に細かい知識ですが網羅のために出題します。"
  },
  {
    category: "第2章：実装フロー",
    question: "「訓練済みモデルによる予測と評価」を行う際に使用する主なライブラリはどれですか？",
    options: [
      "pandas",
      "scikit-learn",
      "NumPy",
      "Vite"
    ],
    correctAnswer: 1,
    explanation: "モデルの作成、訓練、そして「予測と評価」までscikit-learnを使用します。"
  },
  {
    category: "第2章：メリット・デメリット",
    question: "線形回帰のメリットとして「結果の解釈が○○である」とされています。空欄に入るのは？",
    options: [
      "困難",
      "不要",
      "容易",
      "自動"
    ],
    correctAnswer: 2,
    explanation: "線形回帰のメリットとして「結果の解釈が容易である」ことが挙げられています。"
  },
  {
    category: "第1章：問題種別（詳細）",
    question: "資料の図3において、回帰（数値予測）の中の「正則化手法」として挙げられているものはどれですか？",
    options: [
      "k-means、階層的クラスタリング",
      "リッジ回帰、ラッソ回帰",
      "決定木、ランダムフォレスト",
      "主成分分析（PCA）"
    ],
    correctAnswer: 1,
    explanation: "図3では、正則化手法として「リッジ回帰、ラッソ回帰」が明記されています。"
  },
  {
    category: "第1章：問題種別（詳細）",
    question: "「階層的クラスタリング」は資料の図3において、どのタスクに分類されていますか？",
    options: [
      "分類（種類判別）",
      "回帰（数値予測）",
      "クラスタリング（グループ分け）",
      "次元削減（情報圧縮）"
    ],
    correctAnswer: 2,
    explanation: "図3の「クラスタリング（グループ分け）」の項目に、k-meansと共に記載されています。"
  },
  {
    category: "第2章：回帰係数の注釈",
    question: "資料の第2章において、切片（intercept）は何に対する係数と考えることができると説明されていますか？",
    options: [
      "全ての変数xの合計に対する係数",
      "0に対する係数",
      "1に対する係数",
      "平均値に対する係数"
    ],
    correctAnswer: 2,
    explanation: "資料の用語説明において、「切片（intercept）も1に対する係数と考えることができる」という細かい注釈があります。"
  },
  {
    category: "第2章：重回帰の構成",
    question: "重回帰の数式「y = 1.40805 + 4.62026x1 + 0.00536x2」において、x1やx2は何を表すと説明されていますか？",
    options: [
      "同じ特徴量の異なる時間データ",
      "部屋数や築年数などの複数の特徴量",
      "予測の誤差の範囲",
      "計算の繰り返し回数"
    ],
    correctAnswer: 1,
    explanation: "重回帰では複数の特徴量を扱い、例としてx1に部屋数、x2に築年数などが割り当てられることが示されています。"
  },
  {
    category: "第2章：線形回帰の活用",
    question: "農作物の収穫量予測において、資料で説明変数（特徴量）の例として挙げられている要素の組み合わせはどれですか？",
    options: [
      "気温と湿度",
      "降水量と日照時間",
      "土壌の質と肥料",
      "面積と収穫時期"
    ],
    correctAnswer: 1,
    explanation: "資料の図1では、農作物の収穫量予測の例として「降水量や日照時間から」と具体的に記載されています。"
  },
  {
    category: "第2章：最適化プロセス",
    question: "最適な回帰直線を決定するための6ステップにおいて、ステップ2で行う内容はどれですか？",
    options: [
      "仮の回帰直線を設定",
      "実際のデータと直線のズレ（残差）を計算",
      "残差の二乗和（RSS）の最小化",
      "最適な回帰直線の決定"
    ],
    correctAnswer: 0,
    explanation: "ステップ2は「仮の回帰直線を設定」です。ステップ1で訓練セットを準備した次に行う作業です。"
  },
  {
    category: "第2章：最適化プロセス",
    question: "線形回帰の最適化において「残差（residual）」はどのように定義されていますか？",
    options: [
      "過去のデータと現在のデータの差",
      "実際のデータと直線のズレ（予測値との差）",
      "計算の結果除外された異常値",
      "データ全体の平均値からの乖離"
    ],
    correctAnswer: 1,
    explanation: "資料では「実際のデータと直線のズレ（残差）を計算」とあり、予測を示す直線と実データの差を指します。"
  },
  {
    category: "第1章：主要ライブラリ",
    question: "資料において、scikit-learnはデータの読み込みやモデル作成以外に、どのような機能も含むとされていますか？",
    options: [
      "サーバーの構築",
      "データベースの管理",
      "グラフ化",
      "クラウドへの自動デプロイ"
    ],
    correctAnswer: 2,
    explanation: "scikit-learnは「データの読み込み、操作、グラフ化、モデル作成、訓練、予測、評価まで幅広く扱う」と記載されています。"
  },
  {
    category: "第2章：線形回帰の活用",
    question: "消費カロリーの予測において、特徴量（入力データ）の例として資料に挙げられているのはどれですか？",
    options: [
      "年齢と性別",
      "身長と体重",
      "運動時間や強度",
      "食事の摂取エネルギー"
    ],
    correctAnswer: 2,
    explanation: "資料の図1には「運動による消費カロリーの予測（運動時間や強度から）」と記載されています。"
  },
  {
    category: "第2章：線形回帰の定義",
    question: "線形回帰が関係を「線形」でモデル化する際、入力データの次元が増えた場合（重回帰など）のモデル形状を何と呼びますか？",
    options: ["曲線または球体", "超幾何学ライン", "平面または超平面", "フラクタル形状"],
    correctAnswer: 2,
    explanation: "資料には「線形（直線、平面、または超平面）でモデル化する」と明記されています。"
  },
  {
    category: "第1章：ルールベースの課題",
    question: "ルールベースにおいて、急速に増えたルールの管理が煩雑になることを資料ではどのように表現していますか？",
    options: ["プログラムがフリーズする", "計算誤差が蓄積される", "全体把握や管理が困難になる", "ハードウェアの寿命が縮まる"],
    correctAnswer: 2,
    explanation: "「ルールが複雑化すると全体把握や管理が困難になる」と表現されています。"
  },
  {
    category: "第2章：最適化プロセス",
    question: "最適化プロセスにおいて、「残差の二乗和（RSS）の計算」が行われるのはどのステップですか？",
    options: ["ステップ3", "ステップ4", "ステップ5", "ステップ6"],
    correctAnswer: 1,
    explanation: "ステップ4でRSSを計算し、その次のステップ5でその最小化を行います。"
  },
  {
    category: "第2章：発展的テクニック",
    question: "「駅からの距離」と「価格」の関係をモデル化する際、なぜ逆数（1/距離）をとる必要があるのですか？",
    options: ["計算速度が速くなるから", "距離が遠いほど価格が上がってしまうから", "距離が近いほど価格が高くなる非線形な関係を捉えやすくするため", "scikit-learnの仕様で決まっているから"],
    correctAnswer: 2,
    explanation: "通常は「近いほど高い」ため、そのまま距離を入力すると逆の相関になります。逆数にすることで「数値が大きい（＝近い）ほど高い」という関係を強調できます。"
  }
];

// --- Components ---

const ProgressBar = ({ current, total }: { current: number; total: number }) => (
  <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden mb-8 border border-gray-700">
    <motion.div 
      className="bg-orange-500 h-full"
      initial={{ width: 0 }}
      animate={{ width: `${(current / total) * 100}%` }}
      transition={{ duration: 0.3 }}
    />
  </div>
);

const QuizCard = ({ 
  data, 
  onAnswer, 
  selectedAnswer, 
  isAnswered 
}: { 
  data: typeof QUIZ_DATA[0]; 
  onAnswer: (index: number) => void;
  selectedAnswer: number | null;
  isAnswered: boolean;
}) => (
  <div className="w-full max-w-2xl mx-auto space-y-6">
    <div className="space-y-2">
      <span className="text-orange-500 font-mono text-xs tracking-widest uppercase">
        {data.category}
      </span>
      <h2 className="text-2xl md:text-3xl font-medium tracking-tight text-white leading-tight">
        {data.question}
      </h2>
    </div>

    <div className="grid gap-3">
      {data.options.map((option, index) => {
        const isCorrect = index === data.correctAnswer;
        const isSelected = index === selectedAnswer;
        
        let buttonClass = "w-full text-left p-5 rounded-xl border transition-all duration-200 flex items-start justify-between group ";
        
        if (!isAnswered) {
          buttonClass += "bg-gray-900 border-gray-800 hover:border-orange-500/50 hover:bg-orange-500/5";
        } else {
          if (isCorrect) {
            buttonClass += "bg-green-500/10 border-green-500 text-green-400";
          } else if (isSelected) {
            buttonClass += "bg-red-500/10 border-red-500 text-red-400";
          } else {
            buttonClass += "bg-gray-900 border-gray-800 opacity-40";
          }
        }

        return (
          <button
            key={index}
            id={`option-${index}`}
            onClick={() => !isAnswered && onAnswer(index)}
            disabled={isAnswered}
            className={buttonClass}
          >
            <span className="text-lg leading-snug pr-4">{option}</span>
            {isAnswered && (
              <div className="mt-1 flex-shrink-0">
                {isCorrect ? <CheckCircle2 size={24} /> : isSelected ? <XCircle size={24} /> : null}
              </div>
            )}
          </button>
        );
      })}
    </div>

    <AnimatePresence>
      {isAnswered && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700/50 space-y-3"
        >
          <div className="flex items-center gap-2 text-orange-400 font-medium">
            <Database size={18} />
            <h4>エージェント解説</h4>
          </div>
          <p className="text-gray-300 leading-relaxed">
            {data.explanation}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

const LevelUpModal = ({ level, onHold }: { level: number; onHold: () => void }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-xl p-6"
  >
    <div className="relative text-center space-y-8">
      <motion.div
        initial={{ scale: 0, rotate: -20 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', damping: 10, stiffness: 100 }}
        className="w-48 h-48 mx-auto bg-orange-500 rounded-[3rem] shadow-[0_0_50px_rgba(249,115,22,0.5)] flex items-center justify-center text-black"
      >
        <Trophy size={80} />
      </motion.div>
      
      <div className="space-y-2">
        <motion.h2 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-5xl font-black tracking-tighter"
        >
          レベルアップ！
        </motion.h2>
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-orange-500 font-mono text-xl"
        >
          到達ランク: <span className="text-white">{level}</span>
        </motion.div>
      </div>

      <motion.button
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        onClick={onHold}
        className="px-12 py-4 bg-white text-black font-bold rounded-2xl hover:bg-orange-500 transition-colors"
      >
        進む
      </motion.button>
    </div>
  </motion.div>
);

export default function App() {
  const [currentStep, setCurrentStep] = useState<'welcome' | 'quiz' | 'result' | 'ranking' | 'achievements'>('welcome');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<({ index: number; isCorrect: boolean } | null)[]>([]);
  const [isAnswered, setIsAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [startTime, setStartTime] = useState<number>(0);
  const [endTime, setEndTime] = useState<number>(0);
  
  // Game states
  const [lives, setLives] = useState(3);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [newAchievements, setNewAchievements] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; type: 'correct' | 'wrong' | 'combo' } | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);
  
  // User Profile
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('ml_quiz_profile');
    const defaultProfile: UserProfile = {
      name: '',
      level: 1,
      xp: 0,
      totalXp: 0,
      streak: 0,
      lastPlayed: '',
      unlockedTitles: [TITLES[0]],
      achievements: [],
      categoryStats: {},
      questionStats: {}
    };
    if (!saved) return defaultProfile;
    const parsed = JSON.parse(saved);
    return { ...defaultProfile, ...parsed };
  });

  const [isReviewMode, setIsReviewMode] = useState(false);
  const [isCramMode, setIsCramMode] = useState(false);
  const [wrongQuestionPool, setWrongQuestionPool] = useState<typeof QUIZ_DATA>([]);

  // State for original indices to track across shuffles
  const [shuffledQuiz, setShuffledQuiz] = useState<(typeof QUIZ_DATA[0] & { originalIndex: number })[]>([]);

  const quizPoolToQuestions = (pool: typeof QUIZ_DATA) => {
    return pool.map((q, idx) => ({ ...q, originalIndex: idx }));
  };

  const startQuiz = (reviewMode = false, cramMode = false) => {
    let pool: (typeof QUIZ_DATA[0] & { originalIndex: number })[] = [];
    
    if (reviewMode) {
      pool = quizPoolToQuestions(wrongQuestionPool);
    } else if (cramMode) {
      // Cram Mode: Top 15 high-impact questions
      // Prioritize: 1. Recently wrong, 2. Important (marked), 3. Low exposure
      const weightedQuestions = QUIZ_DATA.map((q, idx) => {
        const stats = profile.questionStats[q.question] || { correctCount: 0, wrongCount: 0, lastAnswered: null };
        const weight = (stats.wrongCount * 2) - stats.correctCount + (stats.lastAnswered ? 0 : 5);
        return { ...q, originalIndex: idx, weight };
      });
      pool = weightedQuestions
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 15);
    } else {
      // Normal Mode with Smart Logic
      // 70% random, 30% weakness-focused
      const weaknessPool = QUIZ_DATA.filter(q => {
        const stats = profile.questionStats[q.question];
        return stats && stats.wrongCount > stats.correctCount;
      });
      
      const normalCount = Math.floor(QUIZ_DATA.length * 0.7);
      const weakCount = QUIZ_DATA.length - normalCount;
      
      const selectedWeak = [...weaknessPool].sort(() => Math.random() - 0.5).slice(0, weakCount);
      const remaining = QUIZ_DATA.filter(q => !selectedWeak.some(s => s.question === q.question));
      const selectedNormal = [...remaining].sort(() => Math.random() - 0.5).slice(0, normalCount);
      
      pool = quizPoolToQuestions([...selectedWeak, ...selectedNormal]);
    }
    
    // Shuffle options as well
    const shuffled = pool
      .sort(() => Math.random() - 0.5)
      .map(q => {
        const originalOptions = [...q.options];
        const correctText = originalOptions[q.correctAnswer];
        const shuffledOptions = [...originalOptions].sort(() => Math.random() - 0.5);
        return {
          ...q,
          options: shuffledOptions,
          correctAnswer: shuffledOptions.indexOf(correctText)
        };
      });

    setShuffledQuiz(shuffled);
    setCurrentQuestionIndex(0);
    setScore(0);
    setAnswers([]);
    setIsAnswered(false);
    setSelectedAnswer(null);
    setStartTime(Date.now());
    setIsReviewMode(reviewMode);
    setIsCramMode(cramMode);
    setLives(cramMode ? 1 : 3); // 1 life for cram mode (hardcore)
    setCombo(0);
    setMaxCombo(0);
    setSessionXp(0);
    setNewAchievements([]);
    setCurrentStep('quiz');
  };

  const handleAnswer = (index: number) => {
    const isCorrect = index === shuffledQuiz[currentQuestionIndex].correctAnswer;
    setSelectedAnswer(index);
    setIsAnswered(true);
    
    const newAnswer = { index: currentQuestionIndex, isCorrect };
    setAnswers(prev => [...prev, newAnswer]);

    if (isCorrect) {
      setScore(s => s + 1);
      const newCombo = combo + 1;
      setCombo(newCombo);
      setMaxCombo(prev => Math.max(prev, newCombo));
      
      const xpGained = 10 + Math.floor(newCombo / 2);
      setSessionXp(prev => prev + xpGained);

      // Feedback animation
      if (newCombo >= 3) {
        setFeedback({ text: `${newCombo} コンボ！`, type: 'combo' });
      } else {
        setFeedback({ text: '正解', type: 'correct' });
      }
    } else {
      setCombo(0);
      setLives(prev => Math.max(0, prev - 1));
      setFeedback({ text: 'ミス...', type: 'wrong' });
    }

    // Clear feedback after 1s
    setTimeout(() => setFeedback(null), 1000);
  };

  const handleNext = () => {
    if (lives <= 0 || currentQuestionIndex === shuffledQuiz.length - 1) {
      finishGame();
    } else {
      setCurrentQuestionIndex(i => i + 1);
      setIsAnswered(false);
      setSelectedAnswer(null);
    }
  };

  const finishGame = () => {
    const now = Date.now();
    setEndTime(now);
    
    // Update User Profile
    const accuracy = Math.round((score / shuffledQuiz.length) * 100);
    const timeTaken = Math.floor((now - startTime) / 1000);
    
    let updatedProfile = { ...profile };
    
    // Update Stats logic
    shuffledQuiz.slice(0, currentQuestionIndex + 1).forEach((q, idx) => {
      const ans = answers.find(a => a?.index === idx);
      const isCorrect = ans?.isCorrect || false;
      
      // Category Stats
      if (!updatedProfile.categoryStats[q.category]) {
        updatedProfile.categoryStats[q.category] = { correct: 0, wrong: 0 };
      }
      if (isCorrect) updatedProfile.categoryStats[q.category].correct += 1;
      else updatedProfile.categoryStats[q.category].wrong += 1;
      
      // Question Stats
      if (!updatedProfile.questionStats[q.question]) {
        updatedProfile.questionStats[q.question] = { correctCount: 0, wrongCount: 0, lastAnswered: null };
      }
      const qStat = updatedProfile.questionStats[q.question];
      if (isCorrect) qStat.correctCount += 1;
      else qStat.wrongCount += 1;
      qStat.lastAnswered = new Date().toISOString();
    });

    // XP and Level Up
    updatedProfile.xp += sessionXp;
    updatedProfile.totalXp += sessionXp;
    
    let hasLeveledUp = false;
    while (updatedProfile.xp >= updatedProfile.level * 100) {
      updatedProfile.xp -= (updatedProfile.level * 100);
      updatedProfile.level += 1;
      hasLeveledUp = true;
      const titleIndex = Math.floor(updatedProfile.level / 2);
      if (TITLES[titleIndex] && !updatedProfile.unlockedTitles.includes(TITLES[titleIndex])) {
        updatedProfile.unlockedTitles.push(TITLES[titleIndex]);
      }
    }
    if (hasLeveledUp) setShowLevelUp(true);

    // Achievements Check
    const newlyUnlocked: string[] = [];
    if (!profile.achievements.includes('first_clear')) newlyUnlocked.push('first_clear');
    if (accuracy === 100 && !profile.achievements.includes('perfect')) newlyUnlocked.push('perfect');
    if (maxCombo >= 10 && !profile.achievements.includes('combo_10')) newlyUnlocked.push('combo_10');
    if (accuracy >= 80 && (timeTaken / shuffledQuiz.length) < 3 && !profile.achievements.includes('fast_clear')) newlyUnlocked.push('fast_clear');
    
    // Streak Check
    const today = new Date().toLocaleDateString();
    if (profile.lastPlayed !== today) {
      const last = profile.lastPlayed ? new Date(profile.lastPlayed) : null;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (last && last.toLocaleDateString() === yesterday.toLocaleDateString()) {
        updatedProfile.streak += 1;
      } else {
        updatedProfile.streak = 1;
      }
      updatedProfile.lastPlayed = today;
      
      if (updatedProfile.streak >= 3 && !profile.achievements.includes('streak_3')) {
        newlyUnlocked.push('streak_3');
      }
    }

    updatedProfile.achievements = [...new Set([...profile.achievements, ...newlyUnlocked])];
    setNewAchievements(newlyUnlocked);
    setProfile(updatedProfile);
    localStorage.setItem('ml_quiz_profile', JSON.stringify(updatedProfile));

    saveRanking(now, accuracy, timeTaken);
    
    // Update wrong questions for review
    const currentWrong = shuffledQuiz.slice(0, currentQuestionIndex + 1).filter((q, idx) => {
      const ans = answers.find(a => a?.index === idx);
      return !ans?.isCorrect;
    }).map(q => {
      return QUIZ_DATA.find(orig => orig.question === q.question)!;
    });
    setWrongQuestionPool(currentWrong);
    
    setCurrentStep('result');
  };

  const saveRanking = (finishTime: number, accuracy: number, timeTaken: number) => {
    const newEntry: RankingEntry = {
      name: profile.name || '名無し',
      score: score,
      accuracy: accuracy,
      time: timeTaken,
      date: new Date().toLocaleDateString()
    };

    const existing = JSON.parse(localStorage.getItem('quiz_ranking') || '[]');
    const updated = [...existing, newEntry]
      .sort((a, b) => b.score - a.score || a.time - b.time)
      .slice(0, 10);
    localStorage.setItem('quiz_ranking', JSON.stringify(updated));
  };

  const copyResult = async () => {
    const timeTaken = Math.floor((endTime - startTime) / 1000);
    const accuracy = Math.round((score / shuffledQuiz.length) * 100);
    const rank = accuracy === 100 ? 'S' : accuracy >= 80 ? 'A' : accuracy >= 60 ? 'B' : 'C';
    const shareUrl = window.location.origin + '/';
    const text = `【MLマスター】
ランク: ${rank}
スコア: ${score}/${shuffledQuiz.length} (${accuracy}%)
タイム: ${timeTaken}秒

このURLからクイズに挑戦！
${shareUrl}

#機械学習 #MLマスター`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'MLマスター クイズ',
          text: text,
          url: shareUrl,
        });
      } catch (err) {
        await navigator.clipboard.writeText(text);
        alert('結果とURLをコピーしました！\n（開けない場合はメニューの「Share」から共有してください）');
      }
    } else {
      await navigator.clipboard.writeText(text);
      alert('結果とURLをコピーしました！\n（開けない場合はメニューの「Share」から共有してください）');
    }
  };

  const totalQuestions = shuffledQuiz.length;

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-orange-500/30">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-20 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-900/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-blue-900/10 blur-[100px] rounded-full" />
      </div>

      <nav className="relative z-20 border-b border-white/5 bg-black/50 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center text-black font-bold shadow-lg shadow-orange-500/20">
            {profile.level}
          </div>
          <div>
            <div className="text-xs text-gray-500 font-mono tracking-tighter uppercase leading-none mb-1">ランク</div>
            <div className="text-sm font-bold leading-none">{profile.unlockedTitles[profile.unlockedTitles.length - 1]}</div>
          </div>
        </div>
        <div className="flex-1 max-w-[200px] mx-6">
          <div className="h-1.5 w-full bg-gray-800 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-orange-500"
              initial={{ width: 0 }}
              animate={{ width: `${(profile.xp / (profile.level * 100)) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-[8px] font-mono text-gray-500">{profile.xp} XP</span>
            <span className="text-[8px] font-mono text-gray-500">{profile.level * 100} XP</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-1 text-orange-500">
              <span className="font-mono font-bold leading-none">{profile.streak}</span>
              <span className="text-[10px] leading-none uppercase font-mono">日</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="relative z-10 max-w-3xl mx-auto px-6 py-8 md:py-16">
        <AnimatePresence mode="wait">
          {currentStep === 'welcome' && (
            <motion.div 
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-12"
            >
              <div className="text-center space-y-6">
                <div className="inline-flex items-center justify-center p-3 bg-red-500/10 rounded-2xl border border-red-500/20 text-red-500 mb-4">
                  <Brain size={64} className="animate-pulse" />
                </div>
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white leading-[1.1]">
                  ML基礎 & 線形回帰<br/>
                  <span className="text-orange-500 drop-shadow-lg">MASTER</span>
                </h1>
                
                <div className="max-w-xs mx-auto space-y-3">
                  <div className="p-1 px-3 bg-white/5 border border-white/10 rounded-full text-[10px] uppercase tracking-widest text-gray-500 inline-block font-mono">
                    エージェント名
                  </div>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => {
                      const newProfile = { ...profile, name: e.target.value };
                      setProfile(newProfile);
                      localStorage.setItem('ml_quiz_profile', JSON.stringify(newProfile));
                    }}
                    placeholder="エージェント名を入力..."
                    className="w-full bg-gray-900/50 border border-gray-800 rounded-2xl px-6 py-4 text-white text-center focus:outline-none focus:border-orange-500 transition-all font-mono placeholder:text-gray-700"
                  />
                  <p className="text-[10px] text-gray-700 mt-2 leading-relaxed">
                    ※ページが表示されない場合は「再読み込み」するか、<br/>
                    右上の「Share」ボタンから取得したURLを共有してください。
                  </p>
                </div>
              </div>

              {/* AI Weakness Analysis Inline */}
              {Object.keys(profile.categoryStats).length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-900/30 border border-white/5 p-6 rounded-[2.5rem] space-y-4">
                    <div className="flex items-center gap-2 text-xs font-mono text-gray-500 uppercase tracking-widest">
                      <Brain size={14} /> AI弱点分析
                    </div>
                    <div className="space-y-3">
                      {Object.entries(profile.categoryStats)
                        .map(([cat, stat]) => {
                          const s = stat as CategoryStat;
                          return { cat, accuracy: (s.correct / (s.correct + s.wrong)) * 100 };
                        })
                        .sort((a, b) => a.accuracy - b.accuracy)
                        .slice(0, 3)
                        .map(({ cat, accuracy }) => (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-[10px]">
                              <span className="text-gray-400 truncate pr-2">{cat}</span>
                              <span className={accuracy < 60 ? "text-red-500" : "text-gray-600"}>{Math.round(accuracy)}%</span>
                            </div>
                            <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-red-500/50" style={{ width: `${accuracy}%` }} />
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                  <div className="bg-blue-500/5 border border-blue-500/10 p-6 rounded-[2.5rem] flex flex-col justify-between">
                    <div className="text-xs font-mono text-blue-500/50 uppercase tracking-widest flex items-center gap-2">
                       <Timer size={14} /> 学習アドバイス
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed italic">
                      {Object.entries(profile.categoryStats).sort((a, b) => {
                        const sA = a[1] as CategoryStat;
                        const sB = b[1] as CategoryStat;
                        return sB.wrong - sA.wrong;
                      })[0]?.[0]}分野の正解率が低迷しています。重点的な復習を推奨します。
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button 
                  onClick={() => startQuiz()}
                  className="col-span-2 row-span-2 group relative overflow-hidden bg-orange-500 rounded-[2.5rem] p-8 text-black transition-all active:scale-95 shadow-xl shadow-orange-500/20"
                >
                  <div className="relative z-10 h-full flex flex-col justify-between items-start text-left">
                    <Brain size={32} className="opacity-40" />
                    <div>
                      <h3 className="text-3xl font-bold leading-tight">ミッション<br/>開始</h3>
                      <p className="text-black/50 text-xs font-mono uppercase tracking-widest mt-1">ノーマルモード</p>
                    </div>
                  </div>
                  <div className="absolute right-[-10%] bottom-[-10%] rotate-[-20deg] opacity-20 transition-transform group-hover:scale-110">
                    <ChevronRight size={160} />
                  </div>
                </button>

                <button 
                  onClick={() => wrongQuestionPool.length > 0 && startQuiz(true)}
                  disabled={wrongQuestionPool.length === 0}
                  className="bg-gray-900 border border-gray-800 rounded-3xl p-6 flex flex-col items-center justify-between hover:bg-gray-800 transition-colors disabled:opacity-30 group"
                >
                  <RotateCcw size={28} className="text-red-500 group-hover:rotate-[-45deg] transition-transform" />
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 font-mono">復習 ({wrongQuestionPool.length})</span>
                </button>

                <button 
                  onClick={() => startQuiz(false, true)}
                  className="bg-gray-900 border border-blue-500/30 rounded-3xl p-6 flex flex-col items-center justify-between hover:bg-blue-500/10 transition-colors group relative overflow-hidden"
                >
                  <Timer size={28} className="text-blue-500 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] uppercase tracking-widest text-blue-500 font-mono">直前モード</span>
                  <div className="absolute top-1 right-1 text-[8px] bg-blue-500 text-black px-1.5 rounded-full font-bold">1 LIFE</div>
                </button>

                <button 
                  onClick={() => setCurrentStep('ranking')}
                  className="bg-gray-900 border border-gray-800 rounded-3xl p-6 flex flex-col items-center justify-between hover:bg-gray-800 transition-colors"
                >
                  <Medal size={28} className="text-blue-500" />
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 font-mono">ランキング</span>
                </button>

                <button 
                  onClick={() => setCurrentStep('achievements')}
                  className="bg-gray-900 border border-gray-800 rounded-3xl p-6 col-span-2 flex items-center justify-between overflow-hidden relative hover:bg-gray-800 transition-colors"
                >
                  <div className="relative z-10 text-left">
                    <div className="text-[10px] uppercase tracking-widest text-gray-500 font-mono mb-1">最近の実績</div>
                    <div className="text-sm font-bold text-white">
                      {profile.achievements.length > 0
                        ? ACHIEVEMENTS.find(a => a.id === profile.achievements[profile.achievements.length - 1])?.title
                        : "未獲得"}
                    </div>
                  </div>
                  <Trophy size={40} className="text-yellow-500/20 absolute right-[-5%] top-[-5%]" />
                </button>
              </div>
            </motion.div>
          )}

          {currentStep === 'quiz' && (
            <div className="relative">
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.5 }}
                    animate={{ opacity: 1, y: -40, scale: 1.2 }}
                    exit={{ opacity: 0, scale: 2 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none z-50"
                  >
                    <div className={`
                      text-4xl md:text-6xl font-black italic tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]
                      ${feedback.type === 'correct' ? 'text-green-500' : 
                        feedback.type === 'wrong' ? 'text-red-500' : 'text-orange-500'}
                    `}>
                      {feedback.text}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.div 
                key="quiz"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-12"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-4">
                    <div className="flex gap-1.5">
                      {[...Array(3)].map((_, i) => (
                        <motion.div
                          key={i}
                          animate={{ 
                            scale: i < lives ? 1 : 0.8,
                            opacity: i < lives ? 1 : 0.2
                          }}
                        >
                          <div className={`w-3 h-3 rounded-full ${i < lives ? 'bg-red-500' : 'bg-gray-700'}`} />
                        </motion.div>
                      ))}
                    </div>
                    <div className="h-4 w-px bg-white/10" />
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 font-mono uppercase">Combo</span>
                      <AnimatePresence mode="wait">
                        <motion.span 
                          key={combo}
                          initial={{ scale: 1.5, color: '#f97316' }}
                          animate={{ scale: 1, color: '#fff' }}
                          className="font-mono font-bold text-lg"
                        >
                          {combo}
                        </motion.span>
                      </AnimatePresence>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Timer size={14} className="text-gray-500" />
                      <span className="text-xs font-mono text-gray-500">
                        {Math.floor((Date.now() - startTime) / 1000)}s
                      </span>
                    </div>
                    <div className="px-3 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full">
                      <span className="text-orange-500 text-xs font-mono font-bold">+{sessionXp} XP</span>
                    </div>
                  </div>
                </div>
                <ProgressBar current={currentQuestionIndex + 1} total={totalQuestions} />
              </div>

              <QuizCard 
                data={shuffledQuiz[currentQuestionIndex]} 
                onAnswer={handleAnswer}
                selectedAnswer={selectedAnswer}
                isAnswered={isAnswered}
              />

              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-end pt-4"
                >
                  <button
                    id="next-button"
                    onClick={handleNext}
                    className="group bg-white text-black px-10 py-5 rounded-2xl font-bold flex items-center gap-3 hover:bg-orange-500 transition-all active:scale-95 shadow-xl shadow-white/5"
                  >
                    {currentQuestionIndex === totalQuestions - 1 || lives <= 0 ? '終了' : '次へ'}
                    <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </motion.div>
              )}
            </motion.div>
            </div>
          )}

          {currentStep === 'result' && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-16"
            >
              <div className="space-y-6">
                <div className="flex justify-center">
                  <div className="relative">
                    <motion.div 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', damping: 10 }}
                      className={`w-48 h-48 rounded-full border-4 flex items-center justify-center relative backdrop-blur-sm ${lives <= 0 ? 'border-red-500 bg-red-500/5' : 'border-orange-500 bg-orange-500/5'}`}
                    >
                      <div className="text-7xl font-bold text-white tracking-tighter">
                        {lives <= 0 ? '終了' : Math.round((score / totalQuestions) * 100)}
                        {lives > 0 && <span className="text-2xl text-orange-500">%</span>}
                        {lives <= 0 && <div className="text-xl text-red-500 mt-2">OVER</div>}
                      </div>
                      <div className={`absolute -bottom-4 left-1/2 -translate-x-1/2 text-black font-bold px-4 py-1 rounded-full text-sm uppercase tracking-widest ${lives <= 0 ? 'bg-red-500' : 'bg-orange-500'}`}>
                        {lives <= 0 ? 'リタイア' : Math.round((score / totalQuestions) * 100) === 100 ? 'Sランク' : 'クリア'}
                      </div>
                    </motion.div>
                    
                    {/* Floating XP Gain */}
                    {lives > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: -40 }}
                        className="absolute -top-12 right-0 text-orange-500 font-mono font-bold text-2xl"
                      >
                        +{sessionXp} XP
                      </motion.div>
                    )}
                  </div>
                </div>
                <h1 className="text-4xl font-bold tracking-tight text-white">
                  {lives <= 0 ? 'ライフ終了' : 'ミッション達成'}
                </h1>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-900/50 border border-white/5 p-6 rounded-3xl">
                  <div className="text-[10px] uppercase font-mono text-gray-500 mb-2">最大コンボ</div>
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-3xl font-bold text-white"
                  >
                    {maxCombo}
                  </motion.div>
                </div>
                <div className="bg-gray-900/50 border border-white/5 p-6 rounded-3xl">
                  <div className="text-[10px] uppercase font-mono text-gray-500 mb-2">正解数</div>
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.6 }}
                    className="text-3xl font-bold text-white"
                  >
                    {score}<span className="text-base text-gray-700">/{totalQuestions}</span>
                  </motion.div>
                </div>
              </div>

              {/* Progress Summary */}
              {wrongQuestionPool.length > 0 && lives > 0 && (
                <div className="bg-red-500/5 border border-red-500/10 p-6 rounded-[2.5rem] text-left">
                  <h3 className="text-xs font-mono uppercase tracking-widest text-red-500 mb-4 flex items-center gap-2">
                    <Brain size={14} /> 未習得セグメント
                  </h3>
                  <div className="space-y-4">
                    {shuffledQuiz.map((q, idx) => {
                      const answer = answers.find(a => a?.index === idx);
                      if (answer && !answer.isCorrect) {
                        return (
                          <div key={idx} className="text-sm border-l-2 border-red-500/30 pl-4 py-1">
                            <p className="text-gray-400 leading-snug">{q.question}</p>
                            <p className="text-red-400 font-mono text-[10px] mt-1 italic uppercase">正解: {q.options[q.correctAnswer]}</p>
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              )}

              {newAchievements.length > 0 && (
                <div className="space-y-4">
                  <div className="text-xs uppercase tracking-[0.2em] text-orange-500 font-bold">新しく実績を解除しました！</div>
                  <div className="flex flex-wrap justify-center gap-3">
                    {newAchievements.map(id => {
                      const ach = ACHIEVEMENTS.find(a => a.id === id);
                      return (
                        <div key={id} className="bg-white/5 border border-white/10 p-3 rounded-2xl flex items-center gap-3">
                          <span className="text-2xl">{ach?.icon}</span>
                          <span className="text-sm font-bold">{ach?.title}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-4 max-w-sm mx-auto">
                <button
                  onClick={() => startQuiz()}
                  className="w-full py-5 bg-orange-500 text-black font-bold rounded-[2rem] hover:bg-orange-400 transition-all active:scale-95 shadow-xl shadow-orange-500/20"
                >
                  もう一度挑戦
                </button>
                <div className="flex gap-3">
                  <button
                    onClick={copyResult}
                    className="flex-1 py-4 bg-gray-900 border border-white/10 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
                  >
                    <Share2 size={18} />
                    共有
                  </button>
                  <button
                    onClick={() => setCurrentStep('welcome')}
                    className="flex-1 py-4 bg-gray-900 border border-white/10 rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
                  >
                    ホーム
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 'achievements' && (
            <motion.div 
              key="achievements"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-10"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-4xl font-black italic tracking-tighter text-white">トロフィールーム</h2>
                  <p className="text-gray-500 font-mono text-xs uppercase tracking-widest mt-1">
                    {profile.achievements.length} / {ACHIEVEMENTS.length} 獲得済み
                  </p>
                </div>
                <button onClick={() => setCurrentStep('welcome')} className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10">
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {ACHIEVEMENTS.map(ach => {
                  const isLocked = !profile.achievements.includes(ach.id);
                  return (
                    <motion.div 
                      key={ach.id}
                      whileHover={!isLocked ? { y: -5, scale: 1.02 } : {}}
                      className={`relative overflow-hidden p-6 rounded-[2.5rem] border transition-all ${
                        isLocked ? 'bg-gray-900/20 border-white/5 opacity-40 grayscale' : 'bg-gray-900 border-orange-500/30 shadow-lg shadow-orange-500/5'
                      }`}
                    >
                      <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                        <div className={`text-6xl ${isLocked ? 'blur-sm' : ''}`}>{ach.icon}</div>
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold uppercase tracking-tight">{ach.title}</h4>
                          <p className="text-[10px] text-gray-500 leading-tight px-2">{ach.desc}</p>
                        </div>
                      </div>
                      {!isLocked && (
                        <div className="absolute top-2 right-4 text-orange-500">
                          <CheckCircle2 size={16} />
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              <button
                onClick={() => setCurrentStep('welcome')}
                className="w-full py-5 bg-white text-black font-extrabold rounded-[2rem] hover:bg-orange-500 transition-all shadow-xl active:scale-95"
              >
                ホームへ戻る
              </button>
            </motion.div>
          )}

          {currentStep === 'ranking' && (
            <motion.div 
              key="ranking"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-10"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-4xl font-black italic tracking-tighter text-blue-500">殿堂入り</h2>
                  <p className="text-gray-500 font-mono text-xs uppercase tracking-widest mt-1">トップエージェント性能ランキング</p>
                </div>
                <button 
                  onClick={() => setCurrentStep('welcome')}
                  className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="bg-gray-900/30 border border-white/5 rounded-[2.5rem] overflow-hidden backdrop-blur-sm">
                <table className="w-full">
                  <thead className="bg-white/5 text-[10px] uppercase font-mono tracking-widest text-gray-500">
                    <tr>
                      <th className="px-8 py-5 text-left font-medium">Rank</th>
                      <th className="px-8 py-5 text-left font-medium">Agent</th>
                      <th className="px-8 py-5 text-right font-medium">Stability</th>
                      <th className="px-8 py-5 text-right font-medium">Phase</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(JSON.parse(localStorage.getItem('quiz_ranking') || '[]') as RankingEntry[]).map((entry, idx) => (
                      <motion.tr 
                        key={idx}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="group hover:bg-white/5 transition-colors"
                      >
                        <td className="px-8 py-6">
                          <span className={`
                            font-mono font-black italic text-lg inline-flex items-center justify-center w-10 h-10 rounded-2xl
                            ${idx === 0 ? 'bg-yellow-500 text-black shadow-[0_0_20px_rgba(234,179,8,0.4)]' : 
                              idx === 1 ? 'bg-gray-300 text-black' :
                              idx === 2 ? 'bg-orange-900/50 text-orange-500 border border-orange-500/20' : 'text-gray-600'}
                          `}>
                            {idx + 1}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          <div className="font-bold text-white tracking-tight">{entry.name}</div>
                          <div className="text-[10px] text-gray-600 font-mono italic uppercase tracking-tighter">Verified Agent</div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="text-orange-500 font-black italic text-xl">{entry.accuracy}%</div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="text-gray-400 font-mono font-bold">{entry.time}s</div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <button
                onClick={() => setCurrentStep('welcome')}
                className="w-full py-5 bg-white text-black font-extrabold rounded-[2rem] hover:bg-orange-500 transition-all shadow-xl"
              >
                ホームへ戻る
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Footer Meta */}
      <footer className="p-8 text-center text-gray-800 text-[10px] font-mono tracking-[0.3em] uppercase pb-16">
        Model Training Simulation • V.2.0 • {new Date().getFullYear()}
      </footer>

      <AnimatePresence>
        {showLevelUp && (
          <LevelUpModal 
            level={profile.level} 
            onHold={() => setShowLevelUp(false)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
