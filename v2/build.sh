#!/bin/bash
set -e
cd "$(dirname "$0")"
{ cat src/head.html src/body.html; echo '<script>'; cat src/a1.js src/a2.js src/a3.js src/a4.js; echo '</script>'; echo '</body>'; echo '</html>'; } > index.html
node -e "
const fs=require('fs');const h=fs.readFileSync('index.html','utf8');const m=h.match(/<script>([\s\S]*)<\/script>/);try{new Function(m[1]);console.log('syntax ok',h.length,'bytes')}catch(e){console.log('SYNTAX ERR',e.message);process.exit(1)}"
