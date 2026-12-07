/* ============================================================
   タビログ ── 行った・乗ったを1つのデータベースに溜める
   データベースは1個（records）。モードは見せ方だけ。
   証拠は2種類＝GPSで押した／自分で押した（過去のぶん）
   ============================================================ */

/* ---------- 分母（マスタ）。コード側に持つ。増やすときはここ ---------- */
const PREFS = [
 ["北海道",43.06,141.35,"北海道"],["青森",40.82,140.74,"東北"],["岩手",39.70,141.15,"東北"],
 ["宮城",38.27,140.87,"東北"],["秋田",39.72,140.10,"東北"],["山形",38.24,140.36,"東北"],
 ["福島",37.75,140.47,"東北"],["茨城",36.34,140.45,"関東"],["栃木",36.57,139.88,"関東"],
 ["群馬",36.39,139.06,"関東"],["埼玉",35.86,139.65,"関東"],["千葉",35.61,140.12,"関東"],
 ["東京",35.69,139.69,"関東"],["神奈川",35.45,139.64,"関東"],["新潟",37.90,139.02,"中部"],
 ["富山",36.70,137.21,"中部"],["石川",36.59,136.63,"中部"],["福井",36.07,136.22,"中部"],
 ["山梨",35.66,138.57,"中部"],["長野",36.65,138.18,"中部"],["岐阜",35.39,136.72,"中部"],
 ["静岡",34.98,138.38,"中部"],["愛知",35.18,136.91,"中部"],["三重",34.73,136.51,"近畿"],
 ["滋賀",35.00,135.87,"近畿"],["京都",35.02,135.76,"近畿"],["大阪",34.69,135.52,"近畿"],
 ["兵庫",34.69,135.18,"近畿"],["奈良",34.69,135.83,"近畿"],["和歌山",34.23,135.17,"近畿"],
 ["鳥取",35.50,134.24,"中国"],["島根",35.47,133.05,"中国"],["岡山",34.66,133.93,"中国"],
 ["広島",34.40,132.46,"中国"],["山口",34.19,131.47,"中国"],["徳島",34.07,134.56,"四国"],
 ["香川",34.34,134.04,"四国"],["愛媛",33.84,132.77,"四国"],["高知",33.56,133.53,"四国"],
 ["福岡",33.61,130.42,"九州"],["佐賀",33.25,130.30,"九州"],["長崎",32.74,129.87,"九州"],
 ["熊本",32.79,130.74,"九州"],["大分",33.24,131.61,"九州"],["宮崎",31.91,131.42,"九州"],
 ["鹿児島",31.56,130.56,"九州"],["沖縄",26.21,127.68,"沖縄"]
].map(([name,lat,lng,area])=>({name,lat,lng,group:area}));

const AIRPORTS = [
 ["新千歳",42.78,141.69,"北海道","CTS"],["函館",41.77,140.82,"北海道","HKD"],["旭川",43.67,142.45,"北海道","AKJ"],
 ["釧路",43.04,144.19,"北海道","KUH"],["女満別",43.88,144.16,"北海道","MMB"],["帯広",42.73,143.22,"北海道","OBO"],
 ["稚内",45.40,141.80,"北海道","WKJ"],["青森",40.73,140.69,"東北","AOJ"],["三沢",40.70,141.38,"東北","MSJ"],
 ["秋田",39.62,140.22,"東北","AXT"],["庄内",38.81,139.79,"東北","SYO"],["仙台",38.14,140.92,"東北","SDJ"],
 ["花巻",39.43,141.14,"東北","HNA"],["山形",38.41,140.37,"東北","GAJ"],["福島",37.23,140.43,"東北","FKS"],
 ["茨城",36.18,140.42,"関東","IBR"],["成田",35.77,140.39,"関東","NRT"],["羽田",35.55,139.78,"関東","HND"],
 ["大島",34.78,139.36,"関東","OIM"],["八丈島",33.12,139.79,"関東","HAC"],["新潟",37.96,139.11,"中部","KIJ"],
 ["富山",36.65,137.19,"中部","TOY"],["小松",36.39,136.41,"中部","KMQ"],["能登",37.29,136.96,"中部","NTQ"],
 ["静岡",34.80,138.19,"中部","FSZ"],["中部",34.86,136.81,"中部","NGO"],["佐渡",38.06,138.41,"中部","SDS"],
 ["伊丹",34.79,135.44,"近畿","ITM"],["関西",34.43,135.24,"近畿","KIX"],["神戸",34.63,135.22,"近畿","UKB"],
 ["南紀白浜",33.66,135.36,"近畿","SHM"],["鳥取",35.53,134.17,"中国","TTJ"],["米子",35.49,133.24,"中国","YGJ"],
 ["出雲",35.41,132.89,"中国","IZO"],["石見",34.68,131.79,"中国","IWJ"],["隠岐",36.18,133.32,"中国","OKI"],
 ["岡山",34.76,133.86,"中国","OKJ"],["広島",34.44,132.92,"中国","HIJ"],["岩国",34.14,132.24,"中国","IWK"],
 ["山口宇部",33.93,131.28,"中国","UBJ"],["高松",34.21,134.02,"四国","TAK"],["徳島",34.13,134.61,"四国","TKS"],
 ["松山",33.83,132.70,"四国","MYJ"],["高知",33.55,133.67,"四国","KCZ"],["福岡",33.58,130.45,"九州","FUK"],
 ["北九州",33.84,131.03,"九州","KKJ"],["佐賀",33.15,130.30,"九州","HSG"],["長崎",32.92,129.91,"九州","NGS"],
 ["対馬",34.28,129.33,"九州","TSJ"],["壱岐",33.75,129.78,"九州","IKI"],["五島福江",32.67,128.83,"九州","FUJ"],
 ["熊本",32.84,130.86,"九州","KMJ"],["大分",33.48,131.74,"九州","OIT"],["宮崎",31.88,131.45,"九州","KMI"],
 ["鹿児島",31.80,130.72,"九州","KOJ"],["屋久島",30.39,130.66,"九州","KUM"],["種子島",30.61,130.96,"九州","TNE"],
 ["奄美",28.43,129.71,"九州","ASJ"],["那覇",26.20,127.65,"沖縄","OKA"],["石垣",24.40,124.25,"沖縄","ISG"],
 ["宮古",24.78,125.30,"沖縄","MMY"],["久米島",26.36,126.71,"沖縄","UEO"],["与那国",24.47,122.98,"沖縄","OGN"]
].map(([name,lat,lng,g,code])=>({name:name+"空港",lat,lng,group:g,code}));

const PORTS = [
 ["苫小牧",42.63,141.62,"北海道"],["小樽",43.20,141.01,"北海道"],["函館",41.78,140.72,"北海道"],
 ["稚内",45.41,141.68,"北海道"],["青森",40.84,140.73,"東北"],["大間",41.53,140.91,"東北"],
 ["八戸",40.54,141.52,"東北"],["仙台",38.26,141.02,"東北"],["酒田",38.93,139.82,"東北"],
 ["大洗",36.31,140.58,"関東"],["東京（竹芝）",35.65,139.76,"関東"],["横浜（大さん橋）",35.45,139.65,"関東"],
 ["久里浜",35.22,139.71,"関東"],["金谷",35.13,139.82,"関東"],["新潟",37.94,139.06,"中部"],
 ["直江津",37.18,138.25,"中部"],["伏木富山",36.79,137.09,"中部"],["敦賀",35.65,136.07,"中部"],
 ["清水",35.01,138.50,"中部"],["名古屋",35.09,136.85,"中部"],["伊良湖",34.58,137.09,"中部"],
 ["鳥羽",34.48,136.84,"近畿"],["舞鶴",35.47,135.38,"近畿"],["大阪（南港）",34.63,135.43,"近畿"],
 ["神戸",34.68,135.19,"近畿"],["和歌山",34.21,135.14,"近畿"],["境港",35.54,133.23,"中国"],
 ["七類",35.57,133.21,"中国"],["宇野",34.49,133.95,"中国"],["広島（宇品）",34.35,132.46,"中国"],
 ["宮島口",34.31,132.30,"中国"],["三原",34.40,133.08,"中国"],["尾道",34.40,133.20,"中国"],
 ["高松",34.35,134.05,"四国"],["徳島",34.07,134.59,"四国"],["東予",33.93,133.21,"四国"],
 ["松山（三津浜）",33.86,132.71,"四国"],["今治",34.06,132.99,"四国"],["八幡浜",33.46,132.42,"四国"],
 ["宿毛",32.93,132.70,"四国"],["新門司",33.92,130.98,"九州"],["小倉",33.89,130.88,"九州"],
 ["博多",33.60,130.40,"九州"],["唐津（東唐津）",33.46,129.98,"九州"],["長崎",32.74,129.87,"九州"],
 ["佐世保",33.16,129.72,"九州"],["熊本（熊本港）",32.76,130.56,"九州"],["島原",32.79,130.37,"九州"],
 ["別府",33.29,131.51,"九州"],["大分",33.25,131.70,"九州"],["宮崎",31.93,131.44,"九州"],
 ["志布志",31.48,131.11,"九州"],["鹿児島（新港）",31.58,130.57,"九州"],["本部",26.65,127.88,"沖縄"],
 ["那覇（泊）",26.22,127.68,"沖縄"],["石垣",24.34,124.16,"沖縄"]
].map(([name,lat,lng,g])=>({name:name+"港",lat,lng,group:g}));

const SHINKANSEN = [
 // 北から南（西）へ
 ["北海道新幹線","JR北海道","新青森〜新函館北斗",148.8],
 ["秋田新幹線","JR東日本","盛岡〜秋田（ミニ）",127.3],
 ["山形新幹線","JR東日本","福島〜新庄（ミニ）",148.6],
 ["東北新幹線","JR東日本","東京〜新青森",674.9],
 ["上越新幹線","JR東日本","大宮〜新潟",269.5],
 ["北陸新幹線","JR東日本・JR西日本","高崎〜敦賀",470.6],
 ["東海道新幹線","JR東海","東京〜新大阪",515.4],
 ["山陽新幹線","JR西日本","新大阪〜博多",553.7],
 ["九州新幹線","JR九州","博多〜鹿児島中央",256.8],
 ["西九州新幹線","JR九州","武雄温泉〜長崎",66.0]
].map(([name,co,seg,km])=>({name,group:co,memo:seg,km}));

const EXPRESSWAYS = [
 ["道央自動車道","北海道"],["道東自動車道","北海道"],["札樽自動車道","北海道"],["日高自動車道","北海道"],
 ["東北自動車道","東北"],["八戸自動車道","東北"],["秋田自動車道","東北"],["山形自動車道","東北"],
 ["磐越自動車道","東北"],["日本海東北自動車道","東北"],["常磐自動車道","関東"],["東関東自動車道","関東"],
 ["館山自動車道","関東"],["京葉道路","関東"],["東京外環自動車道","関東"],["首都高速道路","関東"],
 ["圏央道（首都圏中央連絡）","関東"],["関越自動車道","関東"],["上信越自動車道","関東"],["北関東自動車道","関東"],
 ["東北中央自動車道","東北"],["東名高速道路","中部"],["新東名高速道路","中部"],["中央自動車道","中部"],
 ["小田原厚木道路","中部"],["東富士五湖道路","中部"],["中部横断自動車道","中部"],["東海環状自動車道","中部"],
 ["東海北陸自動車道","中部"],["北陸自動車道","中部"],["伊勢湾岸自動車道","中部"],["名神高速道路","近畿"],
 ["新名神高速道路","近畿"],["名古屋高速道路","中部"],["阪神高速道路","近畿"],["近畿自動車道","近畿"],
 ["西名阪自動車道","近畿"],["東名阪自動車道","近畿"],["京滋バイパス","近畿"],["第二京阪道路","近畿"],
 ["舞鶴若狭自動車道","近畿"],["阪和自動車道","近畿"],["紀勢自動車道","近畿"],["中国自動車道","中国"],
 ["山陽自動車道","中国"],["米子自動車道","中国"],["岡山自動車道","中国"],["松江自動車道","中国"],
 ["浜田自動車道","中国"],["広島自動車道","中国"],["山陰自動車道","中国"],["瀬戸中央自動車道","中国"],
 ["神戸淡路鳴門自動車道","四国"],["西瀬戸自動車道（しまなみ海道）","四国"],["徳島自動車道","四国"],
 ["高松自動車道","四国"],["松山自動車道","四国"],["高知自動車道","四国"],["九州自動車道","九州"],
 ["東九州自動車道","九州"],["長崎自動車道","九州"],["大分自動車道","九州"],["宮崎自動車道","九州"],
 ["沖縄自動車道","沖縄"]
].map(([name,g])=>({name,group:g}));

const SHRINES = [
 ["伊勢神宮（内宮）",34.46,136.73,"二十二社ほか","三重県 伊勢市"],["伊勢神宮（外宮）",34.49,136.70,"二十二社ほか","三重県 伊勢市"],
 ["出雲大社",35.40,132.69,"一の宮","島根県 出雲市"],["明治神宮",35.68,139.70,"勅祭社","東京都 渋谷区"],["靖國神社",35.69,139.74,"勅祭社","東京都 千代田区"],
 ["熱田神宮",35.13,136.91,"勅祭社","愛知県 名古屋市熱田区"],["氷川神社",35.92,139.63,"一の宮","埼玉県 さいたま市大宮区"],["鹿島神宮",35.97,140.63,"勅祭社","茨城県 鹿嶋市"],
 ["香取神宮",35.88,140.53,"勅祭社","千葉県 香取市"],["諏訪大社（上社本宮）",35.99,138.12,"一の宮","長野県 諏訪市"],
 ["住吉大社",34.61,135.49,"一の宮","大阪府 大阪市住吉区"],["石清水八幡宮",34.88,135.70,"二十二社","京都府 八幡市"],["賀茂別雷神社（上賀茂）",35.06,135.75,"二十二社","京都府 京都市北区"],
 ["賀茂御祖神社（下鴨）",35.04,135.77,"二十二社","京都府 京都市左京区"],["松尾大社",34.99,135.68,"二十二社","京都府 京都市西京区"],
 ["平野神社",35.03,135.73,"二十二社","京都府 京都市北区"],["伏見稲荷大社",34.97,135.77,"二十二社","京都府 京都市伏見区"],
 ["春日大社",34.68,135.85,"二十二社","奈良県 奈良市"],["大神神社",34.53,135.85,"一の宮","奈良県 桜井市"],["石上神宮",34.60,135.85,"二十二社","奈良県 天理市"],
 ["大和神社",34.56,135.84,"二十二社","奈良県 天理市"],["広瀬大社",34.58,135.76,"二十二社","奈良県 北葛城郡河合町"],["龍田大社",34.59,135.71,"二十二社","奈良県 生駒郡三郷町"],
 ["日吉大社",35.07,135.86,"二十二社","滋賀県 大津市"],
 ["梅宮大社",34.99,135.70,"二十二社","京都府 京都市右京区"],["吉田神社",35.02,135.79,"二十二社","京都府 京都市左京区"],["廣田神社",34.75,135.33,"二十二社","兵庫県 西宮市"],
 ["祇園社（八坂神社）",35.00,135.78,"二十二社","京都府 京都市東山区"],["北野天満宮",35.03,135.73,"二十二社","京都府 京都市上京区"],
 ["丹生川上神社",34.37,135.96,"二十二社","奈良県 吉野郡東吉野村"],["貴船神社（貴船）",35.12,135.76,"二十二社","京都府 京都市左京区"],
 ["宇佐神宮",33.53,131.37,"勅祭社","大分県 宇佐市"],["香椎宮",33.65,130.43,"勅祭社","福岡県 福岡市東区"],["太宰府天満宮",33.52,130.53,"名社","福岡県 太宰府市"],
 ["宗像大社",33.83,130.51,"一の宮","福岡県 宗像市"],["日光東照宮",36.76,139.60,"名社","栃木県 日光市"],["久能山東照宮",34.97,138.47,"名社","静岡県 静岡市駿河区"],
 ["富士山本宮浅間大社",35.23,138.61,"一の宮","静岡県 富士宮市"],["三嶋大社",35.12,138.92,"一の宮","静岡県 三島市"],
 ["鶴岡八幡宮",35.33,139.56,"名社","神奈川県 鎌倉市"],["寒川神社",35.38,139.39,"一の宮","神奈川県 高座郡寒川町"],["日光二荒山神社",36.75,139.60,"一の宮","栃木県 日光市"],
 ["榛名神社",36.46,138.86,"名社","群馬県 高崎市"],["戸隠神社（奥社）",36.76,138.08,"名社","長野県 長野市"],["白山比咩神社",36.47,136.65,"一の宮","石川県 白山市"],
 ["気多大社",36.92,136.78,"一の宮","石川県 羽咋市"],["熊野本宮大社",33.84,135.77,"熊野三山","和歌山県 田辺市"],["熊野速玉大社",33.73,135.99,"熊野三山","和歌山県 新宮市"],
 ["熊野那智大社",33.67,135.89,"熊野三山","和歌山県 東牟婁郡那智勝浦町"],["金刀比羅宮",34.18,133.81,"名社","香川県 仲多度郡琴平町"],["大山祇神社",34.25,133.00,"一の宮","愛媛県 今治市"],
 ["厳島神社",34.30,132.32,"一の宮","広島県 廿日市市"],["吉備津神社",34.67,133.85,"一の宮","岡山県 岡山市北区"],["出雲大神宮",35.07,135.55,"一の宮","京都府 亀岡市"],
 ["霧島神宮",31.86,130.87,"名社","鹿児島県 霧島市"],["鹿児島神宮",31.74,130.76,"一の宮","鹿児島県 霧島市"],["青島神社",31.80,131.47,"名社","宮崎県 宮崎市"],
 ["鵜戸神宮",31.64,131.47,"名社","宮崎県 日南市"],["高千穂神社",32.71,131.31,"名社","宮崎県 西臼杵郡高千穂町"],["天岩戸神社",32.72,131.27,"名社","宮崎県 西臼杵郡高千穂町"],
 ["波上宮",26.22,127.67,"一の宮","沖縄県 那覇市"],["塩竈神社",38.32,141.02,"一の宮","宮城県 塩竈市"],["志波彦神社",38.32,141.02,"名社","宮城県 塩竈市"],
 ["中尊寺",39.00,141.10,"寺","岩手県 西磐井郡平泉町"],["善光寺",36.66,138.19,"寺","長野県 長野市"],["永平寺",36.05,136.36,"寺","福井県 吉田郡永平寺町"],
 ["比叡山延暦寺",35.07,135.84,"寺","滋賀県 大津市"],["高野山金剛峯寺",34.21,135.58,"寺","和歌山県 伊都郡高野町"],["東大寺",34.69,135.84,"寺","奈良県 奈良市"],
 ["法隆寺",34.61,135.73,"寺","奈良県 生駒郡斑鳩町"],["清水寺",34.99,135.78,"寺","京都府 京都市東山区"],["金閣寺（鹿苑寺）",35.04,135.73,"寺","京都府 京都市北区"],
 ["銀閣寺（慈照寺）",35.03,135.80,"寺","京都府 京都市左京区"],["三十三間堂",34.99,135.77,"寺","京都府 京都市東山区"],["浅草寺",35.71,139.80,"寺","東京都 台東区"],
 ["川崎大師",35.53,139.73,"寺","神奈川県 川崎市川崎区"],["成田山新勝寺",35.79,140.32,"寺","千葉県 成田市"],["瑞巌寺",38.37,141.06,"寺","宮城県 宮城郡松島町"],
 ["恐山菩提寺",41.32,141.09,"寺","青森県 むつ市"],["立石寺（山寺）",38.31,140.44,"寺","山形県 山形市"],["羽黒山出羽神社",38.70,139.98,"出羽三山","山形県 鶴岡市"],
 ["月山神社",38.55,140.03,"出羽三山","山形県 鶴岡市"],["湯殿山神社",38.56,139.95,"出羽三山","山形県 鶴岡市"]
].map(([name,lat,lng,g,area])=>({name,lat,lng,group:g,area}));

/* ---------- 種類（モード）。データベースは1個、ここは見せ方 ---------- */
const LEVELS = [
  {v:5,label:"住んだ"},{v:4,label:"泊まった"},{v:3,label:"歩いた"},
  {v:2,label:"降り立った"},{v:1,label:"通過した"}
];

const ALL_KINDS = [
 {id:"spot", label:"ピン", unit:"件", master:null, isSpot:true,
  note:"いまいる場所を1おしで残したピン。名前はあとで。写真のGPSの代わりに使えます。",
  fields:[{k:"memo",l:"ひとこと"}]},

 {id:"station", label:"降り立った駅", unit:"駅", master:null,
  note:"全国9,706駅の分母は、あとで国のデータから流し込みます。いまは押したぶんが溜まります。",
  fields:[{k:"line",l:"路線"},{k:"company",l:"会社"},{k:"memo",l:"ひとこと"}]},

 {id:"line", label:"乗った路線", unit:"路線", master:SHINKANSEN,
  note:"いまの分母は新幹線10路線だけ。JR在来線と私鉄は、あとで流し込みます。",
  fields:[{k:"from",l:"乗った駅"},{k:"to",l:"降りた駅"},{k:"train",l:"列車名"},
          {k:"car",l:"号車"},{k:"seat",l:"座席"},{k:"memo",l:"ひとこと"}]},

 {id:"pref", label:"都道府県", unit:"県", master:PREFS, graded:true,
  fields:[{k:"memo",l:"ひとこと"}]},

 {id:"city", label:"市町村", unit:"市町村", master:null, graded:true,
  note:"全国1,718市町村の分母は、あとで流し込みます。",
  fields:[{k:"pref",l:"都道府県"},{k:"memo",l:"ひとこと"}]},

 {id:"shrine", label:"神社・お寺", unit:"社", master:SHRINES,
  note:"分母は主要な社寺だけ（二十二社・一の宮・勅祭社・熊野三山・出羽三山・有名な寺）。御朱印をもらっていなくても押せます。",
  fields:[{k:"goshuin",l:"御朱印をもらった（はい／いいえ）"},{k:"memo",l:"ひとこと"}]},

 {id:"flight", label:"飛行機", unit:"便", master:null,
  fields:[{k:"airline",l:"航空会社"},{k:"flight",l:"便名"},{k:"model",l:"機種"},
          {k:"reg",l:"機体番号"},{k:"from",l:"出発"},{k:"to",l:"到着"},
          {k:"seat",l:"座席"},{k:"memo",l:"ひとこと"}]},

 {id:"airport", label:"空港", unit:"空港", master:AIRPORTS,
  fields:[{k:"memo",l:"ひとこと"}]},

 {id:"michinoeki", label:"道の駅", unit:"駅", master:null,
  note:"全国1,234駅の分母は、あとで流し込みます。",
  fields:[{k:"pref",l:"都道府県"},{k:"stamp",l:"スタンプを押した（はい／いいえ）"},{k:"memo",l:"ひとこと"}]},

 {id:"sapa", label:"SA・PA", unit:"か所", master:null,
  fields:[{k:"road",l:"路線"},{k:"dir",l:"方向"},{k:"memo",l:"ひとこと"}]},

 {id:"port", label:"港", unit:"港", master:PORTS,
  note:"港の記録アプリは世に無かったので、ここが初めてです。",
  fields:[{k:"route",l:"航路"},{k:"ship",l:"船名"},{k:"memo",l:"ひとこと"}]},

 {id:"expressway", label:"高速道路", unit:"路線", master:EXPRESSWAYS,
  note:"高速道路そのものの記録アプリも世に無かったので、ここが初めてです。",
  fields:[{k:"in",l:"入口IC"},{k:"out",l:"出口IC"},{k:"memo",l:"ひとこと"}]}
];

/* ---------- 入口ごとの言葉（ボタンも文言も、その旅のことばで） ---------- */
const APP = document.body.getAttribute("data-app") || "index";
const WORDS = {
 index:  {gps:"GPSでチェックイン", add:"手で足す",   empty:"まだ、どこにも。",
          done:"押しました", hero:"いまいるのは", pin:"ピンを打ちました", go:"ここに押す",
          yet:"まだ", yes:"記録ずみ"},
 sanpai: {gps:"GPSで参拝",       add:"参拝を足す", empty:"まだ、どこにも参っていません。",
          done:"参りました", hero:"いまいるのは", pin:"しるしを置きました", go:"ここに参る",
          yet:"まだ参っていない", yes:"参拝ずみ"},
 sora:   {gps:"GPSで搭乗",       add:"便を足す",   empty:"まだ、飛んでいません。",
          done:"搭乗しました", hero:"いちばん近いのは", pin:"いまの場所を控えました", go:"この便に乗る",
          yet:"まだ降りていない", yes:"降り立った"},
 tetsu:  {gps:"GPSで乗車",       add:"乗車を足す", empty:"まだ、乗っていません。",
          done:"乗りました", hero:"いまいるのは", pin:"いまの場所を控えました", go:"ここに乗る",
          yet:"まだ乗っていない", yes:"乗車ずみ"},
 michi:  {gps:"GPSで立ち寄る",   add:"立寄を足す", empty:"まだ、走っていません。",
          done:"通りました", hero:"いまいるのは", pin:"いまの場所を控えました", go:"ここに寄る",
          yet:"まだ通っていない", yes:"通行ずみ"},
 fune:   {gps:"GPSで寄港",       add:"航路を足す", empty:"まだ、出ていません。",
          done:"渡りました", hero:"いちばん近いのは", pin:"いまの場所を控えました", go:"ここに着く",
          yet:"まだ降りていない", yes:"寄港ずみ"},
 keiken: {gps:"GPSでチェックイン", add:"手で足す",  empty:"まだ、どこも踏んでいません。",
          done:"踏みました", hero:"いまいるのは", pin:"いまの場所を控えました", go:"ここを踏む",
          yet:"まだ踏んでいない", yes:"踏破ずみ"}
};
const W = WORDS[APP] || WORDS.index;
(function(){
  const g=document.getElementById("lblGps"), a=document.getElementById("lblAdd");
  if(g) g.textContent=W.gps;
  if(a) a.textContent=W.add;
})();

/* ---------- 季節（夏は涼やかに、冬は暖かく） ---------- */
const WAMEI=["睦月","如月","弥生","卯月","皐月","水無月","文月","葉月","長月","神無月","霜月","師走"];
function kisetsuOf(m){ return m<=2||m===12 ? "fuyu" : m<=5 ? "haru" : m<=8 ? "natsu" : "aki"; }
(function(){
  const m=new Date().getMonth()+1;
  document.documentElement.setAttribute("data-season", kisetsuOf(m));
  const el=document.getElementById("tsuki");
  if(el) el.textContent=WAMEI[m-1];
})();

/* ---------- どのアプリとして開いているか（入口ごとに中身を絞る） ---------- */
const ONLY = (document.body.getAttribute("data-only")||"").split(",").map(s=>s.trim()).filter(Boolean);
const KINDS = ONLY.length ? ALL_KINDS.filter(k=>k.isSpot || ONLY.indexOf(k.id)>=0) : ALL_KINDS;
const APP_TITLE = document.body.getAttribute("data-title") || "タビログ";

/* ---------- すり合わせ用。座標を持っている分母を全部つなげたもの ---------- */
const ALL_PLACES_RAW = [].concat(
  SHRINES.map(m=>({name:m.name, lat:m.lat, lng:m.lng, kind:"shrine", kindLabel:"神社・お寺"})),
  AIRPORTS.map(m=>({name:m.name, lat:m.lat, lng:m.lng, kind:"airport", kindLabel:"空港"})),
  PORTS.map(m=>({name:m.name, lat:m.lat, lng:m.lng, kind:"port", kindLabel:"港"}))
);
const ALL_PLACES = ONLY.length ? ALL_PLACES_RAW.filter(p=>ONLY.indexOf(p.kind)>=0) : ALL_PLACES_RAW;


/* ---------- 写真から読む（撮った日と、撮った場所） ----------
   JPEG の中の EXIF を自分で読む。ライブラリは使わない。
   取るのは2つだけ＝ DateTimeOriginal と GPS。
   ---------------------------------------------------------- */
function readExif(file){
  return new Promise(res=>{
    const fr=new FileReader();
    fr.onerror=()=>res(null);
    fr.onload=()=>{
      try{ res(parseExif(new DataView(fr.result))); }catch(e){ res(null); }
    };
    fr.readAsArrayBuffer(file.slice(0, 256*1024));   // 頭だけで足りる
  });
}
function parseExif(v){
  if(v.getUint16(0)!==0xFFD8) return null;           // JPEG でない
  let off=2;
  while(off < v.byteLength-4){
    if(v.getUint8(off)!==0xFF) break;
    const mk=v.getUint8(off+1), len=v.getUint16(off+2);
    if(mk===0xE1){                                    // APP1
      const t=off+4;
      if(v.getUint32(t)!==0x45786966) return null;    // "Exif"
      return readTiff(v, t+6);
    }
    off += 2+len;
  }
  return null;
}
function readTiff(v, base){
  const le = v.getUint16(base)===0x4949;
  const u16=o=>v.getUint16(o,le), u32=o=>v.getUint32(o,le);
  if(u16(base+2)!==42) return null;
  const out={};
  let gpsOff=null, exifOff=null;

  function walk(dir, want){
    const n=u16(dir);
    for(let i=0;i<n;i++){
      const e=dir+2+i*12, tag=u16(e), type=u16(e+2), cnt=u32(e+4);
      const valOff = (sizeOf(type)*cnt<=4) ? e+8 : base+u32(e+8);
      if(want==="ifd0"){
        if(tag===0x8769) exifOff=base+u32(e+8);
        if(tag===0x8825) gpsOff=base+u32(e+8);
      }else if(want==="exif"){
        if(tag===0x9003||tag===0x9004) out.date=str(valOff,cnt);   // 撮った日
      }else if(want==="gps"){
        if(tag===1) out.latRef=str(valOff,cnt);
        if(tag===2) out.lat=rational3(valOff);
        if(tag===3) out.lngRef=str(valOff,cnt);
        if(tag===4) out.lng=rational3(valOff);
      }
    }
  }
  function sizeOf(t){ return [0,1,1,2,4,8,1,1,2,4,8,4,8][t]||1; }
  function str(o,c){ let s=""; for(let i=0;i<c;i++){ const ch=v.getUint8(o+i); if(ch===0) break; s+=String.fromCharCode(ch);} return s; }
  function rational3(o){
    const r=i=>u32(o+i*8)/u32(o+i*8+4);
    return r(0)+r(1)/60+r(2)/3600;
  }

  walk(base+u32(base+4), "ifd0");
  if(exifOff) walk(exifOff, "exif");
  if(gpsOff)  walk(gpsOff,  "gps");

  const r={};
  if(out.date){
    const m=out.date.match(/^(\d{4})[:\-](\d{2})[:\-](\d{2})/);
    if(m) r.date = m[1]+"-"+m[2]+"-"+m[3];
  }
  if(out.lat!=null && out.lng!=null){
    r.lat = out.latRef==="S" ? -out.lat : out.lat;
    r.lng = out.lngRef==="W" ? -out.lng : out.lng;
  }
  return (r.date||r.lat!=null) ? r : null;
}

/* ---------- 綴じ込み（チケット・御朱印・パンフレット・景色） ---------- */
const KIRINUKI = [
  {v:"ticket", l:"切符・半券"},
  {v:"stamp",  l:"スタンプ・御朱印"},
  {v:"pamph",  l:"パンフレット"},
  {v:"view",   l:"景色・車窓"},
  {v:"other",  l:"そのほか"}
];
function kiriLabel(v){ const x=KIRINUKI.find(k=>k.v===v); return x?x.l:"そのほか"; }
// 古い形（photoId 1枚）も読めるようにする
function photosOf(rec){
  if(Array.isArray(rec && rec.photos)) return rec.photos;
  if(rec && rec.photoId) return [{id:rec.photoId, kind:"other"}];
  return [];
}

/* ---------- 端末の中の写真置き場（assets が使えないとき） ---------- */
const PHOTO_URLS={};
function idbOpen(){
  return new Promise((res,rej)=>{
    if(!window.indexedDB) return rej(new Error("no idb"));
    const r=indexedDB.open("keikencho",1);
    r.onupgradeneeded=()=>{ if(!r.result.objectStoreNames.contains("photos")) r.result.createObjectStore("photos"); };
    r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error);
  });
}
async function photoPut(id,blob){
  const d=await idbOpen();
  return new Promise((res,rej)=>{
    const t=d.transaction("photos","readwrite");
    t.objectStore("photos").put(blob,id);
    t.oncomplete=()=>res(id); t.onerror=()=>rej(t.error);
  });
}
async function photoGet(id){
  const d=await idbOpen();
  return new Promise((res,rej)=>{
    const t=d.transaction("photos","readonly");
    const q=t.objectStore("photos").get(id);
    q.onsuccess=()=>res(q.result||null); q.onerror=()=>rej(q.error);
  });
}
async function photoURL(id){
  if(PHOTO_URLS[id]) return PHOTO_URLS[id];
  const b=await photoGet(id); if(!b) return null;
  const u=URL.createObjectURL(b); PHOTO_URLS[id]=u; return u;
}
// 大きい写真は小さくしてから置く（端末の置き場を食いつぶさないため）
function shrink(file,max){
  return new Promise(res=>{
    const img=new Image(), fr=new FileReader();
    fr.onload=()=>{ img.onload=()=>{
      let w=img.width,h=img.height;
      if(Math.max(w,h)>max){ const r=max/Math.max(w,h); w=Math.round(w*r); h=Math.round(h*r); }
      const c=document.createElement("canvas"); c.width=w; c.height=h;
      c.getContext("2d").drawImage(img,0,0,w,h);
      c.toBlob(b=>res(b||file),"image/jpeg",0.78);
    }; img.onerror=()=>res(file); img.src=fr.result; };
    fr.onerror=()=>res(file); fr.readAsDataURL(file);
  });
}

/* ---------- 置き場。db があれば db、無ければこの端末の中 ---------- */
let db=null, assets=null, sample=null, records=[], ready=false;
let cur=(KINDS.find(k=>!k.isSpot)||KINDS[0]).id;
let justStamped=null;   // さっき押したもの（印が落ちる動きに使う）
let view = (()=>{ try{ return localStorage.getItem("keikencho.view")||"stamp"; }catch(e){ return "stamp"; } })();
let sortBy = (()=>{ try{ return localStorage.getItem("keikencho.sort")||"kaku"; }catch(e){ return "kaku"; } })();
function setSort(v){ sortBy=v; try{ localStorage.setItem("keikencho.sort",v); }catch(e){} render(true); }
const SORTS=["kaku","area","type"];
const SORT_LABEL={kaku:"格", area:"地域", type:"社寺"};
function nextSort(k){
  const avail=SORTS.filter(s=>{
    if(s==="area") return k.master && k.master.some(m=>m.area);
    if(s==="type") return k.id==="shrine";
    return true;
  });
  const i=avail.indexOf(sortBy);
  return avail[(i+1)%avail.length] || "kaku";
}

// 「三重県 伊勢市」→「近畿」
const REGION_ORDER=["北海道","東北","関東","中部","近畿","中国","四国","九州","沖縄","そのほか"];
function areaToRegion(area){
  if(!area) return "そのほか";
  const head=String(area).split(/[\s　]/)[0];
  const p=PREFS.find(x=> head.indexOf(x.name)===0);
  return p? p.group : "そのほか";
}
function setView(v){ view=v; try{ localStorage.setItem("keikencho.view",v); }catch(e){} render(true); }
const LS="keikencho.records.v1";
const YUKARI_ASK={
  shrine:"この社寺について、祀られているもの（祭神・本尊）／由緒と歴史／見どころ を、それぞれ1行で。全部で4行以内。前置きと結びは書かない。確かでないことは書かない。",
  station:"この駅について、どの路線が通るか／いつ開業したか／駅のまわりの見どころ を、それぞれ1行で。全部で4行以内。前置きと結びは書かない。確かでないことは書かない。",
  airport:"この空港について、どこにあるか／主な行き先／空港のまわりの見どころ を、それぞれ1行で。全部で4行以内。前置きと結びは書かない。確かでないことは書かない。",
  port:"この港について、どこにあるか／主な航路／港のまわりの見どころ を、それぞれ1行で。全部で4行以内。前置きと結びは書かない。確かでないことは書かない。",
  line:"この路線について、どこからどこまで／いつ開業したか／車窓の見どころ を、それぞれ1行で。全部で4行以内。前置きと結びは書かない。確かでないことは書かない。",
  expressway:"この高速道路について、どこからどこまで／いつ開通したか／車窓とSAの見どころ を、それぞれ1行で。全部で4行以内。前置きと結びは書かない。確かでないことは書かない。",
  michinoeki:"この道の駅について、どこにあるか／名物／まわりの見どころ を、それぞれ1行で。全部で4行以内。前置きと結びは書かない。確かでないことは書かない。",
  pref:"この都道府県について、見どころを3つ、1行ずつ。全部で4行以内。前置きと結びは書かない。",
  city:"この市町村について、どこにあるか／名物／見どころ を、それぞれ1行で。全部で4行以内。前置きと結びは書かない。確かでないことは書かない。"
};

function lsRead(){ try{ return JSON.parse(localStorage.getItem(LS)||"[]"); }catch(e){ return []; } }
function lsWrite(rows){ try{ localStorage.setItem(LS,JSON.stringify(rows)); }catch(e){} }

async function boot(){
  try{ db = await window.claude?.use?.("db") ?? null; }catch(e){ db=null; }
  try{ assets = await window.claude?.use?.("assets") ?? null; }catch(e){ assets=null; }
  try{ sample = await window.claude?.use?.("sample") ?? null; }catch(e){ sample=null; }
  if(db){
    try{
      const snap = await db.collection("records").orderBy("date","desc").limit(1000).get();
      records = snap.map(d=>({...d.data, _id:d.id}));
      setStatus("この帳面は claude.ai に保存されます。どの端末からでも同じものが開きます。");
    }catch(e){
      db=null; records=lsRead();
      setStatus("保存先につながらないので、この端末の中に溜めています。");
    }
  }else{
    records=lsRead();
    setStatus("この端末の中に溜めています（ブラウザのデータを消すと消えます）。");
  }
  ready=true; render();
}
function setStatus(t){ document.getElementById("status").textContent=t; }

/* ---------- 手応え ---------- */
let sealT=null;
function sealPop(el){
  const pop=document.getElementById("sealPop"); if(!pop) return;
  // 押したものが画面のどこに在るかを測って、そこへ落とす
  let cx=window.innerWidth/2, cy=window.innerHeight/2, sz=120;
  if(el){
    const t=el.querySelector(".stamp-svg") || el.querySelector(".mark") || el;
    const r=t.getBoundingClientRect();
    if(r.width){ cx=r.left+r.width/2; cy=r.top+r.height/2; sz=Math.max(r.width,r.height)*1.06; }
  }
  pop.style.left=cx+"px"; pop.style.top=cy+"px";
  pop.style.setProperty("--sz", Math.round(sz)+"px");

  // 画面の外から集まってくる粒
  [...pop.querySelectorAll(".sp,.rush")].forEach(n=>n.remove());
  const far=Math.max(window.innerWidth, window.innerHeight)*0.9;
  for(let i=0;i<12;i++){
    const a=(Math.PI*2/12)*i + 0.26;
    const d=far*(0.72+Math.random()*0.5);
    const s=document.createElement("span"); s.className="rush";
    s.style.setProperty("--fx", Math.round(Math.cos(a)*d)+"px");
    s.style.setProperty("--fy", Math.round(Math.sin(a)*d)+"px");
    s.style.animationDelay=(i*9)+"ms";
    pop.appendChild(s);
  }
  // 着弾の飛沫
  for(let i=0;i<8;i++){
    const a=(Math.PI*2/8)*i + 0.3;
    const d=sz*(0.7+Math.random()*0.3);
    const s=document.createElement("span"); s.className="sp";
    s.style.setProperty("--dx", Math.round(Math.cos(a)*d)+"px");
    s.style.setProperty("--dy", Math.round(Math.sin(a)*d)+"px");
    pop.appendChild(s);
  }
  // 題字がドスンで揺れる
  const h1b=document.querySelector("h1 button");
  if(h1b){
    h1b.classList.remove("jolt"); void h1b.offsetWidth;
    setTimeout(()=>h1b.classList.add("jolt"), 210);
    setTimeout(()=>h1b.classList.remove("jolt"), 900);
  }

  pop.hidden=false; pop.classList.remove("on"); void pop.offsetWidth; pop.classList.add("on");
  clearTimeout(sealT);
  sealT=setTimeout(()=>{ pop.classList.remove("on"); pop.hidden=true; }, 1250);
}
let celT=null;
function celebrate(title, sub){
  const el=document.getElementById("celebrate"); if(!el) return;
  document.getElementById("celTitle").textContent=title;
  document.getElementById("celSub").textContent=sub||"";
  el.hidden=false; el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
  clearTimeout(celT);
  celT=setTimeout(()=>{ el.classList.remove("on"); el.hidden=true; }, 2700);
}

// 節目に乗ったか（1・5・10・25・50・100・分母ぜんぶ）
const MARKS=[1,5,10,25,50,100,200];
function checkMilestone(kindId){
  if(COUNTLESS[kindId]) return;
  const k=kind(kindId); if(!k) return;
  const names=new Set(records.filter(r=>r.kind===kindId && r.name).map(r=>r.name));
  const n=k.master ? k.master.filter(m=>names.has(m.name)).length : names.size;
  if(k.master && n===k.master.length && n>0){
    celebrate(k.label+" ぜんぶ", n+" "+k.unit+" 集まりました"); return;
  }
  if(MARKS.indexOf(n)>=0) celebrate(k.label+" "+n+" "+k.unit, "集まりました");
  if(kindId==="pref"){
    const p=keikenchi();
    [50,100,150,200,235].forEach(t=>{ if(p===t) celebrate("経県値 "+t, "満点は 235"); });
  }
}

let toastT=null;
function toast(msg){
  const el=document.getElementById("toast"); if(!el) return;
  el.textContent=msg; el.hidden=false;
  requestAnimationFrame(()=>el.classList.add("on"));
  clearTimeout(toastT);
  toastT=setTimeout(()=>{
    el.classList.remove("on");
    setTimeout(()=>{ el.hidden=true; }, 260);
  }, 1900);
}

async function save(rec){
  const id = rec._id || (rec.kind+"__"+Date.now().toString(36)+Math.random().toString(36).slice(2,6));
  rec._id=id;
  const body={...rec}; delete body._id;
  if(db){
    try{ await db.doc("records/"+id).set(body); }
    catch(e){ alert("保存できませんでした。もう一度押してください。"); return false; }
  }
  justStamped = rec.kind+"\u0000"+rec.name;
  const i=records.findIndex(r=>r._id===id);
  if(i>=0) records[i]=rec; else records.unshift(rec);
  if(!db) lsWrite(records);
  render(); return true;
}
async function remove(rec){
  if(db){ try{ await db.doc("records/"+rec._id).delete(); }catch(e){} }
  records=records.filter(r=>r._id!==rec._id);
  if(!db) lsWrite(records);
  render();
}


/* ---------- スタンプを組む ----------
   1個ずつ絵を描く代わりに、名前をデカデカと入れて、まわりを同じ意匠で囲む。
   形は種類ごとに変える（丸・角印・硬券・荷札・盾）。
   ---------------------------------------------------------- */
// 何度も乗る／通るものは、アプリ上は「乗ったか乗っていないか」だけ出す。
// 日づけ・座席・切符は記録には残る（くわしく から入れる）
const PLAIN = {line:true, expressway:true};
// 数えないもの ── 本人＝「神社を数えるっていうのもなんか変な話だから」
// 行ったかどうかだけ。全部行くことを目標にしない
const COUNTLESS = {shrine:true};
const SHAPE = {
  shrine:"circle", spot:"circle", port:"circle-dot",
  pref:"square", city:"square",
  line:"ticket", station:"ticket",
  flight:"tag", airport:"tag",
  expressway:"shield", michinoeki:"shield", sapa:"shield"
};
// 経県値の5段階（色は飾り。段階の言葉も必ず出す＝色だけに頼らない）
const LV_COLOR = {5:"#b5362a", 4:"#c47a1c", 3:"#3f7f4c", 2:"#2d6f99", 1:"#7d8288"};

function stampSVG(name, opts){
  const o=opts||{};
  const shape=o.shape||"circle";
  const top=(o.top||"").slice(0,16);
  const bot=(o.bot||"").slice(0,16);
  const done=!!o.done;
  const col = o.color || (done ? "var(--shu)" : "var(--sumi-3)");
  const op  = done ? "1" : ".42";
  const n=name.replace(/[（(].*$/,"");
  const len=[...n].length;
  const wide = (shape==="ticket");
  const uid="s"+Math.random().toString(36).slice(2,8);

  // 横長（硬券）とそれ以外で、字の入る幅が違う
  const fs0 = (len<=2?30 : len<=3?24 : len<=4?19 : len<=5?15.5 : len<=6?13 : len<=7?11.2 : len<=10?15 : 12.5);
  // 横長（硬券）は幅いっぱいまで。ただし枠からはみ出さないところで止める
  const fs = wide ? Math.min(fs0*1.45, 84/Math.max(1,len)) : fs0;
  const lines = (len>=8 && !wide) ? wrap2(n) : (len>=11 ? wrap2(n) : [n]);
  const cy = wide ? 52 : 50;
  const txt = lines.length===2
    ? `<text x="50" y="${cy-2}" font-size="${fs}" fill="${col}">${esc(lines[0])}</text>
       <text x="50" y="${cy-2+fs*1.18}" font-size="${fs}" fill="${col}">${esc(lines[1])}</text>`
    : `<text x="50" y="${cy+fs*0.34}" font-size="${fs}" fill="${col}">${esc(n)}</text>`;

  let frame="", arcs="";
  if(shape==="circle" || shape==="circle-dot"){
    frame = `<circle cx="50" cy="50" r="47" fill="none" stroke="${col}" stroke-width="2.6"/>
             <circle cx="50" cy="50" r="42.5" fill="none" stroke="${col}" stroke-width="0.9"/>`;
    if(shape==="circle-dot"){
      frame += `<circle cx="50" cy="50" r="45" fill="none" stroke="${col}" stroke-width="2.4"
                 stroke-dasharray="1.4 5" stroke-linecap="round"/>`;
    }
    arcs = `<defs>
      <path id="${uid}t" d="M 50,50 m -34,0 a 34,34 0 0,1 68,0" fill="none"/>
      <path id="${uid}b" d="M 50,50 m -34,0 a 34,34 0 0,0 68,0" fill="none"/>
    </defs>`;
  }else if(shape==="square"){
    frame = `<rect x="4" y="4" width="92" height="92" rx="3" fill="none" stroke="${col}" stroke-width="3"/>
             <rect x="9.5" y="9.5" width="81" height="81" rx="2" fill="none" stroke="${col}" stroke-width="0.9"/>`;
  }else if(shape==="ticket"){
    frame = `<rect x="2" y="19" width="96" height="62" rx="2" fill="none" stroke="${col}" stroke-width="2.6"/>
             <rect x="6" y="23" width="88" height="54" rx="1.5" fill="none" stroke="${col}" stroke-width="0.8"/>
             <circle cx="2" cy="50" r="4.6" fill="var(--paper)" stroke="${col}" stroke-width="1.6"/>
             <circle cx="98" cy="50" r="4.6" fill="var(--paper)" stroke="${col}" stroke-width="1.6"/>`;
  }else if(shape==="tag"){
    frame = `<path d="M 16,8 H 92 a 4,4 0 0 1 4,4 V 88 a 4,4 0 0 1 -4,4 H 16 a 4,4 0 0 1 -3.6,-2.3 L 3,50 12.4,10.3 A 4,4 0 0 1 16,8 Z"
                 fill="none" stroke="${col}" stroke-width="2.6"/>
             <circle cx="17" cy="50" r="3.4" fill="none" stroke="${col}" stroke-width="1.6"/>`;
  }else if(shape==="shield"){
    frame = `<path d="M 50,4 L 93,17 V 52 C 93,76 73,89 50,96 27,89 7,76 7,52 V 17 Z"
                 fill="none" stroke="${col}" stroke-width="2.8"/>
             <path d="M 50,10.5 L 87,21.6 V 52 C 87,72.5 70,84 50,90.2 30,84 13,72.5 13,52 V 21.6 Z"
                 fill="none" stroke="${col}" stroke-width="0.8"/>`;
  }

  // 上下の小さい字（丸は弧に沿って、ほかは直線で）
  let tb="";
  if(shape==="circle"||shape==="circle-dot"){
    tb = `${top?`<text font-size="6.4" fill="${col}" letter-spacing="0.6"><textPath href="#${uid}t" startOffset="50%">${esc(top)}</textPath></text>`:""}
          ${bot?`<text font-size="6" fill="${col}" letter-spacing="0.5"><textPath href="#${uid}b" startOffset="50%">${esc(bot)}</textPath></text>`:""}`;
  }else{
    const ty = shape==="ticket" ? 31 : (shape==="shield" ? 29 : 24);
    const by = shape==="ticket" ? 72 : (shape==="shield" ? 80 : 81);
    tb = `${top?`<text x="50" y="${ty}" font-size="6.4" fill="${col}" letter-spacing="0.8">${esc(top)}</text>`:""}
          ${bot?`<text x="50" y="${by}" font-size="6" fill="${col}" letter-spacing="0.6">${esc(bot)}</text>`:""}`;
  }

  return `
<svg viewBox="0 0 100 100" class="stamp-svg" style="opacity:${op}" aria-hidden="true">
  ${arcs}${frame}
  <g text-anchor="middle" font-family="'Shippori Mincho','Hiragino Mincho ProN',serif" font-weight="600">
    ${txt}${tb}
  </g>
</svg>`;
}
function wrap2(s){
  const a=[...s]; const h=Math.ceil(a.length/2);
  return [a.slice(0,h).join(""), a.slice(h).join("")];
}
function esc(s){
  return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}


/* ---------- 日本地図（タイル） ----------
   県を日本の形に並べたもの。タップで色がつく。
   ------------------------------------------------- */
const JP_TILE = {
 "北海道":[11,0],"青森":[10,2],"秋田":[10,3],"岩手":[11,3],"山形":[10,4],"宮城":[11,4],
 "新潟":[10,5],"福島":[11,5],"群馬":[10,6],"栃木":[11,6],"茨城":[12,6],
 "富山":[9,6],"石川":[8,6],"福井":[8,7],"長野":[9,7],"京都":[7,7],
 "埼玉":[11,7],"千葉":[12,7],"鳥取":[5,7],"島根":[4,7],
 "岐阜":[9,8],"山梨":[10,8],"東京":[11,8],"滋賀":[8,8],"兵庫":[6,8],
 "岡山":[5,8],"広島":[4,8],"山口":[3,8],"福岡":[2,8],"佐賀":[1,8],"長崎":[0,8],
 "愛知":[9,9],"静岡":[10,9],"神奈川":[11,9],"三重":[8,9],"大阪":[7,9],
 "香川":[5,9],"愛媛":[4,9],"大分":[2,9],"熊本":[1,9],
 "奈良":[8,10],"和歌山":[7,10],"徳島":[5,10],"高知":[4,10],"宮崎":[2,10],"鹿児島":[1,10],
 "沖縄":[0,12]
};
const JP_COLS=13, JP_ROWS=13;

function drawMap(mine){
  const wrap=document.createElement("div"); wrap.className="jpmap-wrap";
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 "+JP_COLS+" "+JP_ROWS);
  svg.setAttribute("class","jpmap");
  const lvOf = name => {
    const rs=mine.filter(r=>r.name===name);
    return rs.length ? Math.max(...rs.map(r=>Number(r.level)||1)) : 0;
  };
  PREFS.forEach(p=>{
    const t=JP_TILE[p.name]; if(!t) return;
    const lv=lvOf(p.name);
    const g=document.createElementNS("http://www.w3.org/2000/svg","g");
    g.setAttribute("class","jp-cell"+(lv?" on":""));
    g.setAttribute("transform","translate("+t[0]+","+t[1]+")");
    const r=document.createElementNS("http://www.w3.org/2000/svg","rect");
    r.setAttribute("x","0.06"); r.setAttribute("y","0.06");
    r.setAttribute("width","0.88"); r.setAttribute("height","0.88");
    r.setAttribute("rx","0.1");
    r.setAttribute("fill", lv ? LV_COLOR[lv] : "transparent");
    r.setAttribute("stroke", lv ? LV_COLOR[lv] : "var(--keisen)");
    r.setAttribute("stroke-width","0.045");
    g.appendChild(r);
    const tx=document.createElementNS("http://www.w3.org/2000/svg","text");
    tx.setAttribute("x","0.5"); tx.setAttribute("y","0.66");
    tx.setAttribute("text-anchor","middle");
    tx.setAttribute("font-size","0.46");
    tx.setAttribute("fill", lv ? "#fff" : "var(--sumi-3)");
    tx.setAttribute("font-family","'Shippori Mincho','Hiragino Mincho ProN',serif");
    tx.textContent=[...p.name].slice(0,2).join("");
    g.appendChild(tx);
    g.addEventListener("click", ()=>{
      const rs=mine.filter(x=>x.name===p.name);
      openQuick(g, {name:p.name, master:p, rs});
    });
    svg.appendChild(g);
  });
  wrap.appendChild(svg);

  // 色の見かた
  const leg=document.createElement("div"); leg.className="jp-legend";
  LEVELS.forEach(l=>{
    const s=document.createElement("span");
    const i=document.createElement("i"); i.style.background=LV_COLOR[l.v];
    s.appendChild(i); s.appendChild(document.createTextNode(l.label));
    leg.appendChild(s);
  });
  wrap.appendChild(leg);
  return wrap;
}

/* ---------- 画面 ---------- */
function kind(id){ return ALL_KINDS.find(k=>k.id===id); }
function today(){ const d=new Date(); return d.toISOString().slice(0,10); }
function hav(a,b,c,d){
  const R=6371,p=Math.PI/180;
  const x=Math.sin((c-a)*p/2)**2+Math.cos(a*p)*Math.cos(c*p)*Math.sin((d-b)*p/2)**2;
  return 2*R*Math.asin(Math.sqrt(x));
}

function buildNav(){
  const nav=document.getElementById("nav");
  [...nav.querySelectorAll("button")].forEach(b=>b.remove());
  KINDS.forEach(k=>{
    const n=records.filter(r=>r.kind===k.id).length;
    const b=document.createElement("button");
    b.setAttribute("role","tab");
    b.setAttribute("aria-selected", k.id===cur ? "true":"false");
    b.appendChild(document.createTextNode(k.label));
    if(!COUNTLESS[k.id] && n){
      const s=document.createElement("span"); s.className="n num"; s.textContent=String(n);
      b.appendChild(s);
    }
    b.onclick=()=>{ cur=k.id; render(true); window.scrollTo({top:0}); };
    nav.appendChild(b);
  });
  moveInd();
}

function moveInd(){
  const nav=document.getElementById("nav");
  const ind=document.getElementById("navInd");
  const on=nav && nav.querySelector('button[aria-selected="true"]');
  if(!ind||!on) return;
  ind.style.width = on.offsetWidth+"px";
  ind.style.transform = "translateX("+on.offsetLeft+"px)";
  const l=on.offsetLeft, r=l+on.offsetWidth;
  if(l < nav.scrollLeft+8 || r > nav.scrollLeft+nav.clientWidth-8){
    nav.scrollTo({left: Math.max(0, l-16), behavior:"smooth"});
  }
}
window.addEventListener("resize", moveInd);

function keikenchi(){
  let sum=0;
  PREFS.forEach(p=>{
    const rs=records.filter(r=>r.kind==="pref" && r.name===p.name);
    if(rs.length) sum += Math.max(...rs.map(r=>Number(r.level)||1));
  });
  return sum;
}

function countUp(el, to){
  const from=parseInt(String(el.textContent).replace(/[^0-9]/g,""))||0;
  if(from===to || Math.abs(to-from)>400 ||
     window.matchMedia("(prefers-reduced-motion: reduce)").matches){
    el.textContent=to.toLocaleString(); return;
  }
  const t0=performance.now(), dur=420;
  (function step(t){
    const p=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-p,3);
    el.textContent=Math.round(from+(to-from)*e).toLocaleString();
    if(p<1) requestAnimationFrame(step);
  })(t0);
}

function render(swap){
  const k=kind(cur);
  document.getElementById("kindLabel").textContent=k.label;
  const hasPref = KINDS.some(x=>x.id==="pref");
  const hs=document.querySelector(".head-score");
  if(hs) hs.style.display = hasPref ? "" : "none";
  countUp(document.getElementById("score"), keikenchi());
  const t=document.querySelector("h1 button");
  if(t && t.textContent!==APP_TITLE) t.textContent=APP_TITLE;
  buildNav();

  const mine=records.filter(r=>r.kind===cur);
  const doneNames=new Set(mine.map(r=>r.name));
  const all = k.master ? k.master.length : doneNames.size;
  const done = k.master ? k.master.filter(m=>doneNames.has(m.name)).length : doneNames.size;
  const cntBox=document.querySelector(".progress .cnt");
  if(COUNTLESS[cur]){ if(cntBox) cntBox.style.visibility="hidden"; }
  else{
    if(cntBox) cntBox.style.visibility="visible";
    countUp(document.getElementById("cntDone"), done);
    document.getElementById("cntUnit").textContent=k.unit;
  }
  { const p0=document.querySelector(".progress"); if(p0) p0.style.display = k.isSpot ? "none" : "flex"; }

  // 乗った距離（路線に km があるとき）
  if(k.master && k.master.some(m=>m.km)){
    const got=k.master.filter(m=>doneNames.has(m.name)).reduce((a,m)=>a+(m.km||0),0);
    const all2=k.master.reduce((a,m)=>a+(m.km||0),0);
    document.getElementById("cntDone").textContent=Math.round(got).toLocaleString();
    document.getElementById("cntUnit").textContent="km";
  }

  // 見せ方の切り替え
  (function(){
    const p=document.querySelector(".progress");
    let t=document.getElementById("viewTog");
    if(!t){
      t=document.createElement("button"); t.id="viewTog"; t.className="view-tog";
      t.onclick=()=>{
        const avail = (cur==="pref") ? ["stamp","map","list"] : ["stamp","list"];
        const i=avail.indexOf(view);
        setView(avail[(i+1)%avail.length] || "stamp");
      };
      p.appendChild(t);
    }
    t.style.display = k.master ? "" : "none";

    // 並べ方（格で／地域で）── 分母が場所を持っているときだけ
    let s=document.getElementById("sortTog");
    if(!s){
      s=document.createElement("button"); s.id="sortTog"; s.className="view-tog sort-tog";
      s.onclick=()=>setSort(nextSort(kind(cur)));
      p.appendChild(s);
    }
    const canArea = k.master && (k.master.some(m=>m.area) || k.id==="shrine");
    s.style.display = canArea ? "" : "none";
    const cur2 = (sortBy==="type" && k.id!=="shrine") ? "kaku" : sortBy;
    s.textContent = SORT_LABEL[cur2]||"格";
    s.setAttribute("aria-label", "並べ方を変える（いまは"+(SORT_LABEL[cur2]||"格")+"）");
    t.setAttribute("aria-label", view==="stamp"?"一覧で見る":"スタンプ帳で見る");
    const ICONS={
      stamp:'<svg class="ico" viewBox="0 0 24 24"><path d="M5 20h14M7 16h10l-.7-3.4a2 2 0 0 0-2-1.6H10a2 2 0 0 0-2 1.6Z"/><path d="M12 11V8a2 2 0 1 1 2-2"/></svg>',
      map:  '<svg class="ico" viewBox="0 0 24 24"><path d="M9 4 3 6.4v13L9 17l6 2.6 6-2.4v-13L15 6.4Z"/><path d="M9 4v13M15 6.4v13"/></svg>',
      list: '<svg class="ico" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
    };
    const nextV = (cur==="pref")
      ? ({stamp:"map", map:"list", list:"stamp"})[view]
      : (view==="stamp"?"list":"stamp");
    t.innerHTML = ICONS[nextV] || ICONS.list;
  })();

  const note=document.getElementById("note");
  if(k.note){ note.hidden=false; note.textContent=k.note; } else { note.hidden=true; }

  const main=document.getElementById("list"); main.textContent="";
  if(swap){ main.classList.remove("swap"); void main.offsetWidth; main.classList.add("swap"); }
  setTimeout(()=>{
    if(!swap) return;
    [...main.querySelectorAll("li")].slice(0,14).forEach((li,i)=>{
      li.style.animationDelay=(i*22)+"ms";
    });
  },0);

  // 地図は都道府県のときだけ。ほかでは スタンプ帳 として見せる
  const vw = (view==="map" && cur!=="pref") ? "stamp" : view;

  // 日本地図
  if(cur==="pref" && vw==="map"){
    main.appendChild(drawMap(mine));
    return;
  }

  if(k.isSpot){
    const sec=document.createElement("div"); sec.className="group";
    const h=document.createElement("h2");
    const un=mine.filter(r=>!r.name).length;
    h.appendChild(document.createTextNode("打ったピン"));
    if(un){ const gn=document.createElement("span"); gn.className="gn num";
            gn.textContent="名前なし "+un; h.appendChild(gn); }
    sec.appendChild(h);
    const ul=document.createElement("ul");
    if(!mine.length){
      const li=document.createElement("li"); const p=document.createElement("p");
      p.className="empty";
      p.textContent="まだ、ひとつも。\n下の「スポット」を1おしすると、いまいる場所が残ります。";
      li.appendChild(p); ul.appendChild(li);
    }
    mine.slice().sort((a,b)=>String(b.savedAt||b.date).localeCompare(String(a.savedAt||a.date)))
        .forEach(r=>ul.appendChild(spotRow(r)));
    sec.appendChild(ul); main.appendChild(sec);
    return;
  }

  if(k.master){
    // 路線は 会社でまとめず、北から南の順にそのまま並べる
    if(cur==="line"){
      const sec=document.createElement("div"); sec.className="group";
      const h=document.createElement("h2"); h.appendChild(document.createTextNode("北から南へ"));
      sec.appendChild(h);
      if(vw==="stamp"){
        const grid=document.createElement("div"); grid.className="stamps";
        k.master.forEach(m=>grid.appendChild(stampFor(m.name, mine.filter(r=>r.name===m.name), m, m.group)));
        sec.appendChild(grid);
      }else{
        const ul=document.createElement("ul");
        k.master.forEach(m=>ul.appendChild(rowFor(m.name, mine.filter(r=>r.name===m.name), m)));
        sec.appendChild(ul);
      }
      main.appendChild(sec);
      return;
    }

    const byArea = (sortBy==="area") && k.master.some(m=>m.area);
    const byType = (sortBy==="type") && k.id==="shrine";
    const keyOf = m => byType ? (m.group==="寺" ? "寺" : "神社")
                     : byArea ? areaToRegion(m.area) : m.group;
    let groups=[...new Set(k.master.map(keyOf))];
    if(byArea) groups.sort((a,b)=>REGION_ORDER.indexOf(a)-REGION_ORDER.indexOf(b));
    if(byType) groups.sort((a,b)=> a==="神社"? -1 : 1);
    groups.forEach(g=>{
      const items=k.master.filter(m=>keyOf(m)===g);
      if(byArea||byType) items.sort((a,b)=>String(a.area||"").localeCompare(String(b.area||""),"ja"));
      const sec=document.createElement("div"); sec.className="group";
      const h=document.createElement("h2");
      const gd=items.filter(m=>doneNames.has(m.name)).length;
      h.appendChild(document.createTextNode(g));
      if(gd && !COUNTLESS[cur]){
        const gn=document.createElement("span"); gn.className="gn num";
        gn.textContent=String(gd); h.appendChild(gn);
      }
      sec.appendChild(h);
      if(vw==="stamp"){
        const grid=document.createElement("div"); grid.className="stamps";
        items.forEach(m=>{
          const rs=mine.filter(r=>r.name===m.name);
          grid.appendChild(stampFor(m.name, rs, m, g));
        });
        sec.appendChild(grid);
      }else{
        const ul=document.createElement("ul");
        items.forEach(m=>{
          const rs=mine.filter(r=>r.name===m.name);
          ul.appendChild(rowFor(m.name, rs, m));
        });
        sec.appendChild(ul);
      }
      main.appendChild(sec);
    });
  }else{
    const sec=document.createElement("div"); sec.className="group";
    const h=document.createElement("h2"); h.textContent="押したもの"; sec.appendChild(h);
    const ul=document.createElement("ul");
    const names=[...doneNames];
    if(!names.length){
      const li=document.createElement("li"); const p=document.createElement("p");
      p.className="empty"; p.textContent="まだ1つもありません。下の「いまここで押す」か「手で足す」から。";
      li.appendChild(p); ul.appendChild(li);
    }
    names.forEach(nm=>ul.appendChild(rowFor(nm, mine.filter(r=>r.name===nm), null)));
    sec.appendChild(ul); main.appendChild(sec);
  }
}

function spotRow(r){
  const li=document.createElement("li");
  const b=document.createElement("button"); b.className="row"+(r.name?"":" pend");
  const mk=document.createElement("span"); mk.className="mark"+(r.name?" done":"");
  b.appendChild(mk);
  const body=document.createElement("span"); body.className="body";
  const nm=document.createElement("span"); nm.className="name";
  nm.textContent = r.name || "（名前なし）";
  body.appendChild(nm);
  const meta=document.createElement("span"); meta.className="meta";
  const bits=[];
  if(r.lat!=null){
    bits.push("たぶん "+nearestPref(r.lat,r.lng).name);
    const near=ALL_PLACES.map(m=>({m,d:hav(r.lat,r.lng,m.lat,m.lng)})).sort((a,b)=>a.d-b.d)[0];
    if(near && near.d<3) bits.push("近く＝"+near.m.name+"（"+(near.d<1?Math.round(near.d*1000)+"m":near.d.toFixed(1)+"km")+"）");
  }
  if(r.extra && r.extra.memo) bits.push(r.extra.memo);
  meta.textContent=bits.join("　");
  if(meta.textContent) body.appendChild(meta);
  b.appendChild(body);
  const right=document.createElement("span"); right.className="right";
  const d=document.createElement("b"); d.className="num";
  d.textContent=(r.date||"").replace(/-/g,".");
  right.appendChild(d);
  const t=document.createElement("span");
  t.textContent=(r.savedAt||"").slice(11,16)||"GPS";
  right.appendChild(t);
  b.appendChild(right);
  b.onclick=()=>openSheet({name:r.name||"", master:null, existing:r});
  li.appendChild(b); return li;
}

function stampFor(name, rs, master, group){
  const k=kind(cur);
  const done=rs.length>0;
  const fresh = done && justStamped === (cur+"\u0000"+name);
  const b=document.createElement("button");
  b.className="stamp"+(done?" done":"")+(fresh?" just":"");
  const lvl = (cur==="pref"||cur==="city") && done
    ? Math.max(...rs.map(r=>Number(r.level)||1)) : null;
  b.innerHTML = stampSVG(name, {
    shape: SHAPE[cur] || "circle",
    color: lvl ? LV_COLOR[lvl] : null,
    top: master && master.code ? master.code
         : ((sortBy==="area"||sortBy==="type") && master && master.area
             ? String(master.area).split(/[\s　]/)[0] : (group||"")),
    bot: (done && !PLAIN[cur]) ? (rs.map(r=>r.date).sort().reverse()[0]||"").replace(/-/g,".") : "",
    done
  });
  const cap=document.createElement("span"); cap.className="stamp-cap";
  if(master && master.area){
    const ken=document.createElement("span"); ken.className="cap-ken";
    ken.textContent=String(master.area).split(/[\s　]/)[0];
    cap.appendChild(ken);
  }
  cap.appendChild(document.createTextNode(name));
  if(lvl){
    const lv=document.createElement("span"); lv.className="cap-lv";
    lv.textContent=(LEVELS.find(x=>x.v===lvl)||{}).label||"";
    lv.style.color=LV_COLOR[lvl];
    cap.appendChild(lv);
  }
  b.appendChild(cap);
  if(rs.length>1 && !PLAIN[cur]){
    const t=document.createElement("span"); t.className="stamp-times num";
    t.textContent=rs.length; b.appendChild(t);
  }
  const np=rs.reduce((a,r)=>a+photosOf(r).length,0);
  if(np){
    const pc=document.createElement("span"); pc.className="stamp-photos num";
    pc.textContent=np; b.appendChild(pc);
  }
  b.onclick=()=> openQuick(b, {name, master, rs});
  return b;
}

function rowFor(name, rs, master){
  const k=kind(cur);
  const li=document.createElement("li");
  const fresh = rs.length && justStamped === (cur+"\u0000"+name);
  const b=document.createElement("button"); b.className="row"+(rs.length?"":" pend")+(fresh?" just":"");
  const mk=document.createElement("span"); mk.className="mark"+(rs.length?" done":"");
  if(cur==="pref"){
    const ji=document.createElement("span"); ji.className="ji";
    ji.textContent=name.charAt(0); mk.appendChild(ji);
  }
  b.appendChild(mk);
  const body=document.createElement("span"); body.className="body";
  if(master && master.code){
    const cd=document.createElement("span"); cd.className="code num";
    cd.textContent=master.code; b.appendChild(cd);
  }
  const nm=document.createElement("span"); nm.className="name"; nm.textContent=name;
  if(rs.length>1 && !PLAIN[cur]){ const t=document.createElement("span"); t.className="times num"; t.textContent=rs.length+"回"; nm.appendChild(t); }
  if(k.graded && rs.length){
    const top=Math.max(...rs.map(r=>Number(r.level)||1));
    const lv=document.createElement("span"); lv.className="lv";
    lv.textContent=(LEVELS.find(l=>l.v===top)||{}).label||"";
    nm.appendChild(lv);
  }
  body.appendChild(nm);
  const meta=document.createElement("span"); meta.className="meta";
  if(master && master.area) meta.textContent=master.area;
  else if(master && master.memo){
    meta.textContent = master.memo + (master.km? "　"+master.km.toFixed(1)+" km" : "");
  }
  else if(rs.length && rs[0].extra){
    const bits=Object.values(rs[0].extra).filter(Boolean).slice(0,3);
    meta.textContent=bits.join("　");
  }
  if(meta.textContent) body.appendChild(meta);
  b.appendChild(body);
  const right=document.createElement("span"); right.className="right";
  if(rs.length && !PLAIN[cur]){
    const d=document.createElement("b"); d.className="num";
    d.textContent=(rs.map(r=>r.date).sort().reverse()[0]||"").replace(/-/g,".");
    right.appendChild(d);

  }
  b.appendChild(right);
  b.onclick=()=> openQuick(b, {name, master, rs});
  li.appendChild(b); return li;
}


/* ---------- その場で決める（決定ボタンを押さない） ----------
   タップ → 小さく出る → 選ぶと即きまる → 外を押すと閉じる
   同じものをもう一度押すと 取り消し
   ---------------------------------------------------------- */
let quickEl=null;
function closeQuick(){
  if(!quickEl) return;
  quickEl.classList.remove("on");
  const el=quickEl; quickEl=null;
  setTimeout(()=>{ if(el && el.parentNode) el.remove(); }, 180);
  document.removeEventListener("pointerdown", quickOutside, true);
}
function quickOutside(e){
  if(quickEl && !quickEl.contains(e.target)) closeQuick();
}
function openQuick(anchor, opt){
  closeQuick();
  const k=kind(cur);
  const rs=opt.rs||[];
  const done=rs.length>0;
  const graded=!!k.graded;
  const now = done ? Math.max(...rs.map(r=>Number(r.level)||1)) : 0;

  const p=document.createElement("div"); p.className="quick";
  const h=document.createElement("div"); h.className="quick-h";
  h.textContent=opt.name; p.appendChild(h);

  const list=document.createElement("div"); list.className="quick-list";

  const mk=(label, on, fn, tint)=>{
    const b=document.createElement("button"); b.className="quick-b"+(on?" on":"");
    const dot=document.createElement("i"); dot.className="qdot";
    if(tint){
      dot.style.borderColor=tint;
      if(on){ dot.style.background=tint; b.style.color=tint; }
      else { dot.style.background="transparent"; b.style.color=tint; b.style.opacity=".82"; }
    }
    b.appendChild(dot);
    b.appendChild(document.createTextNode(label));
    b.onclick=async ()=>{ closeQuick(); await fn(); };
    list.appendChild(b);
  };

  if(graded){
    LEVELS.forEach(l=>{
      mk(l.label, now===l.v, async ()=>{
        if(now===l.v){ await quickRemove(opt); }       // 同じものをもう一度＝取り消し
        else await quickSet(opt, l.v, anchor);
      }, LV_COLOR[l.v]);
    });
  }else{
    mk(done ? (W.yes||"記録ずみ") : (W.yet||"まだ"), done, async ()=>{
      if(done) await quickRemove(opt);
      else await quickSet(opt, null, anchor);
    });
  }

  p.appendChild(list);

  const more=document.createElement("button"); more.className="quick-more";
  more.textContent = done ? "くわしく見る・直す" : "日づけや写真も入れる";
  more.onclick=()=>{ closeQuick(); openSheet({name:opt.name, master:opt.master, existing: done? rs[0]: null, all:rs}); };
  p.appendChild(more);

  document.body.appendChild(p);
  // 画面のまんなかに統一 ── 毎回おなじ場所なので、トンタントンと続けて押せる
  quickEl=p;
  requestAnimationFrame(()=>p.classList.add("on"));
  setTimeout(()=>document.addEventListener("pointerdown", quickOutside, true), 0);
}
async function quickSet(opt, level, anchor){
  const rs=opt.rs||[];
  const old=rs[0];
  const rec={
    kind:cur, name:opt.name, date:(old&&old.date)||today(), level,
    proof:"hand", lat:(old&&old.lat)??null, lng:(old&&old.lng)??null,
    extra:(old&&old.extra)||{}, photos:(old&&photosOf(old))||[],
    photoId:(old&&old.photoId)||null, yukari:(old&&old.yukari)||null,
    _id:(old&&old._id)||null, savedAt:new Date().toISOString()
  };
  const isNew=!old;
  if(await save(rec)){
    if(isNew||level){
      requestAnimationFrame(()=>{
        const el=document.querySelector("main .just") || anchor;
        if(el) sealPop(el);
      });
      toast((level? (LEVELS.find(x=>x.v===level)||{}).label+"　" : W.done+"　")+rec.name);
      if(isNew) checkMilestone(cur);
    }
  }
}
async function quickRemove(opt){
  const rs=opt.rs||[];
  if(!rs.length) return;
  const newest=rs.slice().sort((a,b)=>String(b.savedAt||b.date).localeCompare(String(a.savedAt||a.date)))[0];
  await remove({_id:newest._id});
  toast("取り消しました　"+opt.name);
}

/* ---------- 入力のシート ---------- */
let gpsPos=null, sheetState=null;

function openSheet(opt){
  const k=kind(cur);
  const theKind=(opt.existing&&opt.existing.kind)||cur;
  const kk=kind(theKind)||k;
  sheetState={
    kind:theKind, name:opt.name||"", date:(opt.existing&&opt.existing.date)||today(),
    level:(opt.existing&&opt.existing.level)|| (kk.graded?3:null),
    proof:(opt.existing&&opt.existing.proof)|| (gpsPos?"gps":"hand"),
    lat:(opt.existing&&opt.existing.lat)??(gpsPos?gpsPos.lat:null),
    lng:(opt.existing&&opt.existing.lng)??(gpsPos?gpsPos.lng:null),
    extra:Object.assign({}, (opt.existing&&opt.existing.extra)||{}),
    photos: photosOf(opt.existing).slice(),
    kiri: "other",
    yukari:(opt.existing&&opt.existing.yukari)||null,
    _id:(opt.existing&&opt.existing._id)||null,
    _isNew: !opt.existing,
    _loading:false
  };
  document.getElementById("sheetTitle").textContent = opt.existing? "記録を直す" : (opt.name? opt.name : k.label+"を押す");
  drawSheet(opt);
  document.getElementById("sheetBg").hidden=false;
}
function S_yukariNeeded(){
  const S=sheetState;
  return !!(S && sample && S.name && !S.yukari && YUKARI_ASK[S.kind]);
}
async function fetchYukari(opt){
  const S=sheetState, name=S.name, k=S.kind;
  S._loading=true; drawSheet(opt);
  try{
    const r=await sample(
      YUKARI_ASK[k]+"\n\n場所の名前：「"+name+"」（日本）",
      {modelTier:"quick", cache:true}
    );
    if(sheetState===S && S.name===name){ S.yukari=(r.text||"").trim(); }
  }catch(e){
    if(sheetState===S) S.yukari=null;
  }finally{
    if(sheetState===S){ S._loading=false; drawSheet(opt); }
  }
}
function closeSheet(){ document.getElementById("sheetBg").hidden=true; sheetState=null; }

function drawSheet(opt){
  const S=sheetState, k=kind(S.kind), body=document.getElementById("sheetBody");
  body.textContent="";

  // これまで ── 何回 乗ったか・参ったか（切符つきで ざっと並ぶ）
  const all = (opt.all||[]).slice()
    .sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")));
  if(all.length){
    const fl=field("これまで　"+all.length+" 回");
    const log=document.createElement("div"); log.className="log";
    all.forEach(r=>{
      const row=document.createElement("button");
      row.className="log-row"+(r._id===S._id?" on":"");
      const d=document.createElement("span"); d.className="log-d num";
      d.textContent=(r.date||"").replace(/-/g,"."); row.appendChild(d);
      const mid=document.createElement("span"); mid.className="log-m";
      const e=r.extra||{};
      const bits=[(e.from&&e.to)?(e.from+"→"+e.to):"", e.train||"", e.car?e.car+"号車":"",
                  e.seat||"", e.flight||"", e.route||"", (e.in&&e.out)?(e.in+"→"+e.out):"",
                  r.level?((LEVELS.find(x=>x.v===r.level)||{}).label||""):""]
                 .filter(Boolean);
      mid.textContent=bits.join("　");
      row.appendChild(mid);
      const ph=photosOf(r);
      if(ph.length){
        const t=document.createElement("span"); t.className="log-th";
        ph.slice(0,3).forEach(p=>{
          const im=document.createElement("img"); im.alt="";
          if(String(p.id).indexOf("local:")===0){ photoURL(p.id).then(u=>{ if(u) im.src=u; }); }
          else im.src="/_blob/"+p.id;
          t.appendChild(im);
        });
        if(ph.length>3){ const n=document.createElement("i"); n.className="log-more num";
                         n.textContent="+"+(ph.length-3); t.appendChild(n); }
        row.appendChild(t);
      }
      row.onclick=()=>{ openSheet({name:opt.name, master:opt.master, existing:r, all:opt.all}); };
      log.appendChild(row);
    });
    fl.appendChild(log);
    const again=document.createElement("button"); again.className="del";
    again.textContent="もう1回ぶんを足す";
    again.onclick=()=>{ openSheet({name:opt.name, master:opt.master, existing:null, all:opt.all}); };
    fl.appendChild(again);
    body.appendChild(fl);
  }

  // 名前
  const fName=field("なまえ");
  const inName=document.createElement("input");
  inName.value=S.name; inName.placeholder=k.label+"のなまえ";
  inName.oninput=e=>S.name=e.target.value;
  if(k.master && !opt.name){
    const sel=document.createElement("select");
    const o0=document.createElement("option"); o0.value=""; o0.textContent="分母から選ぶ"; sel.appendChild(o0);
    k.master.forEach(m=>{ const o=document.createElement("option"); o.value=m.name; o.textContent=m.name; sel.appendChild(o); });
    sel.onchange=e=>{
      if(e.target.value){
        S.name=e.target.value; inName.value=e.target.value; S.yukari=null;
        drawSheet(opt);
      }
    };
    fName.appendChild(sel);
  }
  fName.appendChild(inName); body.appendChild(fName);

  // すり合わせ ── ピンを何に振り分けるか
  if(S.lat!=null){
    const near=ALL_PLACES.map(m=>({m,d:hav(S.lat,S.lng,m.lat,m.lng)}))
                         .sort((a,b)=>a.d-b.d).slice(0,5);
    const pr=nearestPref(S.lat,S.lng);
    const f=field(k.isSpot? "これはどれ？（すり合わせ）":"近いもの");
    const wrap=document.createElement("div"); wrap.className="near";
    near.forEach(({m,d})=>{
      const b=document.createElement("button");
      const nm=document.createElement("span");
      nm.textContent=m.name;
      const kl=document.createElement("small"); kl.className="kl";
      kl.textContent=m.kindLabel; nm.appendChild(kl);
      b.appendChild(nm);
      const km=document.createElement("span"); km.className="km num";
      km.textContent=(d<1? Math.round(d*1000)+" m" : d.toFixed(1)+" km"); b.appendChild(km);
      b.onclick=()=>{
        S.kind=m.kind; S.name=m.name; S.yukari=null;
        document.getElementById("sheetTitle").textContent=m.name;
        drawSheet(opt);
      };
      wrap.appendChild(b);
    });
    // 都道府県として押す
    const bp=document.createElement("button");
    const nm2=document.createElement("span"); nm2.textContent=pr.name;
    const kl2=document.createElement("small"); kl2.className="kl"; kl2.textContent="都道府県";
    nm2.appendChild(kl2); bp.appendChild(nm2);
    bp.onclick=()=>{ S.kind="pref"; S.name=pr.name; S.level=S.level||3; S.yukari=null; drawSheet(opt); };
    wrap.appendChild(bp);
    f.appendChild(wrap);
    if(k.isSpot){
      const hint=document.createElement("small"); hint.className="hint";
      hint.textContent="押すと、そのモードの記録に移ります。名前を打ってもいいです。";
      f.appendChild(hint);
    }
    body.appendChild(f);
  }

  // ゆかり（Claude が出す。保存すると記録に残る）
  if(S.name && (S.yukari || S._loading)){
    const f=field("ゆかり");
    const d=document.createElement("div");
    d.className="yukari"+(S._loading?" loading":"");
    d.textContent = S._loading ? "調べています…" : S.yukari;
    if(!S._loading){
      const s=document.createElement("span"); s.className="yukari-src";
      s.textContent="Claude が出した文です。あやまりが混じることがあります。";
      d.appendChild(s);
    }
    f.appendChild(d); body.appendChild(f);
  }else if(S.name && sample && YUKARI_ASK[S.kind]){
    const f=field("ゆかり");
    const b=document.createElement("button"); b.className="del";
    b.textContent="この場所のゆかりを出す";
    b.onclick=()=>{ S.yukari=null; fetchYukari(opt); };
    f.appendChild(b); body.appendChild(f);
  }

  // いまどのモードに入るか
  if(!k.isSpot){
    const fk=field("どのモード");
    const sel=document.createElement("select");
    KINDS.filter(x=>!x.isSpot).forEach(x=>{
      const o=document.createElement("option"); o.value=x.id; o.textContent=x.label;
      if(x.id===S.kind) o.selected=true; sel.appendChild(o);
    });
    sel.onchange=e=>{ S.kind=e.target.value; S.yukari=null; drawSheet(opt); };
    fk.appendChild(sel); body.appendChild(fk);
  }

  // 日付
  const fd=field("いつ");
  const ind=document.createElement("input"); ind.type="date"; ind.value=S.date;
  ind.oninput=e=>S.date=e.target.value; fd.appendChild(ind); body.appendChild(fd);

  // 段階（都道府県・市町村）
  if(k.graded){
    const f=field("どれくらい");
    const chips=document.createElement("div"); chips.className="chips";
    LEVELS.forEach(l=>{
      const b=document.createElement("button");
      b.textContent=l.label+"（"+l.v+"）";
      b.setAttribute("aria-pressed", String(Number(S.level)===l.v));
      b.onclick=()=>{ S.level=l.v; drawSheet(opt); };
      chips.appendChild(b);
    });
    f.appendChild(chips); body.appendChild(f);
  }

  // 押した場所（GPSで取れていれば）
  const fp=field("押した場所");
  if(S.lat!=null){
    const g=document.createElement("div"); g.className="gps";
    const near=nearestPref(S.lat,S.lng);
    g.textContent="押した場所 "+S.lat.toFixed(4)+", "+S.lng.toFixed(4)+"　たぶん "+near.name;
    fp.appendChild(g);
    body.appendChild(fp);
  }

  // 種類ごとの欄
  const grid=document.createElement("div"); grid.className="f2";
  k.fields.forEach(fl=>{
    const f=field(fl.l);
    const i=document.createElement("input");
    i.value=S.extra[fl.k]||""; i.oninput=e=>S.extra[fl.k]=e.target.value;
    f.appendChild(i);
    if(fl.k==="memo"){ f.style.gridColumn="1 / -1"; }
    grid.appendChild(f);
  });
  body.appendChild(grid);

  // 綴じ込み ── 何枚でも。あとでめくれる
  {
    const f=field("綴じ込み（切符・御朱印・パンフレット・景色）");
    const strip=document.createElement("div"); strip.className="strip";
    S.photos.forEach((p,i)=>{
      const cell=document.createElement("div"); cell.className="strip-cell";
      const img=document.createElement("img"); img.alt="";
      if(String(p.id).indexOf("local:")===0){ photoURL(p.id).then(u=>{ if(u) img.src=u; }); }
      else img.src="/_blob/"+p.id;
      img.onclick=()=>openViewer(S.photos, i);
      cell.appendChild(img);
      const sel=document.createElement("select"); sel.className="strip-kind";
      KIRINUKI.forEach(k=>{ const o=document.createElement("option");
        o.value=k.v; o.textContent=k.l; if((p.kind||"other")===k.v) o.selected=true; sel.appendChild(o); });
      sel.onchange=e=>{ p.kind=e.target.value; };
      cell.appendChild(sel);
      const x=document.createElement("button"); x.className="strip-x"; x.textContent="×";
      x.setAttribute("aria-label","この1枚を外す");
      x.onclick=()=>{ S.photos.splice(i,1); drawSheet(opt); };
      cell.appendChild(x);
      strip.appendChild(cell);
    });
    const add=document.createElement("label"); add.className="strip-add";
    add.innerHTML='<svg class="ico" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg><span>足す</span>';
    const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*"; inp.multiple=true;
    inp.onchange=async e=>{
      const files=[...(e.target.files||[])]; if(!files.length) return;
      let read=null;
      for(const file of files){
        try{
          if(!read){ read=await readExif(file); }
          let id;
          if(assets){ const r=await assets.upload(file); id=r.id; }
          else{
            const small=await shrink(file,1600);
            id="local:"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
            await photoPut(id,small);
          }
          S.photos.push({id, kind:"other"});
        }catch(err){ toast("1枚 入れられませんでした"); }
      }
      // 最初の1枚から 撮った日と場所を読む
      if(read){
        const bits=[];
        if(read.date){ S.date=read.date; bits.push(read.date); }
        if(read.lat!=null){ S.lat=read.lat; S.lng=read.lng; S.proof="gps";
                            bits.push(nearestPref(read.lat,read.lng).name); }
        if(bits.length) toast("写真から読みました　"+bits.join("　"));
      }
      drawSheet(opt);
    };
    add.appendChild(inp);
    strip.appendChild(add);
    f.appendChild(strip);
    const hint=document.createElement("small"); hint.className="hint";
    hint.textContent="捨ててしまう紙も、ここに入れておけばあとでめくって見返せます。写真をタップすると大きくなります。";
    f.appendChild(hint);
    body.appendChild(f);
  }

  // 押す
  const btn=document.createElement("button"); btn.className="save";
  btn.textContent = S._isNew ? "押す" : "直す";
  btn.onclick=async()=>{
    if(!S.name.trim()){ alert("なまえを入れてください。"); return; }
    const rec={
      kind:S.kind, name:S.name.trim(), date:S.date, level:S.level,
      proof:S.proof, lat:S.lat, lng:S.lng, extra:S.extra,
      photos:S.photos, photoId:(S.photos[0]&&S.photos[0].id)||null,
      yukari:S.yukari||null, _id:S._id, savedAt:new Date().toISOString()
    };
    if(await save(rec)){
      if(cur!==rec.kind){ cur=rec.kind; render(true); window.scrollTo({top:0}); }
      if(S._isNew){
        toast(W.done+"　"+rec.name);
        requestAnimationFrame(()=>{
          const el=document.querySelector("main .just");
          if(el && el.getBoundingClientRect().top < window.innerHeight-40 &&
                   el.getBoundingClientRect().bottom > 60){ sealPop(el); }
          else { // 画面の外なら、そこまで連れていってから落とす
            if(el){ el.scrollIntoView({block:"center", behavior:"smooth"});
                    setTimeout(()=>sealPop(el), 320); }
            else sealPop(null);
          }
        });
        checkMilestone(rec.kind);
      }
      else toast("直しました");
      closeSheet();
    }
  };
  body.appendChild(btn);

  if(!S._isNew){
    const d=document.createElement("button"); d.className="del"; d.textContent="この記録を消す";
    d.onclick=async()=>{ if(confirm("この1件を消します。戻せません。")){ await remove({_id:S._id}); closeSheet(); } };
    body.appendChild(d);
  }
}
function field(label){
  const f=document.createElement("div"); f.className="f";
  const l=document.createElement("label"); l.textContent=label; f.appendChild(l); return f;
}
function nearestPref(lat,lng){
  let best=PREFS[0], bd=1e9;
  PREFS.forEach(p=>{ const d=hav(lat,lng,p.lat,p.lng); if(d<bd){bd=d;best=p;} });
  return best;
}

/* ---------- いまここで押す ---------- */
document.getElementById("btnGps").onclick=function(){
  const btn=this;
  if(!navigator.geolocation){ toast("この端末では位置が取れません"); return; }
  btn.classList.add("busy"); btn.disabled=true;
  setStatus("位置を取っています…");
  const done=()=>{ btn.classList.remove("busy"); btn.disabled=false; };
  navigator.geolocation.getCurrentPosition(pos=>{
    done();
    gpsPos={lat:pos.coords.latitude, lng:pos.coords.longitude};
    setStatus("位置が取れました。");
    showNear();
  },err=>{
    done();
    setStatus("位置が取れませんでした（許可されていないか、電波が届いていません）。");
    toast("位置が取れませんでした");
  },{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
};

function showNear(){
  const k=kind(cur);
  if(!k.master || !k.master[0] || k.master[0].lat==null){
    // 分母に座標が無い種類は、県だけ当てて名前は打つ
    openSheet({name:"", master:null});
    return;
  }
  const list=k.master.map(m=>({m, d:hav(gpsPos.lat,gpsPos.lng,m.lat,m.lng)}))
                     .sort((a,b)=>a.d-b.d).slice(0,7);
  const top=list[0], rest=list.slice(1);
  const body=document.getElementById("sheetBody"); body.textContent="";
  document.getElementById("sheetTitle").textContent="ここですか";

  // いちばん近い1つを主役に（本人の言い方＝クオンタイズ）
  const hero=document.createElement("div"); hero.className="hero";
  const hl=document.createElement("span"); hl.className="hero-l";
  hl.textContent=W.hero; hero.appendChild(hl);
  const hn=document.createElement("strong"); hn.className="hero-n";
  hn.textContent=top.m.name; hero.appendChild(hn);
  const hd=document.createElement("span"); hd.className="hero-d num";
  hd.textContent=(top.d<1? "ここから "+Math.round(top.d*1000)+" m" : "ここから "+top.d.toFixed(1)+" km")
    +"　／　たぶん "+nearestPref(gpsPos.lat,gpsPos.lng).name;
  hero.appendChild(hd);
  const hb=document.createElement("button"); hb.className="save";
  hb.textContent=W.go||W.gps;
  hb.onclick=()=>openSheet({name:top.m.name, master:top.m});
  hero.appendChild(hb);
  body.appendChild(hero);

  if(rest.length){
    const f=field("ちがう。この中にある");
    const near=document.createElement("div"); near.className="near";
    rest.forEach(({m,d})=>{
      const b=document.createElement("button");
      const nm=document.createElement("span"); nm.textContent=m.name; b.appendChild(nm);
      const km=document.createElement("span"); km.className="km num";
      km.textContent=(d<1? Math.round(d*1000)+" m" : d.toFixed(1)+" km"); b.appendChild(km);
      b.onclick=()=>openSheet({name:m.name, master:m});
      near.appendChild(b);
    });
    f.appendChild(near); body.appendChild(f);
  }
  const other=document.createElement("button"); other.className="del";
  other.textContent="どれでもない。名前を打つ";
  other.onclick=()=>openSheet({name:"", master:null});
  body.appendChild(other);
  document.getElementById("sheetBg").hidden=false;
}

document.getElementById("btnSpot").onclick=function(){
  const btn=this;
  if(!navigator.geolocation){ toast("この端末では位置が取れません"); return; }
  btn.classList.add("busy"); btn.disabled=true;
  setStatus("ピンを打っています…");
  navigator.geolocation.getCurrentPosition(async pos=>{
    btn.classList.remove("busy"); btn.disabled=false;
    const lat=pos.coords.latitude, lng=pos.coords.longitude;
    const rec={kind:"spot", name:"", date:today(), level:null, proof:"gps",
               lat, lng, extra:{}, photoId:null, yukari:null, _id:null,
               savedAt:new Date().toISOString()};
    if(await save(rec)){
      cur="spot"; render(true); window.scrollTo({top:0});
      toast(W.pin+"　"+nearestPref(lat,lng).name);
      setStatus("名前はあとでつけられます。");
    }
  },err=>{
    btn.classList.remove("busy"); btn.disabled=false;
    setStatus("位置が取れませんでした（許可されていないか、電波が届いていません）。");
    toast("位置が取れませんでした");
  },{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
};

document.getElementById("btnAdd").onclick=()=>{ gpsPos=null; openSheet({name:"", master:null}); };
/* ---------- 帳面のしまつ（書き出す・読み込む） ---------- */
document.getElementById("btnTools").onclick=()=>{
  sheetState=null;
  document.getElementById("sheetTitle").textContent="帳面のしまつ";
  const body=document.getElementById("sheetBody"); body.textContent="";

  // いま何件あるか
  const f1=field("いま入っているもの");
  const rows=document.createElement("div"); rows.className="tool-rows";
  KINDS.forEach(k=>{
    const n=records.filter(r=>r.kind===k.id).length; if(!n) return;
    const d=document.createElement("div");
    const s=document.createElement("span"); s.textContent=k.label; d.appendChild(s);
    const b=document.createElement("b"); b.className="num"; b.textContent=n+" "+k.unit; d.appendChild(b);
    rows.appendChild(d);
  });
  if(!rows.children.length){
    const d=document.createElement("div"); d.textContent="まだ1件もありません。"; rows.appendChild(d);
  }else{
    const d=document.createElement("div");
    const s=document.createElement("span"); s.textContent="ぜんぶ"; d.appendChild(s);
    const b=document.createElement("b"); b.className="num"; b.textContent=records.length+" 件"; d.appendChild(b);
    rows.appendChild(d);
  }
  f1.appendChild(rows); body.appendChild(f1);

  // 置き場
  const f2=field("置き場");
  const g=document.createElement("div"); g.className="gps";
  g.textContent = db ? "claude.ai に置いています。どの端末からでも同じものが開きます。"
                     : "この端末の中に置いています。ときどき書き出して、Mac に渡してください。";
  f2.appendChild(g); body.appendChild(f2);

  // ★写真からまとめて読む（旅のあとで、一気に埋める）
  const f0=field("写真からまとめて読む");
  const inp0=document.createElement("input");
  inp0.type="file"; inp0.accept="image/*"; inp0.multiple=true;
  inp0.onchange=async e=>{
    const files=[...(e.target.files||[])];
    if(!files.length) return;
    toast(files.length+" 枚を読んでいます…");
    const hits=[];
    for(const f of files){
      const ex=await readExif(f);
      if(!ex || ex.lat==null) continue;
      const near=ALL_PLACES_RAW.map(m=>({m,d:hav(ex.lat,ex.lng,m.lat,m.lng)}))
                               .sort((a,b)=>a.d-b.d)[0];
      const pr=nearestPref(ex.lat,ex.lng);
      hits.push({date:ex.date||today(), lat:ex.lat, lng:ex.lng, pref:pr.name,
                 near:(near && near.d<2.5)? near.m : null, d:near?near.d:null});
    }
    showHarvest(hits, files.length);
  };
  f0.appendChild(inp0);
  const h0=document.createElement("small"); h0.className="hint";
  h0.textContent="旅のあとで、撮った写真をまとめて選ぶだけ。撮った日と場所を読んで、行った先の候補を出します。写真そのものは取り込みません。";
  f0.appendChild(h0); body.appendChild(f0);

  // 書き出す
  const f3=field("書き出す（Mac に渡す・控えを取る）");
  const bExp=document.createElement("button"); bExp.className="save"; bExp.textContent="JSON で書き出す";
  bExp.onclick=()=>{
    const data={v:1, exportedAt:new Date().toISOString(), count:records.length, records};
    const blob=new Blob([JSON.stringify(data,null,1)],{type:"application/json"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download="タビログ "+today()+".json";
    document.body.appendChild(a); a.click();
    setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1000);
  };
  f3.appendChild(bExp);
  const hint=document.createElement("small"); hint.className="hint";
  hint.textContent="iPhone なら「ファイル」に保存して、iCloud Drive の中に置くと Mac にも降りてきます。写真は中に入りません。";
  f3.appendChild(hint); body.appendChild(f3);

  // 読み込む
  const f4=field("読み込む（前に書き出したもの）");
  const inp=document.createElement("input"); inp.type="file"; inp.accept="application/json,.json";
  inp.onchange=async e=>{
    const file=e.target.files&&e.target.files[0]; if(!file) return;
    try{
      const txt=await file.text(); const data=JSON.parse(txt);
      const rows=Array.isArray(data)?data:(data.records||[]);
      if(!rows.length){ alert("中に記録が入っていませんでした。"); return; }
      const have=new Set(records.map(r=>r._id));
      let added=0;
      for(const r of rows){
        if(!r || !r.kind) continue;
        if(r._id && have.has(r._id)) continue;
        const rec=Object.assign({},r); rec._id=rec._id||null;
        await save(rec); added++;
      }
      alert(added+" 件 入れました。");
      closeSheet();
    }catch(err){ alert("読み込めませんでした。"); }
  };
  f4.appendChild(inp); body.appendChild(f4);

  document.getElementById("sheetBg").hidden=false;
};

/* ---------- 写真から読んだものを、まとめて押す ---------- */
function showHarvest(hits, total){
  const body=document.getElementById("sheetBody"); body.textContent="";
  document.getElementById("sheetTitle").textContent="写真から読んだもの";

  if(!hits.length){
    const g=document.createElement("div"); g.className="gps";
    g.textContent=total+" 枚を見ましたが、場所の入った写真がありませんでした。"+
      "（iPhone の 設定 ＞ プライバシー ＞ 位置情報サービス ＞ カメラ が「オフ」だと入りません）";
    body.appendChild(g);
    document.getElementById("sheetBg").hidden=false; return;
  }

  // 同じ行き先は1つにまとめる（いちばん古い日を使う）
  const map={};
  hits.forEach(h=>{
    const key = h.near ? ("P"+h.near.kind+"/"+h.near.name) : ("K/"+h.pref);
    if(!map[key]) map[key]={...h, n:0, key};
    map[key].n++;
    if(h.date < map[key].date) map[key].date=h.date;
  });
  const rows=Object.values(map).sort((a,b)=>String(a.date).localeCompare(String(b.date)));

  const g=document.createElement("div"); g.className="gps";
  g.textContent=total+" 枚のうち "+hits.length+" 枚に場所が入っていました。行き先 "+rows.length+" か所。";
  body.appendChild(g);

  const f=field("入れるものを選ぶ");
  const wrap=document.createElement("div"); wrap.className="near";
  const picks={};
  rows.forEach(r=>{
    const b=document.createElement("button");
    b.setAttribute("aria-pressed","true"); picks[r.key]=true;
    const left=document.createElement("span");
    const nm=document.createElement("strong");
    nm.textContent = r.near ? r.near.name : r.pref;
    left.appendChild(nm);
    const kl=document.createElement("small"); kl.className="kl";
    kl.textContent = (r.near? r.near.kindLabel : "都道府県")+"　"+r.date.replace(/-/g,".")+"　写真"+r.n+"枚";
    left.appendChild(kl);
    b.appendChild(left);
    const mk=document.createElement("span"); mk.className="km"; mk.textContent="入れる";
    b.appendChild(mk);
    b.onclick=()=>{
      const on = b.getAttribute("aria-pressed")!=="true";
      b.setAttribute("aria-pressed", String(on));
      picks[r.key]=on; mk.textContent = on? "入れる" : "入れない";
      b.style.opacity = on? "1" : ".45";
    };
    wrap.appendChild(b);
  });
  f.appendChild(wrap); body.appendChild(f);

  const go=document.createElement("button"); go.className="save";
  go.textContent="まとめて押す";
  go.onclick=async()=>{
    let n=0;
    for(const r of rows){
      if(!picks[r.key]) continue;
      const already = records.some(x=> x.name===(r.near? r.near.name : r.pref) && x.date===r.date);
      if(already) continue;
      await save({
        kind: r.near? r.near.kind : "pref",
        name: r.near? r.near.name : r.pref,
        date: r.date, level: r.near? null : 3,
        proof:"gps", lat:r.lat, lng:r.lng, extra:{}, photoId:null, yukari:null,
        _id:null, savedAt:new Date().toISOString()
      });
      n++;
    }
    closeSheet(); render();
    toast(n+" か所 入れました");
    if(n) celebrate(n+" か所 入れました", "写真から");
  };
  body.appendChild(go);
  document.getElementById("sheetBg").hidden=false;
}

/* ---------- 綴じ込みをめくる ---------- */
function openViewer(list, start){
  const v=document.getElementById("viewer");
  const tr=document.getElementById("viewerTrack");
  const dt=document.getElementById("viewerDots");
  if(!v) return;
  tr.textContent=""; dt.textContent="";
  list.forEach((p,i)=>{
    const page=document.createElement("div"); page.className="viewer-page";
    const img=document.createElement("img"); img.alt="";
    if(String(p.id).indexOf("local:")===0){ photoURL(p.id).then(u=>{ if(u) img.src=u; }); }
    else img.src="/_blob/"+p.id;
    page.appendChild(img);
    const cap=document.createElement("span"); cap.className="viewer-cap";
    cap.textContent=kiriLabel(p.kind); page.appendChild(cap);
    tr.appendChild(page);
    const d=document.createElement("i"); d.className="vdot"+(i===start?" on":""); dt.appendChild(d);
  });
  v.hidden=false;
  requestAnimationFrame(()=>{ tr.scrollLeft = tr.clientWidth*(start||0); });
  tr.onscroll=()=>{
    const i=Math.round(tr.scrollLeft/Math.max(1,tr.clientWidth));
    [...dt.children].forEach((d,k)=>d.classList.toggle("on", k===i));
  };
}
function closeViewer(){ const v=document.getElementById("viewer"); if(v) v.hidden=true; }

(function(){ const x=document.getElementById("viewerX"); if(x) x.onclick=closeViewer; })();
document.getElementById("sheetX").onclick=closeSheet;
document.getElementById("sheetBg").onclick=e=>{ if(e.target.id==="sheetBg") closeSheet(); };
document.addEventListener("keydown",e=>{
  if(e.key!=="Escape") return;
  const v=document.getElementById("viewer");
  if(v && !v.hidden) closeViewer(); else closeSheet();
});

// 下までスクロールしたら帯を締める
(function(){
  const h=document.querySelector("header");
  if(!h) return;
  const on=()=>{ h.classList.toggle("stuck", window.scrollY>4); };
  window.addEventListener("scroll", on, {passive:true}); on();
})();

// ショートカットから ?pin=1 で開いたら、すぐピンを打つ
(function(){
  if(!/[?&]pin=1/.test(location.search)) return;
  window.addEventListener("load",()=>{
    const b=document.getElementById("btnSpot");
    if(b) setTimeout(()=>b.click(), 150);
    history.replaceState(null,"",location.pathname);
  });
})();

// 新しい版が入って読み直したとき
try{
  if(sessionStorage.getItem("tabilog.updated")){
    sessionStorage.removeItem("tabilog.updated");
    setTimeout(()=>toast("新しくなりました"), 500);
  }
}catch(e){}

render();
boot();