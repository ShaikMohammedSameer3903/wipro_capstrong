@echo off
setlocal enabledelayedexpansion

where mvn >nul 2>&1
if %errorlevel% equ 0 (
    mvn %*
    exit /b %errorlevel%
)

set "M2_DISTS=%USERPROFILE%\.m2\wrapper\dists"
if exist "%M2_DISTS%" (
    for /f "delims=" %%f in ('dir /b /s "%M2_DISTS%\mvn.cmd" 2^>nul') do (
        set "FOUND_MVN=%%f"
    )
)

if defined FOUND_MVN (
    call "!FOUND_MVN!" %*
    exit /b %errorlevel%
)

echo Error: Maven (mvn) was not found in PATH or "%M2_DISTS%".
echo Please install Apache Maven 3.9+ or add mvn to your PATH.
exit /b 1
