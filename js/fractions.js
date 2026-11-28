export function gcd(a,b) {
  a = Math.abs(Number(a)); b = Math.abs(Number(b));
  while (b) { const t = b; b = a % b; a = t; }
  return a || 1;
}
export function simplify(f) {
  const g = gcd(f.n,f.d);
  return { n:f.n/g, d:f.d/g };
}
export function add(a,b) {
  return simplify({ n:a.n*b.d+b.n*a.d, d:a.d*b.d });
}
export function value(f) {
  return f.n / f.d;
}
export function compare(a,b) {
  const delta = a.n*b.d - b.n*a.d;
  return delta === 0 ? 0 : delta > 0 ? 1 : -1;
}
export function equal(a,b) {
  return compare(a,b) === 0;
}
export function fractionText(f) {
  if (f.n === 0) return "0";
  if (f.n === f.d) return "1";
  if (f.n > f.d) {
    const whole = Math.floor(f.n/f.d);
    const rest = f.n % f.d;
    return rest ? whole+"と"+rest+"/"+f.d : String(whole);
  }
  return f.n+"/"+f.d;
}
export function fractionHTML(f) {
  if (f.n === 0) return "0";
  if (f.n === f.d) return '<span class="whole-number">1</span>';
  if (f.n > f.d) {
    const whole = Math.floor(f.n/f.d);
    const rest = f.n % f.d;
    return '<span class="mixed-number"><b>'+whole+'</b><span class="fraction"><i>'+rest+'</i><i>'+f.d+'</i></span></span>';
  }
  return '<span class="fraction"><i>'+f.n+'</i><i>'+f.d+'</i></span>';
}
export function percent(f) {
  return Math.max(0, Math.min(100, value(f)*100));
}
export function sumFractions(list) {
  return list.reduce((total,item)=>add(total,item),{n:0,d:1});
}
