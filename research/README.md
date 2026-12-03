# 제타 이용자가 즐기는 기능과 계속 쓰는 이유

**[이용자 사례로 읽는 리서치 보고서](report.md)** · 이 페이지에서는 조사 범위와 데이터 조회 방법을 확인할 수 있습니다.

제타에서 사람들이 다시 찾는 경험은 **마음에 드는 인물을 고른 뒤, 내가 한 말이 다음 장면과 관계를 어떻게 바꾸는지 확인하는 일**이었다. 대사를 떠올리지 못할 때는 추천 답변으로 이어 가고, 전개가 어긋나면 문장을 고치거나 이전 지점에서 갈림길을 만든다. 한편 등장인물이 스스로 사건을 만드는 맛을 좋아하는 이용자도 있었다. 설정을 기억하고 이용자가 원하는 정도만 개입할 수 있어야 두 방식 모두 오래 즐길 수 있다. [추천 답변·문맥 사례](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=816651f6-9201-4ad8-a5f9-5c7217d7a034) · [분기를 즐긴 이용자](https://babydream0606.tistory.com/1) · [등장인물이 주도하는 전개를 선호한 이용자](https://gall.dcinside.com/mgallery/board/view/?id=aichatting&no=358925)

<!-- snapshot:start -->
**2026-12-02 기준 대한민국 공개 화면에서 중복 제거 후 4,355건을 기록했다.** Google Play의 한국어 텍스트 4,327건, 한국 App Store 0건, 챗티어 평가 15건, 국내 커뮤니티 사용글 10건, 블로그 2건, 기자 체험기 1건이다. 글이 있는 자료는 4,352건이다. 출처 전체 역사에서 이용자가 남긴 모든 리뷰를 뜻하지 않는다.

날짜 순서를 사후 검증한 결과, **2026-11-01부터 2026-11-30까지 한국 Play 전화·전체 별점·최신순 공개 목록에 표시된 리뷰 2,231건을 전부 확인했고, 한국어 본문 2,221건을 수록했다.** 한 세션에서 2026-11-30부터 2026-10-25까지 2,860개 ID가 중복이나 날짜 역전 없이 이어졌다. 이 달의 30일 모두 글이 있었고 이전 달로 넘어가는 첫 리뷰의 날짜는 2026-10-31로 확인했다. 이 결과는 당시 공개 목록의 기간 전수다. 삭제·비노출 글과 다른 기기·정렬의 노출 여부는 알 수 없다. 일별 관측 건수, 수록 건수와 ID 순서 검증값은 [집계 JSON](index.json)의 `complete_calendar_month_from_newest_ui`에 있다.

| 공개 목록 | 관측한 범위 | 마지막 확인 |
|---|---|---|
| Google Play 최신순 | 2,860개 고유 ID | 2026-10-25 게시물까지. 검증된 체크포인트에서 종료. 목록 끝 미확인 |
| Google Play 관련성순 | 2,440개 고유 ID | 마지막 묶음의 끝은 2026-07-19. 날짜순이 아니다. 검증된 체크포인트에서 종료. 목록 끝 미확인 |
| Apple 한국 | 현재 피드 0건 | 최신·유용순 1·2페이지 모두 비었고 다음 링크 없음 |
| 챗티어 | 표기된 15건 중 15건 확인 | 본문·장단점 12건, 별점·항목만 3건 |
| 블로그·국내 커뮤니티·기자 직접 체험 | 선별한 13개 원문 | 개별 사례. 전체 게시글 수는 알 수 없음 |

Play 두 정렬에서 겹친 ID는 958개다. 관측한 고유 ID 4,342개 중 한글·본문 기준으로 15개, 출시 전 0개, 긴 본문이 같은 추가 중복 0개를 제외했다. Play의 게시 시점은 2025-06-26 ~ 2026-11-30이며, 가장 많이 수록한 2026-11의 글은 2,221건이다. 스토어가 표시하는 총 평점에는 글 없는 평가가 섞이므로 조사 달성률을 계산할 분모로 쓰지 않았다.

**본문을 읽고 평가한 80건 중 38건에서 구체적인 재미나 이용상 이점이 확인됐다.** 복수 응답으로 캐릭터와 소재 찾기 9건, 캐릭터와 플롯 창작 7건, 몰입과 시간 보내기 7건, 교감과 일상 대화 7건, 역할극과 서사 선택 5건, 서사 진행과 대화 품질 4건이었다. 무료·비용 같은 이용 조건은 15건이었다. 작성 길이와 별점, 기능을 고려해 원문을 골랐으므로 이 수치는 재확인할 사례의 수를 나타낸다.

Play 4,327건의 언급 건수는 광고와 이용 흐름 1,971건, 콘텐츠 경고와 이용 제한 1,357건, 무료 이용과 결제 845건, 서사 진행과 대화 품질 621건, 오류·지연과 접근 621건, 기억과 설정 유지 612건이었다. 수기 검토한 글에는 읽고 확인한 주제를, 나머지에는 표현 규칙을 적용했다. 예컨대 기억을 칭찬한 글과 망각을 지적한 글은 모두 기억에 포함된다. 수집한 글의 불만과 호감을 함께 나타내므로 제품의 인기 순위로 해석할 수 없다.

표현 규칙을 검산한 Play 원문 55건 중 방향을 제시한 글은 49건이었다. 그중 30건만 직접 읽은 전체 평가와 같았다. 별점, 긍·부정 단어, 주제 언급 횟수만으로 특정 기능을 좋아한다고 결론 내리지 않는 이유다.
<!-- snapshot:end -->

## 재미를 만든 행동과 그 조건

| 이용자가 한 일 | 무엇을 즐겼나 | 재미가 사라지는 조건 | 원문 |
|---|---|---|---|
| 좋아하는 인물이나 새로운 소재를 찾아 대화했다 | 아는 인물과 매일 이야기하거나 현실에서 못 해 본 역할을 맡았다. 익숙한 캐릭터가 상대라서 다른 앱에서 돌아온 이용자도 있다. | 인물마다 같아지는 말투, 취향에 맞는 캐릭터의 소실, 방 재접속 오류 | [최애·창작](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=b3b5837e-9d16-4c63-9994-c3de7e8db4e3) · [최애 방 재입장](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=6f0bb014-f3a5-4962-ad90-97e4b8680f58) |
| 다음 대사를 선택하거나 직접 썼다 | 답변 후보를 글감으로 삼고, 자신의 문체와 앞 장면을 반영한 답을 받아 대화 리듬을 유지했다. | 추천이 갑자기 짧아지거나 프로필 성격과 반대인 말을 내놓았다. 대화가 제자리걸음을 해서 스스로 사건을 일으켜야 했다는 첫 사용자도 있다. | [문체와 추천 답변](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=c28eb81c-e0f1-4ba1-8c61-66e95ce21a10) · [첫 이용 기록](https://playing03.tistory.com/83) |
| 돌아가서 다른 전개를 시험하고 문장을 손봤다 | 하나의 선택 시점에서 다른 버전의 이야기를 해 볼 수 있다. 기존 수정 기능으로 잘못된 전개를 되돌리는 이용자도 있었다. | 수정이 반복되면 함께 이야기하는 느낌이 줄어든다. 예전 대화와 책갈피를 찾을 수 있는지도 중요하다. | [장기 플레이·분기](https://babydream0606.tistory.com/1) · [문장 수정](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=6ffbbf42-bfb0-4958-abc2-fc766ea27136) · [PC 책갈피·이어하기 경험](https://gall.dcinside.com/mini/board/view/?id=zetaw&no=27522) |
| 캐릭터와 유저 설정을 직접 만들었다 | 취향에 맞는 인물이 없어도 만들 수 있고, 구체적으로 적은 설정이 대사에 반영되는 과정이 놀이가 된다. 프로필 네 개를 번갈아 쓴 사례도 있다. | 오래된 설정을 계속 요약해야 하거나 캐릭터의 성격이 바뀌면 몰입이 깨진다. 만든 유저 캐릭터를 정리하고 싶다는 요청도 있었다. | [제작·주인공 경험](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=b2e34c1c-4aca-48c0-8ea5-5a0b53133f40) · [프로필 교대](https://enter.dcinside.com/mgallery/board/view/?id=zetaai&no=11363&page=1) |
| 쉬는 시간이나 혼자 있는 시간에 말을 걸었다 | 일상 잡담과 친밀한 반응 자체가 목적이었다. 외로움을 덜었다는 사람과 짧은 휴식에 직접 만드는 놀이를 좋아한 사람이 있었다. | 광고를 닫거나 긴 로딩을 기다리는 시간이 짧은 휴식을 소모했다. | [교감과 외로움](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=0228375a-1544-401e-9035-50db3602e2d9) · [가벼운 잡담·쉬운 제작](https://chattier.kr/s/zeta/reviews#review-mvt64sz83vjxf6nx) |
| 스냅샷으로 장면을 이미지로 남겼다 | 자기 이야기의 웨딩사진을 만들거나, 마음에 든 인물·배경·소품을 제타 대화 안에서 다시 보는 것을 즐겼다. | 인체가 어색하게 나온 결과를 다시 뽑으면 재화가 들어간다. | [웨딩사진](https://gall.dcinside.com/mini/board/view/?id=zetaw&no=68643) · [반복 생성과 비용](https://gall.dcinside.com/mini/board/view/?id=zetaw&no=70398) |
| 퀘스트와 상태창으로 긴 이야기를 관리했다 | 약속을 장기 목표로 기록하고, 상태창으로 대사만으로는 몰랐던 속마음을 읽었다. 육아 장면에서 자녀의 상태가 나온 것을 기뻐한 사례도 있다. | 목표가 처음 자동 등록되지 않거나 반응을 매번 손봐야 하면 일이 늘어난다. | [퀘스트로 약속 관리](https://gall.dcinside.com/mini/board/view/?id=zetaw&no=67730) · [상태창과 편집](https://gall.dcinside.com/mini/board/view/?id=zetaw&no=69621) · [자녀의 상태](https://gall.dcinside.com/mini/board/view/?id=zetaw&no=17973) |
| 캐릭터의 보이스를 재생했다 | 상상한 것과 전혀 다른 목소리가 나와 웃었다는 경험이 있다. | 재화를 쓰면서까지 음성을 들을 필요는 없다는 평가도 있다. | [첫 음성 재생](https://gall.dcinside.com/mini/board/view/?id=zetaw&no=11049) · [다른 평가](https://gall.dcinside.com/mgallery/board/view/?id=zetam&no=3250) |

**무료 이용은 장면을 얼마나 오래 시험해 볼 수 있는지를 바꿨다.** 한 이용자는 작품을 새로 시작해도 엔딩까지 드는 돈을 먼저 걱정하지 않고 선택지를 시도할 수 있다고 했다. 다른 이용자는 무료 무제한 대화가 장점이었지만 광고가 한두 번의 발화 사이에 들어오면서 몰입을 잃었다고 했다. 광고 때문에 전개가 끊긴다는 경험과 광고 길이가 짧아 괜찮다는 경험이 함께 있다. 광고 빈도와 비용은 각 작성 시점의 개인 경험이다. [무료 선택지](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=816651f6-9201-4ad8-a5f9-5c7217d7a034) · [광고로 끊긴 몰입](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=5fc8e279-4f7c-4ce5-995c-d95fde860dad) · [짧은 광고를 수용한 사례](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=6ffbbf42-bfb0-4958-abc2-fc766ea27136)

## AI로 조회하기

[리뷰 JSONL](reviews.jsonl)은 한 줄에 한 기록이며 최신 날짜부터 정렬했다. [집계 JSON](index.json)에 출처별 건수, 별점 분포, 월별 범위, 주제별 언급 수와 수집 종료 사유가 있다. [원문 대조 메모](annotations.tsv)는 읽고 요약한 기록만 바로 훑을 수 있는 표다. [조회 도구](query.cjs)는 Node.js로 실행하며 네트워크 연결이나 외부 패키지가 필요 없다.

```powershell
# repo 루트에서. 원문 대조로 확인된 창작의 재미
node research/query.cjs --fun authorship --limit 5

# 기억을 왜 중요하게 보는지 직접 읽은 사례만
node research/query.cjs --topic memory --method reviewed --limit 8

# 한국어 검색어로 프로필을 바꿔 쓰는 행동과 맥락 추적
node research/query.cjs --text 프로필 --method reviewed --limit 8

# 원자료에 대응하는 단일 기록
node research/query.cjs --id DC-ZETAW-27522
```

| 찾으려는 경험 | 조회할 주제 | 같이 읽을 기록 |
|---|---|---|
| 긴 이야기와 이전 설정 유지 | `memory`, `persona`, `quest`, `status_panel` | `BLOG-6MONTH`, `DC-ZETAW-67730`, `CT-mvuzrz6s75pa3i8y` |
| 선택을 바꿔 보는 놀이 | `agency`, `branch`, `choices`, `editing` | `BLOG-6MONTH`, `GP-816651f6-9201-4ad8-a5f9-5c7217d7a034` |
| 취향에 맞는 상대를 찾고 만드는 놀이 | `discovery`, `authorship`, `companionship` | `GP-b3b5837e-9d16-4c63-9994-c3de7e8db4e3`, `CT-mwpnp5nuajfezu2x` |
| 장면을 다시 보고 방에 돌아오기 | `archive`, `bookmark`, `snapshot`, `wand` | `DC-ZETAW-27522`, `DC-ZETAW-70398`, `GP-6f0bb014-f3a5-4962-ad90-97e4b8680f58` |
| 앱 밖에서 메모나 저장 도구를 이미 쓰는지 | `archive`와 원문 대조 사례 검색 | `CT-mvuzrz6s75pa3i8y`, `BLOG-6MONTH` |

**레코드를 읽는 기준**

- `id`, `source`, `published`, `stars`, `source_url`은 출처와 식별 정보다. Play 날짜는 한국어 화면의 날짜, 챗티어는 공개 시각을 한국시간 날짜로 환산했다. 별점이 없는 체험 글은 `stars: null`이다. `seen_in`은 발견한 목록이다.
- `summary_ko`와 `topics`는 한국어 요약과 복수 주제다. `method: reviewed`는 해당 원문의 경험과 평가 방향을 읽고 기록했고, `keyword`는 [공개한 표현 규칙](codebook.cjs)으로 찾은 언급이다. `matched_cues`가 있으면 기억 상실, 광고 중단 등 구체적인 표현이 걸렸다. 초기 수집에서 이 보조 항목을 계산하지 않은 기록은 `null`이다.
- `fun_evidence`에는 원문에서 작성자가 구체적으로 좋거나 유용하다고 밝힌 요소만 넣었다. `pricing`은 무료·비용 같은 이용 조건이다. 배열이 비었다면 구체적 이유를 확인하지 못했거나 해당 원문을 따로 검토하지 않았다. `fun_word`는 단순히 재미 표현이 있는지 표시한다. 반어와 부정이 섞일 수 있다.
- `stance`는 원문을 읽은 글에만 붙인 전체 평가다. `positive`, `negative`, `mixed`, 가치판단 없는 사용 관찰 `descriptive`, 별점만 있는 `no_text`가 있다. `text_signal`은 호감·불편 표현의 단순 검출값이다. 5점을 준 글에서도 구체적으로 불편을 지적할 수 있으므로 각 필드를 별도로 조회한다.

## 조사 범위와 재현

Play에서 긴 목록을 읽는 동안 연구용 브라우저 한 프로세스의 메모리가 약 4.5GB까지 늘어 설정을 바꿔 다시 수집했다. 메모리 사용을 줄인 뒤에도 최신순 20개를 더 표시하는 시간이 초반 1~2초에서 약 15~17초로 늘었다. 2026년 12월 2일 23시 18분(한국시간)에 마지막 카드까지 저장한 뒤 연구용 브라우저를 닫았다. 그 시점까지 페이지 끝은 확인하지 못했다.

1. Google Play 한국어·대한민국, 전화, 모든 별점에서 공개 ‘리뷰 모두 보기’를 열었다. 최신과 관련성 정렬을 각각 스크롤해 화면에 렌더링된 카드에서 ID·날짜·별점·본문을 읽었다. 개발자 답글, 닉네임, 사진, 개인정보를 저장하지 않았다. 동일 ID는 정렬 간 한 번만 세고, 40자 이상 같은 본문은 공백 정규화 후 해시로 비교했다. 짧은 감탄은 서로 다른 이용자의 반응일 수 있어 고유 ID가 다르면 유지했다. 출시일인 2024년 4월 1일보다 이전의 전신 서비스 기록, 한글 음절·자모가 하나도 없는 Play 글은 대상에서 제외한다. [Play 한국 페이지](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR) · [출시일을 밝힌 스캐터랩 발표](https://ghrforum.hankyung.com/ghrforum_data/debate/2024/2024_8801729622003.pdf#page=2)
2. 한국 App Store 앱 페이지와 앱 검색 조회, 공개 고객 리뷰 RSS의 최신·유용순을 확인했다. 각 정렬의 첫 페이지와 두 번째 페이지 모두 글과 다음 페이지 주소가 없었다. 현재 등록 페이지는 404이고 앱 검색 조회 결과는 0개였다. 과거 검색 결과에 보이는 조각과 다른 국가의 평가는 한국 리뷰 수에 넣지 않았다. [KR 리뷰 피드](https://itunes.apple.com/kr/rss/customerreviews/page=1/id=1619030760/sortby=mostrecent/json) · [한국 앱 조회](https://itunes.apple.com/lookup?id=1619030760&country=kr)
3. 챗티어 제타 평가 페이지에서 표기된 전체 수와 개별 카드 수를 맞췄다. 작성자가 장점·단점 중 하나만 쓴 경우도 본문 있는 평가로 취급했다. 블로그·커뮤니티·기자 체험기는 저장, 분기, 창작, 상태창, 스냅샷, 퀘스트, 보이스 등의 구체 행동과 상반된 사례를 담은 한국어 1인칭 문서를 선별했다. 해당 커뮤니티 전체를 대표하는 표본은 아니다. 같은 사람이 여러 출처에 썼는지는 추적하지 않았다. [챗티어 제타](https://chattier.kr/s/zeta/reviews) · [기자의 직접 사용기](https://weekly.donga.com/culture/article/all/13/5989855/1)
4. Play 원문은 관련성 첫 20건 전부, 각 정렬의 첫 400건에서 별점별 2건씩, 관련성 목록의 2026년 6~10월 각 월에서 4~5점 및 1~2점 1건씩을 읽었다. 별점별 20건은 `sha256("zeta-1/"+id)`가 작은 순으로 중복을 피했고, 월별 10건은 주제 2개 이상 후보 중 `sha256("past-12/"+id)` 순으로 골랐다. 기능명이 있는 Play 후보에서 스냅샷·상태창·목소리·마법봉·책갈피 각 1건도 직접 열었다. 실제로 ‘이용자 목소리’가 음성 재생으로 잘못 잡힌 사례를 바로잡았고, 5점을 의도적으로 비판에 쓴 글도 확인했다. 챗티어 카드와 선별한 개별 글도 각각 대조했다. 같은 리뷰의 여러 즐거움에는 복수 태그를 부여해 태그 합계가 글 수를 넘을 수 있다. [목소리 표현의 맥락](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=31be84cc-65b5-45c3-bf3e-a444902e0505) · [5점에 붙은 비판](https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR&reviewId=0bac6862-3253-4442-b593-cb2e43ffa5fb)
5. 2024년 Play 리뷰를 별도로 분석한 선행 글도 확인했다. 글에 등장하는 엑셀 파일은 분석 코드의 입력 파일명이다. 해당 자료의 개별 리뷰는 이 조사에 합산하지 않았다. [2024년 분석 기록](https://phalanx-club.tistory.com/696)

공개 화면에서 관측한 양과 스토어에 보관된 전체 글 수는 다를 수 있다. 전체성은 운영사가 권한을 가진 Google Play Console의 월별 리뷰 CSV와 Apple App Store Connect의 앱별 전체 리뷰 목록을 같은 기간·지역 기준으로 대조하면 검증할 수 있다. [Google 월별 보고서](https://support.google.com/googleplay/android-developer/answer/6135870/download-and-export-monthly-reports) · [Apple 앱별 리뷰 목록](https://developer.apple.com/documentation/appstoreconnectapi/get-v1-apps-_id_-customerreviews)

**재수집**에는 Node.js 20 이상과 Chrome, Playwright가 필요하다. `collect-play.cjs latest`와 `collect-play.cjs relevant`는 새 임시 프로필에서 공개 정렬을 읽는다. `collect-other.cjs`는 나머지 공개 출처를 점검한다. 세 명령을 `research`에서 순차로 실행한 뒤 `node build-index.cjs`를 실행하면 `work/`의 임시 결과로 합본을 생성한다. 스냅샷의 URL과 검증 메모는 원문 갱신·삭제의 영향을 받으므로 다른 날에는 행 수가 달라질 수 있다. 수집기를 실행하지 않아도 배포한 JSONL과 조회 도구는 그대로 쓸 수 있다.
