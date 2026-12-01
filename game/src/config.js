// Sunny Acres: Four Seasons — shared tuning and layout constants.
// One file, one job: every number the rest of the game agrees on lives here.

'use strict';

var SunnyConfig = (function () {
  var W = 1280;
  var H = 720;

  // A day lasts 20 seconds of play; five days make a season; four seasons
  // make the whole run, twenty days from the first spring morning.
  var DAY_SECONDS = 20;
  var DAYS_PER_SEASON = 5;
  var SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
  var TOTAL_DAYS = 20;

  var GOAL_COINS = 1200;
  var START_COINS = 60;
  var START_SEEDS = 6;

  // The can holds six waterings. One watering pours three water units onto
  // a plot, and a plot drinks one unit every three seconds while it grows.
  // The pond refills the can at one unit a second.
  var CAN_CAPACITY = 6;
  var WATER_PER_POUR = 3;
  var WATER_DRAIN_SECONDS = 3;
  var REFILL_PER_SECOND = 1;

  // A crop left dry for this long withers and must be dug out with the spade.
  var WITHER_DRY_SECONDS = 30;

  // Aphids start landing on day two. Each one stalls its plot until squashed.
  var APHID_FIRST_DAY = 2;
  var APHID_MIN_GAP = 7;
  var APHID_MAX_GAP = 13;
  var APHID_SQUASH_COINS = 3;

  // Harvests chained inside three seconds build a combo, up to double value.
  var COMBO_WINDOW_SECONDS = 3;
  var COMBO_STEP = 0.1;
  var COMBO_MAX = 2.0;

  // Crops. growthSeconds is watered seconds from seed to ripe. affinity
  // lists the seasons a crop loves; outside them it grows at half speed.
  // sell is what one ripe crop pays at the market stall.
  var CROPS = {
    carrot: {
      key: '1', name: 'Carrot', color: '#e8712a', leaf: '#3f9e4d',
      growthSeconds: 9, sell: 10, affinity: ['Spring', 'Summer', 'Autumn', 'Winter']
    },
    tomato: {
      key: '2', name: 'Tomato', color: '#d93a2b', leaf: '#2f8f3e',
      growthSeconds: 13, sell: 18, affinity: ['Spring', 'Summer']
    },
    pumpkin: {
      key: '3', name: 'Pumpkin', color: '#ef7d1a', leaf: '#2e7d32',
      growthSeconds: 18, sell: 26, affinity: ['Summer', 'Autumn']
    },
    kale: {
      key: '4', name: 'Kale', color: '#2e7d4f', leaf: '#1f6b3a',
      growthSeconds: 14, sell: 20, affinity: ['Autumn', 'Winter']
    }
  };
  var CROP_ORDER = ['carrot', 'tomato', 'pumpkin', 'kale'];

  // Layout on the 1280x720 canvas.
  var LAYOUT = {
    topBar: 64,
    timerBar: 8,
    side: 200,
    gardenX: 216,
    gardenY: 92,
    plotW: 160,
    plotH: 118,
    plotGapX: 14,
    plotGapY: 14,
    cols: 6,
    rows: 4,
    pond: { x: 1180, y: 662, r: 48 },
    messageY: 640
  };

  // Season palettes, used by the renderer for sky, ground and accents.
  var SEASON_STYLE = {
    Spring: { skyTop: '#aee3f5', skyBottom: '#e8f7d9', ground: '#7cbf5a', accent: '#f7a8c4' },
    Summer: { skyTop: '#7ec8f2', skyBottom: '#fdf3c0', ground: '#69b34a', accent: '#ffd23e' },
    Autumn: { skyTop: '#f2c184', skyBottom: '#fbe8c8', ground: '#a8a04b', accent: '#e8712a' },
    Winter: { skyTop: '#b9cfe0', skyBottom: '#eef3f7', ground: '#cdd8c2', accent: '#7fb3d5' }
  };

  return {
    W: W, H: H,
    DAY_SECONDS: DAY_SECONDS,
    DAYS_PER_SEASON: DAYS_PER_SEASON,
    SEASONS: SEASONS,
    TOTAL_DAYS: TOTAL_DAYS,
    GOAL_COINS: GOAL_COINS,
    START_COINS: START_COINS,
    START_SEEDS: START_SEEDS,
    CAN_CAPACITY: CAN_CAPACITY,
    WATER_PER_POUR: WATER_PER_POUR,
    WATER_DRAIN_SECONDS: WATER_DRAIN_SECONDS,
    REFILL_PER_SECOND: REFILL_PER_SECOND,
    WITHER_DRY_SECONDS: WITHER_DRY_SECONDS,
    APHID_FIRST_DAY: APHID_FIRST_DAY,
    APHID_MIN_GAP: APHID_MIN_GAP,
    APHID_MAX_GAP: APHID_MAX_GAP,
    APHID_SQUASH_COINS: APHID_SQUASH_COINS,
    COMBO_WINDOW_SECONDS: COMBO_WINDOW_SECONDS,
    COMBO_STEP: COMBO_STEP,
    COMBO_MAX: COMBO_MAX,
    CROPS: CROPS,
    CROP_ORDER: CROP_ORDER,
    LAYOUT: LAYOUT,
    SEASON_STYLE: SEASON_STYLE
  };
})();
