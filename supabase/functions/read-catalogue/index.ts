import {snapshot} from './snapshot.generated.ts';
import {serveCatalogue} from './serve.mjs';

Deno.serve((request: Request) => serveCatalogue(request, snapshot));
