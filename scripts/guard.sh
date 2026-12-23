#!/bin/sh
# Fails when the code quiets a check instead of fixing it. No justification makes a quieted check acceptable.
# tests/ pins the settings of every tool; this script guards what no linter sees, and the scripts that run the tests.
set -u

status=0
files=$(git ls-files --cached --others --exclude-standard)
code=$(printf '%s\n' "$files" | grep -E '\.(ts|tsx|mts|cts|js|mjs|cjs|json|jsonc|yml|yaml|toml)$')
tests=$(printf '%s\n' "$files" | grep -E '\.test\.ts$')

refuse() {
	printf '%s\n%s\n\n' "$1" "$2"
	status=1
}

directives=$(printf '%s\n' "$code" | xargs grep -nE \
	'eslint-(disable|enable)|/\* *eslint |oxlint-disable|biome-ignore|prettier-ignore|@ts-(ignore|expect-error|nocheck)|(c8|v8|istanbul|node:coverage) ignore' \
	2>/dev/null)
[ -z "$directives" ] || refuse 'A directive quiets a check: fix the cause instead.' "$directives"

skips=$(printf '%s\n' "$tests" | xargs grep -nE '\.(only|skip|todo|expectFailure)\(' 2>/dev/null)
[ -z "$skips" ] || refuse 'Every test runs and passes: no only, skip, todo or expectFailure.' "$skips"

configs=$(printf '%s\n' "$files" |
	grep -E '(^|/)(eslint\.config\.[a-z]+|\.eslint(rc.*|ignore)|\.oxlintrc.*|oxlint\.json|biome\.jsonc?|tsconfig.*\.json|\.prettier(rc.*|ignore)|prettier\.config\.[a-z]+)$' |
	grep -vxE 'eslint\.config\.ts|tsconfig\.json|\.prettierrc\.json')
[ -z "$configs" ] || refuse 'One configuration of each tool, at the root, and no ignore file: remove these.' "$configs"

vague=$(printf '%s\n' "$files" | grep -v '^\.ai/skills/orbel-data/' | grep -iE '(^|[/._-])(data|items?|temp|tmp|helpers?|managers?|utils?|foo|bar|baz)([/._-]|$)')
[ -z "$vague" ] || refuse 'A file or folder has a vague name: say its role.' "$vague"

layers='domain|application|infrastructure|http'
layout=$(printf '%s\n' "$files" | grep -E '^src/.+/' |
	grep -vE "^src/[a-z][a-z0-9-]*/(($layers)/)?[a-z][a-z0-9-]*\.ts$")
[ -z "$layout" ] || refuse "A domain is a folder of src/, with a file per role, or with the layers $layers." "$layout"

# A domain in layers holds its module beside them, and no file of a flat one.
for domain in $(printf '%s\n' "$files" | grep -oE "^src/[^/]+/($layers)/" | cut -d / -f 2 | sort -u); do
	mixed=$(printf '%s\n' "$files" | grep -E "^src/$domain/[^/]+$" | grep -vxF "src/$domain/module.ts")
	[ -z "$mixed" ] || refuse 'A domain is flat or in layers, not both: put these files in a layer.' "$mixed"
done

misplaced=$(printf '%s\n' "$tests" | grep -vE '^(examples/[a-z]+/)?tests/')
[ -z "$misplaced" ] || refuse 'Every test is in tests/: feature/ calls the API, a file per domain.' "$misplaced"

# Coverage only sees the files that a test loads: bootstrap/routes.ts loads the domains and the seeds,
# and tests/main.test.ts starts src/main.ts as a process.
for source in $(printf '%s\n' "$files" | grep -E '^(src|bootstrap|database/seeds)/.*\.ts$' | grep -vx 'src/main.ts'); do
	name=$(basename "$source")
	folder=$(dirname "$source")
	printf '%s\n' "$code" | xargs grep -qE "from '\.[^']*/$(basename "$folder")/$name'" 2>/dev/null ||
		grep -qF "from './$name'" "$folder"/*.ts ||
		refuse 'Nothing imports this file: list it in bootstrap/routes.ts, import it in its domain, or remove it.' "$source"
done

# The settings tests run only if these scripts stay as they are.
while IFS= read -r script; do
	grep -qF -- "$script" package.json || refuse 'A script of package.json was changed: it must stay as it is.' "$script"
done <<'SCRIPTS'
"check": "node --run format && node --run types && node --run lint && node --run guard && node --run test && node --run audit"
"format": "prettier --check ."
"types": "tsc"
"lint": "eslint --flag unstable_native_nodejs_ts_config --max-warnings 0 ."
"guard": "sh scripts/guard.sh"
"test": "node --env-file=.env.test --test --test-timeout=60000 --experimental-test-coverage --test-coverage-include=\"{src,bootstrap,database}/**/*.ts\" --test-coverage-lines=100 --test-coverage-functions=100 \"tests/**/*.test.ts\""
"audit": "npm audit"
SCRIPTS

exit "$status"
