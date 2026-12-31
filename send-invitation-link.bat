@echo off
chcp 65001 >nul
title EzBookNow Enterprise - Operator Invitation Link

echo ========================================================================
echo    EzBookNow Enterprise - Administrator / Operator Invitation Link
echo ========================================================================
echo.
echo  Target Screen : S-02-A Password and 2FA Setup Wizard
echo  Target Role   : operator (Support Operator)
echo  Target Email  : operator@ezbooknow.com
echo  Token Code    : PR-OPR-INVITE-2026
echo.
echo ------------------------------------------------------------------------
echo  Checking local mockup server on http://localhost:8080...
echo ------------------------------------------------------------------------

powershell -NoProfile -Command "try { $r = [System.Net.WebRequest]::Create('http://localhost:8080'); $r.Timeout = 1200; $res = $r.GetResponse(); $res.Close(); exit 0 } catch { exit 1 }" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo  Mockup server is not currently running on port 8080.
    echo  Starting local mockup server in background...
    if exist "%~dp0..\serve.js" (
        start /B node "%~dp0..\serve.js"
    ) else if exist "%~dp0docs\06_mockup\serve.js" (
        start /B node "%~dp0docs\06_mockup\serve.js"
    )
    timeout /t 2 /nobreak >nul
) else (
    echo  Mockup server is currently running.
)

echo.
echo  Launching browser with Operator Invitation Link:
echo  http://localhost:8080/admin/#/reset-password?token=PR-OPR-INVITE-2026^&email=operator@ezbooknow.com^&role=operator
echo.

powershell -NoProfile -Command "Start-Process 'http://localhost:8080/admin/#/reset-password?token=PR-OPR-INVITE-2026&email=operator@ezbooknow.com&role=operator'"

echo  Invitation link successfully opened in your default browser!
echo.
echo  Direct URL:
echo  http://localhost:8080/admin/#/reset-password?token=PR-OPR-INVITE-2026^&email=operator@ezbooknow.com^&role=operator
echo.
echo ========================================================================
echo  Press any key to exit this window...
pause >nul
