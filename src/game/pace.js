// How sharp the picture may be. Too slow: fewer pixels, never fewer frames. If fewer pixels change nothing, it is the screen itself
// that is slow (a phone saving power), so they are given back. One stumble is forgiven, and after a bad patch the sharpness returns by itself.
const SOFT = 2;
export class Pace {
  constructor() { this.cap = 5; this.ms = 16.7; this.limit = 0; this.hold = 1; this.wait = 12; this.good = 0; this.from = null; this.up = false; this.quick = false; this.stuck = 0; this.reset(); }
  reset() { this.sum = this.cnt = this.late = this.soon = 0; }
  // dt: ms since the last picture. scale: what is shown now. want: the most this window can use. true = the cap has changed
  tick(dt, scale, want) {
    // no graphics card at all: every picture is a long wait. go straight to the softest
    if (dt >= 120) { this.reset(); if (++this.stuck < 6 || scale <= SOFT) return false; this.stuck = 0; this.from = null; this.up = false; this.wait = 48; return this.set(SOFT); }
    if (dt < 60) this.stuck = 0;
    // fifty a second is a screen, not a slow machine. a screen that can do more than sixty shows sooner when it is behind
    this.sum += dt; if (dt > (this.quick ? 18.6 : 21.7)) this.late++; if (dt < 14) this.soon++;
    if (++this.cnt < (this.up ? 24 : 50)) return false;
    const ms = this.ms = this.sum / this.cnt, bad = this.late > this.cnt * .2 && ms > this.limit; if (this.soon > 40) this.quick = true; this.reset();
    if (this.hold > 0) { this.hold--; return false; }
    return bad ? this.slow(ms, scale) : this.fine(ms, want);
  }
  set(cap) { this.cap = cap; this.hold = 1; this.good = 0; return true; }
  slow(ms, scale) {
    // the last step up was one too many
    if (this.up) { this.up = false; this.wait *= 4; return this.set(Math.max(SOFT, scale - .5)); }
    if (this.good >= 4) { this.good = 0; this.hold = 1; return false; }
    this.good = 0; const f = this.from, same = f && ms > f.ms * .94;
    if (scale <= SOFT) { if (!same) return false; this.limit = ms * 1.2; this.from = null; return this.set(f.cap); }
    if (!f) this.from = { ms, cap: this.cap };
    return this.set(Math.max(SOFT, scale - (ms > 34 || same ? 1.5 : ms > 25 ? 1 : .5)));
  }
  fine(ms, want) {
    this.from = null; if (ms < 18) this.limit = 0;
    if (++this.good === 4) this.up = false;
    if (this.good < this.wait || this.cap >= want) return false;
    this.up = true; return this.set(Math.min(5, this.cap + .5));
  }
}
