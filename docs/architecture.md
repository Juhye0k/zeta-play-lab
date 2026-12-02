# Java·Spring 개발자를 위한 제타 크롬 확장 설계

**‘복선 수첩’의 첫 버전은 서버 없이 만들 수 있다.** 독자가 대사 한 줄을 선택해 저장하고, 나중에 다른 대사와 연결해 같은 화면에서 읽는 기능이다. Chrome의 선택 메뉴와 수첩 화면은 JavaScript로 만들고, 두 대사와 연결 이유는 사용자의 브라우저에 저장한다. 여러 기기에서 같은 수첩을 열어야 할 때 Spring Boot를 붙인다. 이 문서는 2026년 12월 2일 기준 설계안이다.

가령 초반에 “비가 오면 서쪽 문을 잠가”를 저장해 둔다. 후반에 “서쪽 문 안에서 젖은 발자국이 발견됐다”를 저장하고 첫 대사와 연결한다. 수첩에는 두 인용문과 독자가 적은 “첫 경고가 침입 경로의 단서였다”가 함께 보인다. 제타가 공식 안내한 책갈피는 대화의 특정 시점을 저장하고 다시 여는 기능이다. 이 설계에서 새로 보관하는 정보는 **어느 두 장면이 왜 연결되는지에 대한 독자의 해석**이다. [제타 책갈피 공지](https://zeta-ai.io/ko/announcements/4852)

## 1. 방 주소와 대사가 있는 문서

제타 한국어 웹의 공개 홈에서 대화 메뉴를 확인했다. 비공식 사용자 도구의 공개 소스는 상위 문서의 `/{언어}/rooms/{roomId}` 경로에서 방을 식별하고, `https://frame.pingpong.ai/v1/index.html`을 채팅 프레임으로 취급한다. 한국어 주소를 `/ko/rooms/`와 방 ID로 조합하는 코드도 있다. **로그인한 실제 방에서 드래그 선택과 우클릭이 가능한지는 이번 조사에서 확인하지 않았다.** 공식 공지는 제품 기능의 근거이고, 프레임 주소는 공개 구현에서 관찰한 값이다. 배포 전에 실제 방에서 다시 확인해야 한다. [제타 한국어 홈](https://zeta-ai.io/ko) · [공개 도구의 프레임·방 판별 코드](https://github.com/e4493089-cmyk/zeta-userscripts/blob/ce62d68698da093ffd45c51ccb3c7571cc069666/zeta-chat-search.user.js#L39-L43) · [언어 접두 경로 판별](https://github.com/e4493089-cmyk/zeta-userscripts/blob/ce62d68698da093ffd45c51ccb3c7571cc069666/zeta-fullscreen.user.js#L6-L23) · [한국어 경로 구성](https://github.com/e4493089-cmyk/zeta-userscripts/blob/ce62d68698da093ffd45c51ccb3c7571cc069666/zeta-room-manager.user.js#L4542)

프레임(`iframe`)은 웹페이지 안에 들어 있는 별도의 웹 문서다. 여기서는 상위 페이지와 프레임의 출처가 달라 상위 문서의 JavaScript가 프레임 안 말풍선을 직접 읽을 수 없다. 첫 버전은 독자가 대사를 선택해 우클릭하면 Chrome이 넘기는 `selectionText`, `pageUrl`, `frameUrl`을 쓴다. 방 ID는 상위 페이지 주소에서 얻고, 선택이 발생한 프레임 주소는 출처 확인에만 쓴다. 덕분에 말풍선의 CSS 클래스, 제타 로그인 토큰, 대화 전체를 읽을 필요가 없다. [Chrome 선택 메뉴 API](https://developer.chrome.com/docs/extensions/reference/api/contextMenus#type-OnClickData) · [브라우저 동일 출처 정책](https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy)

## 2. 어떤 코드가 어디에서 실행되는가

```mermaid
flowchart LR
    A[제타 방에서 독자가 대사 선택] -->|우클릭으로 저장| B[Chrome 선택 메뉴]
    B -->|선택 문장과 페이지·프레임 주소| C[확장 서비스 워커]
    D[확장 팝업 · 수첩] -->|조회 또는 두 장면 연결| C
    C -->|읽기·쓰기| E[(이 프로필의 IndexedDB)]
    C -->|목록 또는 작업 결과| D
    C -. 선택적 동기화 .-> F[자체 Spring Boot 서버]
```

| 구성 | 실행 위치와 역할 |
| --- | --- |
| `manifest.json` | Chrome이 읽는 설정 파일이다. 확장 규격인 Manifest V3, 우클릭 메뉴 권한, 시작할 워커와 팝업 파일을 선언한다. |
| 서비스 워커 `worker.js` | Chrome이 메뉴 클릭이나 팝업 요청이 들어올 때 깨우는 이벤트 처리기다. 방·문장 검증과 저장을 맡는다. Spring 컨트롤러처럼 입력을 받지만 상시 실행되지 않고 웹페이지의 문서 구조(DOM)에도 접근할 수 없다. 이벤트 리스너는 파일 최상위에서 등록한다. |
| 수첩 `notebook.html`, `notebook.js` | 도구막대 아이콘을 누르면 열리는 확장 전용 화면이다. HTML과 CSS는 인용문과 메모를 표시하고, JS는 두 장면 선택 및 연결 요청을 `chrome.runtime.sendMessage`로 워커에 보낸다. 팝업을 다시 열 때 저장소에서 목록을 새로 읽는다. |
| 콘텐츠 스크립트 `content.js` | 나중에 **말풍선 옆에 저장 버튼**을 직접 표시할 때 추가하는 페이지용 JS다. 실제 본문 프레임 URL을 `content_scripts.matches`에 명시하고 `all_frames: true`로 해당 URL과 일치하는 하위 프레임에 실행한다. `all_frames` 자체는 다른 호스트의 접근 권한을 부여하지 않는다. |

JavaScript(JS)는 Chrome 확장 API를 호출하는 실행 코드다. TypeScript(TS)를 고르면 저장 요청과 응답에 타입을 붙일 수 있고, 빌드한 JS 파일을 확장에 포함한다. 브라우저가 읽는 것은 `manifest.json`과 거기에서 연결한 웹 파일이다. 그대로 올린 Spring Boot JAR를 워커로 실행하는 진입점은 없다. [Chrome 확장 시작하기](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world) · [서비스 워커 수명](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle) · [프레임별 콘텐츠 스크립트](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts#frames) · [확장 내부 메시지](https://developer.chrome.com/docs/extensions/develop/concepts/messaging)

## 3. 한 문장이 수첩에 저장되는 과정

아래는 설계에 필요한 파일과 권한의 예시다. 범위가 정해진 우클릭 메뉴와 확장 자체의 로컬 데이터베이스로 시작하므로 기본 `permissions`에는 `contextMenus` 하나가 들어간다. 우클릭 메뉴의 표시 범위는 워커에서 `documentUrlPatterns`로 따로 지정한다. [Chrome 메뉴 표시 범위](https://developer.chrome.com/docs/extensions/reference/api/contextMenus#property-CreateProperties-documentUrlPatterns) · [확장 데이터 저장소](https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies#storage)

```json
{
  "manifest_version": 3,
  "name": "복선 수첩",
  "version": "0.1.0",
  "permissions": ["contextMenus"],
  "background": { "service_worker": "worker.js" },
  "action": { "default_popup": "notebook.html" }
}
```

설치·업데이트 시 등록할 메뉴의 예시다. 이 확장이 만든 메뉴를 비우고 다시 등록해 항목이 중복되지 않게 한다. `contexts: ["selection"]` 덕분에 독자가 텍스트를 선택한 상태에서 사용할 수 있다. `documentUrlPatterns`는 메뉴를 어디에 표시할지 결정한다. 저장을 승인할지는 클릭 시점에 다시 판정한다.

```js
chrome.runtime.onInstalled.addListener(async () => {
  await chrome.contextMenus.removeAll()
  chrome.contextMenus.create({
    id: "save-quote",
    title: "복선 수첩에 대사 저장",
    contexts: ["selection"],
    documentUrlPatterns: [
      "https://zeta-ai.io/ko/rooms/*",
      "https://frame.pingpong.ai/v1/index.html*"
    ]
  })
})
```

1. 독자가 메뉴를 누르면 워커의 `chrome.contextMenus.onClicked`가 클릭 정보를 받는다. 해당 메뉴 ID인지, 선택 문장이 공백뿐인지, 작성 중인 입력칸(`editable`)에서 선택했는지 확인한다.
2. `new URL(info.pageUrl)`의 `origin`이 `https://zeta-ai.io`이고 경로가 `/ko/rooms/{roomId}`에 정확히 맞는지 검사한다. `URL.pathname`으로 판정하면 쿼리와 해시를 저장할 필요가 없다. 하위 프레임에서 발생한 클릭은 `frameUrl`의 출처와 경로가 위에서 확인한 채팅 프레임에 정확히 맞아야 한다. URL을 판독할 수 없으면 저장을 중단하고 팝업에 이유를 표시한다. 다른 언어 경로는 실측 후 추가한다.
3. 워커가 `crypto.randomUUID()`로 장면 ID를 만들고 선택한 문장, 방 ID, 저장 시각을 기록한다. 쓰기 완료 후에만 확장 아이콘이나 수첩에 ‘저장됨’을 표시한다. 선택한 문장은 사용자가 읽던 판본의 사본으로 유지된다.
4. 팝업은 저장 이력에서 가장 최근에 대사를 저장한 방을 먼저 보여준다. 독자는 저장된 방 목록에서 다른 방을 고를 수 있다. 방을 고르고 서로 다른 장면 두 개와 연결 이유를 입력하면, 워커가 두 장면의 존재와 방 일치를 확인한다. 연결 이유는 비워 둘 수 있다. 제타에서 메시지가 편집되거나 화면에서 사라져도 두 사본을 함께 읽을 수 있다.

이 방식은 팝업을 열 때 현재 탭 주소를 조회하지 않아도 된다. 나중에 ‘지금 열어 둔 제타 방을 자동 선택’하는 기능을 추가한다면 `activeTab` 권한을 선언하고 사용자가 아이콘을 누른 시점에 탭의 URL을 읽는 방법이 있다. [Chrome `activeTab`이 허용하는 동작](https://developer.chrome.com/docs/extensions/develop/concepts/activeTab#what-activeTab-allows)

## 4. 장면과 연결을 어떻게 보관할까

| 데이터 | 필드 예시 | 의미 |
| --- | --- | --- |
| 장면 `scenes` | `id`, `roomId`, `quote`, `createdAt` | 같은 문장이 반복되는 서로 다른 장면도 따로 저장한다. 목록은 `roomId`와 저장 시각으로 조회한다. |
| 연결 `links` | `clueId`, `payoffId`, `note` | `clueId`는 복선, `payoffId`는 나중에 회수된 장면이다. 두 ID를 복합 키로 사용해 같은 방향의 연결이 두 번 생기는 일을 막는다. |

설정 몇 개를 보관할 때는 `chrome.storage.local`의 키·값 구조가 간단하다. 이 수첩에는 한 장면과 그 장면을 참조하는 모든 연결을 함께 지워야 하는 동작이 있다. 그래서 확장 자체의 **IndexedDB**를 제안한다. 브라우저에 내장된 데이터베이스이며, 여러 변경을 한 묶음으로 확정하거나 취소하는 트랜잭션을 지원한다. 워커가 `scenes`와 `links`를 같은 쓰기 트랜잭션으로 열어 삭제한다. 연결을 만들 때도 같은 방식으로 두 장면을 검사해, 다른 창에서 장면을 지우는 순간 잘못된 연결이 생기지 않게 한다. [Chrome 저장소 API](https://developer.chrome.com/docs/extensions/reference/api/storage) · [워커에서 사용할 수 있는 저장소](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle#persist-data) · [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)

워커 전역 변수와 팝업 메모리는 각각 워커가 잠들거나 팝업이 닫힐 때 사라진다. DB를 확장 출처에서 열면 제타 사이트가 읽을 수 있는 페이지 저장소와 분리되고, 네트워크가 끊겨도 이미 저장한 수첩을 열 수 있다. 저장 단위는 **Chrome 프로필**이므로, 같은 프로필에서 제타 계정만 바꾸면 이전 수첩도 보일 수 있다. 확장을 삭제하면 로컬 수첩도 지워진다. 이 범위를 수첩 화면에 표시한다. [Chrome 확장 저장공간의 지속성·출처](https://developer.chrome.com/docs/extensions/develop/concepts/storage-and-cookies#storage)

### 1순위 기획인 프로필·장면 메모에 적용하면

프로필과 장면 메모를 조합하는 기능도 **확장 화면 → JS → 로컬 저장소** 구조로 시작할 수 있다. `profiles`에는 이름·말투·관계처럼 여러 장면에서 유지할 설정을, `sceneNotes`에는 독자가 붙인 장면 이름과 현재 상황을 둔다. 예를 들어 ‘말투는 존댓말’과 ‘자정에 항구 도착’을 각각 적어 두고, 이번 대화에 필요한 항목만 골라 합친 문장을 미리 본다. 프로필과 메모를 직접 입력하는 첫 버전에는 제타 페이지를 읽는 콘텐츠 스크립트나 대사 우클릭 권한이 필요 없다.

복사는 독자가 확장 화면에서 **복사**를 누를 때 `navigator.clipboard.writeText()`로 처리한다. 복사가 거부되면 미리보기 본문을 선택해 직접 복사할 수 있게 한다. 제타에 옮길 때는 독자가 원하는 입력칸에 붙여넣고 내용을 확인한다. 이 경계 덕분에 제타가 프레임 주소나 입력창 구조를 바꿔도 프로필과 메모 조합을 계속 사용할 수 있다. [확장 화면의 클립보드 접근](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/Interact_with_the_clipboard)

## 5. Java를 쓴다면 어느 쪽에 둘까

| 필요한 일 | 선택과 비용 |
| --- | --- |
| 다른 컴퓨터에서도 같은 수첩 열기 | **Spring Boot 서버**가 적합하다. 확장 워커가 사용자가 동기화하기로 한 수첩만 자체 HTTPS API로 보내고, 서버가 인증·소유권·저장을 담당한다. 예를 들어 `PUT /v1/scenes/{id}`는 동일 장면을 재전송해도 한 건으로 유지한다. 연결은 두 장면이 서버에 저장된 뒤 전송한다. 오프라인에서는 로컬에 먼저 보관하고 재접속 후 재시도한다. 서버 배포와 계정 관리, 삭제·충돌 처리 책임이 추가된다. [Spring REST 가이드](https://spring.io/guides/gs/rest-service/) · [Chrome 외부 호스트 접근](https://developer.chrome.com/docs/extensions/develop/concepts/network-requests) |
| 이미 설치된 PC용 Java 앱의 보관함에 저장 | **Native Messaging**은 워커와 운영체제의 별도 프로그램이 표준 입출력으로 JSON 메시지를 주고받는 방식이다. JVM 앱을 실행하는 호스트를 PC에 등록하고, 허용할 확장 ID와 `nativeMessaging` 권한을 설정한다. Java 라이브러리와 데스크톱 앱을 재사용할 수 있으나 운영체제마다 설치·업데이트 과정이 늘어난다. [Chrome Native Messaging](https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging) |
| 기존 Java 계산 로직을 브라우저에서 오프라인 실행 | **WebAssembly(Wasm)**는 브라우저가 실행하는 바이너리 형식이다. 예를 들어 TeaVM으로 자바 의존성이 적은 텍스트 분석 코드를 컴파일할 수 있다. Chrome 연동용 JS와 Wasm 로더가 필요하고, 확장 패키지에 모듈을 넣고 콘텐츠 보안 정책에 `wasm-unsafe-eval`을 허용해야 한다. 짧은 인용문을 저장하고 연결하는 단계에서는 빌드와 디버깅 비용이 크다. [TeaVM Wasm 로더](https://teavm.org/docs/wasm-gc-backend/loader.html) · [Chrome 확장 보안 정책](https://developer.chrome.com/docs/extensions/reference/manifest/content-security-policy) · [실행 코드 패키징](https://developer.chrome.com/docs/extensions/develop/migrate/remote-hosted-code) |

Spring 연동을 도입할 때의 경계는 **Chrome이 대사를 선택하고, 자체 서버가 인증된 사용자의 수첩을 저장하는 것**이다. 동기화를 켤 때만 API 호스트의 선택적 권한(`optional_host_permissions`)을 요청한다. 서버에서는 클라이언트가 보낸 소유자 ID를 신뢰하지 않고 로그인 주체를 기준으로 각 장면과 연결의 소유권을 검사한다. Spring 컨트롤러는 이 API를 구현하며 브라우저 화면의 대사를 직접 선택할 수 없다. [Chrome 선택적 권한](https://developer.chrome.com/docs/extensions/reference/api/permissions#implement_optional_permissions) · [Spring REST 가이드](https://spring.io/guides/gs/rest-service/)

## 6. 첫 구현에서 통과해야 할 확인 항목

| 확인 방법 | 통과 기준 |
| --- | --- |
| 로그인한 제타 방을 열고 개발자 도구의 **Application → Frames**에서 상위 문서와 본문 프레임 확인 | 실제 출처·경로가 허용 목록과 일치한다. 테스트용 대사를 드래그·우클릭해 한국어와 줄바꿈이 수첩에서 의도대로 보이는지 확인한다. 사이트가 텍스트 선택이나 기본 메뉴를 막으면 수첩의 수동 입력이 가능한지 검토한다. [Chrome 프레임 검사](https://developer.chrome.com/docs/devtools/application/frames) |
| 방 A와 B를 번갈아 열고 장면을 저장한 뒤, 입력칸과 방 외부의 선택도 시도 | 두 장면이 각각 클릭한 방에 들어간다. 판독 실패나 다른 출처의 프레임에서는 새 장면이 생기지 않는다. |
| 한국어 대사 두 개를 저장하고 같은 연결을 두 번 만든 뒤, 한 장면 삭제 | 연결은 한 건이고, 삭제 후 끊어진 연결이 남지 않는다. 저장공간 부족처럼 쓰기가 실패한 경우에는 성공 표시가 나오지 않는다. |
| 워커 개발자 도구를 닫고 워커가 유휴 종료된 뒤 재호출하고 브라우저도 재시작 | 새 클릭이 워커를 깨우고 기존 장면과 연결이 그대로 조회된다. 인터넷을 끊은 상태에서도 수첩이 읽힌다. [워커 종료 조건](https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle#idle-shutdown) |

**면접에서의 30초 설명 예시**

> 제타에는 책갈피가 있습니다. 제가 설계한 복선 수첩은 독자가 초반의 경고와 후반의 사건을 짝짓고, 왜 연결되는지 기록하는 도구입니다. 상위 방 주소와 대사가 표시되는 프레임이 다를 수 있어, 첫 버전은 Chrome의 선택 메뉴가 제공하는 문장과 방 주소만 사용합니다. 장면과 연결은 로컬 트랜잭션으로 보관하고, 여러 기기에서 같은 수첩을 써야 할 때 Spring Boot에 동기화 책임을 맡기는 구조입니다.
