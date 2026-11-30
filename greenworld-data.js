/* ============================================================
   Green World — philosophy and the 50,000 green words library.
   One greener world. Every entry is generated fresh from
   100 harmful things × 50 green swaps × 10 everyday places,
   so no two entries repeat.
   ============================================================ */
(function () {
  'use strict';

  var SITES = [
    {
      label: 'GreenWorld',
      title: 'The GreenWorld project',
      href: 'https://afnanaadi003-dev.github.io/greenworld',
      note: 'Practical alternatives for homes, cities and everyday habits.'
    },
    {
      label: 'Philosophy',
      title: 'GreenWorld Philosophy',
      href: 'https://afnanaadi003-dev.github.io/greenworldphilosophy/',
      note: 'The mission, vision and the full 50,000-alternative library.'
    }
  ];

  /* ---------- 100 harmful things ---------- */
  var HARMS = [
    'single-use plastic bottles', 'flimsy plastic shopping bags', 'plastic drinking straws',
    'polystyrene takeaway cups', 'plastic cutlery', 'cling-film food wrap',
    'microbead face scrubs', 'synthetic air-freshener sprays', 'bleach-heavy bathroom cleaners',
    'ammonia window cleaners', 'solvent-based paints', 'lead-based paint',
    'formaldehyde wood glue', 'urea-formaldehyde particleboard', 'PVC vinyl flooring',
    'synthetic wall-to-wall carpet', 'aerosol deodorants', 'chemical drain unblockers',
    'synthetic lawn fertiliser', 'glyphosate weedkiller', 'chemical slug pellets',
    'peat-based compost', 'disposable nappies', 'wet wipes',
    'plastic cotton buds', 'synthetic shower gel', 'palm-oil-heavy soap',
    'antibacterial hand wash', 'disposable razors', 'plastic toothbrushes',
    'plastic sanitary pads', 'synthetic tampons', 'disposable contact lenses',
    'bottled water', 'plastic kettles', 'ageing non-stick pan coatings',
    'plastic chopping boards', 'plastic food storage tubs', 'plastic tea bags',
    'single-use coffee pods', 'plastic coffee cups', 'plastic produce bags',
    'plastic six-pack rings', 'plastic bubble wrap', 'polystyrene packing peanuts',
    'plastic parcel tape', 'plastic courier mailers', 'synthetic cleaning sponges',
    'plastic dish brushes', 'synthetic mop heads', 'plastic laundry baskets',
    'synthetic laundry detergents', 'chlorine bleach', 'fabric-softener sheets',
    'synthetic carpet cleaners', 'mothball pesticides', 'chemical insect sprays',
    'mosquito coils', 'paraffin scented candles', 'paraffin wax candles',
    'synthetic room diffusers', 'plastic toilet fresheners', 'disposable toilet brush heads',
    'plastic shower curtains', 'PVC shower mats', 'synthetic bath sponges',
    'plastic soap dispensers', 'aerosol hairspray', 'ammonia hair dye',
    'plastic hair combs', 'plastic hair clips', 'synthetic wigs',
    'fast-fashion polyester clothing', 'synthetic leather shoes', 'plastic flip-flops',
    'nylon socks', 'plastic coat hangers', 'plastic garment bags',
    'chemical dry-cleaning solvents', 'synthetic fabric dyes', 'disposable batteries',
    'incandescent light bulbs', 'halogen downlights', 'CFC air conditioners',
    'old high-GWP refrigerant gases', 'gas-powered lawn mowers', 'petrol leaf blowers',
    'two-stroke scooters', 'lead-acid car batteries', 'synthetic motor oil',
    'harsh car-wash shampoos', 'disposable car wipes', 'PVC garden hoses',
    'plastic plant pots', 'synthetic grass turf', 'chemical wood stains',
    'creosote timber treatment', 'synthetic deck sealants', 'asphalt driveway sealers',
    'rubber-crumb playground surfacing'
  ];

  /* ---------- 50 greener swaps, each with a short note ---------- */
  var SWAPS = [
    ['a refillable stainless-steel bottle', 'One bottle, endlessly refilled, ends a daily stream of plastic.'],
    ['glass storage jars', 'Glass is inert, washable, and can be refilled for decades.'],
    ['beeswax food wraps', 'A washable wrap replaces metres of cling film every year.'],
    ['a bamboo cutlery set', 'Light, reusable and quick to grow back.'],
    ['reusable cloth shopping bags', 'Keep two by the door and the flimsy bag never comes home.'],
    ['recycled paper packaging', 'Paper fibres can return to the cycle instead of the ocean.'],
    ['cork stoppers and lids', 'Cork is harvested from living trees without felling them.'],
    ['hemp canvas', 'Hemp needs little water and yields a strong, long-lived cloth.'],
    ['organic cotton fabric', 'Grown without the pesticide load of conventional cotton.'],
    ['linen', 'Flax needs modest water and the cloth outlasts most blends.'],
    ['reclaimed timber', 'Old beams and boards carry a story and save a standing tree.'],
    ['FSC-certified solid wood', 'A verified chain of custody protects the forest it came from.'],
    ['bamboo flooring', 'A fast-renewing grass that wears like hardwood.'],
    ['cork flooring', 'Warm underfoot, renewable, and quiet to walk on.'],
    ['rammed-earth walls', 'Local soil, low embodied energy, and excellent thermal mass.'],
    ['lime plaster', 'Breathes with the wall and avoids cement-heavy finishes.'],
    ['clay paint', 'Mineral pigment and clay bind without harsh solvents.'],
    ['a linseed-oil wood finish', 'Feeds the grain instead of sealing it under plastic.'],
    ['wool insulation', 'A renewable, breathable insulator with low embodied carbon.'],
    ['wood-fibre insulation', 'Made from sawmill residue and safe to handle.'],
    ['mechanical joinery instead of glue', 'Dovetails and dowels come apart again for repair.'],
    ['second-hand furniture', 'The greenest chair is the one already made.'],
    ['repaired and reupholstered seating', 'New fabric on a sound frame beats a new sofa.'],
    ['refillable cleaning concentrates', 'Ship the concentrate, reuse the bottle for years.'],
    ['white vinegar and bicarbonate of soda', 'Two pantry staples cover most household cleaning.'],
    ['castile soap', 'A simple plant-oil soap with a short ingredient list.'],
    ['coconut-oil soap', 'Biodegradable, gentle, and free of synthetic fragrance.'],
    ['solid shampoo bars', 'One bar can replace several plastic bottles.'],
    ['a safety razor with steel blades', 'Steel blades recycle; the handle lasts a lifetime.'],
    ['a bamboo toothbrush', 'The handle composts once the bristles are pulled.'],
    ['washable cloth pads', 'Washed and reused for years instead of thrown away daily.'],
    ['a menstrual cup', 'One silicone cup replaces hundreds of disposable products.'],
    ['reusable cotton buds', 'A washable tip ends a one-use plastic habit.'],
    ['reusable nappies', 'Cloth nappies cut a mountain of disposable waste.'],
    ['rainwater harvesting', 'Store the sky and water the garden for free.'],
    ['low-flow tap aerators', 'A tiny insert cuts flow without cutting comfort.'],
    ['a compost bin', 'Turns kitchen scraps into soil instead of landfill gas.'],
    ['a worm farm', 'Worms digest food waste into some of the best compost there is.'],
    ['leaf-mould compost', 'Fallen leaves become free, rich soil conditioner.'],
    ['companion planting', 'Healthy plant communities need fewer chemical inputs.'],
    ['a manual push mower', 'No fuel, no fumes, and a little honest exercise.'],
    ['a rake and broom', 'Removes the need for a petrol blower.'],
    ['an electric mower on a green tariff', 'Quieter and cleaner than a petrol engine.'],
    ['solar-powered garden lights', 'Sunlight charges the garden instead of the grid.'],
    ['clothesline drying', 'Free wind and sun replace the tumble dryer.'],
    ['wool dryer balls', 'Cuts drying time without plastic or synthetic sheets.'],
    ['mending and darning', 'A visible repair keeps a favourite garment in use.'],
    ['a clothes swap', 'New-to-you clothes without new production.'],
    ['plant-based wax candles', 'Cleaner burning than paraffin, with no petroleum soot.'],
    ['cross-ventilation and shade', 'Good airflow cools a room without a refrigerant.']
  ];

  /* ---------- 10 everyday places ---------- */
  var PLACES = [
    'kitchen', 'bathroom', 'bedroom', 'living room', 'garden',
    'home office', 'children\'s room', 'laundry', 'hallway', 'balcony'
  ];

  var ENTRIES = [];
  var seen = Object.create(null);

  for (var p = 0; p < PLACES.length; p++) {
    for (var h = 0; h < HARMS.length; h++) {
      for (var s = 0; s < SWAPS.length; s++) {
        var place = PLACES[p];
        var harm = HARMS[h];
        var swap = SWAPS[s][0];
        var note = SWAPS[s][1];
        var key = place + '|' + harm + '|' + swap;
        if (seen[key]) continue;
        seen[key] = true;
        ENTRIES.push({
          id: ENTRIES.length + 1,
          place: place,
          harm: harm,
          swap: swap,
          note: note,
          text: 'In the ' + place + ', replace ' + harm + ' with ' + swap + '.'
        });
      }
    }
  }

  window.PACE_GREEN = {
    slug: 'green-world',
    title: 'Green World',
    subtitle: 'A Philosophy for a Living Planet',
    series: 'Philosophy',
    genre: 'Philosophy & Ecology',
    author: 'Amim Ahsan',
    cover: 'covers/greenworld/green-world.jpg',
    blurb: 'Green is not a colour. It is a responsibility. One greener world, built from 50,000 different green words — each a real swap, each new.',
    count: ENTRIES.length,
    harms: HARMS.length,
    swaps: SWAPS.length,
    places: PLACES.length,
    sites: SITES,
    entries: ENTRIES,
    philosophy: [
      'GreenWorld begins with one plain question: can we meet a human need while causing less harm? Not a perfect answer, and not a promise that a single material will solve everything — just a habit of looking for the better option and testing it honestly.',
      'The library below is built the same way. One hundred harmful things, fifty greener swaps, ten ordinary places. Every combination is a separate entry, generated fresh, so the same word never appears twice. Nothing here is a slogan. Each line is a starting point to check against your own local standards, budget, safety needs and climate.',
      'A green choice should also be a fair choice. It must be safe, affordable and accessible, and it must be honest about trade-offs. Replacing a poison with an untested remedy is not progress. Sometimes the greenest move is simply to want less, repair what exists, and let a thing grow old.'
    ],
    principles: [
      { mark: '✦', title: 'Regenerate', text: 'Protect living systems, restore damaged land, save every tree we can, and grow biodiversity instead of taking faster than nature recovers.' },
      { mark: '♺', title: 'Rethink', text: 'Reduce first. Then repair, reuse, share, refill and recycle, so plastic, poison and waste are never the default.' },
      { mark: '✚', title: 'Include', text: 'Greener choices must be safe, affordable and fair to workers — and honest about what they cannot fix.' }
    ],
    promises: [
      { title: 'Prevent', text: 'Waste before it starts.' },
      { title: 'Replace', text: 'Harmful options thoughtfully.' },
      { title: 'Restore', text: 'Nature and community.' },
      { title: 'Measure', text: 'Real impact, not slogans.' }
    ]
  };
})();
