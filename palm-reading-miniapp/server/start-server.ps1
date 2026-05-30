$ErrorActionPreference = "Stop"

$bundledNode = "C:\Users\20622\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
$node = Get-Command node -ErrorAction SilentlyContinue

if (Test-Path $bundledNode) {
  & $bundledNode index.js
} elseif ($node) {
  & $node.Source index.js
} else {
  Write-Error "Node.js 未找到。请先安装 Node.js，或使用 Codex bundled Node 运行。"
}

