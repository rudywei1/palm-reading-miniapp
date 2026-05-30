@echo off
setlocal

set "BUNDLED_NODE=C:\Users\20622\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"

if exist "%BUNDLED_NODE%" (
  "%BUNDLED_NODE%" index.js
  goto :eof
)

where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  node index.js
  goto :eof
)

echo Node.js was not found.
echo Please install Node.js or run this project from Codex with bundled Node.js.
pause

