#!/usr/bin/env node
const F={"rest": ["            ▄           ", "     █▄    ▄██          ", "    ████▄  ████         ", "    █████ █████         ", "     ████████████▄▄     ", "   ▄████████████████▄   ", "  ███████████▀▀▀▀▀▀▀▀█  ", " ████████████▄▄▄▄▄▄▄▄██ ", " ██████████████████████ ", " ▀████████████████████▀ ", "   ▀████████████████▀   ", "                        "], "left": ["           ▄            ", "    █▄    ███           ", "    ███▄  ████          ", "    ████▄ █████         ", "    ▀███████████▄▄▄     ", "   ▄████████████████▄   ", "  ███████████▀▀▀▀▀▀▀▀█  ", " ████████████▄▄▄▄▄▄▄▄██ ", " ██████████████████████ ", " ▀████████████████████▀ ", "   ▀████████████████▀   ", "                        "], "right": ["                        ", "      ██    ▄██         ", "     ████  ▄████        ", "     ████▄ ████▀        ", "     ████████████▄▄     ", "   ▄████████████████▄   ", "  ███████████▀▀▀▀▀▀▀▀█  ", " ████████████▄▄▄▄▄▄▄▄██ ", " ██████████████████████ ", " ▀████████████████████▀ ", "   ▀████████████████▀   ", "                        "]};
const W=['left','right','left','right','left','rest'];
const S=['rest','rest',...W,'rest','rest',...W,'rest','rest','rest','rest'];
const H=F.rest.length,reduce=!process.stdout.isTTY||process.env.NO_MOTION;
if(reduce){console.log(F.rest.join('\n'));process.exit(0)}
const loops=3;let i=0;process.stdout.write('\x1b[?25l'+'\n'.repeat(H));
const done=()=>{process.stdout.write('\x1b[?25h');process.exit(0)};process.on('SIGINT',done);
const t=setInterval(()=>{process.stdout.write(`\x1b[${H}A`+F[S[i%S.length]].map(l=>'\x1b[2K'+l+'\n').join(''));if(++i>=S.length*loops){clearInterval(t);done()}},110);
