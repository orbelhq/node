// The limits of AGENTS.md, and what each file of a domain may use. `bun run lint` fails on any issue.
import { project } from '@orbel/framework/eslint';

// `scripts/examples.sh` checks each example as a project, with these rules.
export default [{ ignores: ['examples/'] }, ...project(import.meta.dirname)];
