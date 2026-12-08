// A small recursive-descent parser for typed answers; nothing is ever executed as code
type Token = { type: 'num'; value: number } | { type: 'name'; value: string } | { type: 'op'; value: string };

const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const functions: Record<string, (x: number) => number> = {
  sqrt: Math.sqrt, ln: Math.log, log: Math.log, exp: Math.exp, abs: Math.abs,
};
const constants: Record<string, number> = { e: Math.E, pi: Math.PI };
const maxLength = 200;

function normalize(input: string): string {
  return input
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, run => `^${[...run].map(c => superscripts.indexOf(c)).join('')}`)
    .replace(/[−–—]/g, '-')
    .replace(/[×·⋅∗]/g, '*')
    .replace(/÷/g, '/')
    .replace(/\*\*/g, '^')
    .replace(/√/g, 'sqrt')
    .replace(/½/g, '(1/2)')
    .replace(/¼/g, '(1/4)')
    .replace(/⅛/g, '(1/8)')
    .replace(/epsilon|[εϵ]/gi, 'eps')
    .replace(/ω|omega/gi, 'w')
    .replace(/π/g, 'pi')
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
    .replace(/[[{]/g, '(')
    .replace(/[\]}]/g, ')');
}

function tokenize(text: string, names: string[]): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < text.length) {
    const rest = text.slice(i);
    const space = /^\s+/.exec(rest);
    if (space) { i += space[0].length; continue; }
    const number = /^(\d+(\.\d*)?|\.\d+)(e[+-]?\d+)?/i.exec(rest);
    if (number) {
      tokens.push({ type: 'num', value: Number(number[0]) });
      i += number[0].length;
      continue;
    }
    const name = names.find(n => rest.toLowerCase().startsWith(n.toLowerCase()));
    if (name) { tokens.push({ type: 'name', value: name }); i += name.length; continue; }
    if ('+-*/^()%'.includes(text[i])) { tokens.push({ type: 'op', value: text[i] }); i++; continue; }
    throw new Error('unrecognized symbol');
  }
  return tokens;
}

export function evaluate(input: string, variables: Record<string, number> = {}): number | null {
  if (!input.trim() || input.length > maxLength) return null;
  const names = [...Object.keys(variables), ...Object.keys(functions), ...Object.keys(constants)]
    .sort((a, b) => b.length - a.length);
  try {
    const tokens = tokenize(normalize(input), names);
    let position = 0;
    const peekOp = (value: string) => tokens[position]?.type === 'op' && tokens[position].value === value;
    const takeOp = (value: string) => peekOp(value) && ++position > 0;

    const sum = (): number => {
      let total = product();
      for (;;) {
        if (takeOp('+')) total += product();
        else if (takeOp('-')) total -= product();
        else return total;
      }
    };
    const product = (): number => {
      let total = unary();
      for (;;) {
        if (takeOp('*')) total *= unary();
        else if (takeOp('/')) total /= unary();
        else if (startsImplicitFactor()) total *= power();
        else return total;
      }
    };
    // Allows 2k or 3(4+1), but rejects two bare numbers side by side
    const startsImplicitFactor = () => {
      const token = tokens[position];
      if (!token) return false;
      if (token.type === 'num') throw new Error('missing operator');
      return token.type === 'name' || token.value === '(';
    };
    const unary = (): number => (takeOp('-') ? -unary() : takeOp('+') ? unary() : power());
    const power = (): number => {
      const base = postfix();
      return takeOp('^') ? base ** unary() : base;
    };
    const postfix = (): number => {
      let value = atom();
      while (takeOp('%')) value /= 100;
      return value;
    };
    const atom = (): number => {
      const token = tokens[position++];
      if (!token) throw new Error('unexpected end');
      if (token.type === 'num') return token.value;
      if (token.type === 'name') {
        if (token.value in variables) return variables[token.value];
        if (token.value in constants) return constants[token.value];
        return functions[token.value](atom());
      }
      if (token.value !== '(') throw new Error('unexpected operator');
      const inner = sum();
      if (!takeOp(')')) throw new Error('missing parenthesis');
      return inner;
    };

    const result = sum();
    return position === tokens.length && Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

// Strips decorations students naturally type, such as "d =" or "(mod 24)"
export function stripDecorations(input: string): string {
  return input
    .replace(/^[^=≡]*[=≡]/, '')
    .replace(/\(?\s*mod\s*\(?\s*\d+\s*\)?\s*\)?\s*$/i, '')
    .trim();
}
