#!/usr/bin/env bash
# remove-welcome-page.sh
# Removes only page 3 ("Velkommen") from the "Om appen" modal. Pages 4–10 move down to 3–9,
# the modal gets 9 pages, and the screenshots are renamed to match.
# Run from the Endometriosis-Diary folder:  bash remove-welcome-page.sh
set -euo pipefail

MODAL=src/components/landing/AboutAppModal.js

if [ ! -f package.json ] || [ ! -f "$MODAL" ]; then
  echo "Can't find $MODAL. Run this from the Endometriosis-Diary folder." >&2
  echo "(If you ran remove-about-modal.sh earlier, restore first: git checkout -- . && git clean -fd src public)" >&2
  exit 1
fi
if ! grep -q "ABOUT_PAGE_COUNT = 10;" "$MODAL"; then
  echo "The modal doesn't have 10 pages anymore — looks like this has already been run." >&2
  exit 1
fi

# 1. Modal: 10 -> 9 pages
sed -i.bak 's/ABOUT_PAGE_COUNT = 10;/ABOUT_PAGE_COUNT = 9;/' "$MODAL" && rm -f "$MODAL.bak"
echo "Updated $MODAL (9 pages)"

# 2. Screenshots: delete 03.webp and move 04–10 down one step, in every language folder
for d in public/images/about-app/*/; do
  [ -d "$d" ] || continue
  rm -f "${d}03.webp"
  for n in 4 5 6 7 8 9 10; do
    from=$(printf "%s%02d.webp" "$d" "$n")
    to=$(printf "%s%02d.webp" "$d" $((n - 1)))
    [ -f "$from" ] && mv "$from" "$to"
  done
done
echo "Renamed screenshots in public/images/about-app/*"

# 3. Texts: delete ABOUT_PAGE_3_* and renumber ABOUT_PAGE_4..10 to 3..9 in every locale file
node <<'EOF'
const fs = require("fs");
const path = require("path");
const dir = "src/locales";
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
  const p = path.join(dir, file);
  let s = fs.readFileSync(p, "utf8");
  s = s.replace(/^\s*"ABOUT_PAGE_3_(TITLE|TEXT)"\s*:.*\r?\n/gm, "");
  s = s.replace(/"ABOUT_PAGE_(\d+)_(TITLE|TEXT)"/g, (m, n, kind) =>
    Number(n) >= 4 ? `"ABOUT_PAGE_${Number(n) - 1}_${kind}"` : m
  );
  s = s.replace(/,(\s*\})\s*$/, "$1\n"); // in case a removed key was the last one
  JSON.parse(s); // stop if the result is not valid JSON
  fs.writeFileSync(p, s);
  console.log("Updated " + p);
}
EOF

echo "Done. The modal now has 9 pages, without \"Velkommen\"."
