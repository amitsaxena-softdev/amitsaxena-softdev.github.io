/**
 * The game's Web Worker: it runs the engine, so the page keeps responding while the computer
 * searches. The board starts it on the visitor's first move (ui.ts).
 */
import * as engine from '../../../engine/uttt.js';
import { createHandler, type Reply, type Request } from './protocol';

const scope = self as unknown as {
  postMessage(reply: Reply): void;
  addEventListener(type: 'message', listener: (event: MessageEvent<Request>) => void): void;
};

const handle = createHandler(engine, (reply) => {
  scope.postMessage(reply);
});

scope.addEventListener('message', (event) => {
  handle(event.data);
});
