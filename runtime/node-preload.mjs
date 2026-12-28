import adapter from './node-adapter.cjs';

for (const url of adapter.imports) {
  const { REST } = await import(url);
  adapter.configure(REST);
}
