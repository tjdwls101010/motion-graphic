# brushpen

붓펜 선화 룩의 레퍼런스다. 출처는 IBM의 손그림 애니메이션 광고 스팟 6편(30초 3편, 15초 3편)이고, 그 모션그래픽을 코드로 다시 만든 뒤 같은 룩으로 새 장면과 부품을 넓혀 왔다. 폴더 이름은 처음에 출처를 따 `IBM`이었는데, 재현보다 이 룩의 부품과 창작 장면이 중심이 되어 룩의 이름으로 바꿨다(2026-11-28).

- 원본을 재현한 장면 6개(4개 계열)와, 같은 스타일로 원본에 없는 상황을 새로 그린 창작 장면 170개(21개 계열)가 있다. 원본에는 약 50개 샷이 있다. 원본 샷의 전체 목록과 구현 여부는 [CATALOG.md](CATALOG.md), 계열별 룩과 원본 프레임에서 잰 수치, 창작 계열의 규칙은 [STYLE.md](STYLE.md)에 있다.
- 계열 이름과 시트에서의 순서는 [families.json](families.json)에 있다.

## 원본 영상

도구는 레퍼런스마다 영상 한 파일(`references/brushpen/brushpen.mp4`)을 기대하는데 원본은 여섯 파일이라, 순서대로 이어 붙여 24fps 1920x1080 한 파일로 만들어 쓴다. 장면의 `ref`와 카탈로그의 시각은 전부 이 파일 기준이다. `references/brushpen/`에 `video1.mp4`부터 `video6.mp4`까지 둔 뒤 그 폴더에서 한 번 실행한다.

```bash
ffmpeg -i video1.mp4 -i video2.mp4 -i video3.mp4 -i video4.mp4 -i video5.mp4 -i video6.mp4 -filter_complex "[0:v]fps=24,scale=1920:1080,setsar=1[a];[1:v]fps=24,scale=1920:1080,setsar=1[b];[2:v]fps=24,scale=1920:1080,setsar=1[c];[3:v]fps=24,scale=1920:1080,setsar=1[d];[4:v]fps=24,scale=1920:1080,setsar=1[e];[5:v]fps=24,scale=1920:1080,setsar=1[f];[a][b][c][d][e][f]concat=n=6:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 16 -preset fast -pix_fmt yuv420p IBM.mp4
```

결과는 135.08초(3242프레임)이고 각 편은 0.00, 30.08, 60.08, 90.08, 105.08, 120.08초에서 시작한다. 원본 네 편이 23.976fps라 24fps로 맞추면서 1편에 프레임 하나가 더해졌다.

## 스타일 부품 (`kit/`)

장면에 보이는 것은 전부 여기 있는 부품이다: 캐릭터, 소품, 배경 세트, 효과 표시, 박자 도구. 장면 파일에는 데이터 표(포즈, 박자, 배치)와 조립 순서만 있고, 모양을 직접 그리는 코드는 없다. 새 장면도 그렇게 만든다: 부품을 고르고, 가장 가까운 장면의 표를 가져오고, 모자란 그림은 장면이 아니라 여기에 부품으로 더한다.

전부 2D canvas에 그리고, 입체도 3D 렌더러 없이 투영한 점을 같은 붓펜으로 그린다. 장면은 공용 엔진(`../core/`) 다음에 `ink.js`(전역 `IB`를 만든다)와 `time.js`를 부르고, 그 뒤로 쓰는 파일을 `<script src>`로 나열한다. kit 파일끼리는 호출할 때만 서로를 부르므로 그 뒤의 순서는 상관없지만, 불러온 파일마다 첫 주석의 "Needs"에 적힌 파일도 함께 불러야 한다. 새 부품도 불러오는 순간에는 `ink.js`·`time.js`와 자기 이름만 읽고, 다른 파일의 값은 그것을 쓰는 함수 안에서 읽는다. 셋 다 `node tools/test_kit.js`가 확인한다. 부품마다 머리 주석에 무엇인지, 기준점, 상태 필드, 쓰는 장면이 적혀 있다. 모든 부품은 `parts/`의 견본 페이지(루트의 `parts.html`)에서 장면과 같은 크기로 그려져 있다. 부품을 더하거나 바꾸면 그 견본도 함께 고친다. 견본에서 빠진 부품은 `node tools/test_kit.js`가 찾는다.

```
ink.js     붓펜 선과 질감: 팔레트(IB.C), 무대(IB.bg), 선과 채움(IB.ink, IB.box, IB.oval, IB.seg, IB.line, IB.tube, IB.pipe), 흑연 음영(IB.shade), 분필 스미어(IB.smear),
           화면 자르기(IB.crop, IB.clipRect), 원래 무대 좌표의 캐릭터 옮기기(IB.place), 점 목록 도구(IB.ellipse, IB.rect, IB.along, IB.mirror), 스피드라인 휩(IB.whip), 날벌레(IB.flyer),
           밀려 들어와 멈추는 카피(IB.copy, IB.TYPE, 글꼴 IB.FONT)
time.js    시계와 그림 목록: 24fps(IB.FPS), 12fps·8fps 양자화(IB.twos, IB.threes), 프레임 번호(IB.frame), 정착 곡선(IB.settle), 12fps 격자(IB.T, IB.drawn),
           그림 목록 조회(IB.held, IB.heldRow), 동작을 표에 끼워 넣기(IB.play), 사이 그림 비율(IB.inbetween), 두 장 교대(IB.alternate), 순환(IB.loop), 도착한 것의 감쇠 출렁임(IB.bob)
marks.js   효과 표시: 터짐선(IB.burst), 쿵(IB.thud), 입김(IB.breath), 연기(IB.smoke), 물방울과 튐(IB.drop, IB.splash), 어둠과 빛줄기(IB.darkness, IB.lightBeam),
           휩에 뜯기는 화면(IB.whipBreakup), 한 덩어리로 뭉친 짙은 연기(IB.billow), 문지른 흑연(IB.smudge), 신발 밑 웅덩이(IB.puddle), 바퀴 밑 물결선과 먼지(IB.ripples, IB.wheelDust)
figure.js  옆모습 인물 리그(IB.figure: 손 그림 pose.hand, 한 장 늦게 따라오는 머리 pose.prev; IB.stand, IB.walk, IB.walkLen, IB.run, IB.runLen, 어깨·골반 위치 IB.joints와 각도·길이로 손발을 놓는 IB.polar·IB.posed, 아이 체형 look.headK, 경기복의 양말·장갑·민소매·반바지 길이(look.socks, gloves, topKind 'tank', shortsLen), IB.poseMix(u > 1은 지나침), IB.footLift, 비례는 IB.FIG, 선 굵기는 IB.figLine, 관절 풀이 IB.ik, 팔다리 IB.limb), 다리 달린 사물의 팔다리와 손(IB.peg, IB.hose, IB.boot, IB.mitt, IB.clasp),
           화면 밖에서 온 손과 팔(IB.pointer, IB.reachArm), 말풍선(IB.bubble), 흔들림선(IB.shake)
camera.js  카메라: 무대를 한 번 세우고 샷 목록으로 찍는다(IB.shot: 컷, 원본의 팬과 밀기, 펀치 인, 휩, 흔들림, 기울임; IB.film: 그 시점으로 그리기). 문법은 STYLE.md의 "카메라"
solid.js   입체로 도는 사물: 3D 좌표를 투영해 붓펜으로 그린다(IB.space, IB.cast, 미터 단위의 넓은 공간과 렌즈 높이 IB.world), 휘는 종이(IB.bend, IB.rim), 틈의 흑연(IB.crease, IB.clip)
figure3d.js 3D 선수: figure.js의 비율과 유니폼을 미터 단위 뼈대로 세워 어느 각도에서도 그린다(IB.player3d, 관절 풀이 IB.joints3d, 선 자세 IB.stand3d, 걷기·달리기 IB.stride3d와 IB.strideLen, 사이 그림 IB.mix3d)
pencil.js  종이 위 연필 강의: 종이 바탕(IB.onPaper), 그려지는 연필 획과 색연필 해칭, 한 글자씩 쓰이는 손글씨(IB.write), 밑줄·동그라미·형광 칠·화살표, 지우개(IB.erase), 쪽 넘김(IB.turnPage), 그림 조립(IB.sketch), 비트 표(IB.timeline, IB.writeTime), 눌러 쓴 제목(IB.pressed)
collage.js 강의 종이에 오려 붙이는 자료: 생성한 신문 사진 오림과 동판화 초상의 목록(IB.CLIPS, 파일은 kit/collage/*.webp), 불러오기(IB.clipping), 떨어뜨려 붙이기와 떼기(IB.cutout, 놓일 자리 IB.cutoutBox, 내려앉는 곡선 IB.dropEase), 마스킹 테이프(IB.tape)
cast/      캐릭터. 그림 함수와 함께 이름 붙은 포즈(POSE)와 동작(MOVE: 그 동작의 첫 그림부터 센 [프레임, 포즈] 목록)을 내보낸다
  people.js   IB.figure에 입히는 고정 출연진(IB.PEOPLE: chopper, lifter, walker, climber, neighbour, searcher, kid, passenger, trader, typist, lounger; 일상 장면의 clerk, designer, boss, teacher, jogger, commuter와 아이 pupil, pupil2, pupil3)과 군중(IB.PASSERSBY)
  paper.js    폴더와 서류(IB.folder, IB.doc, 무대 높이 IB.PAPER), 둘의 팔(IB.paperArm, 서로 찾아가는 두 팔 IB.paperReach, 맞잡은 손 IB.paperClasp), 숨는 서류(IB.hidingDoc, IB.docEyes)
  parcel.js   다리 달린 소포(IB.parcel)
  riders.js   탠덤의 다섯 사람(IB.rider, IB.RIDERS), 날아가는 모자(IB.flyingCap)
  watcher.js  쌍안경 관찰자(IB.watcher), 암전 속 두 눈(IB.darkEyes)
  cat.js      창가 고양이(IB.windowCat), 의자 위 고양이(IB.chairCat), 옆모습 고양이 13장(IB.sideCat, IB.mixCat)
  athletes.js 공 경기 선수: 팀 유니폼(IB.KITS: 축구 home/away/keeper/ref, 농구 home/away), 얼굴 여덟(IB.PLAYERS), 입히기(IB.athlete)
  hoops3d.js  3D 농구 동작: 포즈와 함께 공의 세계 위치를 낸다(드리블 IB.dribble3d, 크로스오버 IB.crossover3d, 공 들기 IB.holdBall3d, 수비 자세 IB.guard3d, 가로채기 IB.poke3d, 점프슛 IB.jumpShot3d, 덩크 IB.dunk3d, 블록 IB.block3d, 넘어짐 IB.fall3d, 벤치 IB.sit3d, 환호 IB.roar3d·IB.cheer3d, 레이업 IB.layup3d, 추격 블록 IB.chaseBlock3d, 리바운드 IB.rebound3d, 심판 IB.hoopsRef, 토스와 점프볼 IB.toss3d·IB.jumpBall3d, 스크린 IB.screen3d, 패스 IB.pass3d, 벤치 반응 IB.react3d)
  soccer3d.js 3D 축구 동작(공의 자리에 몸을 놓는 슛·패스 IB.kick3d, 경로를 따라 달리기 IB.run3d, 헤딩 IB.header3d, 골키퍼 IB.keeperSet3d·IB.dive3d, 오버헤드킥 IB.bicycle3d, 세리머니 IB.celebrate3d·IB.slide3d·IB.lift3d, 낙담 IB.despair3d, 몸싸움 IB.jostle3d·IB.tug3d, 캐치 IB.catch3d, 스로 IB.throw3d, 첫 터치 IB.trap3d, 수비벽 IB.wall3d)
  heroes.js   새로 만든 히어로 네 명(IB.HEROES: 갑옷 비행사, 연꼴 방패병, 스피드스터, 괴력 여성, 입히기 IB.hero, 포즈 IB.heroPose), 갑옷 판(IB.armourPlate), 잔상(IB.heroGhost), 주먹 스미어(IB.punchSmear), 도시 사람 다섯(IB.CIVILIANS, IB.civilian, IB.civilianPose), POSE와 MOVE(착지, 일어서기, 던지기, 받기, 이륙, 스키드, 주먹). figure.js의 look.wear로 망토·판·마스크를 층 사이에 입힌다
  wizards.js  새로 만든 마법 학교의 학생과 선생님(IB.WIZARDS, 반 친구 여섯과 둘째 선생님 IB.wizardLook, 모자 IB.wizardHat, 로브 입히기 IB.wizard, 포즈 IB.wizardPose, 빗자루 타기 IB.rideOn, 지팡이 쥔 손 IB.wandGrip, 머리 위치 IB.headAt, 그을린 얼굴 IB.soot, 밤 차림 IB.wizardNight, 먼 팔로 겨누기 IB.wizardAim), POSE와 MOVE(휘두르기, 시전, 튕겨남, 빗자루 오르기·흔들림)
  aviators.js 새로 디자인한 조종사와 갑판 승무원(IB.AVIATORS, 조종사 다섯 IB.PILOTS, 조끼 색 승무원 IB.crew, 갑판 신호 IB.deckSignal과 MOVE, 조종사 정면·옆모습 IB.pilotFace·IB.pilotProfile, 조종간·스로틀 쥔 손 IB.cockpitHands)
  lifefolk.js 새로 만든 인생 드라마의 사람 일곱(IB.FOLK, 입히기 IB.folk, 포즈 IB.folkPose, 머리 위치 IB.folkHeadAt, 계절별 집배원 IB.postmanLook), 포옹과 그리는 순서(IB.hug, IB.hugDraw), 연 달리기(IB.kiteRun), MOVE(놓기, 손 흔들기, 알아보기, 안기)
  noirfolk.js 새로 만든 누아르의 사람(IB.NOIR: 형사·도둑·금고털이·망보기, 입히기 IB.noir, 포즈 IB.noirPose), 모자·청진기·떨어진 장갑(IB.fedora, IB.stethoscope, IB.droppedGlove), MOVE(도약, 착지 구르기, 다이얼, 질주, 미끄러짐, 넘기, 대치)
  inmates.js  새로 만든 교도소 드라마의 사람(IB.INMATES: 수감자 여섯·교도관 셋·심사위원 셋, 입히기 IB.inmate, 포즈 IB.inmatePose, 줄 서 걷기 IB.shuffle, 걷다 서기 IB.stroll, 손 놓기 IB.holdAt, 맞잡은 손 IB.foldedHands), MOVE(돌보기, 감싸기, 기다리기, 도장 들기·찍기, 나서기)
  voyagers.js 새로 만든 여객선의 승객과 선원 열둘(IB.VOYAGERS, 입히기 IB.voyager, IB.voyagerLook, 모자 IB.voyagerHat, 포즈 IB.voyagerPose, 걷기 IB.voyagerWalk), 밤의 옷 IB.nightLook, 입김 IB.seaBreath, 여행 가방 IB.valise, 스케치북 IB.sketchbook, 손 인서트 IB.handInsert, MOVE(모자 흔들기, 종, 줄 당기기, 손 뻗기, 스케치, 쟁반)
  friends6.js 새로 디자인한 시트콤의 친구 여섯과 이웃(IB.FRIENDS, 입히기 IB.friend, 포즈 IB.friendPose, IB.friendHeadAt, IB.friendFace), 어둠 속 눈과 실루엣(IB.friendEye, IB.friendSilhouette), 물 뿜기(IB.spitSpray), 하이파이브(IB.highFive), 단체 포옹(IB.groupHug), MOVE(두 번 보기, 뿜기, 느린 박수, 이마 짚기, 튀어나오기, 하이파이브)
  dog.js      목줄을 맨 개 리그(IB.dog, 포즈 IB.dog.POSE·동작 IB.dog.MOVE), 걷기와 그 사이클 거리(IB.dogWalk, IB.dogWalkLen), 포즈 섞기(IB.dogMix), 처지는 목줄(IB.leash)
  closeup.js  철망 너머 두 얼굴(IB.boldFace, IB.worriedFace), 철망(IB.maskMesh), 인서트의 줌과 기울기(IB.closeup), 색(IB.MASK)
props/     소품
  nature.js   화분(IB.pottedPlant, IB.PLANTS), 창턱 화분(IB.sillPlant), 구름 셋(IB.cloud, IB.bandCloud, IB.wispCloud), 나무 덩어리(IB.clump), 새(IB.bird), 풀과 돌(IB.tuft, IB.stones)
  home.js     식탁 의자(IB.diningChair), 케이크 식탁과 초(IB.partyTable, IB.candle), 펜던트 등(IB.hangingLamp), 나무 상자(IB.woodCrate), 문(IB.door), 액자(IB.pictureFrame),
              트로피 장식장(IB.trophyCabinet), 교차한 검(IB.crossedFoils), 호출 버튼(IB.callButton, opts.s로 와이드 크기)
  handheld.js 도끼와 그루터기·장작(IB.axe, IB.choppingBlock, IB.logHalf, IB.logTop, IB.woodChip), 손전등(IB.torch), 호스·노즐·물줄기(IB.gardenHose, IB.nozzle, IB.waterJet),
              종이 상자(IB.cardboardBox), 전화기(책상 전화의 수화기 IB.handset, 휴대전화 IB.mobilePhone), 컵(IB.cup, 군중용 작은 컵 IB.smallCup, 뚜껑과 빨대 IB.strawCup), 가방과 끈(IB.slingBag, IB.strap, IB.briefcase)
  party.js    풍선(IB.balloon, IB.looseBalloon, IB.heartBalloon), 미러볼(IB.discoBall), 색종이(IB.confettiField, IB.confetti)
  vehicles.js 헬리콥터(IB.heli, IB.heliFront, 3/4 각도 IB.heliTurn, IB.rotor, IB.heliDrawing), 탠덤(IB.tandem, IB.bikeWheel, IB.crankset, 크랭크·바퀴 치수 IB.TANDEM), 택시(IB.cab), 종이비행기(IB.paperPlane),
              롤러코스터(IB.rail, IB.coasterTrack, IB.coasterCart, 딸깍 표시 IB.coasterClack, 속도선 IB.coasterSpeedLines), 컨베이어와 스탬프 기계(IB.conveyor, IB.stamper)
  office.js   앉은 포즈(IB.sit, 좌석 높이 IB.SEAT), 의자·책상·모니터·자리(IB.chair, IB.desk, IB.monitor, IB.workstation, IB.keyboard), 캔들 차트와 선 차트(IB.candles, IB.lineChart, IB.priceGrid, IB.chartAxes,
              IB.dashLine, IB.candleSmear, IB.priceTag), 커서와 팝업(IB.cursor, IB.popupTag), 화살표(IB.arrow), 벽시계(IB.wallClock), 전화 받침(IB.phoneCradle), 날리는 종이(IB.flyingSheet)
  metaphor.js 막대(IB.bar), 깃발(IB.flag), 도미노(IB.domino, IB.dominoRest), 낭떠러지와 널빤지(IB.ledge, IB.plank)
  sports.js   공의 비행·바운드·구르기(IB.flight, 도착 지점과 시간에서 발사 속도 IB.aim), 축구공과 농구공(IB.soccerBall, IB.basketball), 빠른 공의 속도선(IB.ballTrail), 옆에서 본 축구 골대와 불룩해지는 그물(IB.soccerGoal), 농구 골대와 스위시 그물(IB.hoop), 관중석(IB.stands), 점수판과 7획 숫자(IB.scoreboard, IB.segDigits), 빈 광고판(IB.adBoards), 관중·광고판·잔디를 한 번에(IB.pitchside), 실내 경기장 배경(IB.courtside: 옅은 관중, 코트 옆 벽, 마루), 코너 플래그(IB.cornerFlag)
  court3d.js  3D 농구 코트(미터, 중앙이 원점): 코트를 겨누는 카메라(IB.courtView), 마루와 선(IB.court3d), 유리 백보드·휘는 림·그물(IB.basket3d), 농구공과 그림자(IB.basketball3d, IB.basketballShadow3d), 3D 비행(IB.ballFlight3d, IB.ballAim3d), 한 바퀴 관중석과 옅은 관중(IB.arena3d), 벤치(IB.bench3d), 중계 스코어 버그(IB.hoopsBug, IB.clockText)
  pitch3d.js  3D 축구 경기장(미터): 한 점에 서서 다른 점을 겨누는 카메라(IB.lens3d), 잔디와 선(IB.pitch3d), 부푸는 그물의 골대(IB.goal3d, IB.goalParts3d), 축구공과 그림자(IB.ball3d, IB.ballShadow3d, 구르는 축 IB.rollAxis), 3D 비행과 바운드(IB.ballPath, IB.aim3d), 관중석과 한 그릇으로 잇기(IB.stands3d, IB.bowl3d), 광고판(IB.hoardings3d), 코너기(IB.cornerFlag3d), 중계 그래픽(IB.matchGfx), 휘는 공(IB.curl3d, IB.aimCurl3d), 해설 펜(IB.telestrate3d), 벤치(IB.dugout3d), 대기심 숫자판(IB.boardSign3d)
  racing.js   레이싱카(IB.racer: 미터 단위 3D 모델을 IB.space로 투영해 어느 각도로도, x·z·heading으로 트랙 위 위치와 드리프트, drs·lit·lift·off·nuts·glow), 같은 공간의 트랙(IB.trackStrip: 연석·벽·펜스, bend로 곡선, IB.trackPose), 등가속 주행(IB.drive), 출발 신호(IB.gantry), 정면 헬멧(IB.helmet), 온보드(IB.cockpit), 연기·불꽃·물보라(IB.tyreSmoke, IB.sparks, IB.spray), 체커기(IB.chequer), 옆에서 본 트랙(IB.trackside), 중계 그래픽(IB.broadcast)
  racing-corners.js  헤어핀과 시케인(IB.hairpin, IB.chicane), 미끄러진 타이어가 남기는 연기(IB.smokeTrail)
  racing-weather.js  빗속과 위에서 본 서킷: 트랙 공간과 차 놓기(IB.trackSpace, IB.carAt, IB.trackPath, IB.circuit), 물보라·비 신호등·렌즈 물방울·웅덩이(IB.wetSpray, IB.rainLight, IB.lensDrops, IB.trackPuddles), 그림자·타이어 자국·연기 구름(IB.carShadow, IB.tyreMarks, IB.smokeCloud), 정점 연석(IB.apexKerb), 피트 월과 깃발 단(IB.pitWall, IB.flagStand)
  pitlane.js  피트 스톱(IB.crewman, IB.wheelGun, IB.tyre, IB.pitJack, IB.releaseLight, IB.pitLane)과 시상대(IB.podium, IB.trophy, IB.bottle, IB.cork, IB.champagne, IB.tickerTape)
  heroics.js  히어로 팀의 효과와 세트: 추진 불꽃과 궤적(IB.thrust, IB.jetTrail), 연꼴 방패와 튕김 불티(IB.kiteShield, IB.ricochet), 금·파편·먼지·충격 고리·스키드(IB.groundCrack, IB.debris, IB.dustBurst, IB.shockRing, IB.skidMark), 속도선(IB.speedLines), 옥상·물탱크·안테나(IB.rooftop, IB.waterTower, IB.antenna), 가로등·벽돌 벽·드론(IB.streetLamp, IB.brickWall, IB.drone), 발사대·갠트리(IB.launchPad, IB.suitGantry), 무너진 고가와 기우는 버스(IB.overpass, IB.tippedBus, IB.busPoint), 새로 디자인한 거대 로봇(IB.giantRobot, IB.robotPoints, IB.robotWalk), 매점(IB.kiosk), 회오리 궤적(IB.whirlTrail), 팔씨름 탁자·샌드백(IB.armTable, IB.heavyBag), 지팡이·가방(IB.walkingCane, IB.toteBag)
  magic.js    마법: 지팡이와 끝 불꽃·반짝이 자취(IB.wand, IB.spark, IB.sparkTrail), 빛줄기와 맞붙은 매듭(IB.beam, IB.knot), 주문이 터지는 연기(IB.poof), 깃털(IB.feather), 가마솥·색 연기·거품(IB.cauldron, IB.brewSmoke, IB.bubbles), 약병·국자(IB.vial, IB.ladle), 빗자루(IB.broom), 날아다니는 책·떠 있는 초·깃발(IB.flyingBook, IB.floatCandle, IB.banner), 늙은 나무와 잎(IB.oldTree, IB.leaf), 도서관(IB.bookcase, IB.bookcaseSlots, IB.closedBook, IB.archWindow), 안뜰(IB.lowWall, IB.well, IB.bucket, IB.apple), 날아드는 속도선(IB.zipLines)
  magic2.js   마법 학교 셋째 묶음: 밤 지붕(IB.skyStar, IB.lightLine, IB.lightAt, IB.STARDRAGON, IB.starDragon, IB.telescope, IB.chimneyStack), 눈 안뜰(IB.snowball, IB.snowBurst, IB.snowLump, IB.snowDrift, IB.snowCap), 복도(IB.bookStack, IB.wallShelf), 실기 시험(IB.examTable, IB.hourglass, IB.inkwell, IB.plinth, IB.flowerPot, IB.fizzle)
  jets.js     새로 디자인한 함재 전투기(IB.fighter: 미터 단위 3D 모델, 어느 각도로도 기울고 돈다; 치수 IB.FIGHTER, 자세 IB.jetFrame), 플레어(IB.flares, IB.flarePath), 비행운(IB.contrail), 사출 증기(IB.steam), 항공모함(IB.carrier, IB.carrierLand), 활공각 지시등(IB.glideLight), 구름(IB.cloudBank), 수평선과 구름 바닥(IB.skyFloor), 렌즈를 스치는 증기 조각(IB.airWisps), 협곡(IB.canyon), 급유기와 바스켓·호스(IB.tanker, IB.TANKER, IB.drogue, IB.hoseCurve), 채움 없는 밤하늘(IB.nightSky)
  lifeprops.js 인생 드라마의 소품: 아이 자전거(IB.kidBike, IB.KIDBIKE, IB.kidBikeFit, IB.kidRide, IB.trainingWheel, IB.spanner), 연(IB.kite, IB.kiteLine, IB.gust, IB.windGrass, IB.hillLine), 집배원(IB.satchel, IB.letter, IB.mailbox, IB.picketFence), 작은 역(IB.rails, IB.platformEdge, IB.shelter, IB.platformClock, IB.railcar, IB.suitcase), 계절(IB.seasonTree, IB.leafFall, IB.snowfall, IB.blossomFall, IB.heatHaze, IB.hotSun, IB.groundCover, IB.coldBreath, IB.sweatDrop)
  noir.js     채움 없는 밤의 도시: 밤과 비와 빛(IB.nightVeil, IB.noirRain, IB.lightFan, IB.glow, IB.wetStreak, IB.rainPuddle), 지붕과 거리(IB.nightRoof, IB.noirWindows, IB.tileSlope, IB.roofTank, IB.skylight, IB.fireEscape, IB.alleyUp, IB.nightSkyline, IB.noirLamp, IB.lampFlicker), 금고(IB.vaultRoom, IB.vaultDoor, IB.depositWall, IB.vaultDial, IB.alarmBeacon), 차와 터널(IB.getawayCar, IB.lorry, IB.puddleSpray, IB.whoosh, IB.roadTunnel, IB.tunnelSide, IB.tunnelMouth, IB.wetRoad), 고가 역(IB.elPlatform, IB.elTrack, IB.elTrain)
  prison.js   교도소: 감방(IB.cellFront, IB.cellblock), 마당(IB.yardFence, IB.razorWire, IB.guardTower, IB.yardWall, IB.crackShoot, IB.tinCup), 세탁과 트럭(IB.laundryCart, IB.heapOver, IB.washer, IB.laundryTruck, IB.TRUCK, IB.loadingDock, IB.probePole), 정문(IB.rollingGate, IB.gateBooth, IB.gateLaneAt), 심사(IB.prisonBench, IB.hearingDoor, IB.boardSeat, IB.paroleTable, IB.underTable, IB.pen, IB.rubberStamp, IB.paroleForm), 바깥(IB.paperBag, IB.busPassenger, IB.kerb, IB.streetNoise)
  prison2.js  교도소 둘째 묶음: 감방 줄과 창살 위의 손(IB.cellRow, IB.overBars, IB.inmateWith), 날짜 표시와 손글씨 숫자(IB.cellTally, IB.handDigits), 우편(IB.mailEnvelope, IB.mailStack, IB.mailInsert), 이발(IB.barberChair, IB.barberCape, IB.hairTuft, IB.hairClippers, IB.straightRazor, IB.combJar, IB.sideMirror, IB.mirrorInsert), 목공과 면회(IB.workbench, IB.toolBoard, IB.whittleKnife, IB.shaving, IB.shavingPile, IB.woodBoat, IB.visitCounter), 야간 점호(IB.bunkBlanket, IB.letterSheet, IB.guardTorch)
  liner.js    새로 디자인한 원양 여객선: 배(IB.liner, IB.LINER, IB.linerPlan, IB.funnelSmoke, IB.lampGlow), 바다(IB.seaStrokes, IB.bowWave, IB.sternWake), 부두(IB.pier, IB.bollard, IB.rope, IB.gasLamp, IB.steamerTrunk, IB.gangway, IB.streamer, IB.streamerSag), 선교와 망루(IB.shipWheel, IB.telegraph, IB.wheelhouse, IB.crowsNest, IB.shipBell), 빙산(IB.iceberg, IB.icebergPlan, IB.iceChunks), 선체와 갑판(IB.hullSide, IB.shipRail, IB.deckEdge), 밤하늘(IB.starField), 식당(IB.salonWindow, IB.chandelier, IB.salonTable, IB.salonChair, IB.tableware, IB.trayStack), 구명보트(IB.lifeboat, IB.lifeboatEnd, IB.davit, IB.boatFalls, IB.boatSplash)
  liner2.js   여객선 둘째 묶음: 보일러실(IB.boilerFace, IB.furnaceFire, IB.coalLumps, IB.coalHeap, IB.shovel, IB.telegraphDial, IB.pressureGauge, IB.engine, IB.steamPipe, IB.sweat), 산책 갑판(IB.promenade, IB.deckChair, IB.deckBench), 무선실(IB.morseKey, IB.wirelessDesk, IB.headset, IB.cabinLamp, IB.shipClock, IB.cabinDoor, IB.morseMarks, IB.crackle, IB.messagePad, IB.aerialWaves), 새벽 구조(IB.dawnSun, IB.rescueShip, IB.ropeLadder, IB.oar)
  lecture-1.js 강의 1장의 설명 그림(종이 위 연필): 갈림길 표지판(IB.signpost), 낙서 얼굴(IB.doodleFace), 다툼의 지그재그(IB.clashZag), 말풍선(IB.speech), 가치 방울(IB.valueDrop), 헌법 문서(IB.charter), 쌓이는 말풍선(IB.bubbleHeap), 규칙 체크리스트(IB.checklist), 저울(IB.balance), 돋보기(IB.magnifier), 자(IB.ruler)
  lecture-2.js 강의 2장: 가치 목록 두루마리(IB.listScroll), 낱말 병(IB.valueJar), 3×20 표본 격자(IB.sampleGrid), 가치 꼬리표와 끈(IB.valueTag, IB.tagEdge, IB.tieLine), 축으로 떨어뜨리기(IB.dropAxis), 축 위의 점(IB.axisDots), 몫을 칠한 원판(IB.shareDisc)
  lecture-3.js 강의 3장: 양 끝 축(IB.poleLine, IB.poleLabel), 끝의 그림(IB.yesNod, IB.cautionSign, IB.heartMug, IB.calipers, IB.icebergBelow, IB.stickyNote, IB.askHand, IB.doneBox), 시소(IB.seesaw), 고정한 손잡이(IB.knobs), 모델 표(IB.modelToken)
  lecture-4.js 강의 4장: σ 눈금자와 축, 화살표(IB.sigmaRuler, IB.sigmaAxis, IB.sigmaArrow), 모델 범례(IB.modelKey), 모델의 버릇(IB.thumbsNote, IB.dartTarget, IB.critiquePage), 대화 분포 종(IB.spreadHill), 맞다 표시(IB.okTick)
  lecture-5.js 강의 5장: 언어별 σ 표(IB.LANG_LEAN), 점 쌓기(IB.swarm), 지구본(IB.globe), 점 도표(IB.leanAxis, IB.leanDots, IB.leanBand, IB.leanKey), 사업 계획서와 두 답(IB.planSheet, IB.corrections, IB.cheers)
  lecture-6.js 강의 6장: 데이터 더미(IB.dataStack), 물음표(IB.questionHook), 격차 막대(IB.gapBars), 과제 줄(IB.taskRow), 축 엿보기(IB.axesGlimpse), 그리다 만 지도(IB.unfinishedMap), 점선 길(IB.dashTrail)
  pencil-charts.js 종이 위 연필 차트: 집단 색(IB.GROUPS, IB.groupColor), 스케일과 눈금(IB.chartScale, IB.niceTicks), 쌓기와 비율 계산(IB.stackSpans, IB.shareSpans), 막대 자리(IB.groupLanes), 축과 이름(IB.chartAxis, IB.chartLabels), 자라는 막대(IB.chartBar), 지우는 수치(IB.rubValue), 쌓은 막대·비율 막대(IB.stackedBar, IB.shareBar), 차이 화살표(IB.gapArrow), 히스토그램(IB.histogram), 점 띠(IB.dotStrip), 선과 점(IB.chartLine, IB.chartDots), 범위 띠(IB.rangeBand), 범례(IB.groupDoodle, IB.chartLegend)
  gap-1.js    「AI 기대 격차」 1장: 조사 설계(IB.GAP_SURVEY), 갈라지는 미래(IB.gap1Fan), 재귀적 자기 개선 고리(IB.gap1Loop), 다섯 기대 아이콘(IB.gap1Icon), 표본 사람들(IB.gap1Crowd), 경제 모델 상자(IB.gap1Model)
  gap-2.js    「AI 기대 격차」 2장: 과제 여덟의 능력 전망 수치(IB.GAP_CAPABILITY), "결코" 범위(IB.GAP_NEVER), 사용 빈도별 비율(IB.GAP_USAGE), 과제 난이도 띠(IB.taskSpan)
  gap-3.js    3장: 확산 비율(IB.GAP_DIFFUSION), 장애물 순위(IB.GAP_BARRIERS, IB.GAP_BARRIERS_REGULAR), 10×10 와플(IB.waffleCells, IB.waffle, IB.waffleFill), 깔때기(IB.adoptFunnel), 투표 용지(IB.ballot)
  gap-4.js    4장: 자율성 응답 몫(IB.GAP_AUTONOMY), AI 칩(IB.aiChip), 서류 더미(IB.docStack), 보기 상자(IB.whoOption), 아래 꺾쇠(IB.underBracket)
  gap-5.js    5장: 시간 절약·그저 그런 기술·사내 사례·재취업 수치(IB.GAP_TIME, IB.GAP_SOSO, IB.GAP_INHOUSE, IB.GAP_REEMPLOY), 시계(IB.hourClock), 끝낸 일(IB.doneSheet), 범위 꺾쇠(IB.spanMark), 코드 쪽(IB.codePage), 서명한 거래(IB.signedDeal)
  gap-6.js    6장: 내 일 노출과 직종 수치(IB.GAP_OWNJOB, IB.GAP_OCCUPATION), 슬라이더와 구간 고르기(IB.answerSlider, IB.bracketPicker), 스무 명 중 k명(IB.headCount)
  gap-7.js    7장: 노출별 실업 예측·구간 비율·인원 예상(IB.GAP_EXPOSURE, IB.GAP_UNEMPLOYMENT, IB.GAP_HEADCOUNT), 기준 점선(IB.levelLine), 구간 띠(IB.zoneBand), 기울기 계단(IB.slopeStep), 같은 예측의 두 사람(IB.sameForecast)
  gap-8.js    8장: GDP 분포·모델 입력·탐색기(IB.GAP_GDP, IB.GAP_MODEL_INPUTS, IB.GAP_EXPLORER), 두 배 걸리는 해(IB.doublingYears), 경제 모델 기계와 계기(IB.gdpMachine, IB.gdpDial), 시나리오 선(IB.scenarioLine), 겹침 표시(IB.gapOverlap), 두 배 그림(IB.doublingSketch), 탐색기 창과 시계(IB.explorerWindow, IB.gapClock)
  gap-9.js    9장: AI 개발 속 AI의 몫과 팀 평균(IB.GAP_AI_SHARE, IB.GAP_TEAMS), 모델 칩(IB.modelChip), 재귀 고리(IB.rsiLoop), 상자-수염 분포(IB.shareSpread, IB.spreadKey), 값 핀(IB.valuePin)
  gap-10.js   10장: 되짚기 카드(IB.gapRecap, IB.recapCard), 갈림과 같음의 선(IB.splitTrack), 일터 그림(IB.workplaces)
  musk-1.js   「일론 머스크의 엔드게임」 1장: 화자 표와 표지·색 줄(IB.MUSK_SPEAKERS, IB.muskSpeaker, IB.muskSaidBar), 권력 갈래(IB.MUSK_POWER), 아이콘(IB.muskIcon), 확대·국경·책·원그래프(IB.muskZoom, IB.muskBorder, IB.muskBook, IB.muskPie)
  musk-2.js … musk-16.js  2–16장의 그림. 장마다 견본은 parts/props/musk-<장>.html에 있다(예: 3장 깃대 IB.muskPost, 7장 로봇 IB.muskBot, 8장 대화 로봇 IB.muskChatBot, 9장 게시물 IB.muskSocialPost, 12장 무너진 벽 IB.muskBrokenWall, 16장 되짚기 칸 IB.muskRecapTile)
  citylife.js 도시의 움직이는 것: 2층 버스(IB.doubleDecker), 전화 부스(IB.phoneBox), 여객선과 범선(IB.ferry, IB.tallShip), 강물(IB.river), 신칸센(IB.shinkansen), 케이블카(IB.cableCar), 벚나무와 꽃잎(IB.sakura, IB.petals), 가로등과 카페 탁자(IB.lamppost, IB.cafeTable), 반포대교 분수(IB.fountainBridge), 카페 의자(IB.bistroChair), 나는 새와 땅의 비둘기(IB.flapper: perch, peck)
  copyroom.js 복사실과 탕비실(모두 opts.s로 크기): 프린터(IB.printer: 출력·종이 걸림·표시등·덜컹), 쏟아지는 종이와 낱장(IB.paperSpray, IB.looseSheet), 조리대(IB.counter), 커피머신(IB.coffeeMachine: 잔 자리·물줄기·한 방울·물통·물 없음 등), 정수기(IB.waterCooler), 안고 다니는 서류 더미(IB.paperStack: lean, wave)
  classroom.js 칠판(IB.chalkboard: 써지는 획, 지우개 길로 지워짐), 자리 표시 글씨와 그림(IB.chalkScript, IB.chalkShape), 분필(IB.chalk), 칠판지우개(IB.boardEraser), 분필 가루 구름(IB.chalkDust), 아이 책상과 의자(IB.schoolDesk, IB.schoolChair), 교탁(IB.lectern)
  traffic.js  보행자 신호등(IB.walkSignal), 옆에서 본 횡단보도(IB.crosswalk), 버스 정류장(IB.busStop), 버스와 치수(IB.bus, IB.BUS), 매연(IB.exhaust), 한 사람 자전거(IB.bicycle: 탠덤의 자리 하나, 탄 사람의 자리 IB.bikeFit, 포즈 IB.ride), 벨 소리 표시(IB.bellRing)
  weather.js  장마다 새로 뿌리는 비(IB.rain, 우산 지붕 아래는 마름), 빗방울(IB.raindrop), 비구름(IB.rainCloud), 펴지는 우산(IB.umbrella), 고인 물(IB.waterPuddle), 바퀴가 쳐 올리는 물벽(IB.wheelSplash)
sets/      배경 세트. 조각은 props를 쓰고 배치는 세트의 데이터다. `layer`로 나눠 그려서 배우가 그 사이에 선다
  city.js     도시와 경기장(IB.stadiumCity, IB.stadium, IB.tower, IB.roofBlock)
  hangout.js  시트콤 세트(트인 넷째 벽의 세 벽 무대 IB.stageBox, 어두운 방 IB.roomDark): 카페(IB.cafeWindow, IB.pendant, IB.cafeCounter, IB.sofaFront, IB.armchairSide, IB.pouf, IB.lowTable, IB.cookie, IB.cookiePlate, IB.mug, IB.coffeeSplash), 집(IB.flatDoor, IB.lightSwitch, IB.doorbell, IB.floorLamp, IB.pennants, IB.birthdayCake, IB.kitchenRun, IB.sashRail, IB.sashWindow, IB.smokeAlarm, IB.ringMarks, IB.fryPan, IB.serveTray, IB.takeawayBag, IB.takeawayBox, IB.dinnerPlate, IB.diningTable, IB.diningChairSide, IB.waterGlass, IB.groceryBag, IB.grocery)
  hangout2.js 시트콤 세트 둘째 묶음: 게임의 밤(IB.sandTimer, IB.charadeCard, IB.cardDeck, IB.teapot, IB.teapotAt), 빨래방(IB.laundromatMachine, IB.drumView, IB.washBasket, IB.shirt, IB.towel, IB.tickClock), 옥상(IB.roofEdge, IB.stringLights, IB.picnicBlanket, IB.picnicBasket)
  street.js   금융가 거리(IB.financeStreet, IB.windowGrid)
  corridor.js 원근 복도(IB.corridor)
  facade.js   건물 정면의 두 창과 방(IB.apartmentFacade, IB.windowFrame, IB.sashAndSill)
  party.js    파티 구석(IB.partyCorner)
  trading.js  시세판(IB.tickerBoard)
  landmarks.js 세계 도시의 랜드마크 선화: 뉴욕(IB.liberty, IB.empireState), 런던(IB.bigBen, IB.towerBridge, IB.londonEye), 파리(IB.eiffel, IB.arcTriomphe), 도쿄(IB.tokyoTower, IB.torii, IB.fuji), 서울(IB.namsanTower, IB.gwanghwamun, IB.hanok, IB.lotteTower), 그 밖(IB.operaHouse, IB.colosseum, IB.pyramids)
  officefloor.js 사무실 층의 큰 가구: 두 문짝이 열리는 엘리베이터(IB.elevator, 'car'/'front' 두 겹), 뒤에 앉는 회의 탁자(IB.meetingTable), 이젤·벽걸이 화이트보드(IB.whiteboard), 구르는 의자의 바퀴 줄(IB.chairRoll)
  schoolhall.js 학교 복도·식당·교문: 교실 미닫이문(IB.classDoor), 사물함 줄과 손잡이 자리(IB.lockerRow, IB.lockerEdge), 벽의 전기 종(IB.schoolBell), 식판과 든 손 자리(IB.lunchTray, IB.trayGrips), 끝에서 본 급식 탁자(IB.lunchTable), 빗각 미닫이 교문과 그 길(IB.schoolGate, IB.gateLane), 아이 책가방(IB.backpack)
```

부품을 쓰는 규칙은 다음과 같다.

- **호출 모양은 `IB.<이름>(ctx, 기준점, 상태, 옵션)`이다.** 상태가 없는 부품은 `IB.<이름>(ctx, 기준점, 옵션)`이다. 기준점은 서 있는 것이면 바닥에 닿는 가운데, 떠 있는 것이면 중심이고, 정확히 어디인지는 머리 주석에 있다. 크기·시드·그림 번호는 옵션으로 받는다(아래 예외의 부품은 그 값을 인자로 받기도 한다). `seed`의 기본값은 원래 장면이 쓰던 값이라, 같은 부품을 한 화면에 둘 놓을 때는 `seed`를 달리 준다. 예외는 세 가지다.
  - 세트를 이루는 조각은 위치를 다른 모양으로 받는다: `IB.tower(ctx, 행)`, `IB.roofBlock(ctx, 지붕 점 넷 또는 꺾인 지붕의 점들, 옵션)`, `IB.windowFrame`·`IB.sashAndSill(ctx, x, 옵션)`.
  - 폭으로 정해지는 구름은 구간을 받는다: `IB.cloud(ctx, [x0, x1, y, h])`, `IB.bandCloud(ctx, [x0, x1, y])`.
  - `ink.js`·`figure.js`·`solid.js`와 옛 `desk.js`에서 온 함수(`IB.smear`, `IB.shade`, `IB.shake`, `IB.chair`, `IB.desk`, `IB.monitor`, `IB.candles` 등)는 원래의 위치 인자를 그대로 둔다.
  - 기준점 하나로 놓이지 않는 부품은 기준점 다음에 그 값을 받는다. 방향(각도)은 `IB.torch`, `IB.nozzle`, `IB.waterJet`, `IB.axe`, `IB.woodChip`, `IB.lightBeam`, `IB.crankset`, 두 점은 `IB.flyingSheet(ctx, from, to, k)`, 경로나 레일은 `IB.gardenHose`, `IB.coasterTrack`, `IB.coasterCart`, `IB.coasterSpeedLines`, 붙는 대상은 `IB.coasterClack(ctx, cart, k)`, 범위는 `IB.clump(ctx, at, [rx, ry])`, `IB.dashLine(ctx, at, len)`가 그렇다. 그림 한 장을 통째로 받는 `IB.heliDrawing(ctx, row, d)`와 두 배우의 팔을 함께 그리는 `IB.paperReach(ctx, folderPose, docPose, folderArm, docArm, meet)`도 같다. 정확한 인자는 각 부품 머리 주석의 첫머리에 있다.
- **원본에서 좌표째 옮긴 그림은 원본의 무대 좌표로 그린다.** 옮기는 방법은 종류마다 다르다.
  - 캐릭터는 `at`, `s`, `flip` 옵션을 받는다(`IB.place`): 폴더와 서류(`IB.folder`, `IB.doc`), 관찰자(`IB.watcher`), 창가 고양이(`IB.windowCat`), 철망 얼굴(`IB.boldFace`, `IB.worriedFace`). `at`은 캐릭터의 기준점(`ORIGIN`, 예: `IB.folder.ORIGIN`)이 놓일 자리이고, 기본값이면 원래 자리 그대로다. 포즈 안의 좌표(발, 몸의 x)는 원래 무대 좌표 그대로 적는다: 발 좌표가 무대 기준이어야 디딘 발이 미끄러지지 않는다. 폴더와 서류를 팔까지 함께 옮길 때는 컨텍스트를 옮긴다(`IB.paperReach`, `IB.paperClasp`는 무대 좌표로 그린다).
  - 세트와 큰 소품은 `shift` 옵션을 받는다: `IB.stadiumCity`, `IB.stadium`, `IB.financeStreet`, `IB.apartmentFacade`, `IB.partyCorner`, `IB.sillPlant`.
- **연기는 `[프레임, 상태]` 표로 적고 `IB.held`로 읽는다.** 캐릭터의 `MOVE`는 모두 그 동작의 첫 그림을 0으로 센 `[프레임, 상태]` 목록이다(`node tools/test_kit.js`가 확인한다). `[[0, IB.folder.POSE.front], ...IB.play(IB.folder.MOVE.kick, 18)]`처럼 시작 프레임에 끼워 넣는다. 다음 키까지가 그대로 정지 구간이다. 첫 키 전에도 첫 그림이 보이므로, 그 전에 다른 값이 필요하면 장면이 가드한다(`spot/dark-eyes-reveal`의 `shrink`).
- **장면에 남는 것은 표와 조립뿐이다.** 아래 명령의 출력이 0줄이어야 한다(`node tools/test_kit.js`의 6번 규칙이 같은 것을 확인한다). `IB.smear`, `IB.shade`, `IB.shake`, `IB.flyer`, `IB.figure`, `IB.bubble`처럼 이름 붙은 부품을 장면이 놓는 것은 조립이다.

```bash
grep -rnE "IB\.(ink|box|oval|seg|tube|ellipse|limb|peg|hose|boot|mitt|clasp|crease)\(|ctx\.(fill|stroke|fillRect|strokeRect|arc|ellipse|quadraticCurveTo|bezierCurveTo|fillText)\(" brushpen/scenes
```

## 창작 장면

`metaphor`, `acting`, `vignette`, `variation`, `market`, `work`, `school`, `street`, `soccer`, `basketball`, `city` 열한 계열은 원본의 샷이 아니다. 원본의 룩과 모션 원칙을 지키면서 다른 상황을 새로 그렸고, 장면은 `ref: null`이라 시트에 "창작"으로 나오며 `tools/capture.py --compare`를 쓸 수 없다. 인물의 그림체는 `references/brushpen/`에 둔 제작 스틸 7장(로컬에만 있다)도 참고했다. 원본에 없던 글자가 두 가지 있다. 일부 장면의 말풍선(한국어 한마디, 규칙은 STYLE.md의 "말풍선")과 `variation/hose-wipe-endcard`의 엔드카드 한 줄(원본 태그라인이 아닌 자리 표시 문구)이다.

## 원본과 다른 점

- **출처:** 원본은 IBM의 광고 스팟이다. 영상 파일과 거기서 뽑은 프레임은 저장소에 넣지 않았다(`.gitignore`). 모든 그림은 코드로 그린 것이다.
- **바꾼 것:** 문구는 전부 뺐다. 광고 카피, 태그라인, 로고, 화면 속 간판과 포스터 글자를 그리지 않는다. 카피가 왼쪽을 차지하던 스팟 장면은 그림이 있는 영역만 16:9로 잘라 화면에 채웠다(영역은 각 장면의 `CROP`, 좌표는 원본 기준 그대로). 그래서 `tools/capture.py --compare`는 이 세 장면에서 `--ref-crop`에 장면의 `CROP`(x,y,w,h)을 주어야 크기와 위치가 맞는다: 주지 않으면 잘리지 않은 원본 프레임이 잘린 렌더 위에 놓인다. 엔드카드에 내려앉는 벌은 줄무늬 없는 날벌레로, 헬리콥터 옆면의 브랜드 표식은 빈 면으로 바꿨다. 카피의 글꼴 수치는 kit의 `IB.TYPE`에 남아 있고, 글꼴은 원본의 IBM Plex Sans 대신 공용 Pretendard 300을 쓰게 되어 있다.
- **충실도:** 구도, 크기, 컷과 비트의 시각, 카피와 카메라의 움직임은 원본 프레임에서 잰 값이다. 그림은 다르다: 원본은 프레임마다 손으로 그린 셀 애니메이션이고, 여기서는 원본 확대 크롭에서 읽은 형태를 닫힌 도형과 관절 몇 개짜리 리그로 옮겼다. 장면별로 보면 `endcard/flyby-dot-settle`은 확대해도 원본과 가깝다. `spot/folder-meets-document`는 원본을 프레임 단위로 뽑아 그림 수(배우마다 약 50장)와 그림의 종류(폴더의 뒤돌기와 벌어짐, 종이의 휨과 메모지, 굽는 다리, 손가락 있는 손)를 맞췄지만 원본의 그림을 한 장씩 옮긴 것은 아니다. 폴더가 뒤도는 순간의 공중 그림 한 장과 미러볼의 회전은 원본에 없는 것을 같은 문법으로 넣었고, 폴더의 스텝 그루브, 서류의 빠른 회전, 서류가 폴더를 지켜보다 런지에 몸을 젖히는 대목은 원본에도 있는 연기를 다른 그림으로 다시 그렸다(원본의 서류는 이때 좌우가 뒤집힌 그림으로 돌아서지만 여기서는 4분의 3쯤만 몸을 튼다). `spot/tandem-riders-join`의 인물은 원본에서 읽은 관절 위치에 옷과 옆얼굴을 입힌 리그다. 다섯 사람의 차림과 머리 모양, 그림마다의 자세(기울기, 안장에서 뜨는 높이, 팔, 고개, 눈과 입, 머리카락의 솟음)는 원본의 합류와 피날레를 따라 넣었지만 손가락과 원본의 그림 한 장 한 장의 선은 없다. 옷은 윗옷 앞자락이 가까운 허벅지를 따라 그 중간까지 내려와 밑단이 허벅지를 가로지르고, 접힘 선 하나가 있다(멜빵바지는 윗옷을 넣어 입는다). 합류할 때 새 사람이 원본에서는 앞사람 뒤에서 갈라져 나오듯 나타나는데 여기서는 위에서 떨어져 앉고, 모자를 잃은 사람이 마지막에 남들처럼 팔을 드는 것은 원본에 없다. `spot/dark-eyes-reveal`은 관찰자와 고양이의 그림을 원본의 4배 확대 격자에서 옮겼고, 둘의 연기(렌즈 속 눈의 움직임과 고개 돌리기, 쌍안경을 내리는 넉 장, 고양이가 창턱 아래로 사라졌다 자기 쌍안경을 들고 올라오는 개그)를 원본의 프레임에 맞춰 넣었다. 고양이의 귀 까딱임과 꼬리 흔들기는 원본이 2프레임마다 조금씩 다시 그리는 것을 몇 장으로 줄였고(창턱을 떠나는 그림도 원본 다섯 장을 넉 장으로), 화분의 잎은 시드로 뿌린 것이라 원본의 배치와 다르며 흔들림도 세 장을 돌리는 것이다. 고개를 돌릴 때 원본은 머리와 쌍안경을 돌려 그린 새 그림이고 여기서는 옮기고 오른쪽 경통의 옆면을 덧그린 것이다. 끝에 날아드는 벌은 줄무늬 없는 날벌레다. `insert/mesh-eyes-whip`의 두 얼굴은 원본의 눈·눈썹·코·주근깨의 형태를 100px 격자에서 읽어 옮겼고, 찌푸렸다 돌아 나오는 고개, 가늘게 떴다 커지는 눈, 걱정스럽게 올라가는 눈썹, 자라는 땀방울을 원본이 그림을 바꾸는 프레임에 맞췄다. 표정의 중간 그림은 원본처럼 새로 그린 것이 아니라 눈썹과 눈꺼풀을 옮긴 것이다. `establish/city-stadium-flyin`은 경기장, 고층 건물 스물두 채의 위치·높이·창 무늬가 놓인 자리, 전경 건물, 구름과 새를 원본의 100px 격자에서 읽어 옮겼고, 헬리콥터는 그림 열아홉 장의 위치·크기·기울기를 원본의 노란 면적에서 재서 놓았다(14프레임 이후 중심이 원본과 5px 안). 건물 사이를 메운 나무는 손으로 놓은 타원 안에서 생성한 것이라 혹 하나하나는 원본과 다르고, 전경 건물은 원본의 계단식 지붕을 사각 지붕으로 줄였다. 헬리콥터는 옆모습과 정면 두 가지 그림뿐이라, 렌즈 앞을 지나는 첫 석 장과 돌아선 뒤의 비스듬한 그림들은 원본처럼 그 각도로 새로 그린 것이 아니라 옆모습을 키우고 돌린 것이며, 옆면의 눈 그림과 글자는 뺐다. 인물의 전신 연기 샷(카탈로그의 `act`)과 카피 카드(`copy`)는 장면으로 두지 않았다.
