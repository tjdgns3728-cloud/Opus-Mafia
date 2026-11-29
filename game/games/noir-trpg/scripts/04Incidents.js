(function(root){
"use strict";
root.BlackRidgeIncidents = [
  {
    "id": "gate",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 9,
    "group": 1,
    "place": "warehouse",
    "day": 2,
    "turn": 0,
    "intro": "폐쇄된 갱도 앞에서 두 광부가 다툽니다. 한 명이 안으로 들어가려 합니다.",
    "guard": "mineClosed",
    "default": "minerEntered",
    "options": [
      {"key":"calm","label":"광부를 말리고 어젯밤 일을 묻기","result":"광부가 입구에서 물러납니다. “자정쯤 리스가 혼자 화약고 쪽으로 갔어요.”","slot":"big","effect":"gateCalmed","fact":"광부의 말: 간밤 자정쯤 리스가 혼자 화약고 쪽으로 걸어갔다.","check":null,"next":null,"factKind":"claim"},
      {"key":"ask","label":"어젯밤 갱도에서 본 것 묻기","result":"광부의 말 · “자정쯤 화약고 언덕에 등불이 보였어요. 누가 들었는지는 못 봤어요.”","slot":"free","effect":null,"fact":"광부의 주장: 간밤 자정쯤 화약고 언덕에서 등불을 봤지만 들고 있던 사람은 모른다.","check":null,"next":null}
    ]
  },
  {
    "id": "trapped",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 66,
    "group": 2,
    "place": "warehouse",
    "day": 2,
    "turn": 1,
    "intro": "버팀목에 다리가 깔린 광부가 갱도 안에서 도움을 청합니다.",
    "guard": "minerEntered",
    "default": null,
    "options": [
      {"key":"rescue","label":"버팀목을 들고 광부 구하기","result":"광부를 끌어냄. 광부가 바닥에서 주운 젖은 기름종이 조각을 가지고 있음.","slot":"big","effect":"rescueMiner","fact":"구한 광부가 갱도 바닥에서 주웠다는 기름종이 조각을 가지고 있었다.","check":["fight",12],"next":"minerClinic"},
      {"key":"call","label":"다른 광부들에게 구조 요청","result":"광부들이 다친 동료를 데리고 진료소로 감.","slot":"free","effect":"rescueMiner","fact":null,"check":null,"next":"minerClinic"}
    ]
  },
  {
    "id": "minerClinic",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 91,
    "group": 2,
    "place": "clinic",
    "day": 2,
    "turn": 1,
    "intro": "구조된 광부가 진료소에서 피를 흘립니다.",
    "guard": "minerInClinic",
    "default": null,
    "options": [
      {"key":"bandage","label":"다친 광부를 지혈한다","result":"지혈함. 출혈이 멎음.","slot":"big","effect":"bandageMiner","fact":null,"check":["medical",11],"next":null},
      {"key":"ask","label":"광부에게 기름종이를 주운 곳 묻기","result":"광부: 기름종이는 버팀목 밑에서 주움, 무엇을 싼 것인지는 모름.","slot":"free","effect":null,"fact":"부상한 광부의 주장: 기름종이는 버팀목 밑에서 주웠으며 용도는 모른다.","check":null,"next":null}
    ]
  },
  {
    "id": "wages",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 109,
    "group": 3,
    "place": "tavern",
    "day": 2,
    "turn": 1,
    "intro": "품삯을 받지 못한 광부 둘이 술집에서 다툽니다.",
    "guard": "mineClosed",
    "default": "wageFight",
    "options": [
      {"key":"calm","label":"두 광부 사이를 중재한다","result":"두 사람이 다툼을 멈춥니다.","slot":"big","effect":"wageCalmed","fact":null,"check":["persuade",12],"next":null},
      {"key":"ledger","label":"술집 주인에게 외상 장부 묻기","result":"술집 주인은 외상 장부의 이름을 밝히지 않음.","slot":"free","effect":null,"fact":"술집 주인은 외상 장부의 이름을 공개하지 않았다.","check":null,"next":null}
    ]
  },
  {
    "id": "unionMeeting",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 161,
    "group": 4,
    "place": "tavern",
    "day": 3,
    "turn": 0,
    "intro": "도일이 술집에서 묻습니다. “갱도를 다시 열까요?”",
    "guard": "doyleAliveMineClosed",
    "default": null,
    "options": [
      {"key":"closed","label":"폭약을 찾을 때까지 닫자는 의견 내기","result":"도일: 폭약을 찾을 때까지 닫아 둠, 오래 버티기는 어려움.","slot":"free","effect":"unionCautious","fact":null,"check":null,"next":null},
      {"key":"open","label":"다시 열 조건 묻기","result":"도일: 없어진 폭약 3개를 찾아 회관에 맡기면 갱도를 엶.","slot":"free","effect":null,"fact":"도일의 말: 없어진 폭약 세 개를 찾아 회관에 맡기면 갱도를 다시 연다.","check":null,"next":null},
      {"key":"threat","label":"협박을 받았는지 직접 묻는다","result":"{doyleThreatReply}","slot":"free","effect":"doyleAnswer","fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "wrongBell",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 212,
    "group": 5,
    "place": "chapel",
    "day": 3,
    "turn": 0,
    "intro": "교회 종이 두 번 울렸습니다. 계단에서 가벼운 발소리가 멀어집니다.",
    "guard": null,
    "default": null,
    "options": [
      {"key":"stairs","label":"종탑 계단을 살핀다","result":"계단에 작은 신발 자국, 종줄 끝에 굵은 무명실.","slot":"small","effect":null,"fact":"두 번 울린 종의 계단에서 작은 신발 자국과 종줄에 묶인 무명실을 봤다.","check":null,"next":"bellChild"},
      {"key":"listen","label":"종을 들은 주민에게 묻는다","result":"주민의 말 · “종이 두 번 울렸어요. 예배 시간은 아니었어요.”","slot":"free","effect":null,"fact":"주민의 말: 예배 시간이 아닌데 교회 종이 두 번 울렸다.","check":null,"next":null}
    ]
  },
  {
    "id": "bellChild",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 235,
    "group": 5,
    "place": "home",
    "day": 3,
    "turn": 0,
    "intro": "교회에서 뛰어나온 아이가 동전을 쥐고 있습니다.",
    "guard": "followOnly",
    "default": null,
    "options": [
      {"key":"ask","label":"누가 종을 울리라고 했는지 묻는다","result":"아이: 모자 쓴 아저씨가 종을 두 번만 당기라고 함(얼굴은 모름).","slot":"free","effect":null,"fact":"아이는 얼굴을 기억하지 못하는 어른에게 동전을 받고 종을 두 번 당겼다고 주장했다.","check":null,"next":null}
    ]
  },
  {
    "id": "childWitness",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 261,
    "group": 6,
    "place": "home",
    "day": 2,
    "turn": 0,
    "guard": null,
    "intro": "골목의 아이가 그날 밤 지나간 사람을 봤다고 합니다.",
    "default": null,
    "options": [
      {"key":"ask","label":"함께 있는 사람들 앞에서 증언 듣기","result":"아이의 말: {childReport}","slot":"free","effect":"childSpoke","fact":"아이의 말: {childReport}","check":null,"next":"childReturn"},
      {"key":"protect","label":"아이와 단둘이 증언 듣기","result":"아이의 말: {childReport}","slot":"free","effect":"childProtected","fact":"아이의 말: {childReport}","check":null,"next":"childReturn"}
    ]
  },
  {
    "id": "childReturn",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 295,
    "group": 6,
    "place": "home",
    "day": 3,
    "turn": 0,
    "intro": "전에 증언한 아이가 말을 바꾸려 합니다.",
    "guard": "childWithdrew",
    "default": null,
    "options": [
      {"key":"ask","label":"달라진 증언 듣기","result":"{childReply}","slot":"free","effect":null,"fact":"{childReply}","check":null,"next":null}
    ]
  },
  {
    "id": "smoke",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 317,
    "group": 7,
    "place": "home",
    "day": 2,
    "turn": 1,
    "intro": "골목에 종이 타는 냄새가 나고 그을린 조각이 날립니다.",
    "guard": "burnHome",
    "default": null,
    "options": [
      {"key":"ash","label":"날아온 종이를 살핀다","result":"{ashResult}","slot":"small","effect":null,"fact":"{ashResult}","check":null,"next":null}
    ]
  },
  {
    "id": "mayorKey",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 359,
    "group": 8,
    "place": "hall",
    "day": 2,
    "turn": 1,
    "intro": "해먼드 시장이 자기 화약고 열쇠를 탁자에 올립니다.",
    "guard": "mayorAlive",
    "default": null,
    "options": [
      {"key":"look","label":"열쇠의 모양을 살핀다","result":"열쇠 끝에 오래된 흠집이 있습니다.","slot":"small","effect":null,"fact":"해먼드가 보여 준 열쇠 끝에 오래된 흠집이 있었다.","check":null,"next":null},
      {"key":"ask","label":"해먼드와 화약고에서 열쇠 맞춰 보기","result":"해먼드가 화약고에서 직접 맞춰 보자고 함.","slot":"free","effect":"mayorEscort","fact":null,"check":null,"next":"keyAtMine"}
    ]
  },
  {
    "id": "keyAtMine",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 377,
    "group": 8,
    "place": "warehouse",
    "day": 2,
    "turn": 1,
    "intro": "해먼드가 화약고 앞에서 자기 열쇠를 꺼냅니다.",
    "guard": "followOnly",
    "default": null,
    "options": [
      {"key":"try","label":"함께 열쇠가 맞는지 확인한다","result":"해먼드의 열쇠가 자물쇠에서 뻑뻑하게 돌아갑니다. 해먼드는 회관으로 돌아갑니다.","slot":"small","effect":"mayorReturn","fact":"해먼드의 열쇠가 화약고 자물쇠에서 돌아갔다.","check":null,"next":null}
    ]
  },
  {
    "id": "watch",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 404,
    "group": 9,
    "place": "warehouse",
    "day": 2,
    "turn": 1,
    "intro": "도일이 낮에 화약고를 지킬 사람을 찾습니다.",
    "guard": "doyleAtMine",
    "default": null,
    "options": [
      {"key":"watch","label":"이번 낮 화약고를 지킨다","result":"화약고 옆을 지킴: 이곳에 오는 사람과 행동을 봄.","slot":"big","effect":"watch","fact":null,"check":null,"next":null},
      {"key":"ask","label":"다른 당번이 있는지 묻는다","result":"{watchReply}","slot":"free","effect":null,"fact":"들은 말: {watchReply}","check":null,"next":null}
    ]
  },
  {
    "id": "rations",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 446,
    "group": 10,
    "place": "hall",
    "day": 3,
    "turn": 0,
    "intro": "회관 배급 줄에 간밤 골목을 본 주민이 있습니다.",
    "guard": "mayorAlive",
    "default": null,
    "options": [
      {"key":"return","label":"주민에게 달아난 사람들의 모습 묻기","result":"주민의 말 · “뒤 골목에서 둘이 달아났어요. 한 명은 몸집이 크고 다른 한 명은 작았어요.”","slot":"free","effect":null,"fact":"주민의 말: 간밤에 주택가 뒤 골목에서 두 사람이 달아났다. 한 사람은 몸집이 크고 한 사람은 작았다.","check":null,"next":null},
      {"key":"list","label":"배급 명단을 살핀다","result":"배급 명단에 오지 않은 집이 몇 곳 있습니다.","slot":"small","effect":null,"fact":"배급을 받지 않은 NPC 가구가 있지만 이유는 확인되지 않았다.","check":null,"next":null}
    ]
  },
  {
    "id": "boards",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 492,
    "group": 11,
    "place": "home",
    "day": 3,
    "turn": 0,
    "intro": "협박 소식을 들은 주민들이 창문에 판자를 댑니다.",
    "guard": "publicThreat",
    "default": null,
    "options": [
      {"key":"help","label":"리스의 권총을 어떻게 알아보는지 묻기","result":"주민의 말 · “권총 손잡이에 리스의 이름 첫 글자가 새겨져 있어요.”","slot":"free","effect":null,"fact":"주민의 말: 리스의 권총 손잡이에 이름 첫 글자가 새겨져 있다.","check":null,"next":null},
      {"key":"ask","label":"지난밤 들은 것을 묻는다","result":"주민: 밤에 개가 한 번 짖고 멎음(누구였는지는 모름).","slot":"free","effect":null,"fact":"주민의 주장: 밤에 개가 한 번 짖고 멎었으나 방문자의 신원은 모른다.","check":null,"next":null}
    ]
  },
  {
    "id": "rumor",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 545,
    "group": 12,
    "place": "tavern",
    "day": 3,
    "turn": 0,
    "intro": "술집에서 “{accusedIra}더군” 하는 말이 들립니다.",
    "guard": "caseExists",
    "default": null,
    "options": [
      {"key":"source","label":"소문을 어디서 들었는지 묻는다","result":"광부: 직접 본 게 아니라 고발을 옮긴 말.","slot":"free","effect":null,"fact":"술집의 지목 소문은 기존 고발을 옮긴 것이며 광부가 직접 목격한 것은 아니다.","check":null,"next":null}
    ]
  },
  {
    "id": "courtScuffle",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 598,
    "group": 13,
    "place": "hall",
    "day": 2,
    "turn": 0,
    "intro": "고발 소식을 들은 광부 둘이 멱살을 잡았습니다.",
    "guard": "caseExists",
    "default": null,
    "options": [
      {"key":"separate","label":"두 광부 사이를 가른다","result":"광부들을 떼어 놓았습니다. 한 광부가 “도일이 노조 후원금을 거절했어요. 노조 사무실 장부를 보세요”라고 말합니다.","slot":"big","effect":null,"fact":"광부의 말: 도일이 노조 후원금을 거절했다. 노조 사무실에 장부가 있다.","check":["fight",12],"next":null,"factKind":"claim"}
    ]
  },
  {
    "id": "bandages",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 645,
    "group": 14,
    "place": "clinic",
    "day": 3,
    "turn": 1,
    "intro": "진료소에 남은 붕대는 {stock}개입니다. 주민 한 명이 전부 사겠다고 합니다.",
    "guard": "stockLow",
    "default": null,
    "options": [
      {"key":"ration","label":"한 사람 몫씩 나누자고 설득한다","result":"한 사람 몫씩 나누기로 함.","slot":"big","effect":"stockRation","fact":null,"check":["persuade",12],"next":null},
      {"key":"donate","label":"내 붕대 하나를 진료소에 맡긴다","result":"내 붕대 하나를 진료소에 맡김.","slot":"big","effect":"donateBandage","fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "railDeparture",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 692,
    "group": 15,
    "place": "home",
    "day": 3,
    "turn": 0,
    "intro": "광부가 끊긴 선로를 따라 옆 마을에 도움을 청하러 가려 합니다.",
    "guard": null,
    "default": "travelerLeft",
    "options": [
      {"key":"stop","label":"혼자 떠나지 말라고 설득한다","result":"광부가 남기로 함.","slot":"big","effect":"travelerStayed","fact":null,"check":["persuade",14],"next":null},
      {"key":"ask","label":"돌아오면 길의 상태를 알려 달라고 한다","result":"광부가 선로를 따라 떠남. 돌아와야 길 상태를 알 수 있음.","slot":"free","effect":"travelerLeft","fact":null,"check":null,"next":"railReturn"}
    ]
  },
  {
    "id": "railReturn",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 727,
    "group": 15,
    "place": "tavern",
    "day": 4,
    "turn": 0,
    "intro": "돌아온 광부의 말 · “협곡 다리에서 선로가 끊겼어요.”",
    "guard": "travelerLeft",
    "default": null,
    "options": [
      {"key":"ask","label":"선로를 끊은 사람을 봤는지 묻기","result":"광부: 끊긴 자리만 봤음, 누가 왜 그랬는지는 못 봄.","slot":"free","effect":null,"fact":"돌아온 광부의 주장: 협곡 다리가 끊겨 있었으며 원인과 범인은 보지 못했다.","check":null,"next":null},
      {"key":"escort","label":"광부를 진료소까지 부축한다","result":"광부를 진료소까지 부축함(발에 물집).","slot":"big","effect":"escortTraveler","fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "redCandle",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 755,
    "group": 16,
    "place": "home",
    "day": 3,
    "turn": 1,
    "intro": "아이가 붉은 막대를 들고 “폭탄이에요!”라고 외칩니다.",
    "guard": null,
    "default": null,
    "options": [
      {"key":"inspect","label":"막대가 무엇인지 가까이 살핀다","result":"밀랍 양초였음. 아이: 교회 종탑 옆에서 주움.","slot":"small","effect":null,"fact":"아이가 폭탄이라고 든 붉은 막대는 실제로 양초였다.","check":null,"next":"candlePaper"},
      {"key":"space","label":"사람들을 물러서게 하고 아이에게 내려놓게 한다","result":"아이가 내려놓음. 양초였음.","slot":"free","effect":"candleKnown","fact":null,"check":null,"next":"candlePaper"}
    ]
  },
  {
    "id": "candlePaper",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 777,
    "group": 16,
    "place": "chapel",
    "day": 3,
    "turn": 1,
    "intro": "종탑 옆에 꽃과 양초를 감싼 기름종이가 있습니다.",
    "guard": "followOnly",
    "default": null,
    "options": [
      {"key":"compare","label":"기름종이의 용도를 비교한다","result":"꽃과 양초도 같은 기름종이에 싸여 있습니다.","slot":"small","effect":null,"fact":"종탑 옆 꽃과 양초도 같은 종류의 기름종이에 싸여 있었다.","check":null,"next":null}
    ]
  },
  {
    "id": "confession",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 802,
    "group": 17,
    "place": "chapel",
    "day": 3,
    "turn": 1,
    "intro": "교회 헌금함 틈에 이름 없는 쪽지가 있습니다.",
    "guard": null,
    "default": null,
    "options": [
      {"key":"read","label":"쪽지를 읽고 제자리에 둔다","result":"“그날 밤 화약고 언덕에서 내려오는 사람을 봤습니다.” 서명은 없습니다.","slot":"small","effect":"confessionRead","fact":"익명 쪽지에 그날 밤 화약고 언덕에서 내려오는 사람을 봤다고 적혀 있다.","check":null,"next":null},
      {"key":"take","label":"쪽지를 챙겨 공개할 준비를 한다","result":"쪽지를 챙김. 공개할지는 당신이 정함.","slot":"big","effect":"takeConfession","fact":"헌금함에서 얻은 익명 쪽지: 화약고 언덕에서 내려오는 이를 봤다고 주장하지만 이름은 없다.","check":null,"next":"confessionReturn"},
      {"key":"watch","label":"몸을 숨기고 헌금함을 지켜본다","result":"몸을 숨기고 헌금함을 지킴.","slot":"big","effect":"watchConfession","fact":null,"check":["agility",12],"next":"confessionReturn"}
    ]
  },
  {
    "id": "confessionReturn",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 835,
    "group": 17,
    "place": "chapel",
    "day": 4,
    "turn": 0,
    "intro": "한 주민이 헌금함 앞에서 주변을 살핍니다.",
    "guard": "followOnly",
    "default": null,
    "options": [
      {"key":"ask","label":"그 종이를 썼는지 조용히 묻는다","result":"주민은 답하지 않고 자기 집을 알리지 말라고 함.","slot":"free","effect":null,"fact":"헌금함을 찾아온 주민은 쪽지 작성 여부에 답하지 않았으며 자기 집을 알리지 말라고 부탁했다.","check":null,"next":null},
      {"key":"observe","label":"돌아가는 방향을 지켜본다","result":"주민이 주택가 쪽으로 떠남.","slot":"small","effect":null,"fact":"헌금함을 살핀 NPC 주민이 주택가 방향으로 떠났다.","check":null,"next":null}
    ]
  },
  {
    "id": "mayorAnger",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 848,
    "group": 18,
    "place": "hall",
    "day": 3,
    "turn": 1,
    "intro": "해먼드 시장이 화약고 열쇠에 관해 말하려 합니다.",
    "guard": "mayorUnderPressure",
    "default": null,
    "options": [
      {"key":"question","label":"시장이 아는 사실부터 말해 달라고 한다","result":"해먼드: 열쇠는 내가 가짐, 범인을 직접 본 것은 아님.","slot":"free","effect":null,"fact":"해먼드는 자기 열쇠 소유를 인정했지만 범인을 직접 목격했다고 말하지 않았다.","check":null,"next":null}
    ]
  },
  {
    "id": "fakeExtra",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 901,
    "group": 19,
    "place": "hall",
    "day": 2,
    "turn": 0,
    "intro": "회관 벽에 “{fakeHeadline}”라는 호외가 붙었습니다. 사진이나 기자 이름은 없습니다.",
    "guard": "fakePosted",
    "default": null,
    "options": [
      {"key":"inspect","label":"호외의 종이와 출처를 살핀다","result":"호외는 임금 명세 종이 뒷면, 목격자·사진 없음.","slot":"small","effect":"fakeInspected","fact":"호외는 품삯 명세 종이에 쓰였고 목격자와 사진 출처가 없다.","check":null,"next":null},
      {"key":"remove","label":"호외를 떼어 보관한다","result":"호외를 떼어 보관함.","slot":"big","effect":"removeExtra","fact":null,"check":null,"next":null},
      {"key":"source","label":"기사의 작성자를 아는지 묻는다","result":"광부의 말 · “광산에서 품삯을 적을 때 쓰는 종이예요.”","slot":"free","effect":null,"fact":"광부의 말: 호외에 쓰인 종이는 광산의 임금 명세용지다.","check":null,"next":null}
    ]
  },
  {
    "id": "mineSearch",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 951,
    "group": 20,
    "place": "warehouse",
    "day": 4,
    "turn": 0,
    "intro": "광부들이 갱도에 모여 없어진 폭약을 찾고 있습니다.",
    "guard": "missingBombs",
    "default": null,
    "options": [
      {"key":"safe","label":"불빛을 입구에 두고 앞쪽부터 살피자고 한다","result":"앞쪽 광차에서 굵은 무명실(도화선을 묶는 종류) 발견.","slot":"big","effect":"mineSearchSafe","fact":"갱도 앞쪽 광차에서 도화선을 묶을 때 쓰는 종류의 무명실을 발견했다.","check":null,"next":null},
      {"key":"cart","label":"안쪽 광차 덮개를 살핀다","result":"{cartResult}","slot":"small","effect":"revealCart","fact":"{cartResult}","check":["observe",12],"next":null},
      {"key":"stop","label":"폭약에 불이 닿을 위험을 설명한다","result":"광부들이 멈춤: 어둠 속에서 찾을 방법을 가져오라고 함.","slot":"free","effect":"searchStopped","fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "newMoney",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 1004,
    "group": 21,
    "place": "tavern",
    "day": 4,
    "turn": 1,
    "intro": "{moneyIntro}",
    "guard": "economyChanged",
    "default": null,
    "options": [
      {"key":"ask","label":"새 돈을 받은 적이 있는지 묻는다","result":"{moneyReply}","slot":"free","effect":null,"fact":"{moneyReply}","check":null,"next":null},
      {"key":"compare","label":"확인 가능한 지폐 번호를 살핀다","result":"{moneyClue}","slot":"small","effect":null,"fact":"{moneyClue}","check":null,"next":null}
    ]
  },
  {
    "id": "doyleGuard",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 1052,
    "group": 22,
    "place": "tavern",
    "day": 3,
    "turn": 0,
    "intro": "협박장을 공개한 도일이 갱도에 함께 갈 사람을 찾습니다.",
    "guard": "doyleDisclosed",
    "default": null,
    "options": [
      {"key":"escort","label":"도일과 함께 갱도로 간다","result":"도일과 함께 갱도로 감.","slot":"big","effect":"escortDoyle","fact":null,"check":null,"next":"doyleConfides"},
      {"key":"ask","label":"무엇이 두려운지 묻는다","result":"도일: 노조원 이름이 적힌 협박을 받음.","slot":"free","effect":null,"fact":"도일의 주장: 노조원 세 사람을 위협하는 협박을 받았다.","check":null,"next":null}
    ]
  },
  {
    "id": "doyleConfides",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 1082,
    "group": 22,
    "place": "warehouse",
    "day": 3,
    "turn": 0,
    "intro": "도일이 협박장을 펼칩니다.",
    "guard": "followOnly",
    "default": null,
    "options": [
      {"key":"listen","label":"협박장에 적힌 사람 확인하기","result":"협박장에는 노조원 세 사람의 이름이 적혀 있습니다.","slot":"free","effect":null,"fact":"도일이 보여 준 협박장에 노조원 세 사람의 이름이 있었다.","check":null,"next":null,"factKind":"observed"}
    ]
  },
  {
    "id": "memorial",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 1101,
    "group": 23,
    "place": "chapel",
    "day": 3,
    "turn": 1,
    "intro": "종탑 옆 리스의 사진 앞에 촛불과 들꽃이 놓여 있습니다.",
    "guard": "cacheDisturbed",
    "default": null,
    "options": [
      {"key":"ask","label":"리스의 마지막 저녁에 관해 묻는다","result":"추모객들: 리스가 언덕에서 언성을 높였다는 말(직접 본 건 아님, 말이 서로 다름).","slot":"free","effect":null,"fact":"추모객의 리스 행적 이야기는 직접 목격이 아닌 전언이며 서로 다르다.","check":null,"next":null},
      {"key":"flowers","label":"꽃을 감싼 종이를 살핀다","result":"들꽃은 흔히 쓰는 기름종이에 싸여 있습니다.","slot":"small","effect":null,"fact":"추모 꽃다발은 흔히 쓰는 기름종이로 묶여 있었다.","check":null,"next":null}
    ]
  },
  {
    "id": "leaderless",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 1143,
    "group": 24,
    "place": "tavern",
    "day": 3,
    "turn": 0,
    "intro": "도일이 죽자 젊은 광부가 갱도를 다시 열 돈을 구합니다.",
    "guard": "doyleDead",
    "default": "newLeader",
    "options": [
      {"key":"wait","label":"지원이 올 때까지 결정을 늦추자고 한다","result":"오늘 결정은 미뤄짐.","slot":"free","effect":"unionDelayed","fact":null,"check":null,"next":null},
      {"key":"ledger","label":"도일의 마지막 장부를 찾아보자고 한다","result":"광부: 도일의 책상에 그가 무엇을 거절했는지 남아 있을지 모름.","slot":"free","effect":null,"fact":null,"check":null,"next":"doyleLedger"},
      {"key":"back","label":"젊은 광부에게 자금을 제안한다 · 3","result":"젊은 광부에게 자금 → 노조가 갱도를 다시 열기로 함(진영·표는 바뀌지 않음).","slot":"big","effect":"fundUnion","fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "doyleLedger",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 1178,
    "group": 24,
    "place": "union",
    "day": 3,
    "turn": 0,
    "intro": "노조 사무실의 책상 서랍에 도일의 장부가 있습니다.",
    "guard": "followOnly",
    "default": null,
    "options": [
      {"key":"read","label":"장부 마지막 장을 읽는다","result":"{unionLedger}","slot":"small","effect":"unionLedgerKnown","fact":"{unionLedger}","check":null,"next":null}
    ]
  },
  {
    "id": "executedHouse",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 1191,
    "group": 25,
    "place": "home",
    "day": 2,
    "turn": 0,
    "intro": "처형된 {executed}의 집 앞에 주민들이 모였습니다.",
    "guard": "executionYesterday",
    "default": null,
    "options": [
      {"key":"search","label":"집에 실제로 남은 것을 살핀다","result":"{houseResult}","slot":"small","effect":"searchExecuted","fact":"{houseResult}","check":["observe",12],"next":null}
    ]
  },
  {
    "id": "burnSmell",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 1235,
    "group": 26,
    "place": "chapel",
    "day": 5,
    "turn": 0,
    "intro": "교회 뒤에서 연기가 납니다.",
    "guard": "burnChapel",
    "default": null,
    "options": [
      {"key":"follow","label":"냄새의 출처를 살핀다","result":"교회 뒤에 태운 종이의 재.","slot":"small","effect":null,"fact":"교회 뒤에서 실제 소각 뒤 남은 종이 재를 봤다.","check":null,"next":null},
      {"key":"mine","label":"갱도 쪽 상황을 확인하러 간다","result":"갱도 쪽으로 감.","slot":"big","effect":"moveMine","fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "rubble",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 1318,
    "group": 28,
    "place": "warehouse",
    "day": 1,
    "turn": 0,
    "intro": "폭발로 갱도 입구가 무너졌습니다.",
    "guard": "exploded",
    "default": null,
    "options": [
      {"key":"search","label":"흙더미 주변의 상태를 살핀다","result":"{blastResult}","slot":"small","effect":null,"fact":"{blastResult}","check":null,"next":null},
      {"key":"clear","label":"길을 막은 흙을 치워 접근로를 만든다","result":"흙을 치우자 군대식 매듭이 묶인 도화선 토막이 나옵니다.","slot":"big","effect":null,"fact":"무너진 흙 속에서 군대식 매듭이 묶인 도화선 토막을 찾았다.","check":null,"next":null}
    ]
  },
  {
    "id": "scorchedBoot",
    "source": "story/scenes/side_incidents.md",
    "sourceLine": 1360,
    "group": 29,
    "place": "warehouse",
    "day": 1,
    "turn": 0,
    "intro": "꺼진 도화선 옆에 그을린 장화 자국이 있습니다.",
    "guard": "fuseExtinguished",
    "default": null,
    "options": [
      {"key":"inspect","label":"도화선 끝과 장화 자국을 살핀다","result":"도화선 끝에 장화로 밟은 흔적이 있습니다.","slot":"small","effect":null,"fact":"도화선 끝에 그을린 장화 자국이 있다.","check":null,"next":null},
      {"key":"count","label":"남은 폭약을 센다","result":"{armedCount}","slot":"small","effect":null,"fact":"{armedCount}","check":null,"next":null}
    ]
  },
  {
    "id": "vagrant",
    "source": "story/SETTING.md",
    "sourceLine": 20,
    "group": 30,
    "place": "rail",
    "day": 2,
    "turn": 1,
    "intro": "화물칸에서 나온 남자가 선로가 끊기기 전날 밤 숨어 들어왔다고 합니다.",
    "guard": "vagrantHere",
    "default": "vagrantLeft",
    "options": [
      {"key":"ask","label":"그 밤에 본 것을 묻는다","result":"{vagrantReply}","slot":"free","effect":null,"fact":"{vagrantFact}","check":null,"next":null},
      {"key":"hide","label":"떠돌이를 아무도 모르게 내보낸다","result":"떠돌이가 선로를 따라 마을 밖으로 나감.","slot":"big","effect":"vagrantLeft","fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "goldSack",
    "source": "story/SETTING.md",
    "sourceLine": 20,
    "group": 31,
    "place": "rail",
    "day": 3,
    "turn": 0,
    "intro": "화물칸 바닥 틈의 자루에서 반짝이는 돌가루가 떨어집니다.",
    "guard": "goldSack",
    "default": "goldGone",
    "options": [
      {"key":"look","label":"자루를 살핀다","result":"금빛 섞인 광석, 갱도 번호표가 묶여 있음.","slot":"small","effect":null,"fact":"선로 옆 화물칸 틈에 금빛이 섞인 광석 자루가 있었다. 갱도에서 쓰는 번호표가 묶여 있었다.","check":["observe",12],"next":null},
      {"key":"ask","label":"상인에게 누구 짐인지 묻는다","result":"상인: 남의 짐 이야기는 하지 않음.","slot":"free","effect":null,"fact":null,"check":null,"next":null},
      {"key":"take","label":"자루를 끌어내 챙긴다","result":"자루를 챙김(상인이 봄).","slot":"big","effect":"takeGold","fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "officeBreakIn",
    "source": "story/SETTING.md",
    "sourceLine": 20,
    "group": 32,
    "place": "office",
    "day": 3,
    "turn": 0,
    "intro": "보안관 사무소의 창유리가 깨졌고 서류함이 열려 있습니다.",
    "guard": "officeBroken",
    "default": null,
    "options": [
      {"key":"inspect","label":"흩어진 서류와 창틀을 살핀다","result":"{breakInResult}","slot":"small","effect":null,"fact":"{breakInFact}","check":["observe",12],"next":null},
      {"key":"report","label":"회관에 알린다","result":"회관에 사무소가 털렸다고 알림.","slot":"big","effect":"breakInPublic","fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "unionVote",
    "source": "story/SETTING.md",
    "sourceLine": 20,
    "group": 33,
    "place": "union",
    "day": 3,
    "turn": 1,
    "intro": "노조원들이 갱도를 다시 열지 표결하고 있습니다.",
    "guard": "unionVote",
    "default": "voteStalled",
    "options": [
      {"key":"reopen","label":"갱도를 다시 열자고 설득한다","result":"내일 아침 갱도를 다시 열기로 함.","slot":"big","effect":"unionReopen","fact":null,"check":["persuade",12],"next":null},
      {"key":"keep","label":"폭약이 나올 때까지 닫아 두자고 한다","result":"갱도를 닫아 두기로 함.","slot":"big","effect":"unionKeepClosed","fact":null,"check":null,"next":null},
      {"key":"ask","label":"표를 세는 노조원에게 사정을 묻는다","result":"노조원: 갱도가 닫힌 동안 품삯이 없음, 술집 외상도 막힘.","slot":"free","effect":null,"fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "duesBox",
    "source": "story/SETTING.md",
    "sourceLine": 20,
    "group": 34,
    "place": "union",
    "day": 4,
    "turn": 0,
    "intro": "노조원이 회비 상자의 무게를 확인하고 있습니다.",
    "guard": null,
    "default": null,
    "options": [
      {"key":"open","label":"회비 상자를 살핀다","result":"{duesResult}","slot":"small","effect":null,"fact":"{duesFact}","check":["observe",12],"next":null},
      {"key":"ask","label":"노조원에게 회비 사정을 묻는다","result":"{duesTalk}","slot":"free","effect":null,"fact":null,"check":null,"next":null}
    ]
  },
  {
    "id": "satchel",
    "source": "story/SETTING.md",
    "sourceLine": 20,
    "group": 35,
    "place": "bridge",
    "day": 3,
    "turn": 0,
    "intro": "협곡 다리 아래에 가죽 가방이 걸려 있습니다. 내려가는 바위가 젖어 있습니다.",
    "guard": "satchelHere",
    "default": null,
    "options": [
      {"key":"climb","label":"바위를 타고 내려가 가방을 꺼낸다","result":"{satchelResult}","slot":"big","effect":"satchelTaken","fact":"{satchelFact}","check":["agility",12],"next":null,"failEffect":"fallBridge","failResult":"바위에서 미끄러져 떨어짐(다침). 가방은 그대로."},
      {"key":"look","label":"다리 위에서 가방을 내려다본다","result":"가방 끈에 쇠고리. 위에서는 안이 안 보임.","slot":"free","effect":null,"fact":null,"check":null,"next":null}
    ]
  }
];
})(globalThis);
