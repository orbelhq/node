// The limits of AGENTS.md, and what each file of a domain may use. `bun run lint` fails on any issue.
import { project } from '@orbel/framework/eslint';

export default project(import.meta.dirname);
