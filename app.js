/* ============================================================
   旅ログ ── 行った・乗ったを1つのデータベースに溜める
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

// 正式名称（旅情は正式名称にある）
const AP_NAME = {
 "羽田":"東京国際空港","成田":"成田国際空港","中部":"中部国際空港",
 "関西":"関西国際空港","伊丹":"大阪国際空港","花巻":"いわて花巻空港",
 "石見":"萩・石見空港","佐賀":"九州佐賀国際空港"
};
// 愛称（下に小さく出す）
const AP_NICK = {
 "東京国際空港":"羽田","大阪国際空港":"伊丹","中部国際空港":"セントレア",
 "いわて花巻空港":"花巻","萩・石見空港":"石見","九州佐賀国際空港":"佐賀",
 "能登空港":"のと里山空港","五島福江空港":"五島つばき空港","大館能代空港":"あきた北",
 "出雲空港":"出雲縁結び空港","鳥取空港":"鳥取砂丘コナン空港","米子空港":"米子鬼太郎空港",
 "高知空港":"高知龍馬空港","徳島空港":"徳島阿波おどり空港",
 "庄内空港":"おいしい庄内空港","富山空港":"富山きときと空港","神戸空港":"マリンエア",
 "宮崎空港":"宮崎ブーゲンビリア空港",
 "熊本空港":"阿蘇くまもと空港","対馬空港":"対馬やまねこ空港",
 "石垣空港":"南ぬ島石垣空港"
};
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
 ["宮古",24.78,125.30,"沖縄","MMY"],["久米島",26.36,126.71,"沖縄","UEO"],["与那国",24.47,122.98,"沖縄","OGN"],
 ["下地島",24.83,125.14,"沖縄","SHI"],["多良間",24.65,124.68,"沖縄","TRA"],
 ["北大東",25.94,131.33,"沖縄","KTD"],["南大東",25.85,131.26,"沖縄","MMD"],
 ["粟国",26.59,127.24,"沖縄","AGJ"],["慶良間",26.17,127.29,"沖縄","KJP"],
 ["与論",27.04,128.40,"九州","RNJ"],["沖永良部",27.43,128.70,"九州","OKE"],
 ["徳之島",27.84,128.88,"九州","TKN"],["喜界",28.32,129.93,"九州","KKX"],
 ["天草",32.48,130.16,"九州","AXJ"],["但馬",35.51,134.79,"近畿","TJH"],
 ["松本",36.17,137.92,"中部","MMJ"],["大館能代",40.19,140.37,"東北","ONJ"],
 ["三宅島",34.07,139.56,"関東","MYE"],["利尻",45.24,141.19,"北海道","RIS"],
 ["奥尻",42.07,139.43,"北海道","OIR"],["中標津",43.58,144.96,"北海道","SHB"],
 ["紋別",44.30,143.40,"北海道","MBE"],["福井",36.14,136.22,"中部",""],
 ["神戸",34.63,135.22,"近畿","UKB"]
].map(([name,lat,lng,g,code])=>({name:AP_NAME[name]||(name+"空港"),lat,lng,group:g,code}));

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

// 愛称（下に小さく出す）
const EX_NO = {
 "道央自動車道":"E5","道東自動車道":"E38","札樽自動車道":"E5A","日高自動車道":"E59",
 "東北自動車道":"E4","八戸自動車道":"E4A","秋田自動車道":"E46","山形自動車道":"E48",
 "磐越自動車道":"E49","日本海東北自動車道":"E7","常磐自動車道":"E6","東関東自動車道":"E51",
 "館山自動車道":"E14","京葉道路":"E14","東京外環自動車道":"C3","首都高速道路":"C1",
 "首都圏中央連絡自動車道":"C4","関越自動車道":"E17","上信越自動車道":"E18","北関東自動車道":"E50",
 "東北中央自動車道":"E13","東名高速道路":"E1","新東名高速道路":"E1A","中央自動車道":"E20",
 "小田原厚木道路":"E85","東富士五湖道路":"E68","中部横断自動車道":"E52","東海環状自動車道":"C3",
 "東海北陸自動車道":"E41","北陸自動車道":"E8","伊勢湾岸自動車道":"E1A","名神高速道路":"E1",
 "新名神高速道路":"E1A","名古屋高速道路":"","阪神高速道路":"","近畿自動車道":"E26",
 "西名阪自動車道":"E25","東名阪自動車道":"E23","京滋バイパス":"E88","第二京阪道路":"E89",
 "舞鶴若狭自動車道":"E27","阪和自動車道":"E42","紀勢自動車道":"E42","中国自動車道":"E2A",
 "山陽自動車道":"E2","米子自動車道":"E73","岡山自動車道":"E73","松江自動車道":"E54",
 "浜田自動車道":"E74","広島自動車道":"E74","山陰自動車道":"E9","瀬戸中央自動車道":"E30",
 "神戸淡路鳴門自動車道":"E28","西瀬戸自動車道":"E76","徳島自動車道":"E32","高松自動車道":"E11",
 "松山自動車道":"E11","高知自動車道":"E32","九州自動車道":"E3","東九州自動車道":"E10",
 "長崎自動車道":"E34","大分自動車道":"E34","宮崎自動車道":"E10","沖縄自動車道":"E58"
};
const EX_NICK = {
 "首都圏中央連絡自動車道":"圏央道","西瀬戸自動車道":"しまなみ海道",
 "神戸淡路鳴門自動車道":"本四道路","瀬戸中央自動車道":"瀬戸大橋",
 "伊勢湾岸自動車道":"湾岸","東京外環自動車道":"外環道",
 "日本海東北自動車道":"日東道","東海北陸自動車道":"東海北陸道"
};
const EXPRESSWAYS = [
 ["道央自動車道","北海道"],["道東自動車道","北海道"],["札樽自動車道","北海道"],["日高自動車道","北海道"],
 ["東北自動車道","東北"],["八戸自動車道","東北"],["秋田自動車道","東北"],["山形自動車道","東北"],
 ["磐越自動車道","東北"],["日本海東北自動車道","東北"],["常磐自動車道","関東"],["東関東自動車道","関東"],
 ["館山自動車道","関東"],["京葉道路","関東"],["東京外環自動車道","関東"],["首都高速道路","関東"],
 ["首都圏中央連絡自動車道","関東"],["関越自動車道","関東"],["上信越自動車道","関東"],["北関東自動車道","関東"],
 ["東北中央自動車道","東北"],["東名高速道路","中部"],["新東名高速道路","中部"],["中央自動車道","中部"],
 ["小田原厚木道路","中部"],["東富士五湖道路","中部"],["中部横断自動車道","中部"],["東海環状自動車道","中部"],
 ["東海北陸自動車道","中部"],["北陸自動車道","中部"],["伊勢湾岸自動車道","中部"],["名神高速道路","近畿"],
 ["新名神高速道路","近畿"],["名古屋高速道路","中部"],["阪神高速道路","近畿"],["近畿自動車道","近畿"],
 ["西名阪自動車道","近畿"],["東名阪自動車道","近畿"],["京滋バイパス","近畿"],["第二京阪道路","近畿"],
 ["舞鶴若狭自動車道","近畿"],["阪和自動車道","近畿"],["紀勢自動車道","近畿"],["中国自動車道","中国"],
 ["山陽自動車道","中国"],["米子自動車道","中国"],["岡山自動車道","中国"],["松江自動車道","中国"],
 ["浜田自動車道","中国"],["広島自動車道","中国"],["山陰自動車道","中国"],["瀬戸中央自動車道","中国"],
 ["神戸淡路鳴門自動車道","四国"],["西瀬戸自動車道","四国"],["徳島自動車道","四国"],
 ["高松自動車道","四国"],["松山自動車道","四国"],["高知自動車道","四国"],["九州自動車道","九州"],
 ["東九州自動車道","九州"],["長崎自動車道","九州"],["大分自動車道","九州"],["宮崎自動車道","九州"],
 ["沖縄自動車道","沖縄"]
].map(([name,g])=>({name,group:g}));

const SHAJI = [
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
 ["月山神社",38.55,140.03,"出羽三山","山形県 鶴岡市"],["湯殿山神社",38.56,139.95,"出羽三山","山形県 鶴岡市"],
 // ── 実際に参った社寺（2026-12-10・御朱印帳から足した。座標は本人の写真のGPSで裏を取った）
 ["熊野大社（南陽）",38.08,140.14,"名社","山形県 南陽市"],["岩木山神社",40.62,140.34,"名社","青森県 弘前市"],
 ["善知鳥神社",40.82,140.74,"名社","青森県 青森市"],["廣田神社（青森）",40.82,140.74,"名社","青森県 青森市"],
 ["伊弉諾神宮",34.46,134.85,"一の宮","兵庫県 淡路市"],["日御碕神社",35.43,132.63,"名社","島根県 出雲市"],
 ["松江神社",35.48,133.05,"名社","島根県 松江市"],["福徳稲荷神社",35.48,133.05,"名社","島根県 松江市"],
 ["羽黒山 五重塔",38.70,139.97,"出羽三山","山形県 鶴岡市"],["ハワイ出雲大社",21.31,-157.86,"名社","アメリカ ホノルル"],
 ["穂高神社 奥宮",36.25,137.66,"名社","長野県 松本市"],["四柱神社",36.24,137.97,"名社","長野県 松本市"],
 ["圓通院",38.37,141.06,"寺","宮城県 宮城郡松島町"],["五大堂",38.37,141.06,"寺","宮城県 宮城郡松島町"],
 ["興福寺 中金堂",34.68,135.83,"寺","奈良県 奈良市"],["東大寺 法華堂",34.69,135.84,"寺","奈良県 奈良市"],
 ["中宮寺",34.61,135.74,"寺","奈良県 生駒郡斑鳩町"]
].map(([name,lat,lng,g,area])=>({name,lat,lng,group:g,area}));

// 神社とお寺は別の帖にする（2026-12-10 本人指示）
const SHRINES = SHAJI.filter(m=>m.group!=="寺");
const TEMPLES = SHAJI.filter(m=>m.group==="寺").map(m=>Object.assign({},m,{group:"名刹"}));
const TEMPLE_NAMES = new Set(TEMPLES.map(m=>m.name));

const CASTLES = [
 ["姫路城",34.84,134.69,"国宝の天守","兵庫県 姫路市"],["松本城",36.24,137.97,"国宝の天守","長野県 松本市"],
 ["犬山城",35.39,136.94,"国宝の天守","愛知県 犬山市"],["彦根城",35.28,136.25,"国宝の天守","滋賀県 彦根市"],
 ["松江城",35.47,133.05,"国宝の天守","島根県 松江市"],
 ["弘前城",40.61,140.46,"現存の天守","青森県 弘前市"],["丸岡城",36.15,136.27,"現存の天守","福井県 坂井市"],
 ["備中松山城",34.81,133.62,"現存の天守","岡山県 高梁市"],["丸亀城",34.28,133.80,"現存の天守","香川県 丸亀市"],
 ["松山城",33.85,132.77,"現存の天守","愛媛県 松山市"],["宇和島城",33.22,132.56,"現存の天守","愛媛県 宇和島市"],
 ["高知城",33.56,133.53,"現存の天守","高知県 高知市"],
 ["江戸城（皇居東御苑）",35.69,139.75,"名城","東京都 千代田区"],["大阪城",34.69,135.53,"名城","大阪府 大阪市中央区"],
 ["名古屋城",35.19,136.90,"名城","愛知県 名古屋市中区"],["熊本城",32.81,130.71,"名城","熊本県 熊本市中央区"],
 ["二条城",35.01,135.75,"名城","京都府 京都市中京区"],["首里城",26.22,127.72,"名城","沖縄県 那覇市"],
 ["会津若松城（鶴ヶ城）",37.49,139.93,"名城","福島県 会津若松市"],["仙台城",38.25,140.85,"名城","宮城県 仙台市青葉区"],
 ["盛岡城",39.70,141.15,"名城","岩手県 盛岡市"],["五稜郭",41.80,140.76,"名城","北海道 函館市"],
 ["松前城",41.43,140.11,"名城","北海道 松前町"],["金沢城",36.57,136.66,"名城","石川県 金沢市"],
 ["上田城",36.40,138.24,"名城","長野県 上田市"],["岐阜城",35.43,136.78,"名城","岐阜県 岐阜市"],
 ["小田原城",35.25,139.15,"名城","神奈川県 小田原市"],["和歌山城",34.23,135.17,"名城","和歌山県 和歌山市"],
 ["岡山城",34.66,133.94,"名城","岡山県 岡山市北区"],["津山城",35.07,134.00,"名城","岡山県 津山市"],
 ["広島城",34.40,132.46,"名城","広島県 広島市中区"],["福山城",34.49,133.36,"名城","広島県 福山市"],
 ["今治城",34.07,133.00,"名城","愛媛県 今治市"],["竹田城跡",35.30,134.83,"名城","兵庫県 朝来市"],
 ["福岡城",33.58,130.38,"名城","福岡県 福岡市中央区"]
].map(([name,lat,lng,g,area])=>({name,lat,lng,group:g,area}));

/* ---------- 種類（モード）。データベースは1個、ここは見せ方 ---------- */
const LEVELS = [
  {v:5,label:"住んだ"},{v:4,label:"泊まった"},{v:3,label:"歩いた"},
  {v:2,label:"降り立った"},{v:1,label:"通過した"}
];

const ALL_KINDS = [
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

 {id:"shrine", label:"神社", unit:"社", master:SHRINES, mineOnly:true,
  fields:[{k:"memo",l:"ひとこと"}]},

 {id:"temple", label:"お寺", unit:"寺", master:TEMPLES, mineOnly:true,
  fields:[{k:"memo",l:"ひとこと"}]},

 {id:"castle", label:"お城", unit:"城", master:CASTLES,
  note:"分母は国宝の天守5・現存の天守12・名城。御城印をもらっていなくても押せます。",
  fields:[{k:"memo",l:"ひとこと"}]},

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

 {id:"goseninn", label:"御船印", unit:"印", master:null,
  note:"船でもらう印。分母は無いので、乗った船を足していきます。",
  fields:[{k:"company",l:"船会社"},{k:"ship",l:"船の名前"},{k:"route",l:"航路"},{k:"memo",l:"ひとこと"}]},

 {id:"spot", label:"ピン", unit:"件", master:null, isSpot:true,
  note:"いまいる場所を1おしで残したピン。名前はあとで。写真のGPSの代わりに使えます。",
  fields:[{k:"memo",l:"ひとこと"}]},

 {id:"expressway", label:"高速道路", unit:"路線", master:EXPRESSWAYS,
  note:"高速道路そのものの記録アプリも世に無かったので、ここが初めてです。",
  fields:[{k:"in",l:"入口IC"},{k:"out",l:"出口IC"},{k:"memo",l:"ひとこと"}]}
];

/* ---------- 入口ごとの言葉（ボタンも文言も、その旅のことばで） ---------- */
let APP = document.body.getAttribute("data-app") || "index";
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
let W = WORDS[APP] || WORDS.index;
// モードごとの「いまの状態」の言い方。押すボタンではなく、状態を並べて選ぶ
const KIND_WORDS = {
  station:    {yet:"まだ降りていない", yes:"降り立った"},
  line:       {yet:"まだ乗っていない", yes:"乗車ずみ"},
  shrine:     {yet:"まだ参っていない", yes:"参拝ずみ"},
  temple:     {yet:"まだ参っていない", yes:"参拝ずみ"},
  castle:     {yet:"まだ登っていない", yes:"登城ずみ",
               gps:"GPSで登城", add:"登城を足す", go:"ここに登る",
               done:"登りました", empty:"まだ、どこにも登っていません。"},
  goseninn:   {yet:"まだ乗っていない", yes:"いただいた",
               gps:"GPSで乗船", add:"船を足す", go:"この船に乗る",
               done:"いただきました", empty:"まだ、1枚もいただいていません。"},
  flight:     {yet:"まだ乗っていない", yes:"搭乗ずみ"},
  airport:    {yet:"まだ降りていない", yes:"降り立った"},
  port:       {yet:"まだ降りていない", yes:"寄港ずみ"},
  expressway: {yet:"まだ通っていない", yes:"通行ずみ"},
  michinoeki: {yet:"まだ寄っていない", yes:"立ち寄りずみ"},
  sapa:       {yet:"まだ寄っていない", yes:"立ち寄りずみ"},
  spot:       {yet:"まだ", yes:"記録ずみ"}
};
function words(kindId){
  return Object.assign({}, W, KIND_WORDS[kindId]||{});
}
(function(){
  const g=document.getElementById("lblGps"), a=document.getElementById("lblAdd");
  if(g) g.textContent=W.gps;
  if(a) a.textContent=W.add;
})();


/* ---------- 手もとのアイコン（入口ごと） ----------
   道路なら交通標識のピクトグラム、鉄道なら電車、空なら機首。
   ------------------------------------------------- */
const DOCK_ICON = {
  michi: {
    // 正面から見た車
    gps:'<path d="M5 17v2.2M19 17v2.2"/><path d="M4 16.4V12l1.9-4.4A2 2 0 0 1 7.7 6.4h8.6a2 2 0 0 1 1.8 1.2L20 12v4.4a.6.6 0 0 1-.6.6H4.6a.6.6 0 0 1-.6-.6Z"/><path d="M4.4 12h15.2"/><circle cx="7.4" cy="14.3" r=".9"/><circle cx="16.6" cy="14.3" r=".9"/>',
    // 標識のポール
    spot:'<rect x="4.6" y="4" width="14.8" height="9.2" rx="1.4"/><path d="M12 13.2V21"/><path d="M8.6 8.6h6.8M12 6.4v4.4"/>'
  },
  tetsu: {
    // 電車の前面
    gps:'<rect x="5.6" y="3.4" width="12.8" height="14" rx="3"/><path d="M5.6 11.6h12.8"/><circle cx="9" cy="14.5" r="1"/><circle cx="15" cy="14.5" r="1"/><path d="M8 17.4 6 21M16 17.4 18 21"/>',
    spot:'<path d="M9.4 3.6 8 20.4M14.6 3.6 16 20.4"/><path d="M6.4 8h11.2M5.6 13.4h12.8M4.8 18.8h14.4"/>'
  },
  sora: {
    gps:'<path d="M12 2.6 13.6 10l7.4 3.4v1.8L13.6 13v4.6l2.6 2v1.6L12 20l-4.2 1.2v-1.6l2.6-2V13L3 15.2v-1.8L10.4 10Z"/>',
    spot:'<path d="M6.3 18.2a3.7 3.7 0 0 1 .5-7.37 5 5 0 0 1 9.2-1.9 4 4 0 0 1 4.3 3.95 4 4 0 0 1-4 4Z"/><path d="M3.2 20.9h7.4M13.4 20.9h7.4"/>'
  },
  fune: {
    gps:'<path d="M3.6 16.4 5 11.4a1.6 1.6 0 0 1 1.5-1.2h11a1.6 1.6 0 0 1 1.5 1.2l1.4 5"/><path d="M12 10.2V4.6M8.4 7h7.2"/><path d="M2.6 18.6c1.6 0 1.6 1.4 3.2 1.4s1.6-1.4 3.2-1.4 1.6 1.4 3.2 1.4 1.6-1.4 3.2-1.4 1.6 1.4 3.2 1.4 1.6-1.4 3.2-1.4"/>',
    spot:'<path d="M12 3.4v17.2"/><circle cx="12" cy="5.4" r="1.8"/><path d="M5.6 12.6c0 4 2.9 6.4 6.4 6.4s6.4-2.4 6.4-6.4"/><path d="M3.6 12.6h4M16.4 12.6h4"/>'
  },
  sanpai: {
    // 鳥居
    gps:'<path d="M3.6 5.4h16.8M5.6 8.6h12.8"/><path d="M6.6 5.4V20M17.4 5.4V20"/>',
    spot:'<path d="M12 21s6.4-5.6 6.4-11a6.4 6.4 0 1 0-12.8 0c0 5.4 6.4 11 6.4 11z"/><path d="M8.8 8.4h6.4M9.8 10.6h4.4"/>'
  },
  keiken: {
    gps:'<path d="M9 4 3.4 6.2v13.4L9 17.4l6 2.2 6-2.2V4L15 6.2Z"/><path d="M9 4v13.4M15 6.2v13.4"/>',
    spot:'<path d="M12 21s6.4-5.6 6.4-11a6.4 6.4 0 1 0-12.8 0c0 5.4 6.4 11 6.4 11z"/><circle cx="12" cy="9.8" r="2.3"/>'
  }
};
function dockIcons(){
  const set=(id,d)=>{
    const b=document.getElementById(id); if(!b||!d) return;
    const svg=b.querySelector("svg"); if(!svg) return;
    svg.innerHTML=d;
  };
  const ic=DOCK_ICON[APP]; if(!ic) return;
  set("btnGps", ic.gps);
  set("btnSpot", ic.spot);
}
dockIcons();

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
/* ---------- 帖（ちょう）── ひとつのアプリの中の「本」。下のボタンで入れ替える ---------- */
const BOOKS = [
  {id:"sanpai", title:"参拝手帳",      kinds:["shrine","temple","castle"]},
  {id:"sora",   title:"空旅",          kinds:["airport","flight"]},
  {id:"tetsu",  title:"鉄道手帳",      kinds:["station","line"]},
  {id:"michi",  title:"ドライブ道中記", kinds:["expressway","michinoeki","sapa"]},
  {id:"fune",   title:"船旅",          kinds:["port","goseninn"]},
  {id:"keiken", title:"経県値",        kinds:["pref","city"]}
];
function bookOf(id){ return BOOKS.find(b=>b.id===id); }
// 帖に書いてある順に並べて、ピンはいつも最後
function sortKinds(list){
  const ord=(BOOK&&BOOK.kinds)||[];
  return list.slice().sort((a,b)=>{
    if(a.isSpot!==b.isSpot) return a.isSpot?1:-1;
    return ord.indexOf(a.id)-ord.indexOf(b.id);
  });
}
let BOOK = (()=>{
  const fromPage = document.body.getAttribute("data-app");
  if(bookOf(fromPage)) return bookOf(fromPage);
  try{ const v=localStorage.getItem("keikencho.book"); if(bookOf(v)) return bookOf(v); }catch(e){}
  return BOOKS[0];
})();
let ONLY = BOOK.kinds.slice();
let KINDS = sortKinds(ALL_KINDS.filter(k=>ONLY.indexOf(k.id)>=0));
let APP_TITLE = BOOK.title;
// 入口の .html が何であれ、いまの帖の佇まいにそろえる
APP = BOOK.id;
W = WORDS[APP] || WORDS.index;
document.body.setAttribute("data-app", APP);
document.body.setAttribute("data-title", APP_TITLE);
document.title = APP_TITLE;
dockIcons();

/* ---------- すり合わせ用。座標を持っている分母を全部つなげたもの ---------- */
const ALL_PLACES_RAW = [].concat(
  SHRINES.map(m=>({name:m.name, lat:m.lat, lng:m.lng, kind:"shrine", kindLabel:"神社"})),
  TEMPLES.map(m=>({name:m.name, lat:m.lat, lng:m.lng, kind:"temple", kindLabel:"お寺"})),
  CASTLES.map(m=>({name:m.name, lat:m.lat, lng:m.lng, kind:"castle", kindLabel:"お城"})),
  AIRPORTS.map(m=>({name:m.name, lat:m.lat, lng:m.lng, kind:"airport", kindLabel:"空港"})),
  PORTS.map(m=>({name:m.name, lat:m.lat, lng:m.lng, kind:"port", kindLabel:"港"}))
);
let ALL_PLACES = ALL_PLACES_RAW.filter(p=>ONLY.indexOf(p.kind)>=0);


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
function photoSrc(id){
  // 名前にスラッシュか拡張子が入っていたら、このサイトの中のファイル（goshuin/01_….jpg）
  if(/[\/.]/.test(String(id))) return String(id);
  return "/_blob/"+id;
}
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
let q="";   // さがす言葉
let sortBy = (()=>{ try{ return localStorage.getItem("keikencho.sort")||"new"; }catch(e){ return "new"; } })();
function setSort(v){ sortBy=v; try{ localStorage.setItem("keikencho.sort",v); }catch(e){} render(true); }
const SORT_LABEL={new:"新しい順", old:"古い順", area:"エリア別"};
// 格（一の宮・国宝の天守…）での並べ方はやめた（2026-12-10 本人指示）
function sortsFor(k){
  if(k.mineOnly) return ["new","old","area"];
  return (k.master && k.master.some(m=>m.area)) ? ["area"] : [];
}
function nextSort(k){
  const a=sortsFor(k); if(!a.length) return sortBy;
  const i=a.indexOf(sortBy);
  return a[(i+1)%a.length] || a[0];
}
function sortNow(k){
  const a=sortsFor(k); if(!a.length) return "area";
  return a.indexOf(sortBy)>=0 ? sortBy : a[0];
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
// 帖を入れ替える（題も言葉も佇まいもまるごと変わる）
function setBook(id){
  const b=bookOf(id); if(!b) return;
  BOOK=b; APP=b.id; APP_TITLE=b.title;
  W = WORDS[APP] || WORDS.index;
  ONLY = b.kinds.slice();
  KINDS = sortKinds(ALL_KINDS.filter(k=>ONLY.indexOf(k.id)>=0));
  ALL_PLACES = ALL_PLACES_RAW.filter(p=>ONLY.indexOf(p.kind)>=0);
  cur = (KINDS.find(k=>!k.isSpot)||KINDS[0]).id;
  document.body.setAttribute("data-app", b.id);
  document.body.setAttribute("data-title", b.title);
  document.title = b.title;
  dockIcons();
  try{ localStorage.setItem("keikencho.book", b.id); }catch(e){}
  bookOpen=false;
  render(true); window.scrollTo({top:0});
}
let bookOpen=false;   // 帖のえらぶ画面が出ているか

// 帖だな ── 題を押すと下から出てくる。6冊が並ぶ
function openBookshelf(){
  sheetState=null;
  document.getElementById("sheetTitle").textContent="帖をえらぶ";
  const body=document.getElementById("sheetBody"); body.textContent="";
  const shelf=document.createElement("div"); shelf.className="shelf";
  BOOKS.forEach(b=>{
    const n=records.filter(r=>b.kinds.indexOf(r.kind)>=0).length;
    const card=document.createElement("button");
    card.className="shelf-b"+(b.id===BOOK.id?" on":"");
    card.setAttribute("data-book", b.id);
    const ic=document.createElement("img"); ic.src="icon-"+b.id+"-192.png"; ic.alt="";
    card.appendChild(ic);
    const nm=document.createElement("span"); nm.className="shelf-n mincho";
    nm.textContent=b.title; card.appendChild(nm);
    const cn=document.createElement("span"); cn.className="shelf-c num";
    cn.textContent = n ? n+" 枚" : "　";
    card.appendChild(cn);
    card.onclick=()=>{ closeSheet(); setBook(b.id); };
    shelf.appendChild(card);
  });
  body.appendChild(shelf);
  const t=document.createElement("button"); t.className="del";
  t.textContent="帳面のしまつ（書き出す・読み込む）";
  t.onclick=()=>{ openTools(); };
  body.appendChild(t);
  document.getElementById("sheetBg").hidden=false;
}
const VIEW_LABEL={stamp:"スタンプ", list:"一覧", map:"地図"};
function viewNow(){ return (view==="map" && cur!=="pref") ? "stamp" : view; }
let dispOpen=false;   // 表示のメニューが開いているか
const LS="keikencho.records.v1";
const YUKARI_ASK={
  temple:"この寺について、祀られているもの（本尊）／由緒と歴史／見どころ を、それぞれ1行で。全部で4行以内。前置きと結びは書かない。確かでないことは書かない。",
  castle:"この城について、だれが築いたか／歴史／見どころ を、それぞれ1行で。全部で4行以内。前置きと結びは書かない。確かでないことは書かない。",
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

/* ---------- 同梱の御朱印 ──────────────────────────────────
   iPhone 版（GitHub Pages）は db が無く、記録はこの端末の中に溜まる。
   まっさらな端末でも御朱印が並ぶように、同梱の goshuin.json を
   いちどだけ流し込む。消したものが返ってこないよう、印を残す。
   ------------------------------------------------------ */
const SEEDED = "keikencho.seeded.goshuin";
async function seedGoshuin(now){
  try{
    if(localStorage.getItem(SEEDED)) return now;
  }catch(e){ return now; }
  try{
    const r = await fetch("goshuin.json", {cache:"no-store"});
    if(!r.ok) return now;
    const d = await r.json();
    const rows = (d.records || d || []).filter(x => x && x.kind && x.name);
    if(!rows.length) return now;
    const have = new Set(now.map(x => x._id));
    const add = rows.filter(x => !have.has(x._id));
    const next = add.length ? now.concat(add) : now;
    if(add.length) lsWrite(next);
    try{ localStorage.setItem(SEEDED, "1"); }catch(e){}
    return next;
  }catch(e){ return now; }
}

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
    records=await seedGoshuin(lsRead());
    setStatus("この端末の中に溜めています（ブラウザのデータを消すと消えます）。");
  }
  // 前からある記録のうち、お寺のものを「お寺」に移す（2026-12-10 に神社と分けたため）
  records.forEach(r=>{ if(r && r.kind==="shrine" && TEMPLE_NAMES.has(r.name)) r.kind="temple"; });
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
  const RUSH = (APP==='michi') ? 10 : 18;
  for(let i=0;i<RUSH;i++){
    const a=(Math.PI*2/RUSH)*i + 0.26;
    const d=far*(0.72+Math.random()*0.5);
    const s=document.createElement("span"); s.className="rush";
    s.style.setProperty("--fx", Math.round(Math.cos(a)*d)+"px");
    s.style.setProperty("--fy", Math.round(Math.sin(a)*d)+"px");
    s.style.animationDelay=(i*6)+"ms";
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

function dropRing(el){
  const r=el.getBoundingClientRect();
  const d=document.createElement("div"); d.className="drop-ring";
  d.style.left=(r.left+r.width/2)+"px";
  d.style.top=(r.top+r.height/2)+"px";
  document.body.appendChild(d);
  setTimeout(()=>d.remove(), 700);
}

// 消したものを1つだけ覚えておく（もどす 用）
let lastRemoved=null;
async function undoRemove(){
  if(!lastRemoved) return;
  const rec=Object.assign({}, lastRemoved); lastRemoved=null;
  rec._id=null;
  await save(rec); render(true); toast("もどしました");
}

let toastT=null;
function toast(msg, fn, label){
  const el=document.getElementById("toast"); if(!el) return;
  el.textContent=msg; el.hidden=false;
  if(fn){
    const b=document.createElement("button"); b.className="toast-undo";
    b.textContent=label||"もどす";
    b.onclick=()=>{ el.classList.remove("on"); setTimeout(()=>{el.hidden=true;},260); fn(); };
    el.appendChild(b);
  }
  requestAnimationFrame(()=>el.classList.add("on"));
  clearTimeout(toastT);
  toastT=setTimeout(()=>{
    el.classList.remove("on");
    setTimeout(()=>{ el.hidden=true; }, 260);
  }, 1900);
}

/* ---------- GitHub（ヴォルト）へ そのまま流す ----------
   セーブのボタンは作らない。足した・直した・消した その場で送る。
   送り先＝非公開のヴォルト（mybrain）の 記録.json。
   Mac の同期（10分おき）が引いてきて、ノートに直す。
   鍵（トークン）はこの端末の中だけ。コードには入っていない。
   ------------------------------------------------------- */
const GH = {
  repo: "trunk1234-prog/mybrain",
  path: "_参照ファイル/アプリ/旅ログ/記録.json",
  branch: "main",
  tokenKey: "keikencho.gh.token"
};
let ghSha=null, ghTimer=null, ghOkuru=false, ghNokori=false;
function ghToken(){ try{ return localStorage.getItem(GH.tokenKey)||""; }catch(e){ return ""; } }
function ghAru(){ return !!ghToken(); }
function ghShirase(t){ const el=document.getElementById("ghState"); if(el) el.textContent=t; }

async function ghYobu(method, body){
  const r = await fetch("https://api.github.com/repos/"+GH.repo+"/contents/"+
                        encodeURI(GH.path)+(method==="GET"? "?ref="+GH.branch : ""), {
    method,
    headers: {"Authorization":"Bearer "+ghToken(),
              "Accept":"application/vnd.github+json",
              "X-GitHub-Api-Version":"2022-11-28"},
    body: body? JSON.stringify(body) : undefined
  });
  return r;
}
function ghB64(obj){
  const s=JSON.stringify(obj, null, 1);
  return btoa(String.fromCharCode(...new TextEncoder().encode(s)));
}
async function ghOkuruIma(){
  if(!ghAru()) return;
  if(ghOkuru){ ghNokori=true; return; }
  ghOkuru=true;
  try{
    if(ghSha===null){
      const g=await ghYobu("GET");
      if(g.status===200){ const j=await g.json(); ghSha=j.sha; }
      else if(g.status===404){ ghSha=""; }
      else { ghShirase("つながりません（"+g.status+"）"); ghOkuru=false; return; }
    }
    const body={ message:"旅ログ "+new Date().toISOString().slice(0,16).replace("T"," "),
                 content: ghB64({v:1, 書いた:new Date().toISOString(), records}),
                 branch: GH.branch };
    if(ghSha) body.sha=ghSha;
    let r=await ghYobu("PUT", body);
    if(r.status===409 || r.status===422){      // 先に誰かが書いていた
      ghSha=null; ghOkuru=false; ghNokori=false; return ghOkuruIma();
    }
    if(r.ok){ const j=await r.json(); ghSha=j.content && j.content.sha; ghShirase("オブに入れました"); }
    else { ghShirase("送れませんでした（"+r.status+"）"); }
  }catch(e){ ghShirase("圏外です。つながったら送ります"); }
  ghOkuru=false;
  if(ghNokori){ ghNokori=false; ghOkuruIma(); }
}
function ghNagasu(){                       // 連打をまとめて1回にする
  if(!ghAru()) return;
  clearTimeout(ghTimer);
  ghTimer=setTimeout(ghOkuruIma, 1500);
}
window.addEventListener("online", ()=>{ if(ghAru()) ghOkuruIma(); });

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
  ghNagasu();
  render(); return true;
}
async function remove(rec){
  if(db){ try{ await db.doc("records/"+rec._id).delete(); }catch(e){} }
  records=records.filter(r=>r._id!==rec._id);
  if(!db) lsWrite(records);
  ghNagasu();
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
const COUNTLESS = {shrine:true, temple:true};
const SHAPE = {
  shrine:"circle", spot:"circle", port:"circle-dot",
  pref:"square", city:"square",
  line:"rail", station:"kippu",
  flight:"boarding", airport:"boarding",
  expressway:"sapa", michinoeki:"sapa", sapa:"sapa"
};
// 経県値の5段階（色は飾り。段階の言葉も必ず出す＝色だけに頼らない）
const LV_COLOR = {5:"#b5362a", 4:"#c47a1c", 3:"#3f7f4c", 2:"#2d6f99", 1:"#7d8288"};

function boardingSVG(name, o){
  // 搭乗券 ── 帯・3レターコード・ミシン目・半券
  const done=!!o.done;
  const code=(o.code||"").slice(0,4);
  const date=(o.bot||"");
  const area=(o.area||"");
  const ink  = done ? "var(--shu)" : "var(--sumi-3)";
  const band = done ? "var(--shu)" : "var(--keisen)";
  const onBand = done ? "#fff" : "var(--sumi-3)";
  const op = done ? "1" : ".5";
  const n=name.replace(/空港$/,"");
  const len=[...n].length;
  const fs = len<=3?15 : len<=4?13 : len<=5?11 : len<=7?9 : 7.6;
  const bars = done
    ? Array.from({length:13},(_,i)=>`<rect x="${9+i*2.6}" y="40" width="${i%3?0.9:1.7}" height="42" fill="${ink}"/>`).join("")
    : "";
  return `
<svg viewBox="0 0 200 100" class="stamp-svg" style="opacity:${op}" aria-hidden="true"
     font-family="'Zen Kaku Gothic New',sans-serif">
  <rect x="2" y="2" width="196" height="96" rx="7" fill="${done?'#fff':'none'}" stroke="${ink}" stroke-width="2"/>
  <path d="M2 24 H198" stroke="none"/>
  <path d="M9 2 H191 a7 7 0 0 1 7 7 V24 H2 V9 a7 7 0 0 1 7 -7 Z" fill="${band}"/>
  <text x="12" y="17" font-size="8.4" fill="${onBand}" letter-spacing="1.6" font-weight="700">BOARDING PASS</text>
  <path d="M190 10 l-9 4 4 1 1 4 4 -9Z" fill="${onBand}"/>
  <!-- 半券の切れ目 -->
  <path d="M140 24 V98" stroke="${ink}" stroke-width="1.2" stroke-dasharray="3 3"/>
  <!-- 左 ── コードと名前 -->
  <text x="54" y="58" font-size="25" fill="${ink}" font-weight="700" letter-spacing="1"
        font-family="'Roboto Mono',monospace">${esc(code)}</text>
  <text x="54" y="74" font-size="${fs}" fill="${ink}" letter-spacing="0.6">${esc(n)}</text>
  ${area?`<text x="54" y="86" font-size="6.4" fill="${ink}" opacity=".75" letter-spacing="0.5">${esc(area)}</text>`:""}
  ${bars}
  <!-- 右 ── 半券 -->
  <text x="148" y="40" font-size="5.6" fill="${ink}" opacity=".8" letter-spacing="1">AIRPORT</text>
  <text x="148" y="56" font-size="15" fill="${ink}" font-weight="700"
        font-family="'Roboto Mono',monospace">${esc(code)}</text>
  ${date?`<text x="148" y="72" font-size="5.6" fill="${ink}" opacity=".8" letter-spacing="1">DATE</text>
          <text x="148" y="84" font-size="7.4" fill="${ink}" font-family="'Roboto Mono',monospace">${esc(date)}</text>`:""}
</svg>`;
}

function kippuSVG(name, o){
  // 硬券 ── 厚紙の切符。左右に改札鋏の切り欠き
  const done=!!o.done, ink = done ? "var(--shu)" : "var(--sumi-3)";
  const op = done ? "1" : ".48";
  const n=name.replace(/駅$/,"");
  const len=[...n].length;
  const fs = len<=2?30 : len<=3?25 : len<=4?20 : len<=5?16.5 : len<=7?13 : 11;
  const sub=(o.top||""), date=(o.bot||"");
  return `
<svg viewBox="0 0 160 100" class="stamp-svg" style="opacity:${op}" aria-hidden="true">
  <rect x="3" y="3" width="154" height="94" fill="${done?'var(--paper-2)':'none'}" stroke="${ink}" stroke-width="2.4"/>
  <rect x="8" y="8" width="144" height="84" fill="none" stroke="${ink}" stroke-width="0.8"/>
  <path d="M3 38 a7 7 0 0 0 0 24" fill="var(--paper)" stroke="${ink}" stroke-width="2"/>
  <path d="M157 38 a7 7 0 0 1 0 24" fill="var(--paper)" stroke="${ink}" stroke-width="2"/>
  <g text-anchor="middle" font-family="'Shippori Mincho','Hiragino Mincho ProN',serif" font-weight="600">
    ${sub?`<text x="80" y="26" font-size="7.2" fill="${ink}" letter-spacing="1.4">${esc(sub)}</text>`:""}
    <text x="80" y="${56+fs*0.16}" font-size="${fs}" fill="${ink}" letter-spacing="1.4">${esc(n)}</text>
    <text x="80" y="72" font-size="7" fill="${ink}" letter-spacing="2">駅</text>
    ${date?`<text x="80" y="86" font-size="7" fill="${ink}" font-family="'Roboto Mono',monospace">${esc(date)}</text>`:""}
  </g>
</svg>`;
}
function railSVG(name, o){
  // 線路の輪 ── 外周がレールと枕木になった丸いスタンプ
  const done=!!o.done, ink = done ? "var(--shu)" : "var(--sumi-3)";
  const op = done ? "1" : ".48";
  const n=name.replace(/新幹線$/,"");
  const isSk = /新幹線$/.test(name);
  const len=[...n].length;
  const fs = len<=2?28 : len<=3?23 : len<=4?18.5 : len<=5?15.5 : len<=7?12.5 : 10.5;
  const sub=(o.top||""), memo=(o.memo||"");
  const R1=46.5, R2=37.5;
  let ties="";
  for(let i=0;i<40;i++){
    const a=(Math.PI*2/40)*i;
    const x1=50+Math.cos(a)*R2, y1=50+Math.sin(a)*R2;
    const x2=50+Math.cos(a)*R1, y2=50+Math.sin(a)*R1;
    ties+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${ink}" stroke-width="1.5" opacity=".6"/>`;
  }
  const uid="r"+Math.random().toString(36).slice(2,7);
  return `
<svg viewBox="0 0 100 100" class="stamp-svg" style="opacity:${op}" aria-hidden="true">
  <defs><path id="${uid}b" d="M 50,50 m -28,0 a 28,28 0 0,0 56,0" fill="none"/></defs>
  ${ties}
  <circle cx="50" cy="50" r="${R1}" fill="none" stroke="${ink}" stroke-width="2.6"/>
  <circle cx="50" cy="50" r="${R2}" fill="none" stroke="${ink}" stroke-width="2.6"/>
  <circle cx="50" cy="50" r="33" fill="${done?'var(--paper)':'none'}" stroke="none"/>
  <g text-anchor="middle" font-family="'Shippori Mincho','Hiragino Mincho ProN',serif" font-weight="600">
    ${isSk?`<text x="50" y="35" font-size="6.6" fill="${ink}" letter-spacing="1.6">新幹線</text>`:""}
    <text x="50" y="${(isSk?54:53)+fs*0.14}" font-size="${fs}" fill="${ink}" letter-spacing="1">${esc(n)}</text>
    ${sub?`<text x="50" y="68" font-size="5.8" fill="${ink}" letter-spacing="0.8"
        font-family="'Zen Kaku Gothic New',sans-serif" opacity=".85">${esc(sub)}</text>`:""}
    ${memo?`<text font-size="5.2" fill="${ink}" letter-spacing="0.4" opacity=".8"
        font-family="'Zen Kaku Gothic New',sans-serif"><textPath href="#${uid}b" startOffset="50%">${esc(memo)}</textPath></text>`:""}
  </g>
</svg>`;
}
function signSVG(name, o){
  // 高速道路の案内標識 ── 白い外枠に緑の板。少し浮いて見える
  const done=!!o.done;
  const GREEN="var(--road-green)", DEEP="var(--road-green-deep)";
  const op = done ? "1" : ".52";
  const ink = done ? "#fff" : "var(--sumi-3)";
  const plate = done ? GREEN : "none";
  const frame = done ? "#ffffff" : "var(--keisen)";
  const edge  = done ? "rgba(255,255,255,.55)" : "var(--sumi-3)";
  const n=name.replace(/(自動車道|道路|高速道路)$/,"").replace(/^道の駅/,"");
  const len=[...n].length;
  const fs = len<=3?22 : len<=4?18.5 : len<=5?15.6 : len<=6?13.2 : len<=8?10.8 : len<=10?9 : 7.8;
  const sub=(o.top||""), memo=(o.memo||""), date=(o.bot||"");
  const lines = len>=11 ? wrap2(n) : [n];
  const txt = lines.length===2
    ? `<text x="65" y="51" font-size="${fs}" fill="${ink}">${esc(lines[0])}</text>
       <text x="65" y="${51+fs*1.2}" font-size="${fs}" fill="${ink}">${esc(lines[1])}</text>`
    : `<text x="65" y="${57+fs*0.12}" font-size="${fs}" fill="${ink}">${esc(n)}</text>`;
  return `
<svg viewBox="0 0 130 100" class="stamp-svg" style="opacity:${op}" aria-hidden="true">
  <rect x="2" y="5" width="126" height="90" rx="13" fill="${frame}"
        stroke="${done?'none':'var(--keisen)'}" stroke-width="2"/>
  <rect x="8" y="11" width="114" height="78" rx="8" fill="${plate}"
        stroke="${done?'none':'var(--sumi-3)'}" stroke-width="${done?0:1.4}"/>
  ${done?`<rect x="8" y="78" width="114" height="11" rx="0" fill="${DEEP}" opacity=".45"/>
          <rect x="8" y="11" width="114" height="78" rx="8" fill="none" stroke="${edge}" stroke-width="1.4"/>`:""}
  <g text-anchor="middle" font-family="'Zen Kaku Gothic New',sans-serif" font-weight="700">
    ${sub?`<text x="65" y="29" font-size="7.2" fill="${ink}" letter-spacing="1.4" font-weight="500" opacity=".95">${esc(sub)}</text>`:""}
    ${txt}
    ${(date||memo)?`<text x="65" y="83" font-size="6.2" fill="${ink}" letter-spacing="0.6" font-weight="400" opacity=".92">${esc(date||memo)}</text>`:""}
  </g>
  <path d="M101 27 h13 M108 22.6 l6.4 4.4 -6.4 4.4" fill="none" stroke="${ink}" stroke-width="1.7"
        stroke-linecap="round" stroke-linejoin="round" opacity="${done?'.95':'.55'}"/>
</svg>`;
}
function sapaSVG(name, o){
  // 道路の案内標識 ── 白地の板／色の四角にピクト／色の帯／名前
  const done=!!o.done;
  const GREEN="var(--road-green)", BLUE="var(--road-blue)";
  const isMich = /道の駅/.test(name) || cur==="michinoeki";
  const isWay  = cur==="expressway";
  const isSA   = /SA|サービスエリア/.test(name);
  const C = isMich ? BLUE : GREEN;
  const c = done ? C : "var(--sumi-3)";
  const paper = done ? "#fff" : "none";
  const ink = done ? "#1b1a17" : "var(--sumi-3)";
  const on = done ? "#fff" : c;
  const op = done ? "1" : ".5";
  const badge = isMich ? "道の駅" : isWay ? "高速道路" : (isSA ? "サービスエリア" : "パーキングエリア");
  const n = name.replace(/^道の駅\s*/,"")
                .replace(/(サービスエリア|SA|パーキングエリア|PA)$/,"")
                .replace(/(自動車道|高速道路|道路)$/,"");
  const len=[...n].length;
  const fs = len<=4?15 : len<=6?12.4 : len<=8?10.2 : len<=10?8.6 : 7.4;
  const bs = badge.length>=6 ? 6.6 : 8.4;
  // 四角の中のピクト
  let pic="";
  if(isWay){
    pic = `<g stroke="${on}" stroke-width="2" fill="none" stroke-linejoin="round">
      <path d="M20 46 L26 20 h8 l6 26"/><path d="M30 24 v4 M30 32 v4 M30 40 v4"/></g>`;
  }else{
    pic = `<text x="21" y="44" font-size="20" fill="${on}" font-weight="700"
            font-family="'BIZ UDPGothic','Hiragino Sans','Zen Kaku Gothic New',sans-serif" text-anchor="middle">P</text>
      <g stroke="${on}" stroke-width="1.8" stroke-linecap="round" fill="none">
        <path d="M34 24 v7 a2.4 2.4 0 0 0 2.4 2.4 v14"/><path d="M31.4 24 v6"/><path d="M36.6 24 v6"/>
        <path d="M44 24 c2.4 1.6 2.4 6.6 0 8.2 v15.2"/></g>`;
  }
  const foot = isWay ? (done?"走ったことがある":"まだ") : (done?"立ち寄りずみ":"この先");
  return `
<svg viewBox="0 0 130 100" class="stamp-svg" style="opacity:${op}" aria-hidden="true">
  <rect x="3" y="8" width="124" height="84" rx="2" fill="${paper}" stroke="${c}" stroke-width="2.2"/>
  <rect x="9" y="16" width="40" height="40" rx="2" fill="${done?c:'none'}" stroke="${c}" stroke-width="1.6"/>
  ${pic}
  <rect x="55" y="16" width="66" height="13" rx="1.6" fill="${done?c:'none'}" stroke="${c}" stroke-width="1.2"/>
  <text x="88" y="26" font-size="${bs}" fill="${on}" text-anchor="middle"
        letter-spacing="${badge.length>=6?'1':'2.4'}"
        font-family="'BIZ UDPGothic','Hiragino Sans','Zen Kaku Gothic New',sans-serif" font-weight="700">${esc(badge)}</text>
  <text x="88" y="${len<=6?46:44}" font-size="${fs}" fill="${ink}" text-anchor="middle"
        font-family="'BIZ UDPGothic','Hiragino Sans','Zen Kaku Gothic New',sans-serif" font-weight="700">${esc(n)}</text>
  ${o.bot?`<text x="88" y="56" font-size="6" fill="${c}" text-anchor="middle"
        font-family="'Roboto Mono',monospace" opacity=".85">${esc(o.bot)}</text>`:""}
  <rect x="9" y="64" width="112" height="20" rx="1.6" fill="none" stroke="${c}" stroke-width="1.2"/>
  <text x="65" y="78" font-size="8" fill="${ink}" text-anchor="middle" letter-spacing="1"
        font-family="'BIZ UDPGothic','Hiragino Sans','Zen Kaku Gothic New',sans-serif" font-weight="500">${foot}</text>
</svg>`;
}
function waySignSVG(name, o){
  // 高速道路の標識 ── 上は白地に緑の路線番号、下は緑地に白の路線名
  const done=!!o.done;
  const G="var(--road-green)";
  const op = done ? "1" : ".5";
  const g  = done ? G : "var(--sumi-3)";
  const face = done ? G : "none";
  const onFace = done ? "#fff" : "var(--sumi-3)";
  const no = (typeof EX_NO!=="undefined" && EX_NO[name]) || "";
  const nick = (typeof EX_NICK!=="undefined" && EX_NICK[name]) || "";
  const sh = nick || name.replace(/自動車道$/,"道").replace(/高速道路$/,"").replace(/道路$/,"");
  const len=[...sh].length;
  const fs = len<=2?30 : len<=3?26 : len<=4?21 : len<=5?17.5 : len<=6?15 : len<=8?11.6 : 9.8;
  const top = no || "高速";
  return `
<svg viewBox="0 0 130 100" class="stamp-svg" style="opacity:${op}" aria-hidden="true">
  <rect x="4" y="9" width="122" height="82" fill="none" stroke="${g}" stroke-width="2.2"/>
  <rect x="4" y="9" width="122" height="27" fill="${done?'#fff':'none'}" stroke="${g}" stroke-width="2.2"/>
  <text x="65" y="28" font-size="14" fill="${g}" text-anchor="middle" letter-spacing="1.4"
        font-family="'BIZ UDPGothic','Hiragino Sans','Zen Kaku Gothic New',sans-serif" font-weight="700">${esc(top)}</text>
  <rect x="4" y="36" width="122" height="55" fill="${face}" stroke="${g}" stroke-width="2.2"/>
  <text x="65" y="${68+fs*0.12}" font-size="${fs}" fill="${onFace}" text-anchor="middle" letter-spacing="2"
        font-family="'BIZ UDPGothic','Hiragino Sans','Zen Kaku Gothic New',sans-serif" font-weight="700">${esc(sh)}</text>
  ${o.bot?`<text x="65" y="86" font-size="6" fill="${onFace}" text-anchor="middle" opacity=".85"
        font-family="'Roboto Mono',monospace">${esc(o.bot)}</text>`:""}
</svg>`;
}
function stampSVG(name, opts){
  if((opts&&opts.shape)==="boarding") return boardingSVG(name, opts||{});
  if(cur==="expressway") return waySignSVG(name, opts||{});
  if((opts&&opts.shape)==="sign") return signSVG(name, opts||{});
  if((opts&&opts.shape)==="sapa") return sapaSVG(name, opts||{});
  if((opts&&opts.shape)==="kippu") return kippuSVG(name, opts||{});
  if((opts&&opts.shape)==="rail") return railSVG(name, opts||{});
  const o=opts||{};
  const shape=o.shape||"circle";
  const top=(o.top||"").slice(0,16);
  const bot=(o.bot||"").slice(0,16);
  const done=!!o.done;
  const col = o.color || (done ? "var(--shu)" : "var(--sumi-3)");
  const inkOnFill = (o.shape==="shield" && done) ? "#fff" : col;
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
    ? `<text x="50" y="${cy-2}" font-size="${fs}" fill="${inkOnFill}">${esc(lines[0])}</text>
       <text x="50" y="${cy-2+fs*1.18}" font-size="${fs}" fill="${inkOnFill}">${esc(lines[1])}</text>`
    : `<text x="50" y="${cy+fs*0.34}" font-size="${fs}" fill="${inkOnFill}">${esc(n)}</text>`;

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
    const fill = done ? col : "none";
    frame = `<path d="M 50,4 L 93,17 V 52 C 93,76 73,89 50,96 27,89 7,76 7,52 V 17 Z"
                 fill="${fill}" stroke="${col}" stroke-width="2.8"/>
             <path d="M 50,10.5 L 87,21.6 V 52 C 87,72.5 70,84 50,90.2 30,84 13,72.5 13,52 V 21.6 Z"
                 fill="none" stroke="${done?'#fff':col}" stroke-width="0.8"/>`;
  }

  // 上下の小さい字（丸は弧に沿って、ほかは直線で）
  let tb="";
  if(shape==="circle"||shape==="circle-dot"){
    tb = `${top?`<text font-size="6.4" fill="${col}" letter-spacing="0.6"><textPath href="#${uid}t" startOffset="50%">${esc(top)}</textPath></text>`:""}
          ${bot?`<text font-size="6" fill="${col}" letter-spacing="0.5"><textPath href="#${uid}b" startOffset="50%">${esc(bot)}</textPath></text>`:""}`;
  }else{
    const ty = shape==="ticket" ? 31 : (shape==="shield" ? 29 : 24);
    const by = shape==="ticket" ? 72 : (shape==="shield" ? 80 : 81);
    tb = `${top?`<text x="50" y="${ty}" font-size="6.4" fill="${inkOnFill}" letter-spacing="0.8">${esc(top)}</text>`:""}
          ${bot?`<text x="50" y="${by}" font-size="6" fill="${inkOnFill}" letter-spacing="0.6">${esc(bot)}</text>`:""}`;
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


/* ---------- 日本地図 ----------
   出典＝Natural Earth（パブリックドメイン）。
   形は Douglas-Peucker で簡略化したもの。
   ------------------------------------------------- */
const JP_GEO={"vb":"0 0 1000 1148","pref":{"北海道":{"p":["M916 74L919 74 918 75 912 73 913 73 916 74Z","M997 115L1000 116 994 119 991 119 989 122 988 125 987 127 984 126 977 127 974 129 970 129 969 130 969 131 971 132 970 133 969 133 967 134 964 134 965 136 965 137 960 137 957 136 957 134 955 134 953 135 952 137 954 140 953 140 946 139 941 140 937 138 936 136 934 136 928 137 922 140 915 145 911 149 904 154 902 158 892 173 891 178 891 182 891 184 890 189 888 191 887 194 885 192 882 189 875 184 866 182 857 177 853 175 845 170 840 165 836 165 832 163 830 160 825 158 821 157 817 157 808 160 801 165 793 169 790 173 788 174 787 174 786 172 788 172 789 172 786 170 785 167 778 160 775 159 772 159 767 159 764 161 760 167 758 171 758 174 758 176 760 177 765 181 769 184 777 183 779 185 782 189 785 191 788 195 790 196 794 197 798 201 794 202 791 205 789 206 781 203 779 203 776 204 776 203 778 201 777 200 776 200 774 199 774 200 772 204 768 206 765 207 764 209 765 214 764 215 763 216 757 218 756 219 755 222 751 221 750 222 747 220 745 213 746 207 749 203 749 201 751 200 751 197 752 197 752 195 752 193 752 191 747 184 742 183 740 180 737 177 735 173 738 167 739 162 738 158 739 156 740 154 742 154 747 153 750 151 751 150 753 146 754 146 757 149 758 149 759 149 759 146 760 145 762 142 768 136 769 135 767 132 765 129 760 125 760 123 761 119 764 118 765 118 766 116 767 116 773 120 776 123 779 124 780 126 785 125 790 124 789 126 790 127 797 129 799 128 802 125 805 123 808 119 808 117 808 114 805 108 805 107 806 105 805 102 805 101 804 98 806 93 808 92 812 91 815 89 817 85 818 83 818 79 818 67 818 65 822 59 824 47 823 41 822 34 821 31 815 19 814 17 815 15 816 13 818 10 817 6 817 4 818 4 819 4 819 6 825 5 827 4 828 2 829 0 830 0 831 1 832 3 834 3 835 6 843 12 856 27 860 34 862 35 864 39 873 47 874 48 876 50 890 61 892 62 893 63 894 65 901 68 910 72 906 72 908 74 908 76 909 76 911 77 918 77 920 75 925 75 928 76 926 78 925 80 927 81 929 79 930 76 931 76 932 76 931 78 932 80 933 81 935 83 937 84 945 86 953 87 957 85 966 76 973 71 975 67 977 65 978 64 979 63 980 66 980 69 979 71 977 74 975 78 970 85 969 89 969 90 969 91 967 94 969 99 974 104 978 116 981 120 980 120 977 118 976 117 975 118 978 120 977 120 978 121 981 122 984 122 987 124 987 123 986 122 989 118 992 117 993 116 996 116 997 115Z","M726 177L726 178 725 181 724 185 723 186 722 187 721 187 721 186 720 182 720 180 722 179 726 177Z","M978 104L980 106 978 107 976 108 976 107 978 106 973 103 978 104Z","M803 19L804 20 803 21 800 23 796 20 795 19 796 18 795 17 796 15 798 15 801 16 803 19Z","M791 4L792 4 792 5 792 11 791 14 791 12 789 9 789 5 788 3 789 3 789 4 791 4Z"],"c":[858,116]},"青森":{"p":["M743 275L743 269 742 266 739 266 739 265 741 263 742 263 743 262 744 262 745 258 747 257 751 258 754 256 755 256 757 255 758 251 760 243 762 245 762 243 763 243 763 242 761 242 760 241 760 242 760 240 759 238 756 237 757 237 759 237 759 236 760 230 766 234 767 234 768 233 768 232 769 232 771 232 773 234 774 235 773 238 774 242 775 250 776 252 778 253 780 253 783 250 784 249 783 248 784 247 782 247 783 246 784 244 787 245 788 246 788 248 792 249 793 250 795 251 797 249 799 245 800 238 801 236 800 233 798 230 796 229 795 231 796 230 796 231 792 234 788 234 787 235 783 235 781 237 779 236 779 234 779 233 781 226 782 222 785 218 785 215 789 218 792 218 794 219 798 223 801 225 803 225 806 224 809 221 809 224 808 227 806 235 807 237 806 243 806 248 808 259 808 262 811 268 812 269 814 269 819 274 815 276 813 279 809 278 805 280 802 279 793 284 789 287 786 285 788 278 787 276 786 275 787 273 783 271 781 272 780 273 777 275 774 276 771 275 769 276 763 272 761 273 759 274 751 274 748 273 745 275 743 275Z"],"c":[782,256]},"岩手":{"p":["M819 274L822 277 826 286 825 287 825 288 827 290 828 291 826 292 826 293 826 294 831 298 831 301 830 302 832 304 833 312 832 313 832 317 831 319 831 320 833 318 834 318 834 321 836 322 834 326 831 327 832 328 833 328 834 326 835 327 835 328 835 329 832 330 830 331 831 332 829 334 831 334 832 333 832 334 829 336 830 337 828 337 828 339 831 339 831 340 830 341 828 341 828 342 830 342 829 343 826 344 829 347 828 347 826 347 825 347 827 349 825 349 827 351 826 351 822 351 821 350 822 353 821 353 820 354 821 354 821 355 819 353 819 352 818 352 817 353 817 354 813 353 811 353 810 354 810 357 809 359 809 362 807 364 803 362 799 365 795 363 794 361 795 360 789 359 781 355 779 355 780 350 779 347 778 346 779 344 780 343 779 342 779 339 776 336 774 331 778 323 780 320 781 317 780 313 782 310 780 308 780 307 781 305 783 305 784 305 782 300 782 295 783 293 783 288 784 286 786 285 788 286 790 287 793 284 802 279 805 280 809 278 813 279 815 276 819 274Z"],"c":[805,320]},"宮城":{"p":["M817 354L817 356 819 360 817 358 815 359 815 362 812 365 814 367 814 368 813 368 809 370 810 371 813 372 812 374 810 375 812 377 813 378 813 380 812 379 811 381 811 382 810 383 810 385 812 384 813 385 812 385 811 386 812 387 812 389 813 390 812 392 809 390 810 389 808 388 808 386 806 386 804 384 798 385 797 386 797 389 796 389 795 386 793 387 791 389 793 389 793 390 791 391 789 395 786 404 786 408 786 412 784 412 783 413 783 417 782 418 779 418 780 419 778 418 776 417 775 416 775 414 774 412 771 411 767 412 765 409 763 409 759 409 757 408 758 404 762 402 765 398 766 391 768 387 770 385 771 382 771 380 770 379 770 376 769 372 769 371 771 371 772 371 772 365 769 359 771 359 774 358 779 355 781 355 789 359 795 360 794 361 795 363 799 365 803 362 807 364 809 362 809 359 810 357 810 354 811 353 813 353 817 354Z"],"c":[786,383]},"秋田":{"p":["M740 346L742 338 743 337 745 334 748 325 748 313 747 308 744 305 742 304 740 304 739 306 735 306 733 302 733 301 732 300 732 299 732 298 738 300 741 297 745 291 745 289 745 288 746 285 747 279 743 275 745 275 748 273 751 274 759 274 761 273 763 272 769 276 771 275 774 276 777 275 780 273 781 272 783 271 787 273 787 274 786 275 787 276 788 278 786 285 784 286 783 288 783 293 782 295 782 300 784 305 783 305 781 305 780 307 780 308 782 310 780 313 781 317 780 320 778 323 774 331 776 336 779 339 779 342 780 343 779 344 778 346 779 347 780 350 779 355 774 358 769 359 766 358 765 357 764 354 760 352 755 351 753 350 750 349 747 346 744 347 740 346Z"],"c":[763,312]},"山形":{"p":["M726 377L728 371 729 369 733 366 736 362 740 346 744 347 747 346 751 350 753 350 755 351 760 352 763 353 765 357 766 358 769 359 772 365 772 371 771 371 769 371 769 372 770 376 770 379 771 380 771 382 770 385 768 387 766 391 765 398 762 402 758 404 757 413 757 417 757 419 755 420 753 420 750 421 748 419 745 419 743 416 736 417 733 416 729 413 729 411 730 406 730 404 731 402 732 395 736 395 739 393 740 391 739 388 737 387 735 387 733 385 732 384 732 379 726 377Z"],"c":[749,383]},"福島":{"p":["M786 412L789 417 790 421 790 424 790 425 791 440 790 448 790 453 787 462 786 463 782 465 781 466 780 468 772 466 770 464 770 465 770 468 767 471 765 471 758 465 756 464 756 460 754 459 753 457 750 454 742 452 739 453 736 456 731 457 724 462 721 463 718 465 711 464 712 458 712 453 711 450 710 450 709 448 710 444 711 441 710 438 712 436 718 435 719 434 720 433 726 433 725 426 733 416 736 417 743 416 745 419 748 419 751 421 753 420 755 420 757 418 757 408 759 409 763 409 765 409 767 412 771 411 774 412 775 414 775 416 776 417 779 419 780 418 779 418 782 418 783 417 783 413 783 412 786 412Z"],"c":[755,440]},"茨城":{"p":["M780 468L778 473 776 481 773 487 772 491 773 495 772 496 770 499 771 505 774 513 780 525 783 529 780 528 776 523 770 520 763 520 759 522 754 523 751 522 744 519 743 518 737 510 734 510 732 507 730 503 733 503 736 502 739 498 741 497 743 495 746 494 750 493 752 493 753 492 756 486 755 478 757 475 756 473 756 464 758 465 765 471 767 471 770 468 770 465 770 464 772 466 780 468Z"],"c":[775,496]},"栃木":{"p":["M721 500L717 495 716 494 721 483 721 482 717 481 715 479 716 475 716 473 718 470 716 468 718 465 721 463 724 462 731 457 736 456 740 453 744 453 750 454 754 457 754 459 756 461 756 473 757 475 755 478 756 486 753 492 752 493 749 493 746 494 743 495 741 497 739 498 736 502 733 503 730 503 728 500 724 499 721 500Z"],"c":[747,465]},"群馬":{"p":["M706 458L708 460 709 462 711 463 711 464 718 465 716 468 718 470 716 473 716 475 715 479 717 481 721 482 721 483 719 487 718 490 717 493 717 495 721 500 724 499 728 501 730 502 731 506 726 504 724 504 722 505 718 502 715 502 707 500 704 504 703 507 691 513 689 516 685 513 685 508 683 506 683 505 684 505 685 504 684 500 686 497 685 493 684 492 678 493 675 491 675 489 676 483 677 480 680 479 680 477 684 476 690 474 693 473 694 471 697 470 698 469 698 467 700 465 700 462 703 461 706 458Z"],"c":[698,473]},"埼玉":{"p":["M707 500L715 502 718 502 722 505 724 504 726 504 731 506 733 509 735 510 736 512 738 518 740 520 740 522 740 526 735 525 733 526 730 526 728 527 725 528 725 526 724 526 720 528 719 527 714 525 704 522 702 521 700 522 698 523 696 523 693 522 689 520 689 516 690 513 703 507 704 504 707 500Z"],"c":[710,503]},"千葉":{"p":["M783 528L784 529 783 531 782 530 777 531 777 530 774 531 767 538 764 542 762 548 764 552 763 558 762 559 761 558 760 561 758 560 758 561 757 561 756 562 751 562 750 563 750 564 745 567 744 569 744 571 742 573 739 574 738 573 738 572 737 571 735 571 735 570 737 569 738 569 739 569 740 568 740 567 738 567 739 565 738 561 738 560 738 557 740 556 740 555 739 554 739 552 736 551 738 550 739 548 741 549 741 548 741 545 746 543 749 539 750 538 749 538 749 536 745 532 743 532 742 532 743 534 741 535 740 534 740 531 740 526 740 521 737 513 735 510 737 510 743 518 744 519 751 522 754 523 759 522 763 520 770 520 776 523 780 528 783 528Z"],"c":[770,543]},"東京":{"p":["M740 534L739 534 738 535 738 534 737 534 736 536 735 533 735 534 737 539 736 541 732 539 725 535 724 535 723 536 722 536 723 538 722 539 722 541 722 542 719 538 713 537 711 535 703 531 701 528 699 524 698 523 700 522 702 521 704 522 714 525 719 527 720 528 724 526 725 526 725 528 728 527 730 526 733 526 735 525 740 526 740 531 740 534Z","M805 1120L804 1121 802 1123 802 1120 805 1120Z","M841 1019L841 1020 841 1021 840 1020 838 1015 840 1016 840 1018 841 1018 840 1019 841 1019Z","M841 995L843 995 843 996 843 998 842 998 841 996 842 997 841 995Z","M736 669L739 670 740 671 738 674 736 673 734 669 735 668 736 669Z","M723 619L723 617 725 616 726 616 727 617 726 619 725 620 724 620 723 619Z","M714 601L715 600 715 602 713 605 713 604 714 601Z","M720 580L721 581 722 586 720 586 717 584 717 583 717 579 720 580Z","M729 628L729 630 727 630 728 628 729 628Z"],"c":[735,541]},"神奈川":{"p":["M736 541L733 543 731 543 730 544 732 545 732 547 730 546 730 547 731 548 730 552 731 553 731 552 732 554 734 554 734 555 734 556 734 557 732 557 731 558 731 559 732 561 731 561 729 561 728 557 729 557 726 553 726 552 723 552 722 551 720 551 712 553 710 554 708 555 708 558 709 561 707 560 706 562 703 561 701 558 700 556 701 555 702 553 701 548 700 547 697 548 699 545 706 540 707 537 707 533 711 535 713 537 719 538 722 542 722 541 722 539 723 538 722 536 723 536 725 535 732 539 736 541Z"],"c":[712,563]},"新潟":{"p":["M641 462L654 457 660 453 662 451 665 451 669 450 672 448 677 443 682 440 687 432 691 428 693 419 696 415 705 409 708 408 711 407 715 404 720 398 722 384 726 377 732 379 732 384 733 385 735 387 737 387 739 389 740 391 739 393 736 395 732 395 731 396 731 402 730 404 730 406 729 411 730 414 733 416 725 426 726 433 720 433 719 434 718 435 712 436 710 438 711 441 710 444 709 448 710 450 711 450 712 453 712 458 712 462 711 463 709 462 708 460 706 458 705 458 704 460 700 462 700 465 698 467 698 469 694 471 693 473 690 474 688 475 687 473 687 469 684 465 682 460 679 459 674 461 672 464 671 465 670 468 668 468 665 469 662 469 660 471 658 469 658 467 658 466 654 464 652 465 651 466 651 468 649 471 646 472 645 465 641 462Z","M678 402L683 402 683 404 681 409 680 411 674 415 670 417 668 417 668 415 670 414 671 411 673 408 672 406 669 407 668 406 669 402 672 397 677 392 679 389 681 389 680 393 677 401 677 403 678 402Z"],"c":[699,435]},"富山":{"p":["M616 463L615 465 614 467 615 469 618 472 621 473 623 473 629 473 631 471 632 469 633 464 636 463 641 462 644 464 646 472 646 481 646 482 644 485 644 486 642 491 639 494 629 490 627 491 626 490 623 491 621 491 616 495 616 497 613 499 612 499 612 497 608 496 607 496 606 498 604 498 604 497 604 494 604 492 605 485 604 481 605 478 605 475 606 474 608 466 610 464 613 463 616 463Z"],"c":[627,474]},"石川":{"p":["M581 499L584 495 586 494 590 491 599 478 601 475 604 467 604 465 603 464 604 461 602 457 602 453 602 452 601 453 600 453 600 452 601 449 602 448 601 447 603 445 602 443 603 441 608 439 609 438 612 439 618 436 619 434 627 431 629 432 630 436 625 437 625 440 625 441 626 441 626 442 624 444 622 444 619 445 618 447 617 448 616 449 615 450 612 448 613 448 612 448 610 451 609 452 610 453 610 454 609 454 608 456 609 456 611 456 614 458 615 457 615 455 616 455 617 462 616 463 613 463 610 464 608 466 606 474 605 475 605 478 604 481 605 485 604 490 604 494 604 497 605 499 606 501 604 505 603 508 602 510 599 511 594 507 589 507 585 505 584 504 583 501 581 499Z","M617 452L616 454 612 455 610 452 611 452 611 453 613 452 614 453 616 452 617 452Z"],"c":[594,461]},"福井":{"p":["M548 539L548 540 549 539 549 541 551 542 555 539 556 539 555 540 555 542 554 542 555 542 559 541 560 539 559 540 557 539 558 538 559 537 560 539 561 539 562 539 563 539 562 537 563 537 564 537 562 533 565 535 566 534 567 535 569 534 570 534 570 533 569 533 570 531 569 530 569 529 572 527 573 530 572 531 573 533 574 532 575 530 575 526 574 524 570 520 570 518 569 516 569 514 571 513 573 508 576 503 577 502 576 501 578 501 581 499 583 501 584 504 585 505 589 507 594 507 599 511 602 510 601 518 602 519 604 520 606 522 605 524 604 526 600 526 597 526 593 527 592 528 587 527 585 527 584 528 583 531 582 533 578 532 576 532 577 537 577 538 575 538 574 540 571 541 570 542 568 541 566 546 565 548 563 547 559 550 557 550 550 548 547 544 547 542 546 540 548 539Z"],"c":[569,526]},"山梨":{"p":["M674 516L677 517 678 520 683 520 684 520 685 522 686 522 687 522 689 520 694 523 698 523 699 524 701 529 703 531 707 533 706 540 705 541 699 545 697 548 694 549 689 549 682 546 681 547 680 552 680 558 679 559 676 559 674 557 673 552 668 552 668 548 668 546 669 540 667 535 666 533 665 530 667 528 666 526 668 522 670 522 674 516Z"],"c":[684,542]},"長野":{"p":["M688 475L680 477 680 479 677 481 676 483 675 489 675 491 677 493 683 492 685 493 686 497 685 498 684 500 685 504 684 505 683 505 683 506 685 508 685 513 689 516 689 520 687 522 685 522 684 520 681 520 678 520 677 517 674 516 670 522 668 522 666 526 667 528 665 530 667 534 666 537 664 539 664 543 663 545 664 547 663 549 650 558 643 557 641 558 639 558 638 555 640 550 639 548 641 547 640 541 637 539 637 536 637 534 634 529 631 526 629 526 629 525 632 521 635 520 640 513 640 511 638 508 639 505 639 503 641 500 642 497 641 495 639 494 642 491 644 486 644 485 646 482 646 478 646 472 649 471 651 468 651 466 652 465 654 464 658 466 658 467 658 469 660 471 662 469 665 469 668 468 670 468 671 465 672 464 674 461 677 460 680 459 682 460 684 465 687 469 687 473 688 475Z"],"c":[659,507]},"岐阜":{"p":["M626 490L627 491 629 490 639 494 641 495 642 497 641 500 639 503 639 505 638 508 640 511 640 513 635 520 632 521 629 525 629 526 631 526 634 529 637 534 637 536 637 539 640 541 641 547 639 548 640 550 638 554 633 557 627 554 622 555 617 553 615 549 612 547 606 550 604 549 600 555 600 561 596 559 594 556 588 557 587 556 587 554 589 547 588 544 586 539 584 539 582 533 583 531 584 528 586 527 592 528 593 527 597 526 601 526 604 525 606 523 606 522 605 520 602 519 601 517 602 510 603 508 604 505 606 501 604 498 606 498 607 496 608 496 612 497 612 499 613 499 616 497 616 495 621 491 623 491 626 490Z"],"c":[618,517]},"静岡":{"p":["M706 562L705 565 706 566 706 568 706 570 707 570 708 571 708 575 706 576 704 580 702 583 701 585 702 587 701 587 699 587 695 590 692 587 692 586 691 585 691 583 692 582 691 578 691 576 691 575 693 573 691 569 692 567 697 567 698 567 693 562 689 561 686 562 684 562 682 563 681 565 680 566 680 568 680 569 680 568 681 567 681 569 674 573 672 576 673 578 671 581 668 584 667 588 667 589 669 590 668 590 660 587 657 586 653 586 649 588 644 586 635 586 635 582 636 578 639 577 641 575 642 573 644 571 644 568 648 564 649 561 650 558 655 553 658 552 659 551 662 550 663 548 663 545 664 543 664 539 666 537 667 534 667 535 669 540 668 546 668 548 668 552 673 552 674 557 676 559 679 559 680 558 680 552 681 548 681 546 682 546 689 549 700 547 701 548 702 553 701 555 701 557 703 561 706 562Z"],"c":[672,568]},"愛知":{"p":["M635 586L629 587 621 590 619 590 615 591 617 587 618 586 619 588 626 584 627 583 627 585 628 585 628 583 629 583 628 582 628 580 627 579 624 578 623 579 623 581 622 581 622 580 620 580 618 580 615 580 613 577 614 574 613 572 611 576 611 580 612 582 613 583 613 585 612 584 608 582 608 581 608 577 608 575 607 575 607 571 609 566 609 563 608 566 608 564 607 564 607 566 606 567 606 566 606 567 604 567 600 561 600 555 604 549 606 550 612 547 615 549 617 553 622 555 627 554 633 557 638 554 638 555 639 557 640 558 643 557 650 558 649 561 648 564 644 568 644 571 642 573 641 575 639 577 636 578 635 582 635 586Z"],"c":[623,575]},"三重":{"p":["M604 567L602 567 600 569 599 571 600 571 599 572 599 574 594 581 593 585 595 587 594 589 595 590 598 590 604 594 606 596 608 596 609 599 611 599 611 600 611 602 610 602 609 602 610 603 609 604 610 606 610 608 607 609 605 609 605 607 606 607 607 608 607 607 608 607 608 606 606 606 606 607 605 606 604 606 601 606 602 604 599 605 600 605 600 606 597 608 596 607 595 608 594 607 593 609 593 610 591 609 589 611 587 611 585 612 584 614 584 615 585 616 584 617 583 618 582 616 580 618 581 619 583 621 583 624 582 624 581 623 580 624 581 624 581 626 580 625 579 626 578 627 577 628 575 628 574 630 570 639 569 638 565 634 564 631 565 630 566 629 569 627 571 622 575 622 574 620 575 615 575 612 576 609 574 601 575 600 578 599 580 597 580 596 580 595 578 595 577 593 576 593 573 592 573 589 572 588 574 587 573 584 572 584 571 580 574 579 576 577 575 576 576 575 581 576 586 574 587 572 588 570 590 561 588 557 594 556 596 559 600 561 604 567Z"],"c":[587,595]},"滋賀":{"p":["M582 533L584 539 586 539 588 544 589 547 587 554 587 556 590 561 588 570 587 573 584 575 581 576 576 575 575 576 576 577 574 579 571 580 570 578 568 577 568 576 565 575 564 572 563 568 564 562 563 557 563 554 559 550 563 547 565 548 566 546 568 541 570 542 571 541 574 540 575 538 577 538 577 537 576 532 578 532 582 533Z"],"c":[584,551]},"京都":{"p":["M521 533L524 534 525 532 526 531 528 531 531 529 531 528 537 526 540 530 540 532 540 533 539 532 538 533 538 535 535 538 535 539 536 539 536 538 538 536 538 537 539 538 537 538 537 539 540 540 541 540 542 541 541 543 541 544 542 542 545 542 545 541 542 541 542 539 543 538 545 538 547 536 547 537 548 538 548 539 546 540 547 542 547 544 550 548 557 550 559 550 563 554 563 557 564 562 563 568 564 572 565 575 568 576 568 577 570 578 572 584 571 585 567 583 563 584 560 583 558 581 558 580 558 578 555 574 553 573 552 571 552 573 551 573 548 572 546 569 543 568 542 567 544 565 544 563 544 562 542 561 540 561 539 560 536 559 533 555 530 556 524 552 524 551 524 548 525 547 528 548 529 547 529 541 528 540 525 541 523 541 521 537 521 533Z"],"c":[536,541]},"大阪":{"p":["M531 606L532 605 536 604 538 602 543 596 543 594 545 593 545 589 545 587 545 585 547 583 546 579 546 573 543 571 543 568 546 569 548 572 551 573 552 573 551 572 552 571 553 573 555 574 558 578 558 580 554 592 556 597 556 602 553 602 549 604 547 604 535 607 531 607 531 606Z"],"c":[539,596]},"兵庫":{"p":["M499 536L507 532 509 533 518 532 520 533 521 533 521 537 523 541 525 541 528 540 529 541 529 547 528 548 525 547 524 548 524 552 530 556 534 555 536 559 539 560 540 561 542 561 544 563 544 565 542 567 543 568 543 571 546 573 546 578 547 583 546 584 544 585 542 584 540 584 540 585 538 586 538 584 537 585 538 587 536 587 536 586 535 586 535 587 529 588 528 588 525 587 524 586 516 581 514 580 507 580 506 581 505 581 505 580 502 583 500 582 499 583 499 584 497 584 497 582 497 581 495 577 495 568 497 566 501 561 501 556 503 556 505 555 506 554 505 551 503 545 502 539 501 537 499 536Z","M527 589L528 591 527 592 526 595 523 600 522 602 523 603 525 608 520 610 518 611 515 612 515 611 514 610 515 609 513 609 512 607 513 604 515 604 518 598 520 597 522 594 524 592 526 590 527 589Z"],"c":[503,561]},"奈良":{"p":["M572 584L573 584 574 587 572 588 573 589 573 592 576 593 577 593 578 595 580 595 580 596 580 597 578 599 575 600 574 601 576 609 575 612 575 615 574 620 575 621 571 622 569 627 566 629 565 630 564 631 563 629 561 629 560 629 557 629 554 630 553 628 554 625 554 623 551 619 555 612 558 611 557 609 556 607 555 602 556 601 556 597 554 592 558 581 560 583 563 584 567 583 571 585 572 584Z"],"c":[573,614]},"和歌山":{"p":["M570 639L570 641 568 643 568 644 569 644 568 645 566 648 562 649 561 651 561 652 560 653 560 652 561 651 560 650 555 650 546 646 544 644 544 643 543 641 541 640 542 639 545 638 544 638 541 635 537 634 537 633 536 632 534 629 532 628 530 629 530 628 530 627 530 626 531 625 530 624 530 623 534 622 534 621 534 620 531 619 533 616 532 615 535 615 535 614 534 612 533 610 532 609 530 608 530 607 531 606 531 607 535 607 547 604 549 604 553 602 555 602 556 607 557 609 558 611 555 612 551 619 554 623 554 625 553 629 554 630 557 629 559 629 561 629 563 629 564 631 565 634 569 638 570 639Z"],"c":[547,639]},"鳥取":{"p":["M451 539L451 541 454 543 457 544 458 544 459 542 465 539 472 541 479 540 484 539 485 540 494 539 496 538 496 537 499 536 501 537 502 539 503 545 505 551 506 554 505 555 503 556 501 556 497 558 494 558 491 559 488 554 487 553 484 553 483 551 480 551 476 555 473 553 465 551 465 552 463 555 462 556 462 559 459 560 457 560 456 561 456 562 455 563 452 564 451 565 445 565 447 560 447 557 451 554 453 553 453 547 454 546 451 544 448 540 451 539Z"],"c":[477,549]},"島根":{"p":["M445 508L446 509 445 511 443 513 443 510 444 509 445 508Z","M443 507L443 508 442 509 442 511 440 511 440 510 439 510 440 512 439 512 437 511 441 507 443 507Z","M382 586L385 586 390 584 390 581 391 581 397 575 398 575 399 573 406 566 410 565 410 563 413 561 414 559 419 555 419 554 424 552 425 550 425 547 424 546 423 545 424 544 429 544 428 543 433 541 438 540 438 539 441 539 442 537 443 537 444 536 446 538 449 537 450 538 453 537 454 537 448 540 451 544 454 546 453 547 452 554 447 557 447 560 445 565 441 565 439 564 438 564 433 564 429 570 426 572 424 574 426 576 425 577 418 580 414 579 413 580 411 580 409 581 407 580 402 584 403 586 401 591 398 595 398 597 396 600 395 601 396 603 394 604 394 606 392 605 388 606 386 605 385 603 386 600 383 599 382 598 381 595 383 591 382 588 382 586Z","M456 499L456 500 456 503 455 504 455 503 454 504 455 505 454 506 451 505 448 503 448 499 449 498 452 496 454 497 456 499Z"],"c":[418,568]},"岡山":{"p":["M497 584L492 583 493 584 496 584 494 585 493 586 490 588 492 588 491 589 490 590 487 591 485 590 483 589 481 590 480 591 481 592 483 590 485 590 485 591 485 592 484 593 484 594 483 594 481 598 476 597 476 599 474 598 473 596 472 595 471 594 470 594 466 596 465 597 460 599 462 596 459 597 459 594 457 590 457 587 456 584 455 579 453 575 453 568 451 565 452 564 456 562 456 561 457 560 459 560 462 559 462 556 463 555 465 552 465 551 473 553 476 555 480 551 483 551 484 553 487 553 488 554 491 559 494 558 497 558 501 556 501 561 497 566 495 568 495 577 497 581 497 582 497 584Z"],"c":[475,574]},"広島":{"p":["M459 597L458 597 458 599 455 603 452 605 451 605 451 604 453 603 453 602 451 602 452 601 451 599 450 599 450 602 448 604 449 606 448 607 447 606 444 609 443 608 443 605 445 603 445 605 446 603 447 603 445 602 444 601 443 602 443 603 442 604 436 605 433 607 432 605 429 608 430 609 427 610 425 611 423 612 423 610 420 612 420 611 420 610 418 607 418 604 419 604 419 603 418 603 415 603 414 602 413 602 410 605 406 609 406 612 403 610 401 609 399 603 398 595 401 591 403 586 402 584 407 580 409 581 411 580 413 580 414 579 418 580 425 577 426 576 424 574 426 572 429 570 433 565 434 564 437 564 439 564 441 565 444 564 451 565 453 568 453 575 455 579 456 584 457 587 457 590 459 594 459 597Z","M420 618L416 617 418 615 418 614 419 613 420 613 419 614 420 616 421 616 421 618 420 618Z","M428 612L429 613 428 614 426 612 427 611 428 612Z","M436 607L437 607 436 610 435 611 433 611 433 609 435 608 436 607Z","M411 606L411 607 410 608 409 609 408 609 409 606 411 606Z"],"c":[430,589]},"山口":{"p":["M406 612L406 615 405 616 405 623 404 624 402 626 402 627 403 631 398 634 398 633 399 633 399 631 400 632 401 631 400 629 398 628 395 627 393 625 389 622 388 624 386 624 386 623 388 621 385 619 380 621 378 620 378 621 378 622 378 623 377 623 377 622 375 622 373 620 373 621 372 623 371 622 370 623 369 623 370 621 369 620 367 624 364 626 363 626 362 626 362 625 360 626 359 625 359 623 358 622 357 621 354 620 353 621 349 625 349 627 347 626 347 625 348 625 349 622 348 621 348 619 347 619 346 616 348 614 349 612 348 608 347 607 348 604 348 603 350 603 354 602 350 600 350 601 349 601 350 600 351 598 352 599 353 600 355 599 358 600 358 602 360 602 361 601 360 600 360 599 363 599 365 600 362 600 361 602 366 601 367 600 370 599 370 598 372 595 372 594 376 592 376 591 377 589 378 589 378 587 379 586 381 587 382 586 382 588 383 591 381 595 382 598 383 599 386 600 385 603 386 605 388 606 392 605 394 606 394 604 396 603 395 601 396 600 398 597 399 603 401 609 403 610 406 612Z","M407 633L408 635 404 634 405 633 407 633Z","M406 629L405 630 404 628 404 626 405 625 406 625 408 625 410 628 413 627 414 626 416 626 415 627 413 628 412 631 410 630 410 629 409 628 408 630 406 629Z"],"c":[376,611]},"徳島":{"p":["M503 611L504 611 505 610 508 610 509 610 510 609 509 611 510 611 512 609 511 611 511 612 510 612 511 613 510 616 510 622 511 622 512 624 514 625 513 625 514 626 514 627 512 630 515 630 513 631 516 631 512 634 510 634 510 635 509 635 508 636 507 637 503 640 501 641 500 642 500 643 499 645 497 645 497 647 496 648 492 646 490 643 490 641 489 640 486 640 486 636 484 632 481 632 479 634 475 632 472 632 468 630 469 628 468 622 476 617 479 617 481 618 483 618 488 616 489 614 491 614 501 614 503 611Z"],"c":[499,635]},"香川":{"p":["M465 621L468 618 468 613 467 611 464 608 466 609 468 609 469 610 470 610 474 607 478 604 479 603 481 602 484 603 487 603 488 602 488 603 489 601 490 601 490 602 491 605 492 605 493 603 495 605 495 606 498 609 501 609 503 611 502 613 501 614 499 613 491 614 489 614 488 616 483 618 481 618 479 617 476 617 468 622 465 621Z","M499 592L500 594 498 599 498 598 497 598 498 598 497 597 496 597 495 599 494 600 494 597 493 597 491 597 490 596 491 596 491 594 492 595 495 593 499 592Z","M485 597L485 596 486 595 488 596 487 597 485 597Z"],"c":[487,603]},"愛媛":{"p":["M424 681L423 681 420 680 421 680 419 680 419 681 419 682 418 682 417 680 418 679 417 678 418 677 417 674 414 673 413 675 414 672 416 673 417 673 416 673 416 671 416 670 417 670 417 669 415 669 415 667 416 667 414 665 413 666 413 665 416 665 417 667 418 666 418 665 420 664 419 663 420 662 418 662 417 661 419 659 414 660 412 659 414 658 414 656 414 657 413 656 413 655 414 654 413 653 414 652 413 651 409 651 404 654 402 657 400 656 401 655 397 658 396 657 400 654 403 654 403 653 403 652 407 651 414 647 418 642 422 641 425 638 426 635 426 632 427 627 429 627 430 625 430 622 434 619 436 619 436 616 435 616 437 616 437 615 441 619 443 624 445 626 450 625 450 624 454 623 458 623 462 624 464 623 465 621 468 622 469 626 468 630 464 630 460 632 451 633 449 634 447 635 444 641 443 643 442 646 441 648 440 651 437 652 431 652 432 655 434 659 433 661 430 663 429 666 428 667 426 670 423 668 423 669 424 672 425 678 424 681Z","M440 611L438 612 438 610 439 610 439 609 438 609 440 606 441 606 442 609 442 610 441 611 440 611Z","M424 621L424 624 422 625 422 623 424 621Z","M444 613L444 614 442 616 440 616 440 614 441 614 441 613 441 612 442 612 444 613Z"],"c":[433,644]},"高知":{"p":["M496 648L494 651 493 656 492 663 491 663 490 660 488 660 488 659 485 655 484 654 482 653 481 651 480 650 473 648 472 647 466 648 460 652 459 653 460 654 459 655 456 655 454 657 454 656 453 656 451 657 451 659 451 660 451 663 451 664 449 666 449 668 448 667 447 669 444 674 444 675 442 674 440 675 439 679 440 681 440 683 438 684 438 686 440 689 441 691 440 692 439 691 438 689 436 688 435 688 434 690 434 689 433 689 431 690 429 690 427 688 425 688 423 690 423 687 427 681 424 681 425 679 425 676 423 668 424 668 426 670 428 667 429 666 430 663 434 660 434 659 432 655 431 652 437 652 440 651 441 648 442 646 443 643 444 641 447 635 449 634 451 633 461 632 464 630 468 630 472 632 475 632 479 634 481 632 484 632 486 636 486 640 489 640 490 641 490 643 492 646 496 648Z"],"c":[455,654]},"福岡":{"p":["M310 652L311 649 316 647 314 647 313 645 315 643 316 642 317 642 318 640 319 641 318 642 319 643 320 643 320 644 321 645 322 644 326 644 326 641 326 640 324 642 321 640 321 639 323 640 325 640 329 636 329 634 328 634 328 633 329 632 330 630 331 630 332 629 336 629 339 626 345 625 344 627 346 626 348 628 349 628 350 626 351 625 353 624 353 625 352 628 352 629 352 630 351 631 351 632 353 632 353 636 356 642 361 643 360 645 360 647 359 649 351 649 350 650 347 653 345 658 345 660 345 664 346 668 345 672 340 669 338 669 336 671 333 671 331 674 330 676 327 677 327 671 325 670 324 669 324 666 325 663 328 662 330 659 332 658 332 654 330 654 327 655 325 653 320 651 310 652Z"],"c":[333,636]},"佐賀":{"p":["M300 658L301 660 302 661 302 659 302 657 303 656 303 655 299 652 300 650 301 650 302 652 303 652 302 650 301 648 302 647 302 646 303 647 305 647 306 647 307 649 306 650 307 651 307 650 307 651 308 652 320 651 325 653 327 655 330 654 331 653 332 656 332 658 330 659 328 662 325 663 324 666 324 669 321 668 319 666 318 668 315 670 314 670 316 673 318 678 318 679 317 679 311 678 305 673 305 672 306 670 305 669 300 666 298 662 298 661 300 658Z"],"c":[303,656]},"長崎":{"p":["M317 679L317 681 313 683 315 685 317 685 319 683 322 683 323 684 325 687 325 690 324 692 324 693 323 694 322 695 320 695 319 697 316 698 316 697 314 696 314 693 315 693 317 692 318 691 318 690 317 689 317 688 316 687 313 687 308 690 307 690 307 689 306 689 307 690 304 694 302 696 301 697 299 699 298 699 297 700 297 699 299 697 300 694 301 694 300 694 300 693 301 692 301 693 302 691 301 691 300 689 299 688 299 686 298 686 297 687 295 684 294 681 293 680 292 677 293 676 293 674 295 671 296 672 297 674 298 673 298 674 297 675 297 677 298 675 300 676 301 677 300 681 300 679 299 679 299 681 300 682 300 683 302 685 303 683 308 685 309 685 306 680 306 675 303 673 301 674 301 673 300 672 299 673 297 673 297 671 298 671 297 669 298 669 297 670 296 668 296 667 296 670 295 670 294 671 294 669 295 669 293 667 293 666 289 665 289 664 290 662 291 661 290 659 290 656 291 656 292 657 293 657 294 655 294 657 295 657 297 657 300 657 300 658 298 661 298 662 300 666 305 669 306 670 305 672 305 673 311 678 317 679Z","M260 694L260 696 257 696 257 695 255 695 255 696 256 697 256 699 255 699 253 698 250 698 247 697 248 694 249 694 249 696 250 694 249 689 250 688 251 688 252 690 255 688 256 687 257 689 258 689 258 690 258 692 260 694Z","M269 677L270 677 272 676 273 677 273 678 269 681 269 682 269 684 268 684 268 686 267 686 267 681 266 680 264 679 264 678 266 677 266 678 267 677 267 676 267 674 268 674 268 675 269 675 269 672 270 671 269 669 270 667 270 668 270 670 269 673 269 677Z","M289 654L289 656 288 659 287 661 286 663 283 667 281 667 280 667 280 665 282 666 283 666 281 665 282 663 283 663 283 661 284 660 284 657 286 657 287 656 288 656 288 655 288 654 289 654Z","M299 634L300 635 300 636 299 636 297 636 296 639 294 637 295 636 294 636 293 634 295 635 294 634 294 632 294 631 295 629 298 631 298 633 300 634 299 634Z","M279 607L279 606 280 607 279 608 279 610 278 610 278 613 277 615 276 617 274 617 273 616 272 616 273 610 274 604 275 605 275 606 277 606 277 605 278 606 278 607 279 607Z","M285 589L286 590 285 592 284 594 281 598 282 599 281 600 281 601 282 600 282 601 283 603 282 604 281 606 280 606 278 605 279 604 280 605 280 603 279 603 278 604 278 601 277 602 277 604 277 603 275 603 275 602 277 602 277 599 278 597 277 598 277 597 278 594 279 593 278 592 277 591 279 587 281 587 283 586 283 585 285 584 286 586 285 587 286 587 286 588 286 589 285 589Z","M260 686L261 687 260 689 258 688 258 685 259 685 259 687 259 685 260 686Z","M263 683L263 685 262 687 260 684 261 683 262 684 263 683Z","M266 682L266 684 265 684 264 684 263 683 263 682 265 682 264 681 264 680 265 680 266 682Z","M271 660L271 662 270 663 268 662 269 661 271 660Z"],"c":[305,679]},"熊本":{"p":["M324 721L324 720 329 714 329 711 331 713 331 712 331 710 333 707 334 706 333 704 333 703 335 703 333 701 337 697 338 695 329 697 328 697 329 695 333 693 336 692 335 690 334 689 335 688 334 686 328 680 327 677 330 676 331 674 333 671 336 671 338 669 340 669 343 671 351 675 352 674 353 672 351 670 351 668 355 666 358 669 361 675 362 678 363 682 364 683 366 686 363 687 361 691 357 696 356 699 354 700 352 704 352 705 353 707 355 710 356 713 354 717 356 720 356 722 352 721 349 724 348 724 345 725 340 725 334 721 327 724 326 724 324 721Z","M315 719L317 720 317 721 316 724 315 724 314 723 314 722 313 720 314 719 315 719Z","M326 703L329 702 329 703 328 704 326 709 324 710 324 707 319 709 318 707 318 706 324 702 325 703 326 703Z","M316 701L317 702 317 704 317 712 315 713 314 716 312 718 308 720 309 717 307 717 309 714 311 714 310 713 309 714 308 712 308 710 308 709 308 707 310 704 309 701 310 702 316 701Z","M319 714L320 714 320 715 319 716 318 716 318 715 319 714Z","M328 698L328 700 327 701 326 701 327 699 326 698 327 697 328 697 328 698Z"],"c":[345,696]},"大分":{"p":["M361 643L363 644 365 645 368 645 370 645 373 642 374 640 375 640 378 639 380 640 381 640 384 645 384 650 383 654 381 653 380 654 380 656 378 657 377 658 376 656 374 657 374 658 375 661 376 662 379 663 381 662 383 662 388 663 392 662 390 665 389 667 388 669 389 670 390 669 392 669 390 671 390 672 391 672 393 673 393 671 394 673 395 673 396 672 396 671 397 673 396 673 395 674 393 674 392 676 392 677 394 679 395 679 396 680 396 679 397 680 397 679 399 679 400 680 397 680 395 682 396 683 394 686 396 685 396 686 393 688 391 688 390 691 389 691 388 687 385 686 384 686 383 689 378 689 375 690 374 689 374 687 373 686 368 687 364 683 363 682 362 678 361 675 358 669 355 666 351 668 351 670 353 672 352 674 350 674 345 672 346 668 345 664 345 660 345 658 347 653 350 650 351 649 359 649 360 647 360 645 361 643Z"],"c":[381,662]},"宮崎":{"p":["M390 691L390 693 389 693 388 692 386 695 385 698 383 699 382 701 383 703 384 703 384 704 383 705 381 704 381 706 382 707 380 709 379 712 378 714 377 718 372 737 372 740 373 741 374 741 373 743 372 749 372 751 370 753 369 755 369 758 369 759 368 762 367 764 366 764 366 763 363 763 363 761 362 760 360 760 359 759 360 756 360 753 359 751 354 750 353 748 352 745 351 743 347 742 347 736 344 734 339 727 340 725 345 725 348 724 349 724 352 721 356 722 356 720 354 717 356 713 355 710 353 707 352 705 352 704 354 700 356 699 357 696 361 691 364 687 366 686 369 687 373 686 374 687 374 690 376 690 378 689 383 689 384 686 385 686 388 687 389 691 390 691Z"],"c":[365,720]},"鹿児島":{"p":["M299 741L300 744 299 745 297 749 295 751 294 750 293 749 294 748 296 745 298 744 299 741Z","M359 759L355 760 353 765 357 766 357 768 355 769 356 769 358 769 355 772 353 772 351 776 350 778 343 780 342 781 340 782 338 784 337 784 338 780 341 778 342 774 341 773 343 769 343 766 341 761 339 759 339 758 339 756 339 755 336 754 334 753 336 751 339 751 340 751 340 752 340 754 341 754 343 751 344 749 344 747 342 746 341 746 339 745 337 746 335 747 335 750 333 752 332 757 331 760 334 767 335 768 336 769 337 770 336 774 334 776 334 775 332 775 331 775 330 772 328 771 318 771 316 767 318 767 318 766 316 764 314 762 316 761 317 762 319 764 321 760 322 758 323 754 323 753 323 751 323 750 320 745 317 743 316 742 317 739 319 740 317 738 318 736 318 734 318 732 316 730 316 729 317 728 317 726 316 725 318 724 319 723 321 725 322 725 323 723 324 721 326 724 327 724 334 722 335 722 340 725 339 727 343 733 347 736 347 742 351 743 352 745 353 748 354 750 359 751 360 753 360 756 359 759Z","M296 857L297 857 298 857 296 860 296 857Z","M304 845L304 847 305 848 303 848 301 845 302 844 304 845Z","M338 818L337 823 335 825 334 826 330 826 328 825 325 820 325 817 327 817 329 814 330 813 335 816 336 816 338 818Z","M355 793L356 796 355 797 356 800 355 802 355 805 354 806 354 808 352 808 351 810 351 814 351 815 351 816 351 817 351 818 348 818 347 820 346 818 346 817 346 813 347 813 349 809 350 806 350 802 352 798 353 796 355 793Z","M318 813L320 814 320 815 318 816 317 815 317 813 316 814 315 812 318 813Z","M306 737L305 740 304 740 302 740 302 738 301 739 301 738 302 737 305 739 305 737 306 737Z"],"c":[336,750]},"沖縄":{"p":["M38 1141L41 1141 44 1142 44 1144 41 1148 33 1147 32 1146 33 1145 35 1145 36 1140 38 1141Z","M3 1137L3 1139 0 1138 1 1137 3 1137Z","M61 1131L61 1132 58 1136 57 1143 56 1144 53 1144 52 1143 53 1142 52 1140 50 1140 50 1139 52 1137 53 1138 56 1138 57 1136 58 1135 60 1131 61 1131Z","M107 1120L109 1121 110 1122 107 1123 101 1123 102 1116 101 1114 103 1115 104 1118 106 1120 107 1120Z","M363 1061L364 1062 363 1064 362 1064 363 1061Z","M169 1035L168 1038 167 1036 165 1035 164 1034 165 1033 167 1033 169 1035Z","M236 1011L236 1012 236 1013 235 1016 234 1016 232 1020 228 1021 227 1023 228 1023 227 1024 225 1025 224 1025 220 1028 219 1029 219 1030 215 1030 214 1031 215 1032 216 1035 218 1038 217 1038 214 1037 211 1043 211 1044 213 1044 212 1047 211 1048 210 1048 209 1049 206 1050 206 1048 205 1043 206 1043 207 1042 208 1039 209 1039 210 1037 209 1031 213 1030 214 1028 218 1026 219 1024 219 1022 217 1021 216 1021 216 1017 221 1017 221 1018 221 1019 221 1020 224 1019 226 1018 226 1017 226 1016 228 1015 228 1013 229 1012 231 1011 232 1006 236 1011Z","M252 976L252 977 250 978 249 980 248 980 248 981 246 981 244 980 245 978 248 978 252 976Z","M264 956L266 958 266 959 264 963 263 963 262 963 261 961 260 961 260 960 260 959 260 956 260 952 263 951 263 952 264 956Z","M278 940L279 940 280 940 280 942 279 942 278 941 277 942 276 941 275 941 274 939 273 936 275 936 275 937 277 937 276 938 278 940Z","M310 926L309 928 308 931 307 931 305 930 310 926Z","M296 921L296 922 296 923 292 925 292 926 290 926 289 929 287 931 284 931 285 931 284 932 283 933 285 935 283 936 282 937 280 938 281 939 281 940 277 937 277 934 275 935 271 933 272 932 277 932 278 931 276 931 275 930 276 929 278 928 279 926 281 926 282 926 283 925 285 925 286 924 287 925 288 923 292 920 292 923 293 923 294 920 294 919 295 920 296 921Z","M241 998L241 999 238 998 240 997 241 998Z","M99 1117L100 1118 99 1119 97 1119 96 1118 97 1116 99 1117Z"],"c":[220,1027]}}};

function drawMap(mine){
  const wrap=document.createElement("div"); wrap.className="jpmap-wrap";
  const NS="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(NS,"svg");
  svg.setAttribute("viewBox", "238 -10 772 1290");
  svg.setAttribute("class","jpmap");
  const lvOf = name => {
    const rs=mine.filter(r=>r.name===name);
    return rs.length ? Math.max(...rs.map(r=>Number(r.level)||1)) : 0;
  };

  // 沖縄の枠（拡大して本州の左下に置く）
  const box=document.createElementNS(NS,"path");
  box.setAttribute("d","M 250 1272 L 250 1030 L 820 1030");
  box.setAttribute("stroke","var(--keisen)");
  box.setAttribute("stroke-width","4");
  box.setAttribute("fill","none");
  svg.appendChild(box);
  const oknLabel=document.createElementNS(NS,"text");
  oknLabel.setAttribute("x","262"); oknLabel.setAttribute("y","1056");
  oknLabel.setAttribute("font-size","20"); oknLabel.setAttribute("fill","var(--sumi-3)");
  oknLabel.setAttribute("font-family","'Shippori Mincho','Hiragino Mincho ProN',serif");
  oknLabel.textContent="沖縄";
  svg.appendChild(oknLabel);

  PREFS.forEach(p=>{
    const g0=JP_GEO.pref[p.name]; if(!g0) return;
    const lv=lvOf(p.name);
    const g=document.createElementNS(NS,"g");
    g.setAttribute("class","jp-cell"+(lv?" on":""));
    if(p.name==="沖縄") g.setAttribute("transform","translate(252,-409) scale(1.5)");
    g0.p.forEach(dstr=>{
      const path=document.createElementNS(NS,"path");
      path.setAttribute("d", dstr);
      path.setAttribute("fill", lv ? LV_COLOR[lv] : "var(--paper-2)");
      path.setAttribute("stroke", "var(--sumi-3)");
      path.setAttribute("stroke-width","2.2");
      path.setAttribute("stroke-linejoin","round");
      g.appendChild(path);
    });
    const tx=document.createElementNS(NS,"text");
    tx.setAttribute("x", g0.c[0]); tx.setAttribute("y", g0.c[1]);
    tx.setAttribute("text-anchor","middle");
    tx.setAttribute("font-size","21");
    tx.setAttribute("fill", lv ? "#fff" : "var(--sumi-2)");
    tx.setAttribute("stroke", lv ? "none" : "var(--paper)");
    tx.setAttribute("stroke-width", lv ? "0" : "3.5");
    tx.setAttribute("paint-order","stroke");
    tx.setAttribute("font-family","'Shippori Mincho','Hiragino Mincho ProN',serif");
    tx.setAttribute("font-weight","600");
    tx.setAttribute("pointer-events","none");
    tx.textContent=p.name;
    g.appendChild(tx);
    g.addEventListener("click", ()=>{
      const rs=mine.filter(x=>x.name===p.name);
      openQuick(g, {name:p.name, master:p, rs});
    });
    svg.appendChild(g);
  });
  wrap.appendChild(svg);

  const leg=document.createElement("div"); leg.className="jp-legend";
  LEVELS.forEach(l=>{
    const s=document.createElement("span");
    const i=document.createElement("i"); i.style.background=LV_COLOR[l.v];
    s.appendChild(i); s.appendChild(document.createTextNode(l.label));
    leg.appendChild(s);
  });
  const src=document.createElement("small"); src.className="jp-src";
  src.textContent="地図＝Natural Earth（パブリックドメイン）";
  wrap.appendChild(leg); wrap.appendChild(src);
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

// 上のタブに出す短い名前
const TAB_NAME={station:"駅", line:"路線", michinoeki:"道の駅", expressway:"高速"};
function buildNav(){
  const nav=document.getElementById("nav");
  [...nav.querySelectorAll("button")].forEach(b=>b.remove());
  KINDS.forEach(k=>{
    const n=records.filter(r=>r.kind===k.id).length;
    const b=document.createElement("button");
    b.setAttribute("role","tab");
    b.setAttribute("aria-selected", k.id===cur ? "true":"false");
    b.appendChild(document.createTextNode(TAB_NAME[k.id]||k.label));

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
  const kl0=document.getElementById("kindLabel"); if(kl0) kl0.textContent=k.label;
  const hasPref = KINDS.some(x=>x.id==="pref");
  const hs=document.querySelector(".head-score");
  if(hs) hs.style.display = hasPref ? "" : "none";
  countUp(document.getElementById("score"), keikenchi());
  const bn=document.getElementById("bookName");
  if(bn && bn.textContent!==APP_TITLE) bn.textContent=APP_TITLE;
  {
    const w=words(cur);
    const g=document.getElementById("lblGps"), a=document.getElementById("lblAdd");
    if(g) g.textContent=w.gps;
    if(a) a.textContent=w.add;
  }
  buildNav();

  let mine=records.filter(r=>r.kind===cur);
  const doneNames=new Set(mine.map(r=>r.name));
  const all = k.master ? k.master.length : doneNames.size;
  const done = k.master ? k.master.filter(m=>doneNames.has(m.name)).length : doneNames.size;
  // 件数は出さない（数えてはいる）── 本人＝「人生を焦らせるようなことをしないで」
  { const p0=document.querySelector(".progress"); if(p0) p0.style.display="none"; }


  // 乗った距離（路線に km があるとき）
  if(k.master && k.master.some(m=>m.km)){
    const got=k.master.filter(m=>doneNames.has(m.name)).reduce((a,m)=>a+(m.km||0),0);
    const all2=k.master.reduce((a,m)=>a+(m.km||0),0);
    document.getElementById("cntDone").textContent=Math.round(got).toLocaleString();
    document.getElementById("cntUnit").textContent="km";
  }

  // 道具（さがす・並べ方）はヘッダの右に、見かたは下のボタンに
  (function(){
    const row=document.getElementById("headTools");
    if(!row) return;
    row.textContent="";
    const k2=kind(cur);
    // さがす
    if(!k2.isSpot){
      const sb=document.createElement("button"); sb.className="view-tog";
      sb.setAttribute("aria-label","さがす");
      sb.innerHTML='<svg class="ico" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
      sb.onclick=()=>{
        const r=document.getElementById("findRow");
        if(r.hasAttribute("hidden")){ r.removeAttribute("hidden"); r.querySelector("input").focus(); }
        else { r.setAttribute("hidden",""); q=""; r.querySelector("input").value=""; render(); }
      };
      row.appendChild(sb);
    }
    // 表示 ── 並べ方と見かたを1つにまとめて、下に開く
    const sorts=sortsFor(k2);
    if(sorts.length>1){
      const s2=document.createElement("button"); s2.className="sort-flat";
      s2.textContent=SORT_LABEL[sortNow(k2)]||"並べ方";
      s2.setAttribute("aria-label","並べ方をかえる");
      s2.onclick=()=>setSort(nextSort(k2));
      row.appendChild(s2);
    }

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
  const vw = (cur==="pref") ? "map" : "stamp";   // 一覧はオブシディアンの ひょう で見る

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

  // 参った先だけを並べる（まだのところは出さない）
  if(k.mineOnly){
    main.appendChild(goshuinWall(mine, sortNow(k), vw==="list", k));
    return;
  }

  if(k.master){
    // 路線は 会社でまとめず、北から南の順にそのまま並べる
    if(cur==="line"){
      const sec=document.createElement("div"); sec.className="group";
      const h=document.createElement("h2"); h.appendChild(document.createTextNode("北から南へ"));
      sec.appendChild(h);
      if(vw==="stamp"){
        const grid=document.createElement("div"); grid.className="stamps lines";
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

    const byArea = k.master.some(m=>m.area);
    const byType = false;
    const keyOf = m => byArea ? areaToRegion(m.area) : m.group;
    const ql=q.trim();
    let groups=[...new Set(k.master.filter(m=>!ql || m.name.indexOf(ql)>=0 || (m.area||"").indexOf(ql)>=0).map(keyOf))];
    if(byArea) groups.sort((a,b)=>REGION_ORDER.indexOf(a)-REGION_ORDER.indexOf(b));
    if(byType) groups.sort((a,b)=> a==="神社"? -1 : 1);
    groups.forEach(g=>{
      const items=k.master.filter(m=>keyOf(m)===g && (!ql || m.name.indexOf(ql)>=0 || (m.area||"").indexOf(ql)>=0));
      if(byArea||byType) items.sort((a,b)=>String(a.area||"").localeCompare(String(b.area||""),"ja"));
      const sec=document.createElement("div"); sec.className="group";
      const h=document.createElement("h2");
      const gd=items.filter(m=>doneNames.has(m.name)).length;
      h.appendChild(document.createTextNode(g));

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
    const h=document.createElement("h2"); h.textContent=(words(cur).yes||"記録ずみ"); sec.appendChild(h);
    const names=[...doneNames];
    if(!names.length){
      const p=document.createElement("p");
      p.className="empty";
      const w=words(cur);
      p.textContent=(w.empty||"まだ、ひとつも。")+"\n下の「"+w.gps+"」か「"+w.add+"」から。";
      sec.appendChild(p);
    }else if(vw==="stamp"){
      const grid=document.createElement("div");
      grid.className="stamps"+(cur==="line"?" lines":"");
      names.forEach(nm=>grid.appendChild(stampFor(nm, mine.filter(r=>r.name===nm), null, "")));
      sec.appendChild(grid);
    }else{
      const ul=document.createElement("ul");
      names.forEach(nm=>ul.appendChild(rowFor(nm, mine.filter(r=>r.name===nm), null)));
      sec.appendChild(ul);
    }
    main.appendChild(sec);
  }
}

/* ---------- 御朱印の壁 ── 持っているものだけ、年ごとに並べる ---------- */
/* ---------- 御朱印をもらっていない社寺の、アプリの御朱印 ──────────
   本人＝「御朱印をもらってない神社はアプリが用意したスタンプを掲示して」
          「スタンプの朱印と縦書きの黒い墨文字のように」
   ほんものの御朱印の組み方をなぞる＝右上に奉拝／中央に社名を大きく縦書き／
   左に日付／社名の後ろに角印。紙と墨と朱の3色だけ。
   ------------------------------------------------------ */
const KANSUJI = "〇一二三四五六七八九".split("");
function kansuji(n){
  n = Number(n) || 0;
  if(n <= 0) return "";
  if(n < 10) return KANSUJI[n];
  if(n === 10) return "十";
  if(n < 20) return "十" + KANSUJI[n - 10];
  const t = Math.floor(n / 10), o = n % 10;
  return KANSUJI[t] + "十" + (o ? KANSUJI[o] : "");
}
function wareki(iso){
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  if(!m) return "";
  const y = +m[1], mo = +m[2], d = +m[3];
  let era = "令和", n = y - 2018;
  if(new Date(y, mo - 1, d) < new Date(2019, 4, 1)){ era = "平成"; n = y - 1988; }
  return era + (n === 1 ? "元" : kansuji(n)) + "年" + kansuji(mo) + "月" + kansuji(d) + "日";
}
// 縦書き ── 1文字ずつ置く（writing-mode は古い端末で当てにならない）
function tate(chars, x, y, step, attr){
  return chars.map((c, i) =>
    '<text x="' + x + '" y="' + (y + i * step) + '" ' + attr + '>' + esc(c) + '</text>'
  ).join("");
}
function esc(t){
  return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
}
// 印に入れる字 ── かっこの中があればそれ、無ければ頭から4字まで
function sealChars(name){
  const inner = /（([^）]+)）/.exec(name);
  const base = (inner ? inner[1] : String(name || "")).replace(/[（）()\s・]/g, "");
  return base.slice(0, 4).split("");
}
function madeGoshuinSVG(rec){
  const name = String((rec && rec.name) || "");
  const body = name.replace(/（[^）]*）/g, "").replace(/\s+/g, "");
  const side = (/（([^）]+)）/.exec(name) || [])[1] || "";   // かっこの中は、社名の右に小さく添える
  const chars = body.split("");
  const n = Math.max(chars.length, 1);

  // 社名 ── 紙のまんなかを大きく使う。長い名前は字を小さくして収める
  const TOP = 132, BOT = 626;
  const step = Math.min(112, (BOT - TOP) / Math.max(n - 1, 1), 118);
  const fs = Math.min(104, step * 0.95, 560 / n * 0.95);
  // 角印とおなじ横の位置に。縦も、字のまんなか（ベースライン−0.35em）で中心に合わせる
  const NX = 244;
  const MID = 368;   // 角印のまんなか（SY）とおなじ高さ
  const top = MID - (n - 1) * step / 2 + fs * 0.35;

  // 中央の角印 ── 社名の下に敷く
  const sc = sealChars(name);
  const cols = sc.length <= 2 ? 1 : 2;
  const rows = Math.ceil(sc.length / cols);
  const SW = 214, SX = 244, SY = 368, half = SW / 2, pad = 24;
  const cw = (SW - pad * 2) / cols, ch = (SW - pad * 2) / rows;
  const sealFs = Math.min(cw, ch) * 0.92;
  const put = sc.map((c, i) => {
    const col = Math.floor(i / rows), row = i % rows;
    const cx = SX + half - pad - cw / 2 - col * cw;
    const cy = SY - half + pad + ch / 2 + row * ch + sealFs * 0.34;
    return '<text x="' + cx.toFixed(1) + '" y="' + cy.toFixed(1) + '" font-size="' + sealFs.toFixed(1) + '">' + esc(c) + '</text>';
  }).join("");

  const day = wareki(rec && rec.date);
  const MIN = '&quot;Shippori Mincho&quot;,&quot;Hiragino Mincho ProN&quot;,serif';

  return '' +
  '<svg viewBox="0 0 500 700" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(name) + '">' +
    '<rect width="500" height="700" fill="var(--paper)"/>' +

    // 右上 ── 奉拝（墨）と、その下に小さい角印
    '<g fill="var(--sumi)" font-family="' + MIN + '" font-weight="500" text-anchor="middle">' +
      tate(["奉","拝"], 438, 96, 52, 'font-size="46"') +
    '</g>' +

    // 中央の角印
    '<g opacity=".42">' +
      '<rect x="' + (SX - half) + '" y="' + (SY - half) + '" width="' + SW + '" height="' + SW + '" rx="5" fill="none" stroke="var(--shu)" stroke-width="10"/>' +
      '<rect x="' + (SX - half + 15) + '" y="' + (SY - half + 15) + '" width="' + (SW - 30) + '" height="' + (SW - 30) + '" rx="2" fill="none" stroke="var(--shu)" stroke-width="2.2"/>' +
      '<g fill="var(--shu)" font-family="' + MIN + '" font-weight="700" text-anchor="middle">' + put + '</g>' +
    '</g>' +

    // 社名（墨・縦書き）
    '<g fill="var(--sumi)" font-family="' + MIN + '" font-weight="700" text-anchor="middle">' +
      tate(chars, NX, top, step, 'font-size="' + fs.toFixed(1) + '"') +
    '</g>' +
    // かっこの中は、社名の右に小さく
    (side ? '<g fill="var(--sumi)" font-family="' + MIN + '" font-weight="700" text-anchor="middle" opacity=".9">' +
      tate(side.split(""), NX + fs * 0.74, top + fs * 0.1, fs * 0.46, 'font-size="' + (fs * 0.42).toFixed(1) + '"') + '</g>' : "") +

    // 左 ── 日付（本人＝「日付もしっかりめに見えたい」ので、小さくしすぎない）
    (day ? (() => {
      const dc = day.split("");
      const dStep = Math.min(42, 496 / Math.max(dc.length - 1, 1));
      const dFs = Math.min(38, dStep * 0.92);
      return '<g fill="var(--sumi)" font-family="' + MIN + '" font-weight="500" text-anchor="middle">' +
        tate(dc, 78, 150, dStep, 'font-size="' + dFs.toFixed(1) + '"') + '</g>';
    })() : "") +
  '</svg>';
}

function goshuinWall(mine, how, asList, k){
  const wrap=document.createElement("div");
  const rows=mine.slice();
  if(!rows.length){
    const sec=document.createElement("div"); sec.className="group";
    const p=document.createElement("p"); p.className="empty";
    const w=words(k?k.id:cur);
    p.textContent=(w.empty||"まだ、ひとつも。")+"\n下の「"+(w.gps||"ここで押す")+"」か「"+(w.add||"手で")+"」から。";
    sec.appendChild(p); wrap.appendChild(sec); return wrap;
  }
  // まとめ方 ── 日付なら年ごと、エリアなら地方ごと
  const byArea = (how==="area");
  const master = (k&&k.master)||[];
  const areaOf = r => {
    const m=master.find(x=>x.name===r.name);
    return areaToRegion(m? m.area : (r.extra&&r.extra.pref)||"");
  };
  const keyOf = r => byArea ? areaOf(r) : (String(r.date||"").slice(0,4)||"いつか");
  rows.sort((a,b)=>{
    const da=String(a.date||""), db=String(b.date||"");
    return (how==="old") ? da.localeCompare(db) : db.localeCompare(da);
  });
  let keys=[...new Set(rows.map(keyOf))];
  if(byArea) keys.sort((a,b)=>REGION_ORDER.indexOf(a)-REGION_ORDER.indexOf(b));
  const unit = (k&&k.unit)||"件";
  keys.forEach(key=>{
    const items=rows.filter(r=>keyOf(r)===key);
    const sec=document.createElement("div"); sec.className="group";
    const h=document.createElement("h2");
    h.appendChild(document.createTextNode(byArea? key : key+"年"));
    const gn=document.createElement("span"); gn.className="gn num";
    gn.textContent=items.length+" "+unit;
    h.appendChild(gn);
    sec.appendChild(h);
    if(asList){
      const ul=document.createElement("ul");
      items.forEach(r=>{
        const m=master.find(x=>x.name===r.name);
        ul.appendChild(rowFor(r.name, [r], m||{name:r.name, area:""}));
      });
      sec.appendChild(ul);
    }else{
      const wall=document.createElement("div"); wall.className="wall";
      items.forEach(r=>{
        const ph=photosOf(r);
        const cell=document.createElement("button"); cell.className="gos"; cell.type="button";
        const box=document.createElement("span"); box.className="gos-img";
        if(ph.length){
          const img=document.createElement("img"); img.alt=r.name||"";
          // 見開き（横長）は切らずに中へ収める。1枚ぶんは枠ぴったり
          img.onload=()=>{ if(img.naturalWidth > img.naturalHeight*1.08) img.classList.add("wide"); };
          if(String(ph[0].id).indexOf("local:")===0){ photoURL(ph[0].id).then(u=>{ if(u) img.src=u; }); }
          else img.src=photoSrc(ph[0].id);
          box.appendChild(img);
          cell.onclick=()=>openSheet({name:r.name, master:(k&&k.master||[]).find(x=>x.name===r.name),
                                      existing:r, all:mine.filter(x=>x.name===r.name)});
        }else{
          box.innerHTML = madeGoshuinSVG(r);   // 御朱印をもらっていない分は、アプリが組んだ御朱印
          box.classList.add("gos-nophoto");
          cell.onclick=()=>openSheet({name:r.name, master:(k&&k.master||[]).find(x=>x.name===r.name),
                                      existing:r, all:mine.filter(x=>x.name===r.name)});
        }
        cell.appendChild(box);
        const nm=document.createElement("span"); nm.className="gos-n mincho";
        nm.textContent=r.name||"（名前なし）"; cell.appendChild(nm);
        const dt=document.createElement("span"); dt.className="gos-d num";
        dt.textContent=(r.date||"").replace(/-/g,"."); cell.appendChild(dt);
        wall.appendChild(cell);
      });
      sec.appendChild(wall);
    }
    wrap.appendChild(sec);
  });
  return wrap;
}

function spotRow(r){
  const li=document.createElement("li"); li.className="swipe";
  const del=document.createElement("button"); del.className="swipe-del";
  del.setAttribute("aria-label","このピンを消す");
  del.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M9.4 7V4.8h5.2V7M6.4 7l1 13.2h9.2L17.6 7"/><path d="M10.2 10.6v6.4M13.8 10.6v6.4"/></svg>';
  del.onclick=async (e)=>{
    e.stopPropagation();
    lastRemoved=Object.assign({}, r);
    li.classList.add("suck");                 // ゴミ箱に吸い込まれる
    setTimeout(()=>li.classList.add("gone"), 180);
    setTimeout(async ()=>{
      await remove({_id:r._id});
      toast("消しました", undoRemove, "もどす");
    }, 330);
  };
  li.appendChild(del);
  const b=document.createElement("button"); b.className="row swipe-body"+(r.name?"":" pend");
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
  b.onclick=()=>{ if(li.classList.contains("open")){ li.classList.remove("open"); return; }
                  openSheet({name:r.name||"", master:null, existing:r}); };
  // 横にずらすと ゴミ箱が出る
  let x0=null, dx=0, moving=false;
  b.addEventListener("touchstart",e=>{ x0=e.touches[0].clientX; dx=0; moving=false; b.style.transition="none"; },{passive:true});
  const OPEN=78;
  // ゴムで引っぱられる手ごたえ（開ききった先は だんだん重くなる）
  const rubber=t=>{
    if(t<=0) return 0;
    if(t<=OPEN) return t;
    const over=t-OPEN;
    return OPEN + over/(1+over/34);          // 行くほど効かなくなる
  };
  b.addEventListener("touchmove",e=>{
    if(x0==null) return;
    dx=e.touches[0].clientX-x0;
    const base = li.classList.contains("open") ? OPEN : 0;
    const pull = base - dx;                   // 左へ引いた量
    if(Math.abs(dx)>4) moving=true;
    b.style.transform="translateX("+(-rubber(pull))+"px)";
  },{passive:true});
  b.addEventListener("touchend",()=>{
    b.style.transition="";
    if(moving){
      const base = li.classList.contains("open") ? OPEN : 0;
      const pull = base - dx;
      if(pull>OPEN*0.52){ li.classList.add("open"); }
      else { li.classList.remove("open"); }
      b.style.transform="";
      setTimeout(()=>{ moving=false; }, 0);
    }
    x0=null;
  });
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
    code: master && master.code ? master.code : "",
    area: master && master.area ? master.area : (group||""),
    memo: master && master.memo ? (master.memo + (master.km? "　"+master.km.toFixed(1)+"km" : "")) : "",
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
  const nick = ((typeof AP_NICK!=="undefined") && AP_NICK[name])
            || ((typeof EX_NICK!=="undefined") && EX_NICK[name]) || null;
  if(nick){
    const nk=document.createElement("span"); nk.className="cap-nick";
    nk.textContent=nick; cap.appendChild(nk);
  }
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



/* ---------- まわりの場所を引く（OpenStreetMap） ----------
   分母を全部持たなくていいようにするための仕組み。
   いまいる場所の近くの 神社・駅・港・空港・道の駅 を地図のデータから引く。
   ★iPhone 版（github.io）でだけ動く。claude.ai 版は外へ問い合わせできない
   ---------------------------------------------------------- */
const OSM_Q = {
  shrine: '["amenity"="place_of_worship"]',
  station: '["railway"~"^(station|halt)$"]',
  airport: '["aeroway"="aerodrome"]',
  port: '["amenity"="ferry_terminal"]',
  michinoeki: '["highway"="rest_area"]',
  sapa: '["highway"~"^(services|rest_area)$"]',
  line: '["railway"="station"]',
  flight: '["aeroway"="aerodrome"]',
  city: '["place"~"^(city|town|village|suburb)$"]',
  pref: '["place"~"^(city|town|village)$"]',
  spot: '["amenity"]["name"]',
  expressway: '["highway"="motorway"]["name"]'
};
async function nearbyOSM(lat,lng,kindId,radius){
  const sel=OSM_Q[kindId] || OSM_Q.spot;
  const r=radius||1500;
  const q=`[out:json][timeout:12];(nwr(around:${r},${lat},${lng})${sel};);out center tags 40;`;
  // 混んでいることがあるので、別のところも試す
  const MIRRORS=[
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.osm.jp/api/interpreter",
    "https://overpass.private.coffee/api/interpreter"
  ];
  let d=null, lastErr=null;
  for(const url of MIRRORS){
    try{
      const res=await fetch(url,{method:"POST",
        headers:{"Content-Type":"application/x-www-form-urlencoded"},
        body:"data="+encodeURIComponent(q)});
      if(!res.ok){ lastErr=new Error("osm "+res.status); continue; }
      d=await res.json(); break;
    }catch(e){ lastErr=e; }
  }
  if(!d) throw (lastErr||new Error("osm"));
  const out=[];
  (d.elements||[]).forEach(e=>{
    const t=e.tags||{};
    const name=t["name:ja"]||t.name;
    if(!name) return;
    const la=e.lat!=null?e.lat:(e.center&&e.center.lat);
    const ln=e.lon!=null?e.lon:(e.center&&e.center.lon);
    if(la==null) return;
    let sub=t["addr:city"]||t["addr:town"]||t.operator||t.religion||"";
    if(t.religion==="shinto") sub="神社";
    if(t.religion==="buddhist") sub="寺";
    out.push({name, lat:la, lng:ln, sub, d:hav(lat,lng,la,ln)});
  });
  const seen={};
  return out.filter(x=>{ if(seen[x.name]) return false; seen[x.name]=1; return true; })
            .sort((a,b)=>a.d-b.d).slice(0,24);
}


/* ---------- 地図でさがす（iPhone 版） ----------
   地図を動かして、見えているところの 神社・SA・駅 を拾う。
   タップするとチェックインできる。
   ------------------------------------------------- */
let LMAP=null, LLAYER=null;
function openGeoMap(lat,lng){
  if(typeof L==="undefined"){ toast("地図はこの画面では使えません"); return false; }
  let box=document.getElementById("geomap");
  if(!box){
    box=document.createElement("div"); box.id="geomap"; box.className="geomap";
    box.innerHTML =
      '<div class="geomap-head">'+
        '<button class="geomap-x" aria-label="閉じる">'+
          '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg>'+
        '</button>'+
        '<span class="geomap-t"></span>'+
      '</div>'+
      '<div class="geomap-canvas" id="geomapCanvas">'+
        '<i class="geomap-aim" aria-hidden="true"></i>'+
      '</div>'+
      '<div class="geomap-foot">'+
        '<button class="geomap-find" id="geomapFind">このへんをさがす</button>'+
        '<button class="geomap-go" id="geomapGo">ここに決める</button>'+
        '<small>地図＝OpenStreetMap</small>'+
      '</div>';
    document.body.appendChild(box);
    box.querySelector(".geomap-x").onclick=()=>{ box.hidden=true; };
  }
  box.hidden=false;
  box.querySelector(".geomap-t").textContent=kind(cur).label+"をさがす";
  if(!LMAP){
    LMAP=L.map("geomapCanvas",{zoomControl:true,attributionControl:false}).setView([lat,lng],15);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19}).addTo(LMAP);
    LLAYER=L.layerGroup().addTo(LMAP);
    document.getElementById("geomapFind").onclick=()=>loadGeoMarks();
    document.getElementById("geomapGo").onclick=()=>{
      const c=LMAP.getCenter();
      box.hidden=true;
      kimeru(c.lat, c.lng);
    };
  }else{
    LMAP.setView([lat,lng],15);
    setTimeout(()=>LMAP.invalidateSize(),60);
  }
  setTimeout(()=>LMAP.invalidateSize(),120);
  // いまここ
  L.circleMarker([lat,lng],{radius:7,color:"#1d7fc4",fillColor:"#1d7fc4",fillOpacity:.9,weight:2}).addTo(LLAYER);
  loadGeoMarks();
  return true;
}
// 地図のまんなかで「ここに決める」── 近いものがあれば名前を入れて、記録のシートを開く
function kimeru(lat,lng){
  const k=kind(cur);
  let best=null, bd=1e9;
  (k.master||[]).forEach(m=>{
    if(m.lat==null) return;
    const d=hav(lat,lng,m.lat,m.lng);
    if(d<bd){ bd=d; best=m; }
  });
  GEO_NEAR.forEach(m=>{
    const d=hav(lat,lng,m.lat,m.lng);
    if(d<bd){ bd=d; best={name:m.name, lat:m.lat, lng:m.lng, area:m.sub||""}; }
  });
  gpsPos={lat,lng};                       // シートの「押した場所」に入る
  // 分母の緯度経度は小数2桁（±700m ほど）なので、1km までは「それ」と見なす
  if(best && bd<1.0){
    openSheet({name:best.name, master:best});
  }else{
    openSheet({name:"", master:null});    // 名前はこれから（近いものが並ぶ）
  }
}
let GEO_NEAR=[];   // 地図でさがして出てきたもの（決めるときの当てに使う）

async function loadGeoMarks(){
  if(!LMAP) return;
  const c=LMAP.getCenter();
  const b=LMAP.getBounds();
  const r=Math.min(6000, Math.round(hav(c.lat,c.lng,b.getNorth(),c.lng)*1000)+200);
  const btn=document.getElementById("geomapFind");
  btn.disabled=true; btn.textContent="さがしています…";
  try{
    const osm=await nearbyOSM(c.lat,c.lng,cur,r);
    // 分母（持っている一覧）のうち、見えているところにあるもの
    const k=kind(cur);
    const mine=(k.master||[]).filter(m=>m.lat!=null && hav(c.lat,c.lng,m.lat,m.lng)*1000<r)
      .map(m=>({name:m.name, lat:m.lat, lng:m.lng, sub:(m.area||m.group||""), known:true,
                d:hav(c.lat,c.lng,m.lat,m.lng)}));
    const seen={}; const list=[];
    mine.concat(osm).forEach(x=>{ if(seen[x.name]) return; seen[x.name]=1; list.push(x); });
    list.sort((a,b)=>a.d-b.d);
    GEO_NEAR=list.slice();
    LLAYER.clearLayers();
    L.circleMarker([c.lat,c.lng],{radius:5,color:"#8a98ab",fillOpacity:.6,weight:1}).addTo(LLAYER);
    list.forEach(m=>{
      const got=records.some(x=>x.kind===cur && x.name===m.name);
      const mk=L.marker([m.lat,m.lng],{
        icon:L.divIcon({className:"geo-pin"+(got?" got":""),
          html:'<i></i><b>'+esc(m.name)+'</b>', iconSize:[1,1]})
      }).addTo(LLAYER);
      mk.on("click", ()=>{
        document.getElementById("geomap").hidden=true;
        openQuick(document.getElementById("btnGps"), {name:m.name, master:{lat:m.lat,lng:m.lng}, rs:records.filter(x=>x.kind===cur&&x.name===m.name)});
      });
    });
    btn.textContent = list.length? ("このへんをさがす（"+list.length+"）") : "このへんには見つかりません";
  }catch(e){ btn.textContent="うまく引けませんでした"; }
  btn.disabled=false;
}

/* ---------- その場所の地図（拡大して、ここ が分かる） ---------- */
function miniLeaflet(lat,lng){
  if(typeof L==="undefined" || lat==null) return null;
  const d=document.createElement("div"); d.className="mini-leaf";
  setTimeout(()=>{
    try{
      const m=L.map(d,{zoomControl:false,attributionControl:false,
        dragging:false,scrollWheelZoom:false,doubleClickZoom:false,
        touchZoom:false,keyboard:false,tap:false}).setView([lat,lng],16);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19}).addTo(m);
      L.marker([lat,lng],{icon:L.divIcon({className:"here-pin",html:'<i></i>',iconSize:[1,1]})}).addTo(m);
      setTimeout(()=>m.invalidateSize(),80);
    }catch(e){}
  },0);
  return d;
}

/* ---------- 小さな地図（ここ、が分かる） ---------- */
function miniMap(ken){
  if(typeof JP_GEO==="undefined" || !ken || !JP_GEO.pref[ken]) return null;
  const NS="http://www.w3.org/2000/svg";
  const svg=document.createElementNS(NS,"svg");
  svg.setAttribute("viewBox","238 -10 772 1290");
  svg.setAttribute("class","minimap");
  PREFS.forEach(p=>{
    const g0=JP_GEO.pref[p.name]; if(!g0) return;
    const on=(p.name===ken);
    const g=document.createElementNS(NS,"g");
    if(p.name==="沖縄") g.setAttribute("transform","translate(252,-409) scale(1.5)");
    g0.p.forEach(dstr=>{
      const path=document.createElementNS(NS,"path");
      path.setAttribute("d",dstr);
      path.setAttribute("fill", on ? "var(--shu)" : "var(--paper-2)");
      path.setAttribute("stroke","var(--keisen)");
      path.setAttribute("stroke-width","2.4");
      g.appendChild(path);
    });
    svg.appendChild(g);
  });
  // ピンを落とす
  const c=JP_GEO.pref[ken].c;
  const px = (ken==="沖縄") ? c[0]*1.5+252 : c[0];
  const py = (ken==="沖縄") ? c[1]*1.5-409 : c[1];
  const pin=document.createElementNS(NS,"path");
  pin.setAttribute("d","M "+px+" "+py+" m 0,-74 a 26,26 0 1 1 -0.1,0 Z M "+(px-13)+" "+(py-56)+" L "+px+" "+py+" L "+(px+13)+" "+(py-56)+" Z");
  pin.setAttribute("fill","var(--sumi)");
  pin.setAttribute("class","mini-pin");
  svg.appendChild(pin);
  const dot=document.createElementNS(NS,"circle");
  dot.setAttribute("cx",px); dot.setAttribute("cy",py-74); dot.setAttribute("r","10");
  dot.setAttribute("fill","var(--paper)");
  svg.appendChild(dot);
  return svg;
}
function kenOf(master, lat, lng){
  if(master && master.area) return String(master.area).split(/[\s　]/)[0].replace(/[都道府県]$/,"");
  if(master && master.group && PREFS.some(p=>p.name===master.group)) return master.group;
  if(lat!=null) return nearestPref(lat,lng).name;
  return null;
}

/* ---------- その場で決める（決定ボタンを押さない） ----------
   タップ → 小さく出る → 選ぶと即きまる → 外を押すと閉じる
   同じものをもう一度押すと 取り消し
   ---------------------------------------------------------- */
let quickEl=null;
function closeQuick(){
  const veil=document.getElementById("quickVeil");
  if(veil) veil.remove();
  if(!quickEl) return;
  quickEl.classList.remove("on");
  const el=quickEl; quickEl=null;
  setTimeout(()=>{ if(el && el.parentNode) el.remove(); }, 180);
  document.removeEventListener("pointerdown", quickOutside, true);
}
function quickOutside(e){
  if(quickEl && !quickEl.contains(e.target)) closeQuick();
}
function quickVeil(){
  let v=document.getElementById("quickVeil");
  if(!v){ v=document.createElement("div"); v.id="quickVeil"; v.className="quick-veil";
          v.onclick=closeQuick; document.body.appendChild(v); }
  requestAnimationFrame(()=>v.classList.add("on"));
  return v;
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
  const ht=document.createElement("span"); ht.textContent=opt.name; h.appendChild(ht);
  const hx=document.createElement("button"); hx.className="quick-x"; hx.setAttribute("aria-label","閉じる");
  hx.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  hx.onclick=closeQuick; h.appendChild(hx);
  p.appendChild(h);

  // どこ ── その場所の地図（拡大）。無ければ日本地図
  const mst0=opt.master;
  let mm = (mst0 && mst0.lat!=null) ? miniLeaflet(mst0.lat, mst0.lng) : null;
  if(!mm) mm=miniMap(kenOf(mst0, mst0&&mst0.lat, mst0&&mst0.lng));
  if(mm){
    const box=document.createElement("div"); box.className="quick-map";
    box.appendChild(mm);
    if(opt.master && opt.master.area){
      const t=document.createElement("small"); t.textContent=opt.master.area; box.appendChild(t);
    }
    p.appendChild(box);
  }

  const list=document.createElement("div"); list.className="quick-list";

  // チェックは1つ ── 入れるか外すかだけ
  const mkCheck=(label, on, fn)=>{
    const b=document.createElement("button"); b.className="quick-b quick-check"+(on?" on":"");
    const box=document.createElement("i"); box.className="qbox";
    b.appendChild(box); b.appendChild(document.createTextNode(label));
    b.onclick=async ()=>{ closeQuick(); await fn(); };
    list.appendChild(b);
  };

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
    mk("行ってない", now===0, async ()=>{ if(done) await quickRemove(opt); });
  }else{
    // えらぶものが1つなら、チェックではなく ボタン
    const w=words(cur);
    if(done){
      const st=document.createElement("div"); st.className="quick-done";
      st.textContent=(w.yes||"記録ずみ");
      list.appendChild(st);
      const un=document.createElement("button"); un.className="quick-undo";
      un.textContent="取り消す";
      un.onclick=async ()=>{ closeQuick(); await quickRemove(opt); };
      list.appendChild(un);
    }else{
      const go=document.createElement("button"); go.className="quick-go";
      go.textContent=(w.yes||"記録ずみ");
      go.onclick=async ()=>{ closeQuick(); await quickSet(opt, null, anchor); };
      list.appendChild(go);
    }
  }

  p.appendChild(list);

  const more=document.createElement("button"); more.className="quick-more";
  const mi=document.createElement("span"); mi.className="more-icons";
  mi.innerHTML =
    '<svg viewBox="0 0 24 24"><rect x="3.4" y="5" width="17.2" height="16" rx="2.4"/><path d="M3.4 10h17.2M8 3v4M16 3v4"/></svg>'+
    '<svg viewBox="0 0 24 24"><rect x="3" y="5.6" width="18" height="13.4" rx="2.4"/><circle cx="12" cy="12.3" r="3.6"/><path d="M8.6 5.6 10 3.2h4l1.4 2.4"/></svg>'+
    '<svg viewBox="0 0 24 24"><path d="M4 20h4L19.2 8.8a2.4 2.4 0 0 0-3.4-3.4L4.6 16.6Z"/><path d="M14.8 6.6l2.6 2.6"/></svg>';
  more.appendChild(mi);
  const mt=document.createElement("span"); mt.className="more-text";
  mt.textContent = done ? "日づけ・写真・切符を見る" : "日づけ・写真・切符を足す";
  more.appendChild(mt);
  const mc=document.createElement("span"); mc.className="more-go";
  mc.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
  more.appendChild(mc);
  more.onclick=()=>{ closeQuick(); openSheet({name:opt.name, master:opt.master, existing: done? rs[0]: null, all:rs}); };
  p.appendChild(more);

  const cancel=document.createElement("button"); cancel.className="quick-cancel";
  cancel.textContent="閉じる";
  cancel.onclick=closeQuick;
  p.appendChild(cancel);

  quickVeil();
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
      toast((level? (LEVELS.find(x=>x.v===level)||{}).label+"　" : words(rec.kind).done+"　")+rec.name);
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
// 一度とった位置を 5分だけ覚えておく（続けて押すときに毎回きかれないように）
let lastFix=null;
function getFix(cb, err){
  if(lastFix && Date.now()-lastFix.t < 300000){ cb({coords:{latitude:lastFix.lat, longitude:lastFix.lng}}); return; }
  if(!navigator.geolocation){ err&&err(); return; }
  navigator.geolocation.getCurrentPosition(pos=>{
    lastFix={lat:pos.coords.latitude, lng:pos.coords.longitude, t:Date.now()};
    cb(pos);
  }, err, {enableHighAccuracy:true, timeout:10000, maximumAge:300000});
}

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
  document.getElementById("sheetTitle").textContent = opt.name || (opt.existing&&opt.existing.name) || (k.label+"を押す");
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
  const S=sheetState, k=kind(S.kind), root=document.getElementById("sheetBody");
  root.textContent="";
  // 節ごとに作って、最後に並べ替える（入れる欄が上・決まっているものが下）
  const SEC={}; let body=document.createDocumentFragment();
  const sec=n=>{ body=SEC[n]=document.createDocumentFragment(); };
  sec("log");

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
          else im.src=photoSrc(p.id);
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
    again.textContent="日付を追加";
    again.onclick=()=>{ openSheet({name:opt.name, master:opt.master, existing:null, all:opt.all}); };
    fl.appendChild(again);
    body.appendChild(fl);
  }

  sec("name");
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
  if(opt.name){
    // すでに決まっている（鹿島神宮を押して入ってきた）ときは、打ち直させない
    const nm=document.createElement("div"); nm.className="fixed-name mincho";
    nm.textContent=S.name || opt.name;
    fName.appendChild(nm);
  }else{
    fName.appendChild(inName);
  }
  body.appendChild(fName);

  sec("near");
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

  sec("place");
  // 場所
  {
    const ken=kenOf(opt.master, S.lat, S.lng);
    const mm2=miniMap(ken);
    if(mm2){
      const f=field("場所");
      f.appendChild(mm2);
      const cap=document.createElement("small"); cap.className="hint";
      cap.textContent=(opt.master&&opt.master.area) ? opt.master.area : (ken+"のあたり");
      f.appendChild(cap);
      body.appendChild(f);
    }
  }

  sec("yukari");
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

  sec("mode");
  // いまどのモードに入るか（名前が決まっているときは出さない）
  if(!k.isSpot && !opt.name){
    const fk=field("どのモード");
    const sel=document.createElement("select");
    KINDS.filter(x=>!x.isSpot).forEach(x=>{
      const o=document.createElement("option"); o.value=x.id; o.textContent=x.label;
      if(x.id===S.kind) o.selected=true; sel.appendChild(o);
    });
    sel.onchange=e=>{ S.kind=e.target.value; S.yukari=null; drawSheet(opt); };
    fk.appendChild(sel); body.appendChild(fk);
  }

  sec("date");
  // 日付
  const fd=field("日付");
  const ind=document.createElement("input"); ind.type="date"; ind.value=S.date;
  ind.oninput=e=>S.date=e.target.value; fd.appendChild(ind); body.appendChild(fd);

  sec("grade");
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

  sec("gps");
  // 押した場所（GPSで取れていれば）
  const fp=field("押した場所");
  if(S.lat!=null){
    const g=document.createElement("div"); g.className="gps";
    const near=nearestPref(S.lat,S.lng);
    g.textContent="押した場所 "+S.lat.toFixed(4)+", "+S.lng.toFixed(4)+"　たぶん "+near.name;
    fp.appendChild(g);
    body.appendChild(fp);
  }

  sec("memo");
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

  sec("photo");
  // 写真 ── 1枚目がおもて（サムネイル）になる
  {
    const isSanpai = ["shrine","temple","castle","goseninn"].indexOf(S.kind)>=0;
    const MAXP = isSanpai ? 3 : 8;
    const f=field(isSanpai ? "写真" : "綴じ込み（切符・パンフレット・景色）");
    const cnt=document.createElement("span"); cnt.className="ph-count";
    cnt.textContent=S.photos.length+" / "+MAXP;
    f.firstChild.appendChild(cnt);

    const grid=document.createElement("div"); grid.className="phgrid";
    const slots=Math.max(MAXP, S.photos.length);
    for(let i=0;i<slots;i++){
      const p=S.photos[i];
      if(p){
        const cell=document.createElement("div"); cell.className="phcell";
        const img=document.createElement("img"); img.alt="";
        if(String(p.id).indexOf("local:")===0){ photoURL(p.id).then(u=>{ if(u) img.src=u; }); }
        else img.src=photoSrc(p.id);
        img.onclick=()=>openViewer(S.photos, i);
        cell.appendChild(img);
        if(i===0){
          const tag=document.createElement("span"); tag.className="ph-omote"; tag.textContent="おもて";
          cell.appendChild(tag);
        }else{
          const mv=document.createElement("button"); mv.className="ph-mv"; mv.type="button";
          mv.textContent="おもてに"; mv.setAttribute("aria-label","この1枚をおもてにする");
          mv.onclick=()=>{ const [x]=S.photos.splice(i,1); S.photos.unshift(x); drawSheet(opt); };
          cell.appendChild(mv);
        }
        const x=document.createElement("button"); x.className="ph-x"; x.type="button"; x.textContent="×";
        x.setAttribute("aria-label","この1枚を外す");
        x.onclick=()=>{ S.photos.splice(i,1); drawSheet(opt); };
        cell.appendChild(x);
        grid.appendChild(cell);
      }else if(i===S.photos.length){
        const add=document.createElement("label"); add.className="phcell phadd";
        add.innerHTML='<svg class="ico" viewBox="0 0 24 24"><path d="M3 7.5h3.6L8.2 5h7.6l1.6 2.5H21v11H3z"/><circle cx="12" cy="13" r="3.4"/></svg><span>追加</span>';
        const inp=document.createElement("input"); inp.type="file"; inp.accept="image/*"; inp.multiple=true;
        inp.onchange=async e=>{
          const files=[...(e.target.files||[])]; if(!files.length) return;
          let read=null, over=false;
          for(const file of files){
            if(S.photos.length>=MAXP){ over=true; break; }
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
          if(over) toast(MAXP+"枚までです");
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
        grid.appendChild(add);
      }else{
        const e2=document.createElement("div"); e2.className="phcell phempty"; grid.appendChild(e2);
      }
    }
    f.appendChild(grid);
    const hint=document.createElement("small"); hint.className="hint";
    hint.textContent = isSanpai
      ? "印でも、建物でも、景色でも。1枚目がおもてに出ます。"
      : "捨ててしまう紙も、ここに入れておけばあとでめくって見返せます。1枚目がおもてに出ます。";
    f.appendChild(hint);
    body.appendChild(f);
  }

  sec("save");
  // 押す
  const btn=document.createElement("button"); btn.className="save";
  btn.textContent = S._isNew ? "押す" : "直す";
  btn.onclick=async()=>{
    if(!S.name.trim()){ alert("なまえを入れてください。"); return; }
    // 同じ種類・同じ名前・同じ日付のものが既にあれば、2つ目を作らずにそれを直す
    if(!S._id){
      const same=records.find(r=>r.kind===S.kind && r.name===S.name.trim() && (r.date||"")===(S.date||""));
      if(same){
        S._id=same._id;
        if(!S.photos.length) S.photos=photosOf(same).slice();
      }
    }
    const rec={
      kind:S.kind, name:S.name.trim(), date:S.date, level:S.level,
      proof:S.proof, lat:S.lat, lng:S.lng, extra:S.extra,
      photos:S.photos, photoId:(S.photos[0]&&S.photos[0].id)||null,
      yukari:S.yukari||null, _id:S._id, savedAt:new Date().toISOString()
    };
    if(await save(rec)){
      if(cur!==rec.kind){ cur=rec.kind; render(true); window.scrollTo({top:0}); }
      if(S._isNew){
        toast(words(rec.kind).done+"　"+rec.name);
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

  // 並び ── 入れるものが上、決まっているもの・おまけは下
  ["photo","date","name","grade","memo","log","near","place","yukari","gps","mode","save"]
    .forEach(n=>{ if(SEC[n]) root.appendChild(SEC[n]); });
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
  getFix(pos=>{
    done();
    gpsPos={lat:pos.coords.latitude, lng:pos.coords.longitude};
    setStatus("");
    if(openGeoMap(gpsPos.lat, gpsPos.lng)) return;   // 地図があれば地図
    showNear();                                       // 無ければ いちばん近いもの
  },()=>{
    done();
    setStatus("位置が取れませんでした（許可されていないか、電波が届いていません）。");
    toast("位置が取れませんでした");
  });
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
  hb.textContent=words(cur).go||words(cur).gps;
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

const _btnSpot=document.getElementById("btnSpot");
if(_btnSpot) _btnSpot.onclick=function(){
  const btn=this;
  if(!navigator.geolocation){ toast("この端末では位置が取れません"); return; }
  btn.classList.add("busy"); btn.disabled=true;
  setStatus("ピンを打っています…");
  getFix(async pos=>{
    const lat=pos.coords.latitude, lng=pos.coords.longitude;

    // 地図を開く（使えないときは 一覧で）
    btn.classList.remove("busy"); btn.disabled=false;
    setStatus("");
    if(openGeoMap(lat,lng)) return;
    try{
      const list=await nearbyOSM(lat,lng,cur);
      if(list.length){ showNearby(list, lat, lng); return; }
    }catch(e){}
    btn.classList.remove("busy"); btn.disabled=false;
    gpsPos={lat,lng};
    openSheet({name:"", master:null});
    setStatus("");
  },()=>{
    btn.classList.remove("busy"); btn.disabled=false;
    setStatus("位置が取れませんでした（許可されていないか、電波が届いていません）。");
    toast("位置が取れませんでした");
  });
};

document.getElementById("btnAdd").onclick=()=>{
  gpsPos=null;
  // 地図から足す。位置が取れなければ、最後に見たあたり → 日本のまんなか
  const hiraku=(lat,lng)=>{ if(!openGeoMap(lat,lng)) openSheet({name:"", master:null}); };
  if(navigator.geolocation){
    setStatus("いまの場所をみています…");
    getFix(pos=>{ setStatus(""); hiraku(pos.coords.latitude, pos.coords.longitude); },
           ()=>{ setStatus(""); const c=(LMAP&&LMAP.getCenter())||{lat:35.68,lng:139.77};
                 hiraku(c.lat, c.lng); });
  }else{
    const c=(LMAP&&LMAP.getCenter())||{lat:35.68,lng:139.77};
    hiraku(c.lat, c.lng);
  }
};
const _btnBook=document.getElementById("btnBook");
if(_btnBook) _btnBook.onclick=openBookshelf;
/* ---------- 帳面のしまつ（書き出す・読み込む） ---------- */
function openTools(){
  sheetState=null;
  document.getElementById("sheetTitle").textContent="帳面のしまつ";
  const body=document.getElementById("sheetBody"); body.textContent="";

  // オブ（ヴォルト）へ そのまま流す ── セーブのボタンは無い
  {
    const f=field("オブに入れる");
    const st=document.createElement("div"); st.className="gh-state"; st.id="ghState";
    st.textContent = ghAru() ? "つないであります。足した・直した・消したが、そのまま入ります。"
                             : "まだつないでいません。下の鍵を1回だけ入れてください。";
    f.appendChild(st);
    const i=document.createElement("input");
    i.type="password"; i.placeholder="GitHub の鍵（github_pat_… ）";
    i.autocomplete="off"; i.value="";
    f.appendChild(i);
    const b1=document.createElement("button"); b1.className="save"; b1.textContent="つなぐ";
    b1.onclick=async ()=>{
      const v=i.value.trim(); if(!v) return;
      try{ localStorage.setItem(GH.tokenKey, v); }catch(e){}
      i.value=""; ghSha=null; ghShirase("ためしています…");
      await ghOkuruIma();
    };
    f.appendChild(b1);
    if(ghAru()){
      const b2=document.createElement("button"); b2.className="del"; b2.textContent="つなぐのをやめる（鍵を消す）";
      b2.onclick=()=>{ try{ localStorage.removeItem(GH.tokenKey); }catch(e){}
                       ghShirase("やめました。この端末の中だけに溜まります。"); };
      f.appendChild(b2);
    }
    const h=document.createElement("small"); h.className="hint";
    h.textContent="鍵はこの端末の中にだけ置きます。送り先は非公開の "+GH.repo+" の "+GH.path+" です。";
    f.appendChild(h);
    body.appendChild(f);
  }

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
    a.download="旅ログ "+today()+".json";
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

/* ---------- まわりの場所から選ぶ ---------- */
function showNearby(list, lat, lng){
  const body=document.getElementById("sheetBody"); body.textContent="";
  document.getElementById("sheetTitle").textContent="このへんにあるもの";
  const g=document.createElement("div"); g.className="gps";
  g.textContent="いまここ　"+nearestPref(lat,lng).name+"　"+list.length+" か所";
  body.appendChild(g);

  const f=field("えらぶと、その名前で入ります");
  const near=document.createElement("div"); near.className="near";
  list.forEach(m=>{
    const b=document.createElement("button");
    const left=document.createElement("span");
    const nm=document.createElement("strong"); nm.textContent=m.name; left.appendChild(nm);
    if(m.sub){ const s=document.createElement("small"); s.className="kl"; s.textContent=m.sub; left.appendChild(s); }
    b.appendChild(left);
    const km=document.createElement("span"); km.className="km num";
    km.textContent=(m.d<1? Math.round(m.d*1000)+" m" : m.d.toFixed(1)+" km");
    b.appendChild(km);
    b.onclick=async ()=>{
      closeSheet();
      await quickSet({name:m.name, master:null, rs:[]}, null, null);
      records.filter(r=>r.name===m.name && r.kind===cur).forEach(r=>{
        r.lat=m.lat; r.lng=m.lng; r.proof="gps";
      });
      render(true);
    };
    near.appendChild(b);
  });
  f.appendChild(near); body.appendChild(f);

  const pin=document.createElement("button"); pin.className="del";
  pin.textContent="ここに無い。名前なしのピンだけ打つ";
  pin.onclick=async ()=>{
    closeSheet();
    await save({kind:"spot", name:"", date:today(), level:null, proof:"gps",
                lat, lng, extra:{}, photos:[], photoId:null, yukari:null,
                _id:null, savedAt:new Date().toISOString()});
    cur="spot"; render(true); toast(W.pin);
  };
  body.appendChild(pin);

  const more=document.createElement("button"); more.className="del";
  more.textContent="もっと広く見る（5km）";
  more.onclick=async ()=>{
    try{ const l2=await nearbyOSM(lat,lng,cur,5000); showNearby(l2, lat, lng); }
    catch(e){ toast("うまく引けませんでした"); }
  };
  body.appendChild(more);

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
    else img.src=photoSrc(p.id);
    page.appendChild(img);
    const cap=document.createElement("span"); cap.className="viewer-cap";
    if(p.kind && p.kind!=="other"){ cap.textContent=kiriLabel(p.kind); page.appendChild(cap); }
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
/* さがす ── 打つと絞られる。見つからなければ その名前で足せる */
(function(){
  const inp=document.getElementById("findInput");
  const add=document.getElementById("findAdd");
  if(!inp) return;
  let t=null;
  inp.addEventListener("input",()=>{
    clearTimeout(t);
    t=setTimeout(()=>{
      q=inp.value;
      render();
      const k=kind(cur);
      const ql=q.trim();
      const hit = ql && k.master && k.master.some(m=>m.name.indexOf(ql)>=0);
      if(ql && !hit){ add.hidden=false; add.textContent="「"+ql+"」で足す"; }
      else add.hidden=true;
    }, 160);
  });
  add.onclick=()=>{
    const name=inp.value.trim(); if(!name) return;
    openSheet({name, master:null, existing:null, all:[]});
  };
})();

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