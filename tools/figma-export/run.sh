#!/bin/sh
# Regenerate assets. Usage (from web/):  tools/figma-export/run.sh [chrome|<page script name>|all]
# Requires: python3 -m venv .venv && .venv/bin/pip install -r tools/figma-export/requirements.txt
set -e
cd "$(dirname "$0")"
PY=${PYTHON:-python3}
export FIGMA_SRC=${FIGMA_SRC:-$(cd ../../.. && pwd)/design/raw}
case "$1" in
  chrome) (cd ../.. && $PY tools/figma-export/extract_chrome.py) ;;
  all) for f in pages/*.py; do PYTHONPATH=. $PY "$f"; done ;;
  *) PYTHONPATH=. $PY "pages/$1.py" ;;
esac
