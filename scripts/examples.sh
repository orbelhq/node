#!/bin/sh
# Checks each folder of examples/ as a project of its own: this one, with the files of the example over it.
# For the repository orbelhq/node only: a project made from it deletes examples/ and this script.
set -eu

root=$(pwd)
[ -d node_modules ] || { echo 'Run npm install first.' && exit 1; }

for example in examples/*/; do
	project=$(mktemp -d)
	printf '\n%s\n' "$example"
	git ls-files --cached --others --exclude-standard | grep -v '^examples/' | tar -cf - -T - | tar -xf - -C "$project"
	cp -R "$example." "$project"
	ln -s "$root/node_modules" "$project/node_modules"
	(cd "$project" && git init --quiet && node --run check)
	rm -rf "$project"
done
