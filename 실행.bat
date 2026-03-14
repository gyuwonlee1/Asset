@echo off
chcp 65001 >nul
echo ========================================
echo   UI 디자인 요청 - 로컬 실행
echo ========================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [오류] Node.js가 설치되어 있지 않습니다.
    echo.
    echo 1. https://nodejs.org 에서 LTS 버전을 다운로드해 설치하세요.
    echo 2. 설치 후 명령 프롬프트를 다시 열고 이 파일을 다시 실행하세요.
    echo.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo 패키지 설치 중... (최초 1회, 시간이 걸릴 수 있습니다)
    call npm install
    if %ERRORLEVEL% neq 0 (
        echo 설치 실패.
        pause
        exit /b 1
    )
    echo.
)

echo 개발 서버 시작 중...
echo 브라우저에서 http://localhost:5173 을 열어주세요.
echo 종료하려면 이 창에서 Ctrl+C 를 누르세요.
echo.
call npm run dev
pause
