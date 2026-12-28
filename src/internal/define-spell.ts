export const defineSpell =
  <TArgs extends unknown[], TInstance>(Spell: new (...args: TArgs) => TInstance) =>
  (...args: TArgs): TInstance =>
    new Spell(...args)
