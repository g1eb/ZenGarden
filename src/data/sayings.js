// Short sayings, a few for each kind of tile: the slip of paper in the fortune
// cookie. A tile is given one when it is drawn and keeps it for good.
export const SAYINGS = {
  gravel: [
    'A calm mind is drawn one line at a time.',
    'Nothing to fix right now. Just this breath.',
    'You are allowed to go slowly.',
    'Today, simple is enough.',
  ],
  rings: [
    'Your calm spreads further than you think.',
    'Small kindnesses ripple outward.',
    'Start where you are. The circle widens on its own.',
    'What you give attention to grows.',
  ],
  rock: [
    'You are steadier than you feel.',
    'Stay put for a moment. The world can wait.',
    'You have weathered every day so far.',
    'Stillness is also a way forward.',
  ],
  'two-rocks': [
    'Good company makes the path shorter.',
    'Someone is glad you exist. Probably several someones.',
    'You do not have to carry it alone.',
    'Big or small, you belong right where you are.',
  ],
  'moss-rocks': [
    'Soft things grow on patient ones.',
    'Give it time. Good things are slow.',
    'Rest is part of the work.',
    'You are growing, even when it does not show.',
  ],
  pebbles: [
    'Rough edges smooth out. Yours are already.',
    'Little by little is how everything gets done.',
    'A small step still counts as the way.',
    'You are one of a kind in a very large river.',
  ],
  grass: [
    'Bend a little. You will not break.',
    'Let the wind do the worrying.',
    'You can be gentle and strong at once.',
    'Sway today. Stand tall tomorrow.',
  ],
  'dry-stream': [
    'Even an empty riverbed knows the way to the sea.',
    'The quiet seasons shape you too.',
    'What is meant for you will find its way.',
    'Trust the path, even when it is dry.',
  ],
  bonsai: [
    'Small does not mean unfinished.',
    'A little care every day shapes a whole life.',
    'You are being tended, even now.',
    'Great things fit in small pots.',
  ],
  pine: [
    'Stay green through every season.',
    'Deep roots, easy mind.',
    'You have stood through storms before.',
    'Grow at your own pace. The pine does.',
  ],
  maple: [
    'Change looks good on you.',
    'Letting go can be beautiful.',
    'Every season of you is worth seeing.',
    'Your colours are showing. Keep them.',
  ],
  bamboo: [
    'Bend with the wind and rise again.',
    'Hollow is not empty. It is room to grow.',
    'You are tougher than you look.',
    'Grow quietly. Surprise everyone.',
  ],
  lantern: [
    'A little light is plenty for the next step.',
    'You brighten more rooms than you know.',
    'Keep your lamp lit. Someone is finding their way by it.',
    'The dark is only the part before the glow.',
  ],
  basin: [
    'Wash the day from your hands. Begin again.',
    'You already have enough.',
    'Bow low, and the water comes to meet you.',
    'A clear mind starts with one cool sip.',
  ],
  'lily-pond': [
    'Bloom where the water is still.',
    'You float better than you think.',
    'Beautiful things rise from muddy places.',
    'Rest on the surface for a while.',
  ],
  'pine-pond': [
    'Look at your reflection kindly.',
    'Still water shows you as you are: enough.',
    'Shade and water. You deserve both.',
    'Sit a while. The pond is not going anywhere.',
  ],
  'stone-pagoda': [
    'Build yourself one small level at a time.',
    'Balance is something you practise, not something you have.',
    'What you stack with care will stand.',
    'You are further up than when you started.',
  ],
  bridge: [
    'You will cross it when you come to it, and you will cross it well.',
    'Every bridge was once only a wish to reach the other side.',
    'The other side is closer than it looks.',
    'Pause halfway and enjoy the view.',
  ],
  buddha: [
    'Peace is not somewhere else.',
    'You are already what you were hoping to become.',
    'Smile first. The reasons will catch up.',
    'Be kind, starting with yourself.',
  ],
  'tea-house': [
    'There is time for one more cup.',
    'This moment will only happen once. Lucky you are here for it.',
    'A warm drink and a quiet room fix more than you would think.',
    'You are always welcome here.',
  ],
  pagoda: [
    'Old does not mean finished.',
    'You are built to last.',
    'Stand tall. You have a long view from here.',
    'What is made slowly is made well.',
  ],
  'shishi-odoshi': [
    'Fill up, tip over, begin again. That is the rhythm.',
    'It is fine to empty out now and then.',
    'Patience always makes its sound in the end.',
    'One knock at a time, the hours pass gently.',
  ],
  koi: [
    'Keep swimming. The current is with you today.',
    'A koi that keeps going becomes a dragon.',
    'Good fortune is circling back to you.',
    'You move through life more gracefully than you know.',
  ],
  waterfall: [
    'Let it all pour off you.',
    'Water never worries about the rocks.',
    'Whatever falls today will flow tomorrow.',
    'Keep moving and nothing stays heavy for long.',
  ],
  cherry: [
    'How lucky. Something lovely has bloomed for you.',
    'You are someone’s favourite thing to see.',
    'This moment is brief and lovely, and so are you.',
    'Today a little luck is falling your way.',
  ],
  azalea: [
    'Go ahead and bloom all at once.',
    'You bring colour to wherever you are planted.',
    'A little brightness is never too much.',
    'Spring keeps its promises, and so do you.',
  ],
  camellia: [
    'You bloom even in the cold months.',
    'Grace is strength that stayed gentle.',
    'Something lovely is opening for you, right on time.',
    'Quiet beauty is still beauty.',
  ],
  peony: [
    'Take up space. You were made to unfold.',
    'Good fortune likes the look of you.',
    'Open slowly, then all the way.',
    'You are allowed to be a little extravagant today.',
  ],
  lotus: [
    'You rise clean out of whatever you came through.',
    'Still water, open heart.',
    'The mud was only ever the beginning.',
    'Unfold one petal at a time.',
  ],
  neko: [
    'Find the sunny spot and stay in it a while.',
    'Luck has curled up beside you today.',
    'Stretch, yawn, begin again. No hurry.',
    'You are allowed to do nothing, beautifully.',
  ],
  shiba: [
    'Somebody is always happy to see you.',
    'Greet today like an old friend at the door.',
    'Be loyal to what makes your tail wag.',
    'A short walk fixes more than you would think.',
  ],
};

export const sayingOf = (tile) => {
  const list = SAYINGS[tile.type] || SAYINGS.rock;
  return list[tile.say % list.length];
};
