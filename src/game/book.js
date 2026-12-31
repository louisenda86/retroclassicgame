// HOW TO PLAY, the words. Short ones, because it is late.
// {jump} is whatever the thing in your hands calls that button. *this* is strong. [this](#who) goes somewhere.
// tv = what the school television shows while you read that part. manual.js builds the page out of this.

// ---- buttons, for every kind of hand --------------------------------------------------------------------------------------------------
export const HANDS = [
  ['sony', 'A PS5 CONTROLLER', 'or a PS4 one'], ['xbox', 'AN XBOX CONTROLLER', ''], ['other', 'ANOTHER CONTROLLER', 'any make, any shop'], ['mouse', 'A MOUSE AND KEYS', ''], ['keys', 'ONLY THE KEYS', ''], ['touch', 'A PHONE', 'or a tablet']];
const PADS = { move: ['LEFT STICK'], aim: ['RIGHT STICK'] };
export const PRINT = {
  sony: { ...PADS, jump: ['✕'], hit: ['□'], power: ['△'], special: ['○'], map: ['TOUCH PAD'], pause: ['OPTIONS'], yes: ['✕'], back: ['○'], ask: ['□'], all: ['△'], book: ['L1'], jump2: ['L2'], hit2: ['R2'], power2: ['R1'], special2: ['L1'], map2: ['CREATE'], move2: ['ARROWS'] },
  xbox: { ...PADS, jump: ['A'], hit: ['X'], power: ['Y'], special: ['B'], map: ['VIEW'], pause: ['MENU'], yes: ['A'], back: ['B'], ask: ['X'], all: ['Y'], book: ['LB'], jump2: ['LT'], hit2: ['RT'], power2: ['RB'], special2: ['LB'], move2: ['CROSS'] },
  nintendo: { ...PADS, jump: ['B'], hit: ['Y'], power: ['X'], special: ['A'], map: ['MINUS'], pause: ['PLUS'], yes: ['B'], back: ['A'], ask: ['Y'], all: ['X'], book: ['L'], jump2: ['ZL'], hit2: ['ZR'], power2: ['R'], special2: ['L'], move2: ['CROSS'] },
  other: { ...PADS, jump: ['A'], hit: ['X'], power: ['Y'], special: ['B'], map: ['SELECT'], pause: ['START'], yes: ['A'], back: ['B'], ask: ['X'], all: ['Y'], book: ['LB'], jump2: ['LT'], hit2: ['RT'], power2: ['RB'], special2: ['LB'], move2: ['CROSS'] },
  mouse: { move: ['W', 'A', 'S', 'D'], aim: ['THE MOUSE'], jump: ['SPACE'], hit: ['LEFT CLICK'], power: ['RIGHT CLICK'], special: ['E'], map: ['TAB'], pause: ['ESC'], yes: ['CLICK'], back: ['RIGHT CLICK'], ask: ['C'], all: ['M'], book: ['H'], power2: ['Q'], special2: ['THE WHEEL'], map2: ['M'], move2: ['←', '↑', '↓', '→'] },
  keys: { move: ['←', '↑', '↓', '→'], jump: ['Z'], hit: ['X'], power: ['C'], special: ['V'], map: ['M'], pause: ['ESC'], yes: ['Z'], back: ['X'], ask: ['C'], all: ['M'], book: ['H'], jump2: ['SPACE'], map2: ['TAB'], pause2: ['P'] },
  wasd: { move: ['W', 'A', 'S', 'D'], jump: ['J'], hit: ['K'], power: ['L'], special: ['SHIFT'], map: ['M'], pause: ['ESC'], yes: ['J'], back: ['K'], ask: ['L'], all: ['M'], book: ['H'], jump2: ['SPACE'], special2: ['E'], map2: ['TAB'], pause2: ['P'] },
  touch: { move: ['LEFT THUMB'], jump: ['BIG REEL'], hit: ['LEFT REEL'], power: ['TOP REEL'], special: ['SMALL REEL'], map: ['THE CHEQUERS'], pause: ['THE TWO BARS'], yes: ['TOUCH IT'], back: ['TOUCH THE OTHER'], ask: ['QUESTIONS'], all: ['THE FAMILY'], book: ['HOW TO PLAY'] } };
export const DOES = [['move', 'Walk'], ['jump', 'Jump'], ['hit', 'Hit'], ['power', 'Your power', 'when you have found one'], ['special', 'Special', 'only some people have one'], ['aim', 'Aim'], ['map', 'The map'], ['pause', 'Stop for a moment']];

const pads = 'sony xbox nintendo other', keys = 'keys wasd';

export const BOOK = [
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'start', q: 'JUST TELL ME WHAT TO PRESS.', tv: 'start', b: [
    { p: 'Fine. Three things.' },
    { rows: [['move', 'walk'], ['jump', 'jump'], ['hit', 'hit']] },
    { p: ['Walk to the right. Jump over the holes. Hit what bites.', 'That is enough to start. And now five things nobody ever tells you.'] },
    { tv: 'ribbon', h: 'THE RIBBON BEHIND YOU IS YOUR LIFE', p: 'It is your tape. Every bite takes a piece of it. When it is gone, you are gone.' },
    { tv: 'blink', h: 'THEY BLINK WHITE BEFORE THEY BITE', p: 'White means: get away. After that it is your turn.' },
    { tv: 'look', h: 'THE TAPE ON THE FLOOR SHOWS THE WAY', p: 'Little lights run along it. They always run to the end.' },
    { tv: 'deck', h: 'WALK PAST EVERY MACHINE', p: 'It stands on the floor and says REC. Now it remembers you.' },
    { tv: 'death', h: 'DYING IS NOT BAD', p: 'You wake up at the last machine. Everything you found is still yours.' },
    { ask: ['IS THAT ENOUGH?', ['PUT THE TAPE IN', '!close'], ['TELL ME MORE', '#what']] }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'what', q: 'WHAT IS THIS?', tv: 'title', b: [
    { p: ['A video shop. It closed a long time ago. But at night the tapes come back through the slot in the door, and nobody knows who brings them.', 'You are SPOOL. You were a cassette. Then you grew legs.'] },
    { tv: 'tapes', h: 'TEN TAPES', p: ['Every tape is another world with its own strange rule. You climb in, you find the way to the end, and something big is waiting there. Beat it, and the tape comes back out.', 'Three tapes are open on the first night. Every tape you finish opens one more. The last one wants all nine others first.'] },
    { p: 'No clock is running and nobody counts points. Stop whenever you like. The game remembers everything by itself.' }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'hands', q: 'WHERE DO I PUT MY HANDS?', tv: 'hands', b: [
    { use: 'picker' },
    { h: 'PRESS ANYTHING', not: 'touch', p: 'It lights up on the television and in this list. Nothing can go wrong.' },
    { h: 'WHAT DOES WHAT', only: 'touch', p: 'The television shows one after the other.' },
    { use: 'table' },
    { only: pads, p: 'Seen enough? Push the left stick down and keep it there, and you read on.' },
    { only: keys, p: 'Seen enough? Keep the down arrow pressed, and you read on.' },
    { h: 'HOW TO HOLD IT', only: pads, p: ['Left thumb on the left stick. Right thumb on the four round buttons. That is all you need.', 'Later, try this: {jump2} also jumps and {hit2} also hits. Then both thumbs can stay on the sticks. One walks, one aims.'] },
    { h: 'HOW TO HOLD IT', only: 'mouse', p: ['Left hand on W A S D, thumb on the space bar. Right hand on the mouse.', 'You hit where you point. A small cross shows where that is. It turns green when there is something to hit.'] },
    { h: 'HOW TO HOLD IT', only: keys, p: ['One hand walks, the other one jumps and hits. You hit the way you look.', 'Would you like it the other way round? Press {ask} in the menus until it asks WHAT DO YOUR HANDS REMEMBER?'] },
    { h: 'HOW TO HOLD IT', only: 'touch', p: ['Turn the phone on its side and hold it with both hands.', 'Put your left thumb down anywhere on the left half and push it where you want to go. You do not have to look for a spot. Your right thumb has the reels. The biggest one jumps.'] },
    { fold: 'HOW DO I CONNECT A PS5 CONTROLLER?', li: ['*With a cable:* plug it in. Done.', '*Without a cable:* the controller has to be off. Hold CREATE and the PS button together until the light blinks fast. Open Bluetooth on your computer and choose DualSense Wireless Controller.', 'Then press any button on it. The game says PS5 CONTROLLER READY.'] },
    { fold: 'HOW DO I CONNECT AN XBOX CONTROLLER?', li: ['*With a cable:* plug it in. Done.', '*Without a cable:* switch it on. Hold the small round button on its top edge until the Xbox light blinks fast. Open Bluetooth on your computer and choose Xbox Wireless Controller.', 'Then press any button on it. The game says XBOX CONTROLLER READY.'] },
    { fold: 'AND ANY OTHER CONTROLLER?', li: ['Plug it in, or pair it in the Bluetooth settings of your computer. Then press any button.', 'The game knows more than a thousand controllers.', 'It has never seen yours? Then it asks you a few things, like PRESS THE ONE THAT SHOULD JUMP. You show it once and it never forgets.', 'Are the buttons wrong anyway? In the menus, press {ask} until it asks DO THE BUTTONS FEEL RIGHT? Say LET ME SHOW YOU.'] },
    { tv: 'tapes', h: 'IN THE MENUS', p: ['Every menu is a question with two answers. The green one with the little arrow is where you are.'], use: 'menus' }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'look', q: 'WHAT AM I LOOKING AT?', tv: 'look', b: [
    { use: 'marks', li: ['*You.* Small, white, big eyes.', '*Your ribbon.* It drags behind you. Long is good.', '*Somebody who bites.* Nearly everything that moves and is not you.', '*Loose tape.* It shows the way to the end.', '*A machine.* Walk past it and it remembers you.', '*Your power.* Ten little blocks. All ten green: ready. It hides when nothing changes.', '*The way out.* Walk off the edge and the next room comes.'] },
    { p: 'There is nothing else on the screen. No numbers, no bars.' },
    { tv: 'above', h: 'FROM THE SIDE, OR FROM ABOVE', p: ['Five tapes show you from the side. There you can fall down.', 'Five tapes show you from above. There you walk in every direction, and {jump} is a little hop. You can hop over holes, over low things and over most shots.'] }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'do', q: 'WHAT DO I DO?', tv: 'jump', b: [
    { tv: 'jump', h: 'JUMP', p: ['Tap {jump} for a small hop. *Hold* it for a big jump. You can steer in the air.', 'A bit too late at the edge? It still works for a moment.', 'You can jump up through a thin floor. Push down to drop through it again.'] },
    { tv: 'start', h: 'HIT', p: ['Press {hit}. In the beginning you hit with your own tape. It is short, so go close.', '*One hit, one step back.* Never stand still and hammer.'] },
    { tv: 'blink', h: 'WAIT FOR THE BLINK', p: ['Nearly everything here blinks white just before it bites. That blink is a present.', 'White: step back, or jump over it. Then it is tired for a moment. Now hit.'] },
    { tv: 'ribbon', h: 'GET YOUR PIECE BACK', p: ['When something bites you, a piece of your ribbon falls off. It lies there for about four seconds. *Run and grab it, and nothing is lost.*', 'For one second after a bite nothing can hurt you. Use that second.'] },
    { tv: 'aim', h: 'AIM', only: pads, p: 'You hit the way you walk. Push {aim} and you hit that way instead. So you can run away and still hit what is behind you.' },
    { tv: 'aim', h: 'AIM', only: 'mouse', p: 'You hit where the little cross is, not where you walk. So you can run away and still hit what is behind you.' },
    { tv: 'aim', h: 'AIM', only: keys + ' touch', p: 'You hit the way you look. From the side you can also hold up and hit upwards.' },
    { tv: 'power', h: 'BREAK THE PICTURE', p: ['Here and there you find a broken television. Take one with you and press {power}. The whole picture breaks, and it helps you. One of them stops time. One tips the room over. There are twenty.', 'In the top right corner you see ten small blocks. All ten green: ready. Hitting things fills them, and so does waiting.'] },
    { tv: 'deck', h: 'BE REMEMBERED', p: ['Walk past the machine on the floor. It says REMEMBERED. It also mends one piece of your ribbon. If you die, you wake up here.', 'Nobody waits next to a machine. It is a good place to breathe. The last machine before the end mends all of you.'] },
    { tv: 'swim', h: 'SWIM', p: 'Water does not hurt. Press {jump} again and again and you swim up.' },
    { tv: 'map', h: 'FIND THE WAY', p: ['{map} opens the map. One square is one room. The little face is you, and the red square is the end.', 'It asks DO YOU KNOW WHERE YOU ARE? Say NO, and red dots show you the way.', '*No loose tape on the floor?* Then this room is not on the way. It is an extra one. Extra rooms hide things, so look around.'] },
    { tv: 'finds', h: 'PICK THINGS UP', use: 'finds' }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'die', q: 'WHY DID I DIE?', tv: 'death', b: [
    { p: 'Everybody dies here. It is a haunted tape. Which one was it?' },
    { tv: 'blink', h: '“IT CAME OUT OF NOWHERE.”', p: 'It blinked white first. Nobody sees that on the first night. Next time, stand still for one second when you come into a room, and look who lives there.' },
    { tv: 'start', h: '“I HIT IT, AND IT HIT ME BACK.”', p: 'You stayed too close. One hit, one step back. Again.' },
    { tv: 'jump', h: '“I FELL.”', p: 'A fall costs one piece, and you cannot pick that one up. Stop at the edge. Look. Then jump, and hold {jump} for the long ones.' },
    { tv: 'c2', h: '“THERE WERE TOO MANY.”', p: ['Walk back out of the door. Nearly nobody follows you into the next room.', 'But if even one of them is still there when you leave, all of them are back when you return. So clear a room, or run through it. Not half of it.'] },
    { tv: 'b2', h: '“THE BIG ONE AT THE END IS TOO STRONG.”', p: ['When you lose to it a second time, it starts to wear out. Every time it is a little weaker than before.', 'And each big one has one trick that beats it. You find it in this manual, [under its tape](#tapes).'] },
    { tv: 'title', h: '“I DO NOT KNOW.”', p: 'Then come back tomorrow. The rooms you emptied stay empty as long as you do not turn the tape off.' }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'tapes', q: 'WHICH TAPE FIRST?', tv: 'tapes:0', b: [
    { p: ['Take FISH TANK, then BACK GARDEN, then MOVING DAY. After that, take what you like.', 'Is one too hard? Leave it and try another. What you find in one tape also helps in all the others.'] },
    { use: 'tapes' }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'who', q: 'WHO SHOULD I BE?', tv: 'who:0', b: [
    { p: ['On the first night there is only SPOOL. The other nine are lost. There is one in every tape except FISH TANK, a little off the way. Find them and you can be them.', '*Want it easy?* Be BUCKET. *Do you fall a lot?* Be DAMP or SOUVENIR. *Want to find everything?* Be LOST.'] },
    { use: 'who' }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'weapons', q: 'WHAT DO I HIT THEM WITH?', tv: 'arms:0', b: [
    { p: ['With your own tape. That works, but not very hard. Two weapons lie on the way in every tape. Walk over one and you hold it.', 'You carry one at a time. The one you had goes back to the shop, and before the next tape you choose again.', 'Choose one here and the television shows it.'] },
    { use: 'arms' }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'powers', q: 'WHAT DOES THE BROKEN TELEVISION DO?', tv: 'faults:0', b: [
    { p: ['It breaks the picture for you. Two lie on the way in every tape. You carry one, and {power} switches it on.', 'It fills up again by itself in less than a minute. *So do not save it. Use it.*'] },
    { use: 'faults' }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'tips', q: 'ANY TIPS?', tv: 'deck', b: [
    { tv: 'deck', h: 'FOR THE FIRST NIGHT', li: ['*Come in, stand still, look.* One second. Then walk.', '*Walk past every machine,* also when you feel fine.', '*Hit once, step back.* You have time. They do not get tired of waiting.', '*Use your power as soon as it is ready.* It comes back.', '*Look into rooms without loose tape on the floor.* A reel in there makes your ribbon longer in this tape, for good.', '*Turn the sound on.* The mower roars before it drives. The televisions hiss before something comes.'] },
    { tv: 'c6', h: 'WHEN IT IS HARD', li: ['*Go to another tape.* Come back with something better in your hand.', '*Change your weapon in the middle of a tape:* press {pause}, TURN IT OFF, take the same tape again and say YES to FROM WHERE YOU WERE? Now you may choose again.', '*Choose what fits.* Long weapons for things that charge, NET or PARASOL for things that shoot, RABBIT EARS or TIME CARDS if you do not like to aim.', '*Be somebody else.* BUCKET has the longest ribbon and can hide from everything.', '*Open everything.* In the menus press {ask} until it asks DO YOU WANT ALL OF IT AT ONCE? Say YES: every tape, everybody, every weapon and every power. That is allowed. It is your shop now.'] },
    { tv: 'a0', h: 'WHEN YOU ARE GOOD', li: ['*Throw it back.* A shot from the NET hits harder than you do.', '*Let them do the work.* Falling floors, stamps, pins and pianos hurt them too.', '*Put two things together.* TRACKING makes them dizzy, then the SECATEURS hit hardest. GHOSTING hits a second time while you are already gone.', '*Put STILL on, hit nine times, step away.* They find out afterwards.', '*Read the notes.* There are about ten in every tape. Together they tell who was holding the camera.'] }] },
  // ------------------------------------------------------------------------------------------------------------------------------------
  { id: 'help', q: 'IT DOES NOT WORK.', tv: 'ask', b: [
    { h: '“MY KEYS DO NOTHING.”', p: 'Click once on the picture. Now the game can hear them.' },
    { h: '“THERE IS NO SOUND.”', p: 'Press any key or click once. A browser stays quiet until you do that. Still quiet? Press {ask} in the menus. The first question is about sound.' },
    { h: '“IT DOES NOT SEE MY CONTROLLER.”', p: ['Press a button on it. A browser hides controllers until you press something.', 'Still nothing? Pull it out, plug it in again, press again. Close other games and programs that are using it. Use Chrome, Edge or Firefox if you can.'] },
    { h: '“THE BUTTONS ARE MIXED UP.”', p: 'In the menus, press {ask} until it asks DO THE BUTTONS FEEL RIGHT? Say LET ME SHOW YOU.' },
    { h: '“IT IS SLOW.”', p: 'Close other tabs and plug in your charger. If the picture still stutters, the game makes itself a little less sharp until it runs well again.' },
    { h: '“I CANNOT SEE ANYTHING.”', p: 'Press {ask} in the menus. CAN YOU SEE HIM? Say NO until it is bright enough. CAN YOU READ THIS? Say BIGGER.' },
    { h: '“ALL THIS SHAKING MAKES ME ILL.”', p: 'Press {ask} in the menus. WILL THE SHAKING BOTHER YOU? Say YES. HOLD STILL. The picture calms down.' },
    { h: '“IT IS TOO SMALL.”', only: 'mouse ' + keys, p: 'Press F for the whole screen. Press it again to come back.' },
    { h: '“IT IS TOO SMALL.”', only: pads + ' touch', p: 'In the menus, press {ask} until it asks SHALL I TURN THE LIGHTS OFF? Say YES and the game takes the whole screen.' },
    { h: '“I WANT TO START ALL OVER.”', p: 'Press {ask} in the menus. The last question is SHALL I FORGET YOU? It asks twice, because it is for ever.' },
    { ask: ['ARE YOU READY?', ['PUT THE TAPE IN', '!close'], ['FROM THE TOP', '#top']] }] }];

// ---- things that lie around ---------------------------------------------------------------------------------------------------------------
export const FINDS = [['piece', 'A piece of tape', 'Mends one piece of you.'], ['splice', 'A splice', 'Mends three.'], ['reel', 'A reel', 'Makes your ribbon longer in this tape, for good. It also mends all of you.'], ['scrap', 'Scraps', 'Fill your power a little.'], ['note', 'A note', 'Somebody wrote it. There are about ten in every tape.'], ['arm', 'A weapon', 'Walk over it and you hold it.'], ['fault', 'A broken television', 'Walk over it and it is your power. It is full at once.'], ['who', 'Somebody', 'They were lost. Now you can be them.']];

// ---- the ten tapes. one = the one thing to know. end = what waits there, folded shut because some people like to be surprised ---------------
export const TAPES = [
  { one: 'Big fish tanks swing above you. *Where their light falls, the stone is real.* In the dark it is not there, and you fall through.', li: ['Wait for the light. It always comes back.', 'When the light leaves, the stone stays for a moment. Do not stop to think on it.', 'You fell into the water? Nothing happened. Swim.', 'Later: PILOT, the FLOOR LAMP and the TORCH make stone real too.'],
    foes: [['PUFFER', 'Comes close, blinks, blows itself up. Eight spikes fly out. Hit it first or step back.'], ['BONE FISH', 'Backs off, blinks, then shoots at the spot where you stand. So do not stand there.'], ['SUCKER', 'Just walks. Good to practise on.']],
    end: 'THE DIVER', beat: ['First he hangs in his tank. Hit the tank until it breaks.', 'The glowing bubbles follow you. Any hit pops them.', 'Then he stands up, and his lamp is the only light. *Hit his head. It counts double.*', 'Arm up: he wants to grab you. Step back. Foot down: two waves. Jump.', 'His lamp goes out sometimes. Then the floor is gone too.'] },
  { one: 'Flowers grow where you walk. *Something with antlers reads them and comes after you.*', li: ['The televisions flicker and hiss: it comes in two seconds, through the door you came in.', 'You are faster. Just keep walking.', 'You cannot kill it. Enough hits only make it dizzy for two seconds.', 'No flowers grow where you hop.'],
    foes: [['GNOME', 'Only moves when you look away. Look at it and it is stone. You can hit it anyway.'], ['MOWER', 'Lines up with you, roars, then drives straight ahead. Step aside. It bumps into something and is dizzy.'], ['WASP', 'Circles, blinks, stings.']],
    end: 'THE AERIAL', beat: ['It scrapes the ground, then it charges.', '*Stand in front of a television and step aside at the last moment.* It runs into the glass and is dizzy. Now every hit counts double.', 'Lines run out of the televisions. They blink first. Hop, or be somewhere else.', 'Petals fly up out of grown flowers. So do not wait in your own flowers.'] },
  { one: '*The floor holds you as long as you stand on it.* Step off, and it falls.', li: ['Standing still is safe. The floor waits for you.', 'A floor that falls hurts whoever is under it. Make use of that.', 'It comes back after about eight seconds.', 'The piano on the rope hurts everybody: you, them and the floor.'],
    foes: [['CRATE', 'A box. Until you come close. Then it hops at you.'], ['CHAIR', 'Steps back, blinks, charges. Jump over it. Then it needs a rest.'], ['MOVER', 'Throws boxes in a high bow. Strong, so take your time.']],
    end: 'THE TENANT', beat: ['A wardrobe with feet. While its doors are shut, hits do nearly nothing.', '*Stay up on the top floor.* He comes after you, and his own weight breaks the floors under him.', 'When he has fallen all the way down, his doors spring open for two seconds. Now hit!', 'He sucks: run away from him.', 'His coat hangers fly out and come back again.'] },
  { one: 'This factory makes cassettes like you. *Stand still on the belt and press nothing.* Now you look like all the others, and nobody looks at you.', li: ['It takes only a blink. It says NOBODY LOOKS TWICE.', 'The stamps still come down on you. Their lamp blinks first: step off, or wait.', 'The stamps crush the others as well.', 'Stay out of the red light of the cameras.'],
    foes: [['TEMP', 'Sees you, whistles, runs after you and wakes the others.'], ['STAMP', 'Floats above you, blinks, drops. Step aside. Now it sits there for a moment: hit it.'], ['CAMERA', 'Cannot hurt you. But its red light calls two more.']],
    end: 'THE FOREMAN', beat: ['*Stand still on the belt and let it carry you to his mouth. Then hit.* He does not see you, and the hit counts nearly three times.', 'A round shadow with a red ring: his fist comes down there. Leave.', 'His mouth stamps to a beat. Count it.', 'He throws cards like a fan. Stand between two of them.'] },
  { one: '*You take the colour of what you stand on.* Whoever has the same colour cannot see you and cannot touch you.', li: ['Or stand still in front of something for a moment. Running past does nothing.', 'Water makes you blue.', 'A curtain of beads only opens for its own colour. You always find that colour on your side of it.', 'Shots of your colour fly right through you.'],
    foes: [['CRAB', 'Runs at you when you stand at its height. Jump over it.'], ['GULL', 'Dives down in a curve. Step aside.'], ['GUEST', 'Throws beach balls. They bounce.']],
    end: 'THE COUPLE', beat: ['Two swans made of towels.', '*Both move apart and duck: now they come together for a kiss, and you are in the middle.* Get out. They bump their heads. Now hit.', 'Only one ducks: it charges along the pool. Jump.', 'Their hearts fly in two colours. Wear one of them. The two airbeds in the pool are pink and blue.', 'You can hit the red heart itself.'] },
  { one: 'The streets are letters. *Walk all of a letter and it lights up.* Then the barriers open.', li: ['A barrier is shut? Look for a piece of street that is still dark.', 'Pins drop where you were a moment ago. A shadow with a red ring comes first. So keep walking.', 'The pins hit the others too.', 'The letters on the way make a sentence. Read them one after the other.'],
    foes: [['CAR', 'Drives along the streets and turns towards you. You cannot push it back.'], ['CONE', 'A traffic cone. Until you come close.'], ['PIGEON', 'Flies up when you come close, and drops something.']],
    end: 'THE PIN', beat: ['Keep walking. It comes down where you were.', 'When it sticks in the ground, hit it.', '*These streets say HOME. Walk all of them.* It says YOU ARE HOME. For a few seconds it cannot find you, and hits count nearly double.', 'Red dotted lines hurt. Hop over them.'] },
  { one: 'All of this is painted, and the rain washes it off. *What is washed off is not there.* You cannot stand on it.', li: ['The light of the lighthouse paints everything back. It dries you too.', 'It says GET UNDER SOMETHING? Then do. Any roof will do.', 'A little gauge above your head shows how wet you are. When it is full, you lose a piece.', 'The rain goes away again. Wait under a roof.', 'The PARASOL keeps you dry. So does being under water.'],
    foes: [['JELLY', 'Close to you it blinks, then gives a shock all around. Stay away for one second.'], ['UMBRELLA', 'Hangs above you and drops three needles. Walk on.'], ['LIMPET', 'Shut like a stone, and weak hits do nothing. Wait until it opens.']],
    end: 'THE HEADLAND', beat: ['A fish as big as a cliff, with a lighthouse on its head.', '*The lamp turns red and a red ring shows where it will hit. Step aside.* The lamp sticks there for a second: hit it.', 'Where the lamp lands, it paints the pier back.', 'Water sprays up between the boards: teeth come up there. Go.', 'Its eye is low, on the left. Hits there count more until it shuts.', 'Never swim under the pier on the right. That is its mouth.'] },
  { one: 'It is dark, and the only light is a campfire. *The fire walks. Stay with it.*', li: ['On the way it walks to the next door. In extra rooms it walks to what is hidden there.', 'It burns down in less than a minute. Walk over a log to pick it up, then go near the fire. It says IT LIKES THAT.', 'You lost it? Three little dots point to it.', 'Two seconds out of the light, and shadows come. Light hurts them.', 'PILOT, the TORCH and the FLOOR LAMP bring their own light.'],
    foes: [['EYES', 'Circle you in the dark. Go back to the light.'], ['MOTH', 'A small one. Eats the light of your fire. Hit it first.'], ['SLEEPER', 'Somebody in a sleeping bag. Slow, then suddenly not.']],
    end: 'THE MOTH', beat: ['*Keep the fire big.* Pick up logs all the time. New ones keep falling.', 'First you see its shadow, then it swoops. If the fire is big, it burns itself and lies on the floor. Now hit!', 'If the fire is small, it only blows it down to half.', 'High up in the air your hits count less than half. Wait until it is low.', 'Its wind pushes you down. Walk against it.'] },
  { one: 'A green hand on a long arm follows you. *It goes exactly where you went.*', li: ['It creeps closer when you stand still. Keep walking.', 'Never turn round on the spot: the hand jumps closer. Walk in curves.', 'Do not cross your own path. The hand takes the short cut.', 'Hit the hand and it is pushed back.', ['With {aim} you can hit behind you while you walk on. The hand does not notice that.', 'sony xbox nintendo other mouse']],
    foes: [['SKULL', 'Sits in its seat and spits popcorn, three at a time.'], ['USHERETTE', 'Stay out of her torch light. In it she whistles and runs after you.'], ['FINGERS', 'Rest, then run very fast. Hit them while they rest.']],
    end: 'THE USHER', beat: ['He is always behind you. You only really see him in the film. *So watch the big screen.*', 'His beam of light shows where his arm will shoot. Step aside.', 'The hand sticks in the wall. *Now turn round and hit.*', 'If you turn round while he waits, he strikes sooner.', 'Later the film goes dark, and then he strikes twice.'] },
  { one: 'There is nothing here. Only snow. *Hit the snow and a picture opens in it.*', li: ['Walls, floors and water are only there while you see them.', 'The hole closes again after about ten seconds. Around you it stays open longer.', 'In the snow you can walk in every direction. Inside a picture you can fall again.', 'A door only works when you see it. It says SWING AT IT.', 'Things that shoot open a long window. A power opens a very big one.'],
    foes: [['BLOB', 'Hit it and it becomes two small ones.'], ['LOOP', 'A loop of tape. Turns badly. Step aside.'], ['ECHO', 'That is you, a few tapes ago. It throws things.']],
    end: 'YOU', beat: ['A cassette as big as the room. The body hardly feels a thing. *Hit the two reels.*', 'A reel you beat is stuck for seven seconds. Get both stuck at the same time: IT HAS CHEWED ITSELF. Now everything counts.', 'Red dashed line: something runs along it. Step out.', 'Red dotted bow: it whips its ribbon round. Hop, or be far away.', 'Later a shadow does what you did a moment ago. Keep walking, and never go back the way you came.'] }];

// ---- ten people. bits = how long their ribbon is ----------------------------------------------------------------------------------------------
export const PEOPLE = [
  { what: 'Gets up again. The first time you die, the tape runs back and you go on. It works once, and again after every AGAIN.', good: 'everybody. Stay SPOOL as long as you like.' },
  { what: 'The fastest one, and hears everything. Rings at a door mean that somebody waits behind it. And they notice YAGI much later.', good: 'careful people.' },
  { what: 'Sticks to walls and ceilings. Push towards a wall and you climb. From above, holes and water do nothing.', good: 'people who fall a lot.' },
  { what: 'Carries three weapons at once. {special} changes hands.', good: 'people who cannot decide.' },
  { what: 'Jumps a second time in the air: press {jump} again. Every hit also kicks backwards.', good: 'people who fall, and people who forget to look behind them.' },
  { what: 'Knows the map. Open it, choose a room you have seen, and you are there. But no loose tape shows LOST the way.', good: 'finding every last thing.' },
  { what: 'Slow, with the longest ribbon. Hides from everything: from the side stand still and hold down, from above hold {special}. Swims very well.', good: 'your first nights.' },
  { what: 'A candle. Brings light, and burns whoever touches it. The less ribbon is left, the shorter the candle.', good: 'FISH TANK and POWER CUT.' },
  { what: '{special} pauses one of them. Press it again and it goes on.', good: 'one against one.' },
  { what: 'What SNOW does not see cannot hurt. Creatures and shots that come from behind go right through.', good: 'brave people who turn their back on trouble.' }];

// ---- twenty weapons: [what it does, good for] ------------------------------------------------------------------------------------------------------
export const ARMS_ = [
  ['Swing it at a shot. The shot flies back, and harder.', 'everything that shoots.'], ['Blows three bubbles. Whoever is in one floats for two seconds and falls down hard.', 'things that are too close.'],
  ['Very short and very strong. Go really close.', 'big ones that are dizzy.'], ['Put it down and it turns for seven seconds. It wets them and makes them slow.', 'small rooms. Put it down and stay behind it.'],
  ['The tape carries one of them to the wall and sticks it there for three seconds.', 'getting rid of the worst one first.'], ['A long, heavy swing. It also gives light.', 'things that charge, and dark places.'],
  ['Throws five cards. They wait half a second, then fly at whoever is near.', 'people who do not like to aim.'], ['Picks one up and drops it. That hurts a lot.', 'one strong one.'],
  ['Tap to poke. *Hold* it open: it stops shots and rain from that side, and you fall slowly.', 'DAY AT THE SEA, and long jumps.'], ['They hit on the way out and again on the way back. Walls do not matter.', 'keeping your distance.'],
  ['Shoves everything in front of you away, shots too.', 'making room.'], ['The needle finds them, even through walls. A little arrow shows where the nearest one is.', 'fighting round a corner.'],
  ['Hit the ground and a wave runs both ways. In the air, hold down and hit: you bounce on their heads.', 'many small ones.'], ['*Hold* {hit}. It flies on a string, and lightning strikes it again and again.', 'staying where you are.'],
  ['*Hold* {hit} and shine. It burns slowly, and shadows twice as fast. It also gives light.', 'POWER CUT and FISH TANK.'], ['Nobody knows where they fly. They make a very big bang, and it does not hurt you.', 'rooms full of them.'],
  ['The first click turns one into something harmless. The second click switches it off.', 'one creature you hate.'], ['Lightning jumps to the last thing you hit, and from there to three more. You do not have to aim.', 'groups, and tired thumbs.'],
  ['It hums for a moment. Then everything around you is wiped away, shots too.', 'when they are all around you.'], ['Small, quick shots, one after the other.', 'people who like to shoot.']];

// ---- twenty broken televisions: [what it does, how long, good for] ----------------------------------------------------------------------------------
export const FAULTS_ = [
  ['A second you hits again, half a second later.', '9 seconds', 'big ones.'], ['Everything stops, except you.', '3 seconds', 'hitting a lot and stepping away.'],
  ['A band of noise runs through the picture at your height. Whoever is in it is dizzy, and shots become slow.', '7 seconds', 'things that shoot.'], ['You jump a piece forward, through walls too. Costs only a third.', 'at once', 'getting out, and getting in.'],
  ['Your colours run out behind you, and they burn.', '7 seconds', 'running in circles.'], ['Everything gets hit and shots are wiped. If you fall out at the bottom, you come in again at the top.', '8 seconds', 'full rooms, and falling.'],
  ['Half of every hit misses you.', '9 seconds', 'when you have to go through.'], ['Four seconds back, with the ribbon you had then.', 'at once', 'the bite you just got.'],
  ['You are twice as fast.', '6 seconds', 'running past everything.'], ['Walk out of the picture at the edge, and into the next room.', '8 seconds', 'finding short cuts.'],
  ['Boom. Everything flies away from you, shots are wiped.', 'at once', 'when they are all around you.'], ['Leaves a hot copy of you behind. They attack that one.', '9 seconds', 'getting your breath back.'],
  ['The whole room turns white. Everything gets hit hard and nobody sees you.', '3 seconds', 'full rooms.'], ['You are snow. Nobody can see you.', '7 seconds', 'walking through.'],
  ['The room tips the way you look, and they slide into the wall.', '3 seconds', 'many of them on one floor.'], ['Cuts everything that stands on the floor.', 'at once', 'everything without wings.'],
  ['They only see each other, and fight.', '9 seconds', 'watching.'], ['Takes away their tricks. They only walk. Big ones take double.', '10 seconds', 'big ones.'],
  ['The nearest one becomes your friend and fights for you.', '23 seconds', 'a strong one.'], ['They move at a third of their speed.', '7 seconds', 'learning when they bite.']];
export const THANKS = 'This manual is set in Night Drop, drawn for this shop, and in Atkinson Hyperlegible by the Braille Institute (SIL Open Font License). The list of controllers comes from the community behind SDL_GameControllerDB.';
