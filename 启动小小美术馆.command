#!/bin/zsh -l
# 使用固定的本机地址，重启后仍能读取相同浏览器的存档。
cd -q -- "${0:A:h}/src/server" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0]) < 20 ? 1 : 0)' 2>/dev/null; then
  print "本机服务需要 Node.js 20 或以上版本。已改用离线版。"
  exec /usr/bin/open "$PWD/../../dist/小小美术馆-Demo.html"
fi
exec node chat-server.mjs --port=18758 --open

