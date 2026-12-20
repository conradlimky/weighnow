#!/bin/sh
# Lights every shop and the mall outside them. Takes over an hour: sh art/bake-all.sh [names]
cd "$(dirname "$0")/.."; B=/Applications/Blender.app/Contents/MacOS/Blender
for n in ${@:-mall yochi yangguofu gongyuan zhangliang sogurt yogeek ahcai ocd piaoxiang hideout}; do
  if [ $n = hideout ]; then "$B" -b --factory-startup -P art/hideout.py > art/build/$n-bake.log 2>&1; else "$B" -b --factory-startup -P art/shops.py -- $n > art/build/$n-bake.log 2>&1; fi
  echo "$n $(date +%H:%M) $(grep -cE 'Error|Traceback' art/build/$n-bake.log) errors"
done
