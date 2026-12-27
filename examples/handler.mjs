// Replace your /ticket branch here to see its behavior against an existing reel.
import { createDemoHandler } from '../src/engine.js';
const fallback = createDemoHandler();
export default async function handle(i) {
  if (i.isChatInputCommand() && i.commandName === 'ticket') {
    return i.reply({
      content: 'Need a hand? Open a private ticket and tell the team what happened.',
      buttons: ['open']
    });
  }
  return fallback(i);
}
