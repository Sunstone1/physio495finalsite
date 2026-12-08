import type { Achievement, PhysiologyConcept } from "../types/game";

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "everest_summiteer",
    title: "Everest Survivor",
    description: "Finish Summit Everest alive while keeping enough oxygen going to your brain.",
    category: "survival",
    criteriaText: "Survive Summit Everest",
  },
  {
    id: "desert_thermoregulator",
    title: "Desert Cool Head",
    description: "Cross the Desert without overheating or running out of body salt.",
    category: "survival",
    criteriaText: "Survive Desert Survival",
  },
  {
    id: "deep_baroreflex",
    title: "Deep Water Pro",
    description: "Complete The Deep safely without blacking out near the surface.",
    category: "survival",
    criteriaText: "Survive The Deep",
  },
  {
    id: "ultra_endurance",
    title: "100-Mile Finisher",
    description: "Finish The Ultramarathon without hitting an empty energy tank.",
    category: "survival",
    criteriaText: "Survive The Ultramarathon",
  },
  {
    id: "arctic_thermogenesis",
    title: "Arctic Ice Survivor",
    description: "Survive the Arctic by protecting your body heat and shivering fuel.",
    category: "survival",
    criteriaText: "Survive Arctic Survival",
  },
  {
    id: "wise_retreat",
    title: "Smart Turn-Around",
    description: "Listen to your body's warning signs and turn back safely before collapsing.",
    category: "physiology",
    criteriaText: "Finish with a Safe Turn-Around ending",
  },
  {
    id: "optimal_homeostasis",
    title: "Body Balance Master",
    description: "Complete an expedition keeping your body systems steady and balanced.",
    category: "mastery",
    criteriaText: "Earn a Body Balance Mastered ending",
  },
  {
    id: "physiologist_tier",
    title: "Hard Mode Explorer",
    description: "Survive any expedition on Hard (Physiologist) difficulty.",
    category: "mastery",
    criteriaText: "Survive any quest on Hard difficulty",
  },
  {
    id: "hydration_guardian",
    title: "Hydration Hero",
    description: "Finish a survived quest with at least 85% Body Water remaining.",
    category: "physiology",
    criteriaText: "Finish with >= 85% Body Water",
  },
  {
    id: "knowledge_scholar",
    title: "Body Science Whiz",
    description: "Score 400 or more Body Knowledge points in a single quest.",
    category: "physiology",
    criteriaText: "Reach >= 400 Knowledge Score",
  },
  {
    id: "five_environments",
    title: "World Limit Explorer",
    description: "Survive all five extreme environments on Earth.",
    category: "mastery",
    criteriaText: "Survive Everest, Desert, Deep, Ultramarathon, and Arctic",
  },
  {
    id: "zero_panic",
    title: "Steady Vitals",
    description: "Finish a quest with zero vital signs in the Danger zone.",
    category: "physiology",
    criteriaText: "Finish with no Danger warnings",
  },
];

export const PHYSIOLOGY_CONCEPTS: PhysiologyConcept[] = [
  {
    id: "daltons_law_altitude",
    title: "Why High Air Feels Thin (Air Pressure & Oxygen)",
    system: "Breathing & High Altitude",
    keyFormulaOrPrinciple: "Less Air Pressure = Less Oxygen Pushed Into Your Blood",
    mechanismSummary:
      "The air on Mount Everest still has 21% oxygen, just like at the beach. The problem is that air pressure is way lower—only about one-third of normal—so there is much less force pushing oxygen from your lungs into your blood.",
    expeditionRelevance:
      "At the top of Everest (8,849 m), every breath delivers about a third of the oxygen your body normally gets.",
    simulationNote:
      "The game calculates air pressure from your altitude and updates your Blood Oxygen (SpO2) realistically.",
  },
  {
    id: "hypoxic_ventilatory_response",
    title: "Fast Breathing & Adjusting to Altitude",
    system: "Breathing & High Altitude",
    keyFormulaOrPrinciple: "Faster Breathing -> More Oxygen In, More Water Lost",
    mechanismSummary:
      "When blood oxygen drops, sensors in your neck tell you to breathe faster and deeper. Over several days, your kidneys adjust your blood chemistry so your body stays comfortable breathing fast. Meanwhile, all that heavy breathing dries you out fast.",
    expeditionRelevance:
      "Drinking extra fluids at altitude replaces the water you breathe out into dry mountain air.",
    simulationNote:
      "Higher Altitude Adjustment boosts oxygen pickup, while heavy breathing drains Body Water.",
  },
  {
    id: "hape_pulmonary_vasoconstriction",
    title: "Climbing Too Fast & Fluid in the Lungs",
    system: "Breathing & High Altitude",
    keyFormulaOrPrinciple: "Rushing Upward -> High Lung Blood Pressure -> Fluid Leaks",
    mechanismSummary:
      "Normally, lung blood vessels squeeze shut in areas with low oxygen. If you climb too high too fast, pressure spikes inside lung blood vessels and pushes fluid into the air sacs (altitude lung fluid, or HAPE). Going down to lower ground is the best cure.",
    expeditionRelevance:
      "Pacing your climb prevents dangerous fluid buildup in the lungs and brain.",
    simulationNote:
      "Sprinting uphill in thin air sharply drops Blood Oxygen and spikes Tiredness.",
  },
  {
    id: "bohr_effect",
    title: "How Heat & Acid Help Muscles Grab Oxygen (Bohr Effect)",
    system: "Breathing & High Altitude",
    keyFormulaOrPrinciple: "Warmer / Working Muscles -> Blood Drops Off Oxygen Easier",
    mechanismSummary:
      "Red blood cells carry oxygen on hemoglobin. When muscles get warm and build up lactic acid during exercise, hemoglobin lets go of oxygen more easily right where muscles need it most.",
    expeditionRelevance:
      "Helpful in working legs, though extreme overheating or exhaustion makes it slightly harder for blood to pick up oxygen in thin mountain air.",
    simulationNote:
      "Body temperature and tiredness gently shift how easily blood loads oxygen.",
  },
  {
    id: "frank_starling_hypovolemia",
    title: "Why Dehydration Makes Your Heart Beat Faster",
    system: "Heart & Body Fluids",
    keyFormulaOrPrinciple: "Less Water -> Less Blood Volume -> Heart Beats Faster to Keep Up",
    mechanismSummary:
      "Blood is mostly water. When you sweat heavily without drinking, your blood volume shrinks. Each heartbeat pumps less blood, so your heart has to beat much faster just to keep blood pressure steady.",
    expeditionRelevance:
      "This 'heart rate drift' is a major warning sign in deserts and long races.",
    simulationNote:
      "Whenever Body Water drops below 92%, Heart Rate rises automatically and Blood Pressure falls.",
  },
  {
    id: "evaporative_cooling_limit",
    title: "How Sweat Cools You Down (And When It Stops)",
    system: "Body Temperature",
    keyFormulaOrPrinciple: "Evaporating Sweat Removes Heat — If You Have Water Left",
    mechanismSummary:
      "When the air around you is hotter than your skin, sweating is the only way your body can cool down. If you run too low on water, your body slows down sweating to save blood pressure—causing your Body Temp to shoot up.",
    expeditionRelevance:
      "Never ration water in your bottle while your body is overheating—drinking keeps cooling alive.",
    simulationNote:
      "Low Body Water slows down sweat cooling and makes Body Temp climb faster in hot quests.",
  },
  {
    id: "hyponatremia_osmolarity",
    title: "Too Much Plain Water Without Salt (Low Blood Salt)",
    system: "Heart & Body Fluids",
    keyFormulaOrPrinciple: "Heavy Sweating + Plain Water Only = Diluted Blood Salt",
    mechanismSummary:
      "Sweat contains both water and salt (sodium). If you sweat for hours and only chug plain water with zero salt, your blood salt gets watered down. Water then rushes into your cells and makes them swell—especially dangerous in the brain.",
    expeditionRelevance:
      "Pair water with salty snacks or electrolyte packets during desert crossings and long runs.",
    simulationNote:
      "Drinking plain water without salt lowers your Blood Salt level in Desert and Ultramarathon quests.",
  },
  {
    id: "shivering_thermogenesis",
    title: "Shivering Burns Sugar Fuel to Make Heat",
    system: "Body Temperature",
    keyFormulaOrPrinciple: "Shivering Uses Up to 5x Energy — Needs Stored Sugar Fuel",
    mechanismSummary:
      "In freezing weather, your body narrows blood vessels in your fingers and toes to keep warm blood near your heart and brain. Then your muscles shiver rapidly to make heat—burning through stored sugar (glycogen) very quickly.",
    expeditionRelevance:
      "If your Stored Energy drops too low in the Arctic, shivering stops and Body Temp drops fast.",
    simulationNote:
      "When Stored Energy falls below 18%, shivering heat drops sharply in cold quests.",
  },
  {
    id: "cold_water_conduction",
    title: "Wet Clothes Drain Heat 25x Faster",
    system: "Body Temperature",
    keyFormulaOrPrinciple: "Water Pulls Body Heat Away ~25x Faster Than Dry Air",
    mechanismSummary:
      "Dry clothes trap warm air pockets around your skin. Water replaces those air pockets and pulls heat out 25 times faster. If you fall into icy water or sweat heavily in winter, wet clothes become dangerous.",
    expeditionRelevance:
      "After getting wet in the Arctic, stop behind cover and swap into dry layers right away.",
    simulationNote:
      "Garment Wetness multiplies how fast your Body Temp falls in cold air.",
  },
  {
    id: "glycogen_depletion_wall",
    title: "Hitting the Wall (Running Out of Sugar Fuel)",
    system: "Energy & Fuel",
    keyFormulaOrPrinciple: "Muscles & Brain Need Stored Sugar (Glycogen) for Fast Power",
    mechanismSummary:
      "Your body stores quick-burn sugar (glycogen) in muscles and the liver. When that tank runs empty, your body switches to burning fat—which releases energy much more slowly—making your legs feel like lead and your thinking foggy.",
    expeditionRelevance:
      "Steady carbs (30–60g per hour) keep both your muscles and brain running smoothly.",
    simulationNote:
      "Low Stored Energy spikes Tiredness and weakens cold defense.",
  },
  {
    id: "mammalian_diving_reflex",
    title: "The Water-Saving Diving Reflex",
    system: "Deep Water & Pressure",
    keyFormulaOrPrinciple: "Cold Water on Face + Breath Hold -> Slower Heartbeat",
    mechanismSummary:
      "When cold water touches your face while holding your breath, a nerve signal tells your heart to slow down and sends blood mainly to your heart and brain. This saves oxygen underwater.",
    expeditionRelevance:
      "Staying calm and gliding smoothly keeps this oxygen-saving reflex working; panic breaks it.",
    simulationNote:
      "Calm diving lowers Heart Rate and protects Blood Oxygen at depth.",
  },
  {
    id: "boyles_law_blackout",
    title: "Why Fast Breathing Before a Dive Causes Blackout",
    system: "Deep Water & Pressure",
    keyFormulaOrPrinciple: "CO2 (Not Low Oxygen) Triggers Your Urge to Breathe",
    mechanismSummary:
      "Your brain tells you to breathe when Carbon Dioxide (CO2) builds up—not when oxygen gets low. Rapid deep breathing before a dive flushes out CO2 without adding extra oxygen. As you swim back up and water pressure drops, oxygen falls fast and you can black out without feeling breathless.",
    expeditionRelevance:
      "Never hyperventilate before breath-hold diving, and always swim up slowly through the last 10 meters.",
    simulationNote:
      "Pre-dive rapid breathing causes a steep Blood Oxygen crash near the surface.",
  },
  {
    id: "henrys_law_narcosis",
    title: "Deep Pressure & 'Underwater Drunkenness' (Narcosis)",
    system: "Deep Water & Pressure",
    keyFormulaOrPrinciple: "Higher Water Pressure -> More Gas Dissolves in Blood & Brain",
    mechanismSummary:
      "Every 10 meters underwater adds 1 full atmosphere of pressure. Deep down, high pressure forces nitrogen gas into nerve cells, making you feel dizzy or overconfident (nitrogen narcosis). Coming up too fast lets dissolved gas form dangerous bubbles.",
    expeditionRelevance:
      "Keep deep stops short, check your focus, and always rise at a steady controlled pace.",
    simulationNote:
      "Depths past 30 m raise Narcosis Load; rocketing upward adds decompression danger.",
  },
];

export const EDUCATIONAL_SOURCES = [
  {
    title: "Guyton and Hall Textbook of Medical Physiology (14th Ed.)",
    authors: "John E. Hall & Michael E. Hall",
    topics: "Heart pumping reflexes, body temperature control, water & salt balance, oxygen transport",
  },
  {
    title: "West's Respiratory Physiology: The Essentials (11th Ed.)",
    authors: "John B. West & Andrew M. Luks",
    topics: "High-altitude breathing, thin air pressure, lung blood flow, oxygen curves",
  },
  {
    title: "Wilderness Medical Society Clinical Practice Guidelines",
    authors: "WMS Consensus Panels",
    topics: "Altitude sickness, hypothermia, heat exhaustion, and low blood salt prevention",
  },
  {
    title: "NOAA Diving Manual & Undersea Medical References",
    authors: "NOAA / UHMS",
    topics: "Diving reflex, water pressure laws, nitrogen narcosis, and safe ascent",
  },
  {
    title: "ACSM Exercise and Fluid Replacement Guidelines",
    authors: "American College of Sports Medicine",
    topics: "Sweat rates, salt replacement, and carb fueling during long endurance races",
  },
];
