# UI 디자인 요청

Figma에서 변환된 UI 디자인 프로젝트입니다.  
원본: [Figma - UI 디자인 요청](https://www.figma.com/design/2yaYV5GmPA28UVPTb5EoSu/UI-%EB%94%94%EC%9E%90%EC%9D%B8-%EC%9A%94%EC%B2%AD)

---

## 로컬에서 실행하는 방법

### 1. Node.js 설치 (아직 없다면)

- https://nodejs.org 에서 **LTS** 버전 다운로드 후 설치
- 설치 후 **새 명령 프롬프트 또는 터미널**을 열어야 합니다

### 2. 간단 실행 (Windows)

- **`실행.bat`** 파일을 더블클릭  
  → 자동으로 패키지 설치 후 개발 서버 실행  
  → 브라우저에서 **http://localhost:5173** 접속

### 3. 터미널에서 실행

프로젝트 폴더에서:

```bash
# 의존성 설치 (최초 1회)
npm install

# 개발 서버 실행
npm run dev
```

이후 브라우저에서 **http://localhost:5173** 으로 접속하세요.

---

## Supabase 연동

이 프로젝트는 **Supabase**를 백엔드로 사용합니다.

- **데이터베이스**: 사용자(users), 자산(assets), 티켓(tickets), 티켓 활동(ticket_activities) 테이블이 Supabase에 생성되어 있습니다.
- **환경 변수**: `.env` 파일에 `VITE_SUPABASE_URL`과 `VITE_SUPABASE_ANON_KEY`가 설정되어 있어야 합니다. 최초 설정은 `.env.example`을 참고하세요.
- **예시 데이터**: 사용자 6명, 자산 6건, 티켓 5건, 티켓 활동 4건이 시드로 들어가 있어 바로 테스트할 수 있습니다.

## 스크립트

| 명령어 | 설명 |
|--------|------|
| `npm run dev` | 개발 서버 실행 (핫 리로드) |
| `npm run build` | 프로덕션 빌드 생성 |
