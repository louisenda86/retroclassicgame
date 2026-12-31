const w = n => async () => (await import(`./worlds/t${n}.js`)).build();
const m = (n, arg) => async () => (await import(`./menus/${n}.js`)).build(arg);
export const BOARDS = { '01': w('01'), '02': w('02'), '03': w('03'), '04': w('04'), '05': w('05'), '06': w('06'), '07': w('07'), '08': w('08'), '09': w('09'), '10': w('10'),
  A: m('A'), B: m('B'), C: m('C'), D1: m('D', { half: 0 }), D2: m('D', { half: 1 }), E1: m('E', { half: 0 }), E2: m('E', { half: 1 }), F: m('F'), G: m('G'), H: m('H'), I: m('I') };
