// The shared, network-free interaction model for Studio and the Node runner.
export const actors = [
  { name: 'Mina', id: '10001', role: 'Member' },
  { name: 'Leo', id: '10002', role: 'Member' },
  { name: 'Sam', id: '10003', role: 'Moderator' }
];
export const scenarios = ['support', 'moderation', 'welcome'];
const allowed = {
  support: ['ticket', 'open', 'submit', 'close'],
  moderation: ['purge', 'confirm', 'cancel'],
  welcome: ['join', 'verify', 'leave']
};
const commands = ['ticket', 'purge'];
const forms = ['submit'];
export const limit = 100;
export function validateAction(scenario, action) {
  if (
    !scenarios.includes(scenario) ||
    !action ||
    !allowed[scenario].includes(action.kind) ||
    !Number.isInteger(action.actor) ||
    !actors[action.actor] ||
    typeof action.value !== 'string' ||
    action.value.length > 120
  )
    throw Error('Invalid interaction');
  if (action.kind === 'submit' && !action.value.trim()) throw Error('A subject is required');
  if (action.kind === 'purge' && !/^(?:[1-9]|[1-9][0-9]|100)$/.test(action.value))
    throw Error('Use /purge 1–100');
}
export function validateReel(data) {
  if (
    data?.version !== 1 ||
    !scenarios.includes(data.scenario) ||
    !Array.isArray(data.steps) ||
    data.steps.length > limit ||
    !data.steps.length
  )
    throw Error('Invalid reel format (v1)');
  for (const step of data.steps) {
    validateAction(data.scenario, step?.action);
    if (!step.expect || typeof step.expect.content !== 'string') throw Error('Missing expectation');
  }
  return data;
}

export function createSession(scenario, handler = createDemoHandler()) {
  if (!scenarios.includes(scenario) || typeof handler !== 'function')
    throw Error('Invalid session');
  const steps = [];
  let busy = false;
  return {
    async send(kind, actor = 0, value = '') {
      if (busy) throw Error('Await the previous interaction first');
      if (steps.length >= limit) throw Error('Reel full. Export and reset to continue.');
      const action = { kind, actor, value };
      validateAction(scenario, action);
      const user = actors[actor];
      const command = commands.includes(kind);
      const modal = forms.includes(kind);
      const memberEvent = ['join', 'leave'].includes(kind);
      let output;
      const respond = (data, type) => {
        if (output) throw Error('Already acknowledged');
        const payload = typeof data === 'string' ? { content: data } : data;
        if (typeof payload?.content !== 'string') throw Error('Expected text content');
        output = {
          type,
          content: payload.content,
          ephemeral: Boolean(payload.ephemeral),
          buttons: [...(payload.buttons ?? [])]
        };
      };
      const interaction = {
        id: String(steps.length + 1),
        guildId: '20001',
        channelId: '3000' + scenarios.indexOf(scenario),
        user: { id: user.id, username: user.name },
        role: user.role,
        event: memberEvent
          ? kind === 'join'
            ? 'guildMemberAdd'
            : 'guildMemberRemove'
          : 'interactionCreate',
        commandName: command ? kind : undefined,
        customId: command || memberEvent ? undefined : kind,
        isChatInputCommand: () => command,
        isButton: () => !command && !modal && !memberEvent,
        isModalSubmit: () => modal,
        memberPermissions: {
          has: (flag) => user.role === 'Moderator' && flag === 'ManageMessages'
        },
        options: {
          getInteger: (key) => (kind === 'purge' && key === 'amount' ? Number(value) : null)
        },
        fields: { getTextInputValue: (key) => (modal && key === 'subject' ? value : '') },
        reply: (data) => respond(data, 'reply'),
        showModal: (data) => respond(data, 'modal')
      };
      busy = true;
      try {
        await handler(interaction);
        if (!output) throw Error('No response to ' + kind);
        const step = { action, expect: output };
        steps.push(step);
        return structuredClone(step);
      } finally {
        busy = false;
      }
    },
    snapshot() {
      return structuredClone({ version: 1, scenario, steps });
    }
  };
}

export function createDemoHandler() {
  let owner = null;
  const formsOpen = new Set(),
    purge = new Map(),
    members = new Map();
  return async (i) => {
    const id = i.user.id;
    const say = (content, buttons = []) => i.reply({ content, buttons });
    const deny = (content) => i.reply({ content, ephemeral: true });
    if (i.event === 'guildMemberAdd') {
      if (members.has(id)) return deny('Already in the server.');
      members.set(id, false);
      return say('Welcome, ' + i.user.username + '! Verify to unlock the member channels.', [
        'verify'
      ]);
    }
    if (i.event === 'guildMemberRemove')
      return members.delete(id)
        ? say(i.user.username + ' left the server.')
        : deny('This user is not in the server.');
    if (i.commandName === 'ticket')
      return say('Need a hand? Open a private ticket and tell the team what happened.', ['open']);
    if (i.commandName === 'purge') {
      if (!i.memberPermissions.has('ManageMessages'))
        return deny('Missing permission: ManageMessages.');
      const n = i.options.getInteger('amount');
      purge.set(id, n);
      return say('Clear ' + n + ' simulated messages?', ['confirm', 'cancel']);
    }
    switch (i.customId) {
      case 'open':
        if (owner) return deny('A ticket is already open in this channel.');
        formsOpen.add(id);
        return i.showModal({ content: 'What do you need help with?' });
      case 'submit':
        if (!formsOpen.delete(id)) return deny('Open the ticket form first.');
        if (owner) return deny('This channel already has a ticket.');
        owner = id;
        return say('Ticket opened • ' + i.fields.getTextInputValue('subject'), ['close']);
      case 'close':
        if (!owner) return deny('There is no active ticket.');
        if (id !== owner && !i.memberPermissions.has('ManageMessages'))
          return deny('Only the ticket owner or a moderator can close this ticket.');
        owner = null;
        return say('Ticket closed by ' + i.user.username + '.');
      case 'verify':
        if (!members.has(id)) return deny('Join the server first.');
        if (members.get(id)) return deny('Already verified.');
        members.set(id, true);
        return say(i.user.username + ' is verified. Member channels unlocked.');
      case 'cancel':
      case 'confirm': {
        if (!purge.has(id)) return deny('No pending action for this user.');
        const count = purge.get(id);
        purge.delete(id);
        return say(
          i.customId === 'cancel'
            ? 'Purge cancelled.'
            : 'Simulated clearing ' + count + ' messages.'
        );
      }
      default:
        throw Error('Unknown interaction');
    }
  };
}
export async function replay(data, handler) {
  const { scenario, steps } = validateReel(data);
  const session = createSession(scenario, handler);
  const results = [];
  for (const { action, expect } of steps) {
    const actual = (await session.send(action.kind, action.actor, action.value)).expect;
    const pass =
      ['type', 'content', 'ephemeral'].every((key) => actual[key] === expect[key]) &&
      JSON.stringify(actual.buttons) === JSON.stringify(expect.buttons);
    results.push({ action, pass, actual, expected: expect });
  }
  return results;
}
