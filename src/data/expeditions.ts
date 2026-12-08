import type { Expedition } from "../types/game";

export const EXPEDITIONS: Expedition[] = [
  {
    id: "everest",
    title: "Summit Everest",
    subtitle: "8,849 m · Thin Air, High Altitude & Oxygen",
    imagePath: "/src/assets/images/expedition_everest_1796165013509.jpg",
    accentColor: "#38BDF8",
    primarySystems: [
      "Breathing & Oxygen",
      "Adjusting to Thin Air",
      "Preventing Fluid in Lungs",
    ],
    summary:
      "Climb from Camp 1 up into the Death Zone where air pressure drops to one-third of normal, managing your pace, drinking water, and bottled oxygen.",
    initialVitals: {
      hr: 84,
      sbp: 124,
      dbp: 78,
      spo2: 88.5,
      coreTemp: 36.8,
      hydration: 92,
      glycogen: 90,
      fatigue: 12,
    },
    initialEnvironment: {
      ambientTempC: -12,
      altitudeM: 5900,
      inspiredPo2MmHg: 71.4,
      acclimatizationPct: 32,
    },
    initialInventory: [
      {
        id: "ev_o2",
        name: "Bottled Oxygen Tank",
        category: "respiratory",
        quantity: 2,
        maxQuantity: 2,
        description: "Extra oxygen mask boost for thin mountain air.",
        physiologicalAction: "+10% Blood Oxygen, calms Heart Rate (-10 bpm)",
        effect: {
          spo2Delta: 10,
          hrDelta: -10,
          fatigueDelta: -6,
          explanation: "Puts more oxygen into your lungs right away so your heart doesn't have to race as hard.",
        },
      },
      {
        id: "ev_diamox",
        name: "Altitude Pill (Diamox)",
        category: "respiratory",
        quantity: 1,
        maxQuantity: 1,
        description: "Helps your body adjust faster to high, thin mountain air.",
        physiologicalAction: "+18% Altitude Adjustment, +4% Blood Oxygen",
        effect: {
          acclimatizationDelta: 18,
          spo2Delta: 4,
          hydrationDelta: -3,
          explanation: "Helps your kidneys balance blood chemistry so you naturally breathe deeper in thin air.",
        },
      },
      {
        id: "ev_ors",
        name: "Warm Salt-Sugar Drink",
        category: "hydration",
        quantity: 2,
        maxQuantity: 2,
        description: "500 mL warm hydration drink kept inside an insulated flask.",
        physiologicalAction: "+14% Body Water, +0.2 C Body Temp",
        effect: {
          hydrationDelta: 14,
          coreTempDelta: 0.2,
          explanation: "Replaces water breathed out into dry mountain air and keeps blood flowing easily.",
        },
      },
      {
        id: "ev_gel",
        name: "Quick Sugar Energy Pack",
        category: "metabolic",
        quantity: 2,
        maxQuantity: 2,
        description: "Easy-to-eat sugar gel for high-altitude climbs.",
        physiologicalAction: "+18% Stored Energy, -5% Tiredness",
        effect: {
          glycogenDelta: 18,
          fatigueDelta: -5,
          explanation: "Sugar gives your muscles more power per breath of oxygen than fat does—huge when air is thin!",
        },
      },
    ],
    scenarios: [
      {
        id: "ev_s1",
        stageNumber: 1,
        title: "The Glacial Valley Climb",
        locationLabel: "Camp 1 to Camp 2 · 6,000 m -> 6,400 m",
        telemetryTag: "Thin Air · Bright Sun Reflection",
        narrative:
          "Sunlight bounces off the snow walls around you while the air gets noticeably thinner. A clear weather window won't last forever, tempting your explorer to hurry uphill toward Camp 2.",
        vitalConditionedNotes: [
          {
            condition: (v) => v.hydration < 84,
            message: "Dry cold air and fast breathing are drying out your throat; you're losing more water than you feel.",
          },
        ],
        options: [
          {
            id: "ev_s1_a",
            label: "Climb Slow & Steady While Sipping Fluids",
            subtitle: "4-hour steady walk · Easy effort · Drink 0.6L water",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 90,
            survivalScoreDelta: 75,
            conceptId: "hypoxic_ventilatory_response",
            conceptTitle: "Paced Breathing & Water Replacement",
            intervention: {
              exertion: 0.55,
              durationHours: 3.5,
              altitudeChangeM: 500,
              ambientTempChangeC: -4,
              fluidIntakeL: 0.6,
              electrolyteLoad: 25,
              acclimatizationBoost: 18,
            },
            outcomeNarrative:
              "You take slow, rhythmic steps and pause to catch your breath while sipping warm fluids.",
            insideBodyExplanation:
              "Climbing steadily lets your lungs bring in oxygen without exhausting your breathing muscles. Drinking 0.6L replaces the water your fast breathing blows out into the dry mountain air.",
            causalChain: [
              "Steady climb -> Lungs adjust calmly to thinner air",
              "0.6L drink -> Keeps blood volume full so heart doesn't overwork",
            ],
          },
          {
            id: "ev_s1_b",
            label: "Sprint Uphill to Beat Afternoon Wind",
            subtitle: "2-hour rush · Hard effort · Skip water breaks",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 20,
            survivalScoreDelta: 35,
            conceptId: "hape_pulmonary_vasoconstriction",
            conceptTitle: "Climbing Too Fast in Thin Air",
            intervention: {
              exertion: 1.15,
              durationHours: 2.0,
              altitudeChangeM: 500,
              ambientTempChangeC: -4,
              acclimatizationBoost: 4,
            },
            outcomeNarrative:
              "You reach Camp 2 early, but collapse onto your backpack with a pounding headache and racing heart.",
            insideBodyExplanation:
              "Rushing uphill when oxygen is scarce forces your heart to pump furiously while blood pressure rises inside your lungs—triggering early altitude sickness.",
            causalChain: [
              "Hard sprint -> Muscles use up oxygen too fast",
              "Skipping water -> Thicker blood & pounding headache",
            ],
            improvementNote: "Slow, steady pacing lets your body adjust to altitude safely without shocking your lungs.",
          },
          {
            id: "ev_s1_c",
            label: "Rest Half a Day at Camp 1 First",
            subtitle: "Extra adjustment time · Low effort · Burns extra food fuel waiting",
            strategyType: "conservative",
            knowledgeQuality: "mixed",
            physiologyScoreDelta: 65,
            survivalScoreDelta: 55,
            conceptId: "daltons_law_altitude",
            conceptTitle: "Giving Your Body Time to Adjust",
            intervention: {
              exertion: 0.25,
              durationHours: 4.5,
              altitudeChangeM: 500,
              ambientTempChangeC: -5,
              fluidIntakeL: 0.4,
              acclimatizationBoost: 24,
            },
            outcomeNarrative:
              "Waiting helps your breathing feel much smoother, though sitting in the cold burns some extra energy.",
            insideBodyExplanation:
              "Extra hours before climbing give your kidneys time to balance blood chemistry so your brain lets you breathe deeper comfortably.",
            causalChain: [
              "Extra rest -> Better breathing adjustment",
              "Long cold wait -> Uses a bit more stored energy",
            ],
            improvementNote: "Great breathing adjustment, just remember to eat while resting in the cold.",
          },
        ],
        questQuestion: {
          prompt: "While climbing higher up Everest, why does breathing feel so much harder even though air still has 21% oxygen?",
          options: [
            "Lower air pressure gives less push to force oxygen into your blood",
            "Snow absorbs all the oxygen out of the mountain air",
            "Your lungs shrink to half their normal size above 5,000 meters",
          ],
          correctIndex: 0,
          explanation:
            "Correct! Air still holds 21% oxygen, but lower air pressure at high altitude means there is much less push driving oxygen from your lungs into your bloodstream.",
          bonusLabel: "Smart Pacing Bonus: +2% Blood Oxygen, +40 Knowledge",
          bonusVitals: { spo2: 2 },
        },
      },
      {
        id: "ev_s2",
        stageNumber: 2,
        title: "The Blue Ice Wall",
        locationLabel: "Camp 2 -> Camp 3 · 6,400 m -> 7,200 m",
        telemetryTag: "Very Thin Air · -18 C",
        narrative:
          "Climbing up steep blue ice past 7,000 m, you notice your breathing comes in uneven waves—several fast gasps followed by brief pauses. Food doesn't sound appetizing up here, even though your body is burning huge calories.",
        vitalConditionedNotes: [
          {
            condition: (v) => v.spo2 < 82,
            message: "Your Blood Oxygen is below 82%; your fingertips look slightly bluish.",
          },
          {
            condition: (v) => v.fatigue > 45,
            message: "Heavy legs on the steep ropes show your muscles are running short on oxygen.",
          },
        ],
        options: [
          {
            id: "ev_s2_a",
            label: "Stop to Melt Snow & Eat Warm Sugary Soup",
            subtitle: "Take a 1.5-hour break · Drink 0.8L + eat 45g carbs",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 80,
            conceptId: "bohr_effect",
            conceptTitle: "Why Carbs Help When Oxygen Is Scarce",
            intervention: {
              exertion: 0.4,
              durationHours: 2.5,
              altitudeChangeM: 800,
              ambientTempChangeC: -6,
              fluidIntakeL: 0.8,
              electrolyteLoad: 30,
              carbIntakeG: 45,
              acclimatizationBoost: 14,
            },
            outcomeNarrative:
              "Melting ice for warm carb soup steadies your breathing and warms your hands before Camp 3.",
            insideBodyExplanation:
              "Your body makes more energy per breath of oxygen when burning sugar/carbs compared to burning fat! Warm liquid also keeps blood thin enough to flow smoothly through tiny vessels.",
            causalChain: [
              "45g carbs -> More energy made per scarce oxygen breath",
              "0.8L warm drink -> Keeps blood flowing smoothly",
            ],
          },
          {
            id: "ev_s2_b",
            label: "Ignore Appetite & Push Straight to Camp 3",
            subtitle: "Skip food and water · Fast push upward",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 15,
            survivalScoreDelta: 25,
            conceptId: "frank_starling_hypovolemia",
            conceptTitle: "Altitude Dehydration & Dizziness",
            intervention: {
              exertion: 0.95,
              durationHours: 2.5,
              altitudeChangeM: 800,
              ambientTempChangeC: -6,
              acclimatizationBoost: 5,
            },
            outcomeNarrative:
              "Skipping water and food leaves you dizzy whenever you stand up at Camp 3.",
            insideBodyExplanation:
              "Fast breathing in -18 C dry air drains water out of your blood fast. Without drinking, your blood volume drops and your heart struggles to keep blood pressure steady.",
            causalChain: [
              "No water + heavy breathing -> Shrinking blood volume",
              "No carbs -> Body forced onto oxygen-hungry fat fuel",
            ],
            improvementNote: "High altitude kills your appetite, so you have to force yourself to drink and eat carbs.",
          },
          {
            id: "ev_s2_c",
            label: "Turn On Bottled Oxygen Early & Climb Steadily",
            subtitle: "Medium pace · Save leg strength using extra oxygen",
            strategyType: "conservative",
            knowledgeQuality: "mixed",
            physiologyScoreDelta: 65,
            survivalScoreDelta: 75,
            conceptId: "daltons_law_altitude",
            conceptTitle: "Early Bottled Oxygen Trade-Off",
            intervention: {
              exertion: 0.6,
              durationHours: 2.5,
              altitudeChangeM: 800,
              ambientTempChangeC: -6,
              fluidIntakeL: 0.3,
              supplementalO2Boost: 14,
              acclimatizationBoost: 4,
            },
            outcomeNarrative:
              "Breathing bottled oxygen makes the ice wall much easier, though your body slows down its own natural altitude adjustment.",
            insideBodyExplanation:
              "Extra oxygen protects your organs right away, though shielding your body from thin air slows natural adjustment for higher camps.",
            causalChain: [
              "Extra O2 -> Instant relief for heart & brain",
              "Less natural challenge -> Slower altitude adjustment",
            ],
          },
        ],
        questQuestion: {
          prompt: "At extreme altitude where oxygen is scarce, why are carbohydrates (sugars/starches) better fuel than fat?",
          options: [
            "Carbs produce more energy for each breath of oxygen you take",
            "Fat freezes solid inside your stomach above 7,000 meters",
            "Carbs turn directly into pure oxygen inside your lungs",
          ],
          correctIndex: 0,
          explanation:
            "Spot on! Burning carbohydrates gives your body roughly 8% more usable energy per liter of oxygen than burning fat—a big advantage when every breath counts.",
          bonusLabel: "Smart Fueling Bonus: +4% Stored Energy, +40 Knowledge",
          bonusVitals: { glycogen: 4 },
        },
      },
      {
        id: "ev_s3",
        stageNumber: 3,
        title: "Teammate Breathing Crisis",
        locationLabel: "Camp 3 -> South Col · 7,200 m -> 7,950 m",
        telemetryTag: "Entering Death Zone · -24 C",
        emergencyAlert:
          "EMERGENCY: A climber ahead collapses, coughing up pink frothy fluid—a classic sign of dangerous fluid buildup in the lungs (HAPE)!",
        narrative:
          "At 7,600 m, thin air makes every move exhausting. A climber just ahead begins wheezing loudly and losing balance. You need to help without pushing your own lungs over the edge.",
        vitalConditionedNotes: [
          {
            condition: (v) => v.spo2 < 78,
            message: "WARNING: Your own Blood Oxygen is low; sprinting uphill could flood your lungs too.",
          },
        ],
        options: [
          {
            id: "ev_s3_a",
            label: "Use a Rope Pulley & Help Lower Them Downhill",
            subtitle: "Work smart with ropes · Keep breathing calm",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 85,
            conceptId: "hape_pulmonary_vasoconstriction",
            conceptTitle: "Treating Lung Fluid With Descent",
            intervention: {
              exertion: 0.65,
              durationHours: 3.0,
              altitudeChangeM: 750,
              ambientTempChangeC: -6,
              fluidIntakeL: 0.4,
              electrolyteLoad: 20,
              carbIntakeG: 25,
              supplementalO2Boost: 8,
              acclimatizationBoost: 10,
            },
            outcomeNarrative:
              "Using a snow anchor and rope pulley protects your heart rate while getting the sick climber down to thicker air right away.",
            insideBodyExplanation:
              "Moving down to thicker air lowers lung blood pressure and clears fluid from the air sacs. Using ropes keeps your own exertion safe.",
            causalChain: [
              "Going downhill -> Thickens air & lowers lung blood pressure",
              "Rope pulley -> Protects your heart & breathing",
            ],
          },
          {
            id: "ev_s3_b",
            label: "Carry the Climber Uphill Toward Camp 4",
            subtitle: "Extreme lifting strain · Moving sick climber into thinner air",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 10,
            survivalScoreDelta: 15,
            conceptId: "hape_pulmonary_vasoconstriction",
            conceptTitle: "Why Going Higher Worsens Lung Fluid",
            intervention: {
              exertion: 1.4,
              durationHours: 2.5,
              altitudeChangeM: 750,
              ambientTempChangeC: -6,
            },
            outcomeNarrative:
              "Hauling dead weight uphill sends your heart past 175 bpm—and thinner air makes the teammate's lungs worse.",
            insideBodyExplanation:
              "Never take someone with altitude lung fluid higher! Thinner air squeezes lung blood vessels even tighter, worsening fluid leaks while exhausting your own heart.",
            causalChain: [
              "Going higher -> Even less oxygen & worse lung fluid",
              "Max strain -> Extreme heart rate & acid buildup",
            ],
            improvementNote: "The #1 emergency fix for altitude lung fluid (HAPE) is moving DOWN to lower altitude immediately.",
          },
          {
            id: "ev_s3_c",
            label: "Share Oxygen at Camp 3 & Wait for Rescue Team",
            subtitle: "Stay calm & rest · Delay your own climb slightly",
            strategyType: "conservative",
            knowledgeQuality: "mixed",
            physiologyScoreDelta: 70,
            survivalScoreDelta: 65,
            conceptId: "hypoxic_ventilatory_response",
            conceptTitle: "Saving Energy in Thin Air",
            intervention: {
              exertion: 0.3,
              durationHours: 3.5,
              altitudeChangeM: 750,
              ambientTempChangeC: -6,
              fluidIntakeL: 0.5,
              carbIntakeG: 30,
              acclimatizationBoost: 12,
            },
            outcomeNarrative:
              "Keeping the climber on oxygen until a fresh descent crew arrives keeps you safe, though you reach South Col after dark.",
            insideBodyExplanation:
              "Resting protects your heart and stored sugar energy, though arriving late adds extra cold exposure.",
            causalChain: [
              "Low effort -> Saves sugar fuel & protects heart",
              "Late arrival -> Longer time in -24 C wind",
            ],
          },
        ],
        questQuestion: {
          prompt: "If a climber develops fluid buildup in their lungs (HAPE) at high altitude, what is the single most effective field treatment?",
          options: [
            "Descend to lower altitude right away (plus give oxygen if available)",
            "Drink ice-cold snow water and sprint faster to the summit",
            "Hold your breath for 30 seconds every minute",
          ],
          correctIndex: 0,
          explanation:
            "Exactly right! Moving down to lower elevation increases air pressure right away, relaxing squeezed lung blood vessels so fluid can clear.",
          bonusLabel: "Calm Breathing Bonus: -3% Tiredness, +40 Knowledge",
          bonusVitals: { fatigue: -3 },
        },
      },
      {
        id: "ev_s4",
        stageNumber: 4,
        title: "Night in the Death Zone",
        locationLabel: "Camp 4 (South Col) · 7,950 m",
        telemetryTag: "Nearly 8,000 m · Freezing Gale",
        narrative:
          "Above 8,000 meters, the human body slowly breaks down even while resting. Freezing winds whip your tent. Even lying still, your heart beats fast and sleep feels shallow.",
        vitalConditionedNotes: [
          {
            condition: (v) => v.coreTemp < 35.8,
            message: "Fingers and toes feel icy—your body is pulling warm blood inward to protect your heart.",
          },
          {
            condition: (v) => v.glycogen < 40,
            message: "Low stored sugar means your body won't be able to shiver strongly if you get colder.",
          },
        ],
        options: [
          {
            id: "ev_s4_a",
            label: "Sleep on Low Oxygen + Drink 1L Warm Fluid & Eat Dinner",
            subtitle: "4-hour rest · Protect brain oxygen & shivering fuel",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 85,
            conceptId: "daltons_law_altitude",
            conceptTitle: "Protecting Sleep Oxygen at 8,000 m",
            intervention: {
              exertion: 0.15,
              durationHours: 4.0,
              altitudeChangeM: 0,
              ambientTempChangeC: -4,
              fluidIntakeL: 1.0,
              electrolyteLoad: 35,
              carbIntakeG: 65,
              supplementalO2Boost: 18,
              insulationBonusC: 24,
            },
            outcomeNarrative:
              "Low-flow oxygen prevents nighttime oxygen drops while warm food and drink refill your energy and blood water.",
            insideBodyExplanation:
              "When you fall asleep, breathing naturally slows down—at 8,000 m that can drop Blood Oxygen dangerously low! A trickle of oxygen plus warm carbs keeps your brain and body temperature safe.",
            causalChain: [
              "Sleep oxygen -> Prevents dangerous nighttime oxygen dips",
              "1L warm drink + food -> Refills energy & keeps blood flowing",
            ],
          },
          {
            id: "ev_s4_b",
            label: "Skip Cooking & Sleep Without Oxygen to Save Weight",
            subtitle: "Save stove fuel · Severe nighttime oxygen drop",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 15,
            survivalScoreDelta: 20,
            conceptId: "bohr_effect",
            conceptTitle: "Nighttime Oxygen Crash",
            intervention: {
              exertion: 0.15,
              durationHours: 4.0,
              altitudeChangeM: 0,
              ambientTempChangeC: -4,
              insulationBonusC: 18,
            },
            outcomeNarrative:
              "You wake up shivering hard from restless nightmares, thirsty and weak.",
            insideBodyExplanation:
              "Sleeping unassisted at 7,950 m lets Blood Oxygen plunge, while skipping water thickens blood and unfueled shivering burns away your remaining sugar.",
            causalChain: [
              "No sleep oxygen -> Brain runs low on oxygen all night",
              "No drink or food -> Dehydrated & empty energy tank",
            ],
            improvementNote: "Never skip fluids or nighttime oxygen before a summit push at 8,000 m.",
          },
          {
            id: "ev_s4_c",
            label: "Turn Back Now & Descend to Camp 2 Safely",
            subtitle: "Smart turn-around if your body is already struggling",
            strategyType: "retreat",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 85,
            survivalScoreDelta: 90,
            conceptId: "hape_pulmonary_vasoconstriction",
            conceptTitle: "Smart Survival Turn-Around",
            intervention: {
              exertion: 0.45,
              durationHours: 3.0,
              altitudeChangeM: -1550,
              ambientTempChangeC: 10,
              tacticalRetreat: true,
            },
            outcomeNarrative:
              "Choosing survival over the summit, you climb down at sunrise. Every step lower clears your head and raises your oxygen.",
            insideBodyExplanation:
              "Descending from 7,950 m to 6,400 m boosts air pressure rapidly, flooding your blood with fresh oxygen and stopping altitude damage.",
            causalChain: [
              "Climbing down -> Higher air pressure pushes oxygen back in",
              "Warmer air -> Hands and feet warm back up",
            ],
          },
        ],
        questQuestion: {
          prompt: "Why does Blood Oxygen often drop even lower while sleeping at high camp compared to when you are awake?",
          options: [
            "Your breathing naturally slows down during sleep, taking in less air",
            "Your red blood cells stop carrying oxygen at night",
            "Gravity pulls all the oxygen away from the tent floor",
          ],
          correctIndex: 0,
          explanation:
            "You got it! When you sleep, your brain's breathing drive relaxes and slows down—so less fresh oxygen enters your lungs unless you use low-flow oxygen.",
          bonusLabel: "Hydration Check Bonus: +3% Body Water, +40 Knowledge",
          bonusVitals: { hydration: 3 },
        },
      },
      {
        id: "ev_s5",
        stageNumber: 5,
        title: "Hillary Step Oxygen Freeze",
        locationLabel: "Hillary Step · 8,749 m",
        telemetryTag: "Extreme Thin Air · -32 C Crosswind",
        emergencyAlert:
          "EMERGENCY: Frozen moisture clogs your oxygen mask valve just 100 meters below the top of Everest!",
        narrative:
          "Only 100 meters below the summit, your oxygen flow suddenly stops—ice jammed the valve. Tunnel vision starts creeping in as icy wind slams the ridge.",
        vitalConditionedNotes: [
          {
            condition: (v) => v.spo2 < 75,
            message: "DANGER: Clumsy balance and blurry vision mean your brain is getting dangerously low on oxygen.",
          },
        ],
        options: [
          {
            id: "ev_s5_a",
            label: "Pause, Thaw Valve Inside Jacket & Breathe Against Pursed Lips",
            subtitle: "Take 15 min to fix valve · Keep gentle pressure in lungs",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 100,
            survivalScoreDelta: 90,
            conceptId: "hypoxic_ventilatory_response",
            conceptTitle: "Pursed-Lip Breathing & Fixing Gear Calmly",
            intervention: {
              exertion: 0.45,
              durationHours: 1.5,
              altitudeChangeM: 100,
              ambientTempChangeC: -4,
              supplementalO2Boost: 18,
              insulationBonusC: 26,
            },
            outcomeNarrative:
              "Tucking the valve inside your warm coat melts the ice plug while pursed-lip breathing keeps tiny air sacs open until oxygen flows again.",
            insideBodyExplanation:
              "Breathing out slowly through pursed lips creates gentle back-pressure inside your lungs, helping push scarce oxygen into your blood while you stay calm and avoid burning extra energy.",
            causalChain: [
              "Pursed-lip breathing -> Keeps lung air sacs open wider",
              "Calm stop -> Keeps heart from burning extra oxygen",
            ],
          },
          {
            id: "ev_s5_b",
            label: "Rip Off Mask & Sprint the Last 100 Meters",
            subtitle: "All-out effort without oxygen at 8,800 m",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 5,
            survivalScoreDelta: 10,
            conceptId: "daltons_law_altitude",
            conceptTitle: "Extreme Oxygen Crash Near Summit",
            intervention: {
              exertion: 1.35,
              durationHours: 1.2,
              altitudeChangeM: 100,
              ambientTempChangeC: -4,
              insulationBonusC: 22,
            },
            outcomeNarrative:
              "Sprinting without oxygen at 8,800 m sends your Blood Oxygen plunging into the 60s—your knees buckle twice on the narrow snow ridge.",
            insideBodyExplanation:
              "Hard sprinting burns oxygen far faster than ultra-thin air can replace it, starving both your brain and heart muscle.",
            causalChain: [
              "No oxygen + sprint -> Severe Blood Oxygen crash",
              "Starved brain -> Stumbling & blackout hazard",
            ],
            improvementNote: "Never sprint without oxygen in the Death Zone; fix the flow or turn back immediately.",
          },
          {
            id: "ev_s5_c",
            label: "Turn Around Immediately & Climb Down From 8,750 m",
            subtitle: "Choose brain and life safety over the final 100 meters",
            strategyType: "retreat",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 95,
            conceptId: "hape_pulmonary_vasoconstriction",
            conceptTitle: "Putting Safety Before Summit Fever",
            intervention: {
              exertion: 0.45,
              durationHours: 2.5,
              altitudeChangeM: -1200,
              ambientTempChangeC: 8,
              tacticalRetreat: true,
              insulationBonusC: 24,
            },
            outcomeNarrative:
              "With a broken valve at 8,750 m, turning around right away saves your brain and fingers as you descend into thicker air.",
            insideBodyExplanation:
              "Most Everest accidents happen when climbers push past gear failures near the top. Descending restores air pressure immediately.",
            causalChain: [
              "Immediate descent -> Thicker air restores Blood Oxygen",
            ],
          },
        ],
        questQuestion: {
          prompt: "How does breathing out slowly through pursed lips (like blowing through a straw) help your lungs in thin air?",
          options: [
            "It keeps gentle air pressure inside your lungs so tiny air sacs stay open",
            "It creates new oxygen molecules inside your mouth",
            "It stops your heart from beating for a few seconds",
          ],
          correctIndex: 0,
          explanation:
            "Nice work! Gentle back-pressure from pursed lips props open small air sacs in your lungs, giving oxygen a better chance to cross into your blood.",
          bonusLabel: "Airway Boost: +2% Blood Oxygen, +40 Knowledge",
          bonusVitals: { spo2: 2 },
        },
      },
      {
        id: "ev_s6",
        stageNumber: 6,
        title: "Summit Top & Safe Climb Down",
        locationLabel: "8,849 m Summit -> Camp 2 Safety",
        telemetryTag: "Highest Point on Earth · Descent Fatigue",
        narrative:
          "You reach the top of Mount Everest! Now comes the hardest part: 4 out of 5 climbing accidents happen on the way DOWN when legs are shaky, water is low, and minds get sloppy.",
        vitalConditionedNotes: [
          {
            condition: (v) => v.fatigue > 70,
            message: "Very tired legs make slipping on steep ropes much more likely.",
          },
        ],
        options: [
          {
            id: "ev_s6_a",
            label: "Climb Down Steadily With Quick Snacks & Sips",
            subtitle: "Keep oxygen on · Careful steps all the way to Camp 2",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 100,
            survivalScoreDelta: 100,
            conceptId: "glycogen_depletion_wall",
            conceptTitle: "Fueling the Brain for a Safe Descent",
            intervention: {
              exertion: 0.6,
              durationHours: 4.5,
              altitudeChangeM: -2400,
              ambientTempChangeC: 16,
              fluidIntakeL: 0.7,
              electrolyteLoad: 30,
              carbIntakeG: 50,
              supplementalO2Boost: 12,
              insulationBonusC: 24,
            },
            outcomeNarrative:
              "Step by careful step, you make it down safely. As air thickens, your oxygen climbs back near 90% and you arrive at Camp 2 standing tall.",
            insideBodyExplanation:
              "Walking downhill still demands steady sugar fuel for your brain's balance and coordination. Eating small snacks and sipping water keeps you sharp until thick air returns.",
            causalChain: [
              "Going down 2,400 m -> Air pressure jumps back up",
              "Snacks + sips -> Brain stays alert & legs stay steady",
            ],
          },
          {
            id: "ev_s6_b",
            label: "Take Off Mask for 45 Min for Photos, Then Rush Down",
            subtitle: "Long time without oxygen at 8,849 m followed by frantic descent",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 15,
            survivalScoreDelta: 30,
            conceptId: "bohr_effect",
            conceptTitle: "Summit Fatigue & Oxygen Drain",
            intervention: {
              exertion: 1.15,
              durationHours: 3.5,
              altitudeChangeM: -2400,
              ambientTempChangeC: 16,
              insulationBonusC: 20,
            },
            outcomeNarrative:
              "Spending 45 minutes unmasked on top leaves you dizzy and stumbling all the way down the ridge.",
            insideBodyExplanation:
              "Prolonged time at 8,849 m without extra oxygen starves brain cells, making downhill balance sluggish and frostbite far more likely.",
            causalChain: [
              "45 min unmasked -> Deep brain oxygen drop",
              "Rushing exhausted -> High risk of stumbling",
            ],
            improvementNote: "Keep summit stays brief and keep oxygen flowing until you reach thicker air below.",
          },
        ],
        questQuestion: {
          prompt: "Why do most mountain climbing accidents happen on the way DOWN rather than on the way UP?",
          options: [
            "Exhausted muscles, low blood sugar, and low oxygen cloud balance and judgment",
            "Air gets even thinner as you climb downward",
            "Gravity suddenly doubles after midday",
          ],
          correctIndex: 0,
          explanation:
            "Correct! By the time you head down, energy stores are low, dehydration slows thinking, and tired legs must work carefully on steep slopes.",
          bonusLabel: "Sharp Focus Bonus: -3% Tiredness, +40 Knowledge",
          bonusVitals: { fatigue: -3 },
        },
      },
    ],
  },
  {
    id: "desert",
    title: "Desert Survival",
    subtitle: "47 C Canyon · Heat, Sweating & Salt Balance",
    imagePath: "/src/assets/images/expedition_desert_1796165014768.jpg",
    accentColor: "#F59E0B",
    primarySystems: [
      "Sweat Cooling",
      "Water & Heart Rate",
      "Water vs Salt Balance",
    ],
    summary:
      "Cross 38 km of blazing red rock canyon and salt flats where heavy sweating tests how you balance shade rest, drinking water, and body salt.",
    initialVitals: {
      hr: 82,
      sbp: 120,
      dbp: 76,
      spo2: 98.2,
      coreTemp: 37.2,
      hydration: 94,
      glycogen: 88,
      fatigue: 10,
    },
    initialEnvironment: {
      ambientTempC: 39,
      serumSodiumMeqL: 140,
      sweatRateLPerHr: 0.9,
      distanceKm: 0,
      totalDistanceKm: 38,
    },
    initialInventory: [
      {
        id: "ds_ors",
        name: "Electrolyte Hydration Pack",
        category: "hydration",
        quantity: 2,
        maxQuantity: 2,
        description: "Water mixed with balanced salt and sugar so your gut absorbs it fast.",
        physiologicalAction: "+16% Body Water, +3.5 Blood Salt, -0.3 C Body Temp",
        effect: {
          hydrationDelta: 16,
          sodiumDelta: 3.5,
          coreTempDelta: -0.3,
          glycogenDelta: 6,
          explanation: "Salt + sugar helps your stomach absorb water rapidly while keeping blood salt healthy.",
        },
      },
      {
        id: "ds_water",
        name: "Plain Water Bottle (750 mL)",
        category: "hydration",
        quantity: 2,
        maxQuantity: 2,
        description: "Pure water—refills body water, but lowers blood salt if you drink too much without salt.",
        physiologicalAction: "+14% Body Water, -2.2 Blood Salt",
        effect: {
          hydrationDelta: 14,
          sodiumDelta: -2.2,
          coreTempDelta: -0.2,
          explanation: "Refills sweat water loss, though without salt it waters down blood sodium slightly.",
        },
      },
      {
        id: "ds_tarp",
        name: "Shiny Sun-Shade Tarp",
        category: "thermal",
        quantity: 1,
        maxQuantity: 1,
        description: "Reflective tarp blocking direct desert sunlight.",
        physiologicalAction: "-0.7 C Body Temp, -12% Tiredness",
        effect: {
          coreTempDelta: -0.7,
          fatigueDelta: -12,
          hrDelta: -10,
          explanation: "Blocking direct sun stops extra heat from pouring into your body.",
        },
      },
      {
        id: "ds_chews",
        name: "Salty Energy Chews",
        category: "metabolic",
        quantity: 2,
        maxQuantity: 2,
        description: "Quick sugar chews packed with 300 mg salt.",
        physiologicalAction: "+15% Stored Energy, +2.8 Blood Salt",
        effect: {
          glycogenDelta: 15,
          sodiumDelta: 2.8,
          fatigueDelta: -5,
          explanation: "Replaces salt lost in sweat while fueling your brain and legs.",
        },
      },
    ],
    scenarios: [
      {
        id: "ds_s1",
        stageNumber: 1,
        title: "Blazing Noonday Canyon",
        locationLabel: "Km 0 -> Km 8 · 41 C Heat",
        telemetryTag: "Strong Sun · Sweating ~1.2 L/hr",
        narrative:
          "Your vehicle broke down 38 km from the ranger station. At 11:00 AM, canyon rocks shimmer in 41 C heat. Should you wait in the shade until late afternoon, or push hard through the noon sun?",
        vitalConditionedNotes: [
          {
            condition: (v) => v.coreTemp > 38.0,
            message: "Hot blood is rushing to your skin to cool off, making your heart beat faster.",
          },
        ],
        options: [
          {
            id: "ds_s1_a",
            label: "Rest Under Rock Shade Until 4:30 PM, Then Walk",
            subtitle: "Dodge peak sun · Save lots of sweat & water",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 85,
            conceptId: "evaporative_cooling_limit",
            conceptTitle: "Saving Sweat by Using Shade",
            intervention: {
              exertion: 0.35,
              durationHours: 3.5,
              ambientTempChangeC: 2,
              distanceChangeKm: 8,
              fluidIntakeL: 0.5,
              electrolyteLoad: 25,
              coolingActionC: 6,
            },
            outcomeNarrative:
              "Waiting out the hottest hours in shade cuts your sweating in half, letting you cover 8 km smoothly once shadows stretch.",
            insideBodyExplanation:
              "Moving in shade cuts incoming sun heat way down. Your body sweats half as much, keeping water inside your blood so your heart stays calm.",
            causalChain: [
              "Shade rest -> Cuts sweat loss in half",
              "Saved body water -> Keeps blood pressure & heart rate steady",
            ],
          },
          {
            id: "ds_s1_b",
            label: "Power-March Through Noon Sun Without Stopping",
            subtitle: "Cover distance fast · Heavy sweating & rising heat",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 20,
            survivalScoreDelta: 30,
            conceptId: "frank_starling_hypovolemia",
            conceptTitle: "Why Heat + Dehydration Races Your Heart",
            intervention: {
              exertion: 1.1,
              durationHours: 2.5,
              ambientTempChangeC: 5,
              distanceChangeKm: 10,
              fluidIntakeL: 0.3,
            },
            outcomeNarrative:
              "Hiking hard in 46 C sun soaks your shirt in salt crusts, and your pulse climbs past 145 bpm even on flat sand.",
            insideBodyExplanation:
              "Both your skin (to cool down) and your leg muscles (to walk) beg for blood at the same time—while sweating shrinks your blood volume. Your heart has to beat much faster to keep up.",
            causalChain: [
              "Noon heat + hard walking -> Heavy sweat water loss",
              "Less blood water -> Heart races to keep blood moving",
            ],
            improvementNote: "Resting in shade during midday heat saves far more water than rushing.",
          },
        ],
        questQuestion: {
          prompt: "Why does getting dehydrated make your Heart Rate climb higher even when you walk at the exact same speed?",
          options: [
            "Less water means less blood pumped per beat, so the heart beats faster to keep up",
            "Dehydration turns blood into oxygen gas",
            "Your heart beats faster only because your shoes get heavier",
          ],
          correctIndex: 0,
          explanation:
            "Correct! Since blood is mostly water, losing sweat shrinks blood volume. Each heartbeat pumps slightly less blood, so your heart speeds up to maintain blood pressure.",
          bonusLabel: "Smart Cooling Bonus: -0.2 C Body Temp, +40 Knowledge",
          bonusVitals: { coreTemp: -0.2 },
        },
      },
      {
        id: "ds_s2",
        stageNumber: 2,
        title: "The White Salt Flat",
        locationLabel: "Km 8 -> Km 18 · 44 C",
        telemetryTag: "No Shade · Bright Ground Reflection",
        narrative:
          "You cross a glaring white salt flat where sweat dries so fast your skin feels dry—even though you are losing over a liter of water and lots of salt every hour.",
        vitalConditionedNotes: [
          {
            condition: (v) => v.hydration < 82,
            message: "Warning: Low Body Water is slowing down your sweat glands, making Body Temp climb.",
          },
        ],
        options: [
          {
            id: "ds_s2_a",
            label: "Walk Steadily & Drink Salt-Electrolyte Mix Regularly",
            subtitle: "Replace BOTH water and salt lost in sweat",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 85,
            conceptId: "hyponatremia_osmolarity",
            conceptTitle: "Replacing Both Water and Salt",
            intervention: {
              exertion: 0.6,
              durationHours: 2.5,
              ambientTempChangeC: 1,
              distanceChangeKm: 10,
              fluidIntakeL: 1.0,
              electrolyteLoad: 45,
              carbIntakeG: 20,
            },
            outcomeNarrative:
              "Steady sipping of salt-electrolyte mix keeps you sweating smoothly without dizziness or muscle cramps.",
            insideBodyExplanation:
              "Sweat carries salt out of your body along with water. Replacing both keeps your blood salt balanced so water stays in your bloodstream and keeps cooling you down.",
            causalChain: [
              "Water + salt -> Keeps blood volume & salt balanced",
              "Steady sweating -> Body Temp stays safe",
            ],
          },
          {
            id: "ds_s2_b",
            label: "Chug Lots of Plain Water Only (Zero Salt)",
            subtitle: "Quench thirst fast · Risk watering down blood salt",
            strategyType: "conservative",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 25,
            survivalScoreDelta: 45,
            conceptId: "hyponatremia_osmolarity",
            conceptTitle: "Too Much Plain Water Without Salt",
            intervention: {
              exertion: 0.65,
              durationHours: 2.5,
              ambientTempChangeC: 1,
              distanceChangeKm: 10,
              fluidIntakeL: 1.6,
              electrolyteLoad: 0,
            },
            outcomeNarrative:
              "Your stomach sloshes, your fingers feel puffy, and a dull headache sets in.",
            insideBodyExplanation:
              "After sweating out salt, chugging 1.6 L of plain water waters down your blood salt too much. Water shifts into cells and causes swelling—the start of low blood salt (hyponatremia).",
            causalChain: [
              "Sweating out salt + plain water only -> Blood salt drops",
              "Water moves into cells -> Swelling, nausea & fog",
            ],
            improvementNote: "When sweating heavily for hours, always pair water with salt/electrolytes.",
          },
          {
            id: "ds_s2_c",
            label: "Save Water Completely to 'Toughen Up' Your Body",
            subtitle: "Drink nothing across 10 km of hot salt flat",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 5,
            survivalScoreDelta: 10,
            conceptId: "evaporative_cooling_limit",
            conceptTitle: "The Danger of Hoarding Water",
            intervention: {
              exertion: 0.75,
              durationHours: 2.5,
              ambientTempChangeC: 2,
              distanceChangeKm: 10,
              fluidIntakeL: 0,
            },
            outcomeNarrative:
              "Skipping water backfires badly: your skin turns hot and dry as your body runs short on sweat.",
            insideBodyExplanation:
              "Your body cannot 'train' away dehydration in one afternoon. Running low on water forces your brain to shut down sweating to save blood pressure—causing Body Temp to spike fast.",
            causalChain: [
              "Zero water -> Shrinking blood volume",
              "Sweating shuts down -> Rapid overheating",
            ],
            improvementNote: "Never hoard water in your canteen while your body is overheating—drink to stay cool.",
          },
        ],
        questQuestion: {
          prompt: "What can happen if you sweat heavily for hours in the desert and ONLY drink huge amounts of plain water with no salt?",
          options: [
            "Your blood salt gets watered down, causing water to swell into your cells",
            "Your body turns plain water directly into sweat without cooling",
            "Your bones lose calcium within 10 minutes",
          ],
          correctIndex: 0,
          explanation:
            "Exactly! Sweating loses salt as well as water. Drinking lots of plain water without replacing salt dilutes your blood sodium, making cells—especially brain cells—swell.",
          bonusLabel: "Electrolyte Balance Bonus: +2.0 Blood Salt, +40 Knowledge",
          bonusVitals: {},
        },
      },
      {
        id: "ds_s3",
        stageNumber: 3,
        title: "47 C Heatwave Emergency",
        locationLabel: "Km 18 -> Km 26 · 47 C Peak",
        telemetryTag: "Air Hotter Than Skin · High Heat Stress",
        emergencyAlert:
          "EMERGENCY: A sudden heat dome pushes air temperature to 47 C—hotter than your body! The breeze now feels like a hairdryer adding heat.",
        narrative:
          "At 47 C, only evaporating sweat can cool you down. Your heart hammers hard and mild nausea warns you that your body is nearing heat exhaustion.",
        vitalConditionedNotes: [
          {
            condition: (v) => v.coreTemp >= 38.6,
            message: "ALERT: Body Temp >= 38.6 C! Keeping up hard movement risks dangerous heat stroke.",
          },
        ],
        options: [
          {
            id: "ds_s3_a",
            label: "Stop Under Rock Shelf, Cool Neck & Sip Electrolyte Drink",
            subtitle: "Stop making muscle heat · Cool blood near head",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 100,
            survivalScoreDelta: 90,
            conceptId: "evaporative_cooling_limit",
            conceptTitle: "Stopping Heat Stroke Before It Starts",
            intervention: {
              exertion: 0.25,
              durationHours: 2.0,
              ambientTempChangeC: -3,
              distanceChangeKm: 4,
              fluidIntakeL: 0.7,
              electrolyteLoad: 30,
              coolingActionC: 9,
            },
            outcomeNarrative:
              "Stopping immediately cuts internal muscle heat by 80%, letting your Body Temp settle safely back down.",
            insideBodyExplanation:
              "Walking muscles generate huge heat inside you. Stopping movement and cooling the neck lets cooler blood reach your brain's temperature control center.",
            causalChain: [
              "Stop walking -> Internal body heat drops fast",
              "Wet neck cloth + shade -> Cools blood going to brain",
            ],
          },
          {
            id: "ds_s3_b",
            label: "Ignore Nausea & Keep Pushing Fast Across the Wash",
            subtitle: "Keep marching hard despite climbing Body Temp",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 10,
            survivalScoreDelta: 15,
            conceptId: "frank_starling_hypovolemia",
            conceptTitle: "Heat Exhaustion Turning Into Heat Stroke",
            intervention: {
              exertion: 1.05,
              durationHours: 2.0,
              ambientTempChangeC: 0,
              distanceChangeKm: 8,
              fluidIntakeL: 0.2,
            },
            outcomeNarrative:
              "Dizziness and confusion hit halfway across the dry wash as your Body Temp climbs past 39.5 C.",
            insideBodyExplanation:
              "In extreme heat, blood leaves your stomach to cool your skin—causing nausea. Pushing faster makes heat faster than sweat can remove it.",
            causalChain: [
              "Hard walking at 47 C -> Heat builds faster than sweat cools",
              "High Body Temp -> Dizziness & stomach sickness",
            ],
            improvementNote: "Nausea and dizziness in extreme heat mean STOP and cool down right away.",
          },
        ],
        questQuestion: {
          prompt: "When the desert air is 47 C (way hotter than your 37 C body), what is the ONLY way your body can still lose heat?",
          options: [
            "Evaporating sweat off your skin",
            "Warm desert wind blowing across dry skin",
            "Standing in direct sunlight without moving",
          ],
          correctIndex: 0,
          explanation:
            "Spot on! When the air is hotter than your skin, breeze alone heats you up like an oven. Only liquid sweat turning into vapor removes heat from your skin.",
          bonusLabel: "Heat Control Bonus: -0.3 C Body Temp, +40 Knowledge",
          bonusVitals: { coreTemp: -0.3 },
        },
      },
      {
        id: "ds_s4",
        stageNumber: 4,
        title: "Sunset Canyon Climb",
        locationLabel: "Km 26 -> Km 33 · Cooling to 34 C",
        telemetryTag: "Sun Dropping · Calf Cramps Starting",
        narrative:
          "Sunset finally cools the canyon air to 34 C. One rocky climb remains up to the highway plateau, but twitching calf muscles warn you of low salt and low fuel.",
        options: [
          {
            id: "ds_s4_a",
            label: "Eat Salty Carbs & Climb at a Steady Talking Pace",
            subtitle: "Refuel muscles & ease leg cramps",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 90,
            survivalScoreDelta: 85,
            conceptId: "glycogen_depletion_wall",
            conceptTitle: "Cooler Air Helps Your Heart Recover",
            intervention: {
              exertion: 0.55,
              durationHours: 2.0,
              ambientTempChangeC: -6,
              distanceChangeKm: 7,
              fluidIntakeL: 0.5,
              electrolyteLoad: 35,
              carbIntakeG: 40,
            },
            outcomeNarrative:
              "Salt and sugar calm your twitching calves, and cooler dusk air frees up blood to return to your leg muscles.",
            insideBodyExplanation:
              "As air cools below skin temperature, less blood needs to stay at the skin for cooling—so more blood returns to your heart and legs, dropping Heart Rate noticeably.",
            causalChain: [
              "Cooler dusk air -> Blood returns from skin to heart & legs",
              "Salt + sugar -> Calms muscle twitching & fuels climb",
            ],
          },
          {
            id: "ds_s4_b",
            label: "Climb Fast Without Eating Before Dark",
            subtitle: "Hard climb on low sugar & low salt",
            strategyType: "aggressive",
            knowledgeQuality: "mixed",
            physiologyScoreDelta: 45,
            survivalScoreDelta: 55,
            conceptId: "glycogen_depletion_wall",
            conceptTitle: "Climbing on an Empty Fuel Tank",
            intervention: {
              exertion: 0.95,
              durationHours: 1.5,
              ambientTempChangeC: -6,
              distanceChangeKm: 7,
            },
            outcomeNarrative:
              "You reach the rim fast, but painful calf cramps lock both legs just before the plateau.",
            insideBodyExplanation:
              "Steep uphill climbs burn stored sugar rapidly. Climbing hard without carbs or salt leaves muscles fatigued and cramping.",
            causalChain: [
              "Fast climb with no snack -> Stored energy drops low",
              "Low salt + tired muscles -> Calf cramps",
            ],
          },
        ],
        questQuestion: {
          prompt: "Why does your Heart Rate usually drop noticeably as soon as the desert cools down at sunset?",
          options: [
            "Less blood needs to go to your skin for cooling, so more blood returns to your heart",
            "Darkness automatically puts your heart to sleep",
            "Cool air makes your legs weigh less",
          ],
          correctIndex: 0,
          explanation:
            "Correct! In blazing heat, huge blood flow goes to the skin. When the air cools, that blood returns to your central circulation, making your heart's job much easier.",
          bonusLabel: "Recovery Bonus: +3% Body Water, +40 Knowledge",
          bonusVitals: { hydration: 3 },
        },
      },
      {
        id: "ds_s5",
        stageNumber: 5,
        title: "Night Plateau Rescue",
        locationLabel: "Km 33 -> Km 38 · 25 C Night Breeze",
        telemetryTag: "Cooling Night Air · Ranger Headlights Ahead",
        narrative:
          "Five kilometers away, ranger headlights sweep across the desert road. Desert air chills fast after sunset, and your sweat-damp shirt feels cold in the breeze.",
        options: [
          {
            id: "ds_s5_a",
            label: "Put On Dry Layer, Sip Remaining Drink & Walk Steadily",
            subtitle: "Stay warm in night breeze · Keep blood moving smoothly",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 95,
            conceptId: "frank_starling_hypovolemia",
            conceptTitle: "Safe Finish & Avoiding Sudden Dizziness",
            intervention: {
              exertion: 0.45,
              durationHours: 1.2,
              ambientTempChangeC: -8,
              distanceChangeKm: 5,
              fluidIntakeL: 0.4,
              electrolyteLoad: 20,
              carbIntakeG: 20,
              insulationBonusC: 10,
            },
            outcomeNarrative:
              "You reach the ranger truck alert, steady, and well-balanced—completing the desert quest!",
            insideBodyExplanation:
              "Changing out of a wet shirt stops sudden night chill, while steady walking keeps your leg muscles pumping blood smoothly back up to your heart.",
            causalChain: [
              "Dry shirt -> Stops rapid cooling in desert night breeze",
              "Steady walking -> Keeps leg veins pumping blood to brain",
            ],
          },
          {
            id: "ds_s5_b",
            label: "Sprint the Final 5 km All-Out to Reach Water Faster",
            subtitle: "Hard sprint on tired heart & low fluid",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 25,
            survivalScoreDelta: 40,
            conceptId: "frank_starling_hypovolemia",
            conceptTitle: "Post-Sprint Dizziness",
            intervention: {
              exertion: 1.25,
              durationHours: 0.8,
              ambientTempChangeC: -8,
              distanceChangeKm: 5,
            },
            outcomeNarrative:
              "You reach the truck gasping with a 175+ bpm pulse and nearly faint the second you stop running.",
            insideBodyExplanation:
              "Sprinting exhausted spikes heart rate, and stopping suddenly lets blood pool in your legs instead of returning to your brain—causing dizzy fainting spells.",
            causalChain: [
              "Final sprint -> Heart races dangerously fast",
              "Sudden stop -> Blood pools in legs (dizziness)",
            ],
          },
        ],
        questQuestion: {
          prompt: "After a long hot hike, why can stopping dead still right after a sprint make you feel faint?",
          options: [
            "Your leg muscles stop squeezing blood back up to your heart and brain",
            "Your lungs immediately stop absorbing oxygen when you stand still",
            "Your body temperature freezes below 30 C in 5 seconds",
          ],
          correctIndex: 0,
          explanation:
            "Exactly right! Moving legs act like a pump pushing blood upward against gravity. Keeping a slow cool-down walk prevents blood from pooling in your legs.",
          bonusLabel: "Steady Finish Bonus: -3% Tiredness, +40 Knowledge",
          bonusVitals: { fatigue: -3 },
        },
      },
    ],
  },
  {
    id: "deep",
    title: "The Deep",
    subtitle: "60 m Blue Hole · Underwater Pressure & Breath-Hold",
    imagePath: "/src/assets/images/expedition_deep_1796165014011.jpg",
    accentColor: "#06B6D4",
    primarySystems: [
      "Water-Saving Diving Reflex",
      "Pressure & Lung Squeeze",
      "Safe Breath-Hold Ascent",
    ],
    summary:
      "Dive 60 meters down an ocean blue hole to recover a sunken sensor while managing underwater pressure, cold currents, and safe rising.",
    initialVitals: {
      hr: 66,
      sbp: 118,
      dbp: 76,
      spo2: 98.5,
      coreTemp: 36.8,
      hydration: 94,
      glycogen: 92,
      fatigue: 8,
    },
    initialEnvironment: {
      ambientTempC: 22,
      depthM: 0,
      pressureAta: 1.0,
      narcosisRiskPct: 0,
    },
    initialInventory: [
      {
        id: "dp_bailout",
        name: "Reserve Air Tank (Nitrox)",
        category: "respiratory",
        quantity: 1,
        maxQuantity: 1,
        description: "Emergency extra-oxygen breathing tank for safe deep recovery.",
        physiologicalAction: "+14% Blood Oxygen, -18% Deep Fog Risk",
        effect: {
          spo2Delta: 14,
          narcosisDelta: -18,
          fatigueDelta: -8,
          explanation: "Restores oxygen immediately and reduces nitrogen fuzziness underwater.",
        },
      },
      {
        id: "dp_spray",
        name: "Ear-Clearing Sinus Mist",
        category: "respiratory",
        quantity: 2,
        maxQuantity: 2,
        description: "Helps clear ear passages so pressure equalizes effortlessly.",
        physiologicalAction: "-6% Tiredness, keeps pulse calm",
        effect: {
          fatigueDelta: -6,
          hrDelta: -5,
          explanation: "Smooth ear popping prevents pain and panic heart-rate spikes.",
        },
      },
      {
        id: "dp_gel",
        name: "Waterproof Energy Pouch",
        category: "metabolic",
        quantity: 2,
        maxQuantity: 2,
        description: "Quick carbohydrate gel for cold ocean water.",
        physiologicalAction: "+16% Stored Energy, +0.2 C Body Temp",
        effect: {
          glycogenDelta: 16,
          coreTempDelta: 0.2,
          explanation: "Fuels your brain and keeps cold muscles from tiring out.",
        },
      },
      {
        id: "dp_vest",
        name: "Warm Neoprene Core Vest",
        category: "thermal",
        quantity: 1,
        maxQuantity: 1,
        description: "Insulating chest liner for cold deep water.",
        physiologicalAction: "+0.6 C Body Temp, -5 bpm Heart Rate",
        effect: {
          coreTempDelta: 0.6,
          hrDelta: -5,
          explanation: "Water steals body heat 25x faster than air; chest insulation keeps you warm and saves oxygen.",
        },
      },
    ],
    scenarios: [
      {
        id: "dp_s1",
        stageNumber: 1,
        title: "Surface Breath Prep",
        locationLabel: "Water Surface · 0 m Depth",
        telemetryTag: "Pre-Dive Prep · 22 C Water",
        narrative:
          "You float over the deep blue hole ready to dive down the rope. Your buddy suggests taking fast, forceful deep breaths right before submerging so you won't feel the urge to breathe as fast. How do you prep?",
        options: [
          {
            id: "dp_s1_a",
            label: "Breathe Calmly & Relax Face in Cool Water",
            subtitle: "Keep natural CO2 alarm working · Slow down Heart Rate",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 100,
            survivalScoreDelta: 90,
            conceptId: "mammalian_diving_reflex",
            conceptTitle: "Natural Diving Reflex & Safe Breathing",
            intervention: {
              exertion: 0.25,
              durationHours: 0.3,
              depthChangeM: 12,
              ambientTempChangeC: -3,
              fluidIntakeL: 0.2,
            },
            outcomeNarrative:
              "Calm breathing keeps your body's safety signals accurate while cool water on your face slows your heart smoothly into the 50s.",
            insideBodyExplanation:
              "Cool water on your face + holding your breath triggers the Diving Reflex—slowing your heart rate and saving oxygen for your brain while keeping your CO2 breathing alarm intact.",
            causalChain: [
              "Calm prep -> CO2 breathing alarm stays accurate",
              "Cool water on face -> Heart slows down to save oxygen",
            ],
          },
          {
            id: "dp_s1_b",
            label: "Breathe Fast & Hard for 60 Seconds Before Diving",
            subtitle: "Flush out CO2 to delay air hunger · High blackout danger",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 5,
            survivalScoreDelta: 15,
            conceptId: "boyles_law_blackout",
            conceptTitle: "Why Fast Pre-Dive Breathing Causes Blackout",
            intervention: {
              exertion: 0.55,
              durationHours: 0.3,
              depthChangeM: 12,
              ambientTempChangeC: -3,
              hyperventilationPreDive: true,
            },
            outcomeNarrative:
              "Your fingers tingle as you sink. It feels strangely comfortable—because you erased your body's carbon dioxide warning gauge without adding extra oxygen.",
            insideBodyExplanation:
              "Your blood is already ~98% full of oxygen! Fast breathing beforehand only washes out Carbon Dioxide (CO2)—the exact chemical that warns you to swim up. You can run out of oxygen and pass out underwater without feeling breathless.",
            causalChain: [
              "Fast breathing -> Erases CO2 warning gauge",
              "No extra oxygen added -> Silent blackout danger on ascent",
            ],
            improvementNote: "Never hyperventilate before a breath-hold dive; CO2 is your essential safety timer.",
          },
        ],
        questQuestion: {
          prompt: "What chemical inside your blood actually triggers the urgent feeling that you need to take a breath?",
          options: [
            "Rising Carbon Dioxide (CO2) buildup—not low oxygen",
            "Extra nitrogen floating in your stomach",
            "Low blood sugar inside your knees",
          ],
          correctIndex: 0,
          explanation:
            "Correct! Your brain monitors Carbon Dioxide (CO2) to trigger the urge to breathe. Washing out CO2 before diving disables that warning alarm!",
          bonusLabel: "Calm Pulse Bonus: -4 bpm Heart Rate, +40 Knowledge",
          bonusVitals: { hr: -4 },
        },
      },
      {
        id: "dp_s2",
        stageNumber: 2,
        title: "30-Meter Pressure Squeeze",
        locationLabel: "Blue Hole Shaft · 30 m Depth (4x Pressure)",
        telemetryTag: "Lungs Shrunk to 1/4 Size · 17 C",
        narrative:
          "At 30 meters deep, water pressure is 4 times stronger than on land! Air spaces inside your chest and ears squeeze down to one-quarter size. Your ears feel tight as you enter cooler water.",
        options: [
          {
            id: "dp_s2_a",
            label: "Pop Ears Gently & Glide Down Without Kicking Hard",
            subtitle: "Let natural sinking carry you · Save leg oxygen",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 85,
            conceptId: "boyles_law_blackout",
            conceptTitle: "Pressure Compression & Energy-Saving Glide",
            intervention: {
              exertion: 0.3,
              durationHours: 0.35,
              depthChangeM: 18,
              ambientTempChangeC: -3,
            },
            outcomeNarrative:
              "Clearing your ears softly and gliding down effortlessly saves huge amounts of oxygen.",
            insideBodyExplanation:
              "Past ~15 meters, squished chest air makes you naturally sink. Gliding peacefully without big leg kicks keeps muscles from burning up oxygen.",
            causalChain: [
              "4x water pressure -> Lungs shrink & you sink naturally",
              "Smooth glide -> Minimal muscle oxygen burn",
            ],
          },
          {
            id: "dp_s2_b",
            label: "Kick Hard Downward Despite Ear Pain to Hurry",
            subtitle: "Burns lots of oxygen + painful ear stress",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 15,
            survivalScoreDelta: 25,
            conceptId: "mammalian_diving_reflex",
            conceptTitle: "Panic & Kicking Burn Oxygen Fast",
            intervention: {
              exertion: 1.05,
              durationHours: 0.35,
              depthChangeM: 18,
              ambientTempChangeC: -3,
            },
            outcomeNarrative:
              "Ear pain spikes adrenaline—making your heart speed up and burn through your oxygen reserves.",
            insideBodyExplanation:
              "Pain and heavy kicking break the oxygen-saving diving reflex, forcing your heart and leg muscles to consume oxygen rapidly.",
            causalChain: [
              "Ear pain + hard kicking -> Heart races",
              "Faster heartbeat -> Oxygen drains twice as fast",
            ],
            improvementNote: "If your ears won't pop, pause or rise a meter—never force deeper against pain.",
          },
        ],
        questQuestion: {
          prompt: "At 30 meters underwater (4 times normal air pressure), what happens to the air inside your lungs?",
          options: [
            "It squeezes down to one-fourth (25%) of its surface size",
            "It expands to four times bigger than normal",
            "It stays the exact same size at any depth",
          ],
          correctIndex: 0,
          explanation:
            "Spot on! By Boyle's Law, multiplying pressure by 4 squeezes air spaces down to 1/4 their original volume.",
          bonusLabel: "Smooth Glide Bonus: +2% Blood Oxygen, +40 Knowledge",
          bonusVitals: { spo2: 2 },
        },
      },
      {
        id: "dp_s3",
        stageNumber: 3,
        title: "The 55-Meter Cold Ledge",
        locationLabel: "Abyssal Ledge · 55 m Depth (6.5x Pressure)",
        telemetryTag: "13 C Water · Deep Water Fog (Narcosis)",
        emergencyAlert:
          "WARNING: At 55 m, heavy water pressure pushes nitrogen into nerve cells, making your mind feel strangely foggy or giggly!",
        narrative:
          "You spot the sunken sensor clipped to a rock ledge at 55 meters. High pressure fogs your short-term memory while icy 13 C currents pull warmth from your core.",
        vitalConditionedNotes: [
          {
            condition: (_v, env) => (env.narcosisRiskPct || 0) > 45,
            message: "Deep Fog Alert: Your thinking is slowed down—keep tasks simple and start heading up soon.",
          },
        ],
        options: [
          {
            id: "dp_s3_a",
            label: "Do a Quick Focus Check, Unclip Sensor & Head Up Right Away",
            subtitle: "Short bottom stay · Limit deep pressure & cold loss",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 90,
            conceptId: "henrys_law_narcosis",
            conceptTitle: "Managing Deep Water Narcosis & Cold",
            intervention: {
              exertion: 0.45,
              durationHours: 0.35,
              depthChangeM: 0,
              ambientTempChangeC: -2,
            },
            outcomeNarrative:
              "Sticking to a simple two-step unclip routine, you grab the sensor cleanly and turn upward before cold or fog take over.",
            insideBodyExplanation:
              "High pressure forces nitrogen gas into brain cell walls, acting like mild anesthesia. Keeping deep time short stops extra gas buildup and prevents cold shivering.",
            causalChain: [
              "Short deep time -> Less nitrogen dissolves into brain",
              "Simple plan -> Avoids mistakes in cold water",
            ],
          },
          {
            id: "dp_s3_b",
            label: "Stay Extra Minutes Exploring the Deep Cave",
            subtitle: "Long deep stay · Heavy gas fog & chilling",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 10,
            survivalScoreDelta: 15,
            conceptId: "henrys_law_narcosis",
            conceptTitle: "Staying Too Long Under High Pressure",
            intervention: {
              exertion: 0.85,
              durationHours: 0.55,
              depthChangeM: 5,
              ambientTempChangeC: -3,
            },
            outcomeNarrative:
              "Deep fog tricks you into feeling invincible—until violent shivering hits and drains your oxygen.",
            insideBodyExplanation:
              "Extra minutes at 55+ m pump more nitrogen into tissues and drain core heat into 11–13 C water, triggering oxygen-hungry shivering.",
            causalChain: [
              "Extra deep minutes -> Worse brain fog & gas load",
              "Cold water -> Shivering burns precious oxygen",
            ],
            improvementNote: "Never linger at extreme depth; finish your task calmly and begin ascending.",
          },
        ],
        questQuestion: {
          prompt: "Why do divers sometimes feel dizzy, slow, or 'drunk' (nitrogen narcosis) when going very deep?",
          options: [
            "High water pressure forces extra nitrogen gas into nerve cells, slowing signals",
            "Deep seawater turns salty inside your lungs",
            "Darkness lowers your body temperature to 20 C instantly",
          ],
          correctIndex: 0,
          explanation:
            "Exactly! High pressure dissolves extra nitrogen into nerve cell membranes, dulling thinking just like mild anesthesia—and it fades as soon as you swim higher.",
          bonusLabel: "Clear Mind Bonus: -2% Tiredness, +40 Knowledge",
          bonusVitals: { fatigue: -2 },
        },
      },
      {
        id: "dp_s4",
        stageNumber: 4,
        title: "Rising Up the Line",
        locationLabel: "55 m -> 15 m Ascent",
        telemetryTag: "Pressure Dropping Fast · Oxygen Thinning Out",
        narrative:
          "As you rise up the line, water pressure drops quickly. Remember: expanding lungs on the way up pull oxygen tension downward fast—so steady, calm pacing matters most right now.",
        options: [
          {
            id: "dp_s4_a",
            label: "Climb Steadily Up the Rope & Pause at Mid-Depth",
            subtitle: "Controlled speed · Lets dissolved gas clear safely",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 100,
            survivalScoreDelta: 90,
            conceptId: "boyles_law_blackout",
            conceptTitle: "Controlled Ascent & Safe Gas Clearing",
            intervention: {
              exertion: 0.5,
              durationHours: 0.4,
              depthChangeM: -40,
              ambientTempChangeC: 6,
            },
            outcomeNarrative:
              "Rising at a smooth, steady pace lets your lungs clear dissolved gas safely without over-straining your heart.",
            insideBodyExplanation:
              "A steady ascent gives dissolved nitrogen time to exit safely through your lungs instead of forming bubbles, while calm movement saves oxygen for the final stretch.",
            causalChain: [
              "Steady climb -> Safe gas clearing without bubbles",
              "Calm muscles -> Saves Blood Oxygen for surface",
            ],
          },
          {
            id: "dp_s4_b",
            label: "Drop Weights & Rocket Straight Up to the Surface",
            subtitle: "Sudden pressure drop · Bubble & blackout hazard",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 5,
            survivalScoreDelta: 10,
            conceptId: "henrys_law_narcosis",
            conceptTitle: "Dangers of Shooting Up Too Fast",
            intervention: {
              exertion: 1.0,
              durationHours: 0.2,
              depthChangeM: -40,
              ambientTempChangeC: 6,
              rapidAscent: true,
            },
            outcomeNarrative:
              "Shooting upward fast causes chest tightness, dizziness, and a sharp Blood Oxygen plunge.",
            insideBodyExplanation:
              "Like opening a shaken soda bottle, dropping pressure too fast makes dissolved gas form tiny bubbles in blood vessels while expanding lungs drain oxygen pressure.",
            causalChain: [
              "Sudden pressure drop -> Gas bubble risk (the bends)",
              "Plunging oxygen pressure -> Near-blackout",
            ],
            improvementNote: "Never rocket up; always rise at a steady, controlled speed.",
          },
        ],
        questQuestion: {
          prompt: "Why is rising to the surface too fast often compared to opening a shaken bottle of soda?",
          options: [
            "Sudden pressure drop lets dissolved gas fizz into dangerous bubbles inside your blood",
            "Water turns into carbonation inside your ears",
            "Your heart stops pumping during upward movement",
          ],
          correctIndex: 0,
          explanation:
            "Spot on! Just like CO2 fizzing when you pop a soda cap, dissolved nitrogen forms painful or dangerous bubbles if pressure drops too fast.",
          bonusLabel: "Steady Ascent Bonus: +2% Blood Oxygen, +40 Knowledge",
          bonusVitals: { spo2: 2 },
        },
      },
      {
        id: "dp_s5",
        stageNumber: 5,
        title: "The Final 10 Meters",
        locationLabel: "15 m -> 0 m Surface Breach",
        telemetryTag: "Biggest Pressure Change Zone · Watch Oxygen!",
        narrative:
          "The last 10 meters to the surface have the biggest relative pressure drop of the whole dive—water pressure cuts in half! This is where tired divers are most at risk of passing out.",
        options: [
          {
            id: "dp_s5_a",
            label: "Glide Up Smoothly & Take Strong Recovery Breaths on Top",
            subtitle: "Protect brain oxygen right through the surface breach",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 100,
            survivalScoreDelta: 95,
            conceptId: "boyles_law_blackout",
            conceptTitle: "Preventing Shallow-Water Blackout",
            intervention: {
              exertion: 0.35,
              durationHours: 0.3,
              depthChangeM: -15,
              ambientTempChangeC: 4,
              fluidIntakeL: 0.3,
              carbIntakeG: 20,
            },
            outcomeNarrative:
              "Breaking the surface calmly, you take quick recovery breaths and climb aboard alert with 98% Blood Oxygen!",
            insideBodyExplanation:
              "Gentle gliding keeps leg oxygen burn low as expanding lungs drop oxygen pressure. Strong recovery breaths at the surface flood fresh oxygen right back to your brain.",
            causalChain: [
              "Smooth final 10 m -> Saves brain oxygen",
              "Recovery breaths -> Fast Blood Oxygen rebound",
            ],
          },
          {
            id: "dp_s5_b",
            label: "Sprint-Kick Hard Through the Last 10 Meters",
            subtitle: "Burns leg oxygen right as pressure cuts in half",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 15,
            survivalScoreDelta: 25,
            conceptId: "boyles_law_blackout",
            conceptTitle: "Surface Oxygen Crash",
            intervention: {
              exertion: 1.25,
              durationHours: 0.25,
              depthChangeM: -15,
              ambientTempChangeC: 4,
            },
            outcomeNarrative:
              "Kicking furiously in the last 10 meters drains the last oxygen from your blood, leaving you greyed-out at the boat ladder.",
            insideBodyExplanation:
              "Sprinting burns oxygen in huge leg muscles at the exact moment pressure cuts in half—causing classic shallow-water blackout risk.",
            causalChain: [
              "Hard sprint -> Huge oxygen burn",
              "Halving water pressure -> Sharp oxygen drop",
            ],
          },
        ],
        questQuestion: {
          prompt: "Why do most breath-hold blackouts happen in the last few meters near the surface rather than at the deepest point?",
          options: [
            "Expanding lungs drop oxygen pressure rapidly right as oxygen reserves are lowest",
            "Sunlight near the surface heats up your brain too fast",
            "Surface waves suck oxygen out through your skin",
          ],
          correctIndex: 0,
          explanation:
            "Exactly right! At the end of a dive your oxygen is already low, and rising through the last 10 meters cuts pressure in half—pulling remaining oxygen out of the blood fast.",
          bonusLabel: "Safe Surface Bonus: +2% Blood Oxygen, +40 Knowledge",
          bonusVitals: { spo2: 2 },
        },
      },
    ],
  },
  {
    id: "ultramarathon",
    title: "The Ultramarathon",
    subtitle: "160 km Mountain Race · Energy, Salt & Tiredness",
    imagePath: "/src/assets/images/expedition_ultramarathon_1796165015513.jpg",
    accentColor: "#10B981",
    primarySystems: [
      "Sugar Fuel vs Fat Fuel",
      "Heart Rate Drift",
      "Fueling Without Stomach Shutdown",
    ],
    summary:
      "Run 160 km (100 miles) across hot mountain valleys and freezing midnight ridges without hitting 'The Wall' or running out of blood salt.",
    initialVitals: {
      hr: 128,
      sbp: 138,
      dbp: 78,
      spo2: 96.5,
      coreTemp: 37.5,
      hydration: 95,
      glycogen: 96,
      fatigue: 8,
    },
    initialEnvironment: {
      ambientTempC: 24,
      altitudeM: 1800,
      serumSodiumMeqL: 140,
      sweatRateLPerHr: 1.0,
      distanceKm: 0,
      totalDistanceKm: 160,
    },
    initialInventory: [
      {
        id: "um_gel",
        name: "Fast Energy Carb Gel (60g)",
        category: "metabolic",
        quantity: 3,
        maxQuantity: 3,
        description: "Easy-to-digest sugar blend that refills muscles fast without upsetting your stomach.",
        physiologicalAction: "+20% Stored Energy, -6% Tiredness",
        effect: {
          glycogenDelta: 20,
          fatigueDelta: -6,
          explanation: "Refills blood sugar fast so your legs and brain stay powered.",
        },
      },
      {
        id: "um_caps",
        name: "Salt & Electrolyte Pills",
        category: "hydration",
        quantity: 2,
        maxQuantity: 2,
        description: "Sodium + potassium capsules to replace salty sweat.",
        physiologicalAction: "+4.0 Blood Salt, +5% Body Water",
        effect: {
          sodiumDelta: 4.0,
          hydrationDelta: 5,
          explanation: "Keeps salt levels healthy so water stays in your blood instead of swelling cells.",
        },
      },
      {
        id: "um_ice",
        name: "Ice Neck Wrap",
        category: "thermal",
        quantity: 1,
        maxQuantity: 1,
        description: "Cold bandana from an aid station to cool down fast.",
        physiologicalAction: "-0.6 C Body Temp, -9 bpm Heart Rate",
        effect: {
          coreTempDelta: -0.6,
          hrDelta: -9,
          explanation: "Cools skin without sweating away your own body water, calming your heart rate.",
        },
      },
      {
        id: "um_caf",
        name: "Caffeine + Carb Shot",
        category: "metabolic",
        quantity: 1,
        maxQuantity: 1,
        description: "Boosts brain alertness and delivers quick sugar.",
        physiologicalAction: "-12% Tiredness, +9% Stored Energy",
        effect: {
          fatigueDelta: -12,
          glycogenDelta: 9,
          hrDelta: 6,
          explanation: "Blocks tired signals in the brain for a sharp late-race mental lift.",
        },
      },
    ],
    scenarios: [
      {
        id: "um_s1",
        stageNumber: 1,
        title: "Opening Marathon: Pace Discipline",
        locationLabel: "Km 0 -> Km 42 · Mountain Valley",
        telemetryTag: "26 C · Save Energy Early",
        narrative:
          "The front pack sprints hard up the opening 42 km climb. You feel fresh right now, making it tempting to chase them—even though 118 km still remain after this!",
        options: [
          {
            id: "um_s1_a",
            label: "Run Easy Steady Pace + Eat 60g Carbs/Hr & Salt",
            subtitle: "Burn fat + sugar mix · Save stored energy for later",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 85,
            conceptId: "glycogen_depletion_wall",
            conceptTitle: "Saving Sugar Fuel With Steady Pacing",
            intervention: {
              exertion: 0.65,
              durationHours: 4.0,
              ambientTempChangeC: 4,
              distanceChangeKm: 42,
              fluidIntakeL: 2.2,
              electrolyteLoad: 60,
              carbIntakeG: 140,
            },
            outcomeNarrative:
              "Letting the early sprinters go pays off—you hit 42 km feeling relaxed with plenty of Stored Energy left.",
            insideBodyExplanation:
              "At an easy aerobic pace, your muscles burn plenty of fat alongside sugar, saving your limited Stored Energy tank while snacks keep blood sugar topped off.",
            causalChain: [
              "Easy steady pace -> Burns fat + saves sugar tank",
              "Regular snacks + water -> Keeps stomach & blood happy",
            ],
          },
          {
            id: "um_s1_b",
            label: "Sprint With the Leaders & Skip Early Snacks",
            subtitle: "Fast first 42 km · Burns sugar 3x faster & upsets stomach",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 15,
            survivalScoreDelta: 30,
            conceptId: "glycogen_depletion_wall",
            conceptTitle: "Burning Through Fuel Too Early",
            intervention: {
              exertion: 1.2,
              durationHours: 3.3,
              ambientTempChangeC: 4,
              distanceChangeKm: 42,
              fluidIntakeL: 0.8,
            },
            outcomeNarrative:
              "You arrive 40 minutes early, but your heart is stuck near 168 bpm and your stomach feels knotted.",
            insideBodyExplanation:
              "Sprinting forces muscles to burn stored sugar almost exclusively while pulling blood away from your stomach—making it hard to digest food later.",
            causalChain: [
              "Early sprint -> Rapidly drains stored sugar",
              "Less blood to stomach -> Hard to eat later",
            ],
            improvementNote: "Pace yourself below breathing strain early so your sugar tank and stomach stay healthy.",
          },
        ],
        questQuestion: {
          prompt: "Why does running at a comfortable, conversational pace early in a 100-mile race protect your Stored Energy?",
          options: [
            "Your muscles burn more body fat at easy paces, saving stored sugar for later",
            "Easy running stops your muscles from using any energy at all",
            "Your body absorbs sunlight into sugar only while jogging slowly",
          ],
          correctIndex: 0,
          explanation:
            "Correct! At comfortable speeds, muscles happily mix fat and sugar for fuel—stretching out your limited stored sugar tank for hours.",
          bonusLabel: "Smart Pacing Bonus: +4% Stored Energy, +40 Knowledge",
          bonusVitals: { glycogen: 4 },
        },
      },
      {
        id: "um_s2",
        stageNumber: 2,
        title: "Midday Heat & Rising Heart Rate",
        locationLabel: "Km 42 -> Km 85 · Sunny Switchbacks",
        telemetryTag: "33 C Exposed Trail · Heavy Sweating",
        narrative:
          "Halfway through the race, afternoon sun bakes the rocky switchbacks. Even though you didn't speed up, your heart rate keeps creeping higher—a classic sign of heat and water loss.",
        vitalConditionedNotes: [
          {
            condition: (v) => v.hr > 152,
            message: "Heart Rate Drift: Your heart is beating faster to make up for sweat water loss.",
          },
        ],
        options: [
          {
            id: "um_s2_a",
            label: "Power-Hike Steep Hills, Pour Water on Hat & Sip Electrolytes",
            subtitle: "External water cools skin without wasting sweat",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 85,
            conceptId: "frank_starling_hypovolemia",
            conceptTitle: "Cooling Down Without Losing Sweat",
            intervention: {
              exertion: 0.6,
              durationHours: 4.5,
              ambientTempChangeC: 2,
              distanceChangeKm: 43,
              fluidIntakeL: 2.5,
              electrolyteLoad: 70,
              carbIntakeG: 120,
              coolingActionC: 5,
            },
            outcomeNarrative:
              "Hiking steep climbs and dousing your hat with cold creek water cools your body and drops your heart rate by 15 bpm!",
            insideBodyExplanation:
              "Water poured on your hat evaporates to cool you for free—saving your own blood water! Combined with electrolyte sips, blood volume stays full.",
            causalChain: [
              "Wet hat -> Evaporates external water instead of your sweat",
              "Electrolyte sips -> Keeps blood volume & pulse steady",
            ],
          },
          {
            id: "um_s2_b",
            label: "Run Every Climb & Chug Plain Creek Water Only",
            subtitle: "Heavy salt loss + lots of plain water = low blood salt",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 20,
            survivalScoreDelta: 35,
            conceptId: "hyponatremia_osmolarity",
            conceptTitle: "Drinking Too Much Plain Water in Races",
            intervention: {
              exertion: 0.95,
              durationHours: 4.2,
              ambientTempChangeC: 2,
              distanceChangeKm: 43,
              fluidIntakeL: 3.4,
              electrolyteLoad: 0,
            },
            outcomeNarrative:
              "By Km 85 your watchband feels tight on swollen fingers, your stomach feels bloated, and brain fog creeps in.",
            insideBodyExplanation:
              "Replacing liters of salty sweat with only plain creek water lowers blood salt too far—pushing water into cells and causing nausea and swelling.",
            causalChain: [
              "3.4 L plain water + heavy sweat -> Diluted blood salt",
              "Low blood salt -> Bloating, swollen hands & fog",
            ],
            improvementNote: "Never chug liters of plain water during long hot efforts without taking salt.",
          },
        ],
        questQuestion: {
          prompt: "How does pouring cold water over your head and shirt help save your internal hydration?",
          options: [
            "Evaporating outside water cools your skin so your body doesn't have to sweat away blood water",
            "Water soaks straight through your skull into your bloodstream",
            "Wet shirts weigh you down and make you run downhill faster",
          ],
          correctIndex: 0,
          explanation:
            "Exactly! Evaporating creek water removes heat from your skin just like sweat does—saving your own precious internal body water.",
          bonusLabel: "Cool Skin Bonus: -0.2 C Body Temp, +40 Knowledge",
          bonusVitals: { coreTemp: -0.2 },
        },
      },
      {
        id: "um_s3",
        stageNumber: 3,
        title: "Kilometer 110: Hitting 'The Wall'",
        locationLabel: "Km 85 -> Km 118 · Sunset Ridge",
        telemetryTag: "Low Sugar Fuel · Heavy Brain Fog",
        emergencyAlert:
          "CRISIS: You hit the infamous 110 km 'wall'—your legs feel like heavy concrete and simple math feels hard.",
        narrative:
          "Your muscle and liver sugar tanks are running empty. Because your brain depends almost entirely on sugar fuel, your nervous system tries to force you to slow down.",
        options: [
          {
            id: "um_s3_a",
            label: "Take a 15-Min Aid Stop: Warm Salty Soup + Simple Sugars",
            subtitle: "Refill brain sugar & salt before chilly night ridge",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 90,
            conceptId: "glycogen_depletion_wall",
            conceptTitle: "Bouncing Back From Hitting the Wall",
            intervention: {
              exertion: 0.45,
              durationHours: 3.5,
              ambientTempChangeC: -12,
              distanceChangeKm: 33,
              fluidIntakeL: 1.4,
              electrolyteLoad: 55,
              carbIntakeG: 130,
            },
            outcomeNarrative:
              "Twenty minutes after warm salty broth and quick sugars, your head clears and your stride comes right back!",
            insideBodyExplanation:
              "Fast sugars travel straight from your gut into your blood, waking up your brain within minutes, while warm salty soup settles your stomach.",
            causalChain: [
              "Simple sugars -> Fast blood sugar boost clears brain fog",
              "Warm salty broth -> Settles stomach & restores salt",
            ],
          },
          {
            id: "um_s3_b",
            label: "Skip the Aid Station & Push Through Without Food",
            subtitle: "Zero calories · Severe weakness & cold danger at night",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 10,
            survivalScoreDelta: 15,
            conceptId: "glycogen_depletion_wall",
            conceptTitle: "Running Empty Into the Cold Night",
            intervention: {
              exertion: 0.85,
              durationHours: 3.5,
              ambientTempChangeC: -12,
              distanceChangeKm: 33,
            },
            outcomeNarrative:
              "Ten kilometers into the freezing night air, shaky legs and uncontrollable shivering force you to stop.",
            insideBodyExplanation:
              "Willpower cannot make energy when sugar fuel is gone—and low blood sugar impairs your body's ability to shiver and stay warm at night.",
            causalChain: [
              "Zero snacks -> Empty sugar tank & shaky brain",
              "Low fuel at night -> Poor heat production",
            ],
            improvementNote: "When you hit the wall, eat simple sugars right away—your brain needs glucose!",
          },
        ],
        questQuestion: {
          prompt: "Why does 'hitting the wall' (running out of stored sugar) make you feel dizzy and foggy-headed, not just sore in your legs?",
          options: [
            "Your brain relies almost entirely on blood sugar (glucose) for fuel",
            "Your legs steal all the air out of your lungs",
            "Sweat blocks signals inside your ears",
          ],
          correctIndex: 0,
          explanation:
            "Correct! Unlike muscles that can slowly burn fat, your brain depends almost completely on steady blood sugar—so low sugar hits concentration and mood hard.",
          bonusLabel: "Brain Fuel Bonus: +4% Stored Energy, +40 Knowledge",
          bonusVitals: { glycogen: 4 },
        },
      },
      {
        id: "um_s4",
        stageNumber: 4,
        title: "Freezing Midnight Pass",
        locationLabel: "Km 118 -> Km 146 · 2,900 m Ridge",
        telemetryTag: "3 C Wind · Damp Running Shirt",
        narrative:
          "Midnight at 2,900 meters brings 3 C freezing wind. Your damp running shirt chills rapidly the moment you slow down.",
        options: [
          {
            id: "um_s4_a",
            label: "Zip Up Wind Jacket, Keep Moving Steadily & Eat Every 25 Min",
            subtitle: "Trap your own running warmth · Stay fueled",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 90,
            conceptId: "shivering_thermogenesis",
            conceptTitle: "Trapping Body Heat While Moving",
            intervention: {
              exertion: 0.55,
              durationHours: 3.5,
              ambientTempChangeC: -14,
              distanceChangeKm: 28,
              fluidIntakeL: 1.0,
              electrolyteLoad: 35,
              carbIntakeG: 90,
              insulationBonusC: 15,
            },
            outcomeNarrative:
              "Blocking the wind inside a light jacket traps your steady walking heat so your Body Temp stays cozy near 36.8 C.",
            insideBodyExplanation:
              "Steady movement turns your muscles into a 400-watt heater; a wind jacket stops freezing wind from blowing that warmth away.",
            causalChain: [
              "Wind jacket -> Blocks cold wind chill",
              "Steady moving -> Muscles act as a warm internal heater",
            ],
          },
          {
            id: "um_s4_b",
            label: "Lie Down for an Hour Nap Without Extra Layers",
            subtitle: "Body heat drops 75% the moment you stop in 3 C wind",
            strategyType: "conservative",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 20,
            survivalScoreDelta: 25,
            conceptId: "cold_water_conduction",
            conceptTitle: "Rapid Cooling When Stopping Damp",
            intervention: {
              exertion: 0.1,
              durationHours: 2.5,
              ambientTempChangeC: -14,
              distanceChangeKm: 18,
              insulationBonusC: 2,
            },
            outcomeNarrative:
              "Stopping still in damp gear cuts body heat sharply—you wake up stiff and shivering violently.",
            insideBodyExplanation:
              "Sweaty clothes pull heat away quickly once your muscles stop making warmth.",
            causalChain: [
              "Stopping in damp gear -> Heat drops sharply",
              "Cold wind -> Rapid chill",
            ],
          },
        ],
        questQuestion: {
          prompt: "Why does putting on a thin windbreaker jacket help so much when crossing a cold ridge while tired?",
          options: [
            "It traps the heat your moving muscles are already making instead of letting wind blow it away",
            "Plastic fabric creates electricity that warms your blood",
            "It doubles the oxygen inside cold air",
          ],
          correctIndex: 0,
          explanation:
            "You got it! Even slow walking generates hundreds of watts of body heat—blocking the wind keeps that warmth wrapped around you.",
          bonusLabel: "Warmth Saved Bonus: +0.2 C Body Temp, +40 Knowledge",
          bonusVitals: { coreTemp: 0.2 },
        },
      },
      {
        id: "um_s5",
        stageNumber: 5,
        title: "Final 14 km Downhill Finish",
        locationLabel: "Km 146 -> Km 160 Finish Line",
        telemetryTag: "Sunrise · Sore Quads",
        narrative:
          "Just 14 km of rocky downhill remain! Sore leg muscles absorb heavy pounding on every downhill step.",
        options: [
          {
            id: "um_s5_a",
            label: "Take Short Quick Steps, Drink & Eat Steadily to Finish",
            subtitle: "Protect sore muscles & kidneys across the finish line",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 95,
            conceptId: "frank_starling_hypovolemia",
            conceptTitle: "Protecting Muscles & Kidneys Downhill",
            intervention: {
              exertion: 0.55,
              durationHours: 2.0,
              ambientTempChangeC: 6,
              distanceChangeKm: 14,
              fluidIntakeL: 0.8,
              electrolyteLoad: 30,
              carbIntakeG: 45,
            },
            outcomeNarrative:
              "Quick light steps protect your sore quads and steady sipping keeps you strong all the way through the 160 km finish arch!",
            insideBodyExplanation:
              "Short steps cushion downhill impact so sore muscles break down less, while steady water helps your kidneys flush out muscle waste safely.",
            causalChain: [
              "Short light steps -> Less muscle pounding",
              "Steady hydration -> Protects kidneys & clears waste",
            ],
          },
          {
            id: "um_s5_b",
            label: "Sprint All-Out Down the Steep Rocks",
            subtitle: "Heavy muscle pounding & extreme pulse on exhausted legs",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 20,
            survivalScoreDelta: 35,
            conceptId: "glycogen_depletion_wall",
            conceptTitle: "Over-Straining Sore Muscles",
            intervention: {
              exertion: 1.25,
              durationHours: 1.2,
              ambientTempChangeC: 6,
              distanceChangeKm: 14,
            },
            outcomeNarrative:
              "You stumble across the finish line with trembling legs and dizziness when you stop.",
            insideBodyExplanation:
              "Hard downhill sprinting tears tired muscle fibers and spikes heart rate with very little water reserve left.",
            causalChain: [
              "Downhill sprint -> Heavy muscle breakdown",
              "Abrupt finish -> Dizziness",
            ],
          },
        ],
        questQuestion: {
          prompt: "Why is drinking enough water especially important for your kidneys after heavy downhill mountain running?",
          options: [
            "Water helps your kidneys flush out proteins released by heavily worked, sore muscles",
            "Kidneys turn water into muscle fibers overnight",
            "Drinking water stops gravity from pulling on your knees",
          ],
          correctIndex: 0,
          explanation:
            "Correct! Heavy downhill pounding releases muscle proteins into the blood—good hydration keeps kidneys flushing smoothly.",
          bonusLabel: "Clean Finish Bonus: +3% Body Water, +40 Knowledge",
          bonusVitals: { hydration: 3 },
        },
      },
    ],
  },
  {
    id: "arctic",
    title: "Arctic Survival",
    subtitle: "-34 C Sea Ice · Cold Defense, Wetness & Shivering",
    imagePath: "/src/assets/images/expedition_arctic_1796165015974.jpg",
    accentColor: "#818CF8",
    primarySystems: [
      "Staying Dry in Cold",
      "Shivering & Sugar Fuel",
      "Warming Core Safely",
    ],
    summary:
      "Cross 28 km of frozen sea ice in -34 C blizzards after a sled breakdown, protecting your body heat from sweat, icy water, and empty shivering fuel.",
    initialVitals: {
      hr: 76,
      sbp: 126,
      dbp: 82,
      spo2: 98.0,
      coreTemp: 36.7,
      hydration: 90,
      glycogen: 88,
      fatigue: 12,
    },
    initialEnvironment: {
      ambientTempC: -26,
      windChillC: -38,
      wetnessPct: 5,
    },
    initialInventory: [
      {
        id: "ar_heat",
        name: "Chest Heat Packs",
        category: "thermal",
        quantity: 2,
        maxQuantity: 2,
        description: "Warming packs placed over your chest and armpits.",
        physiologicalAction: "+0.7 C Body Temp, saves shivering fuel",
        effect: {
          coreTempDelta: 0.7,
          glycogenDelta: 4,
          hrDelta: -6,
          explanation: "Warms your central core safely so your body doesn't have to shiver as hard.",
        },
      },
      {
        id: "ar_bivy",
        name: "Windproof Emergency Shelter Bag",
        category: "thermal",
        quantity: 1,
        maxQuantity: 1,
        description: "Reflective sack that blocks freezing wind completely.",
        physiologicalAction: "+0.8 C Body Temp, -15% Wetness chill, -10% Tiredness",
        effect: {
          coreTempDelta: 0.8,
          wetnessDelta: -15,
          fatigueDelta: -10,
          explanation: "Stops freezing wind chill and traps your body's natural warmth.",
        },
      },
      {
        id: "ar_broth",
        name: "Hot Salty Broth Thermos",
        category: "hydration",
        quantity: 2,
        maxQuantity: 2,
        description: "600 mL steaming broth replacing fluids lost in cold air.",
        physiologicalAction: "+14% Body Water, +0.4 C Body Temp, +6% Stored Energy",
        effect: {
          hydrationDelta: 14,
          coreTempDelta: 0.4,
          glycogenDelta: 6,
          explanation: "Cold air makes you pee more and dries out breathing—warm broth refills water and adds heat.",
        },
      },
      {
        id: "ar_pemmican",
        name: "High-Calorie Arctic Bar",
        category: "metabolic",
        quantity: 2,
        maxQuantity: 2,
        description: "Dense carb + fat bar fueling shivering heat.",
        physiologicalAction: "+22% Stored Energy, +0.3 C Body Temp",
        effect: {
          glycogenDelta: 22,
          coreTempDelta: 0.3,
          fatigueDelta: -6,
          explanation: "Shivering burns huge sugar fuel; eating keeps your internal furnace burning.",
        },
      },
    ],
    scenarios: [
      {
        id: "ar_s1",
        stageNumber: 1,
        title: "Blizzard Walk & Sweat Trap",
        locationLabel: "Sea Ice Km 0 -> Km 8 · -28 C",
        telemetryTag: "Freezing Wind · Stay Dry Inside Coat",
        narrative:
          "Your snowmobile engine dies 28 km from base. Walking briskly warms you up—but sweating inside a heavy winter parka turns your under-shirt wet, which freezes dangerously whenever you stop.",
        options: [
          {
            id: "ar_s1_a",
            label: "Open Coat Vents Slightly & Walk Steady Without Sweating",
            subtitle: "Keep inner layers dry · Sip warm broth",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 85,
            conceptId: "cold_water_conduction",
            conceptTitle: "Staying Sweat-Free in Freezing Cold",
            intervention: {
              exertion: 0.5,
              durationHours: 2.5,
              ambientTempChangeC: -2,
              fluidIntakeL: 0.4,
              electrolyteLoad: 20,
              carbIntakeG: 25,
              insulationBonusC: 44,
              wetnessChangePct: 0,
            },
            outcomeNarrative:
              "Venting your collar keeps you comfortably cool—zero sweat buildup and dry puffy insulation.",
            insideBodyExplanation:
              "Dry air pockets in your coat trap heat. Sweat ruins that insulation and pulls heat away 25 times faster! Also, cold makes you lose extra water through urination and dry breathing, so sipping broth helps.",
            causalChain: [
              "Vented coat -> Zero sweat inside layers",
              "Warm sip -> Replaces cold-air water loss",
            ],
          },
          {
            id: "ar_s1_b",
            label: "Zip Coat Tight & Power-March Hard",
            subtitle: "Heavy sweat inside jacket · Freezes you when you pause",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 15,
            survivalScoreDelta: 30,
            conceptId: "cold_water_conduction",
            conceptTitle: "Why Sweating in Winter Is Dangerous",
            intervention: {
              exertion: 1.05,
              durationHours: 2.0,
              ambientTempChangeC: -2,
              insulationBonusC: 42,
              wetnessChangePct: 35,
            },
            outcomeNarrative:
              "Within an hour your base shirt is soaked with sweat. The moment you stop to check your compass, icy cold pierces right to your ribs.",
            insideBodyExplanation:
              "Water inside soaked clothes conducts heat away ~25x faster than dry air, turning your warm coat into an ice trap.",
            causalChain: [
              "Overheated march -> Sweaty inner shirt",
              "Wet fabric -> Rapid future heat loss",
            ],
            improvementNote: "In freezing weather, vent layers early so you never soak your clothes with sweat.",
          },
        ],
        questQuestion: {
          prompt: "Why do experienced polar explorers avoid sweating inside their winter coats at all costs?",
          options: [
            "Wet sweaty fabric pulls body heat away ~25x faster than dry air pockets",
            "Sweat freezes instantly into solid ice blocks inside your lungs",
            "Sweating turns off your heartbeat in cold air",
          ],
          correctIndex: 0,
          explanation:
            "Correct! Water conducts heat roughly 25 times faster than dry air—so damp inner clothes destroy your coat's insulating warmth.",
          bonusLabel: "Dry Layer Bonus: +0.2 C Body Temp, +40 Knowledge",
          bonusVitals: { coreTemp: 0.2 },
        },
      },
      {
        id: "ar_s2",
        stageNumber: 2,
        title: "Thin Ice Breakthrough!",
        locationLabel: "Ice Crack Km 11 · -30 C",
        telemetryTag: "Cold Water Splash · Emergency!",
        emergencyAlert:
          "EMERGENCY: Thin snow hides a crack—you plunge waist-deep into -1.8 C seawater before hauling yourself out onto solid ice!",
        narrative:
          "Freezing seawater fills your pants and boots. A cold shock gasp hits your chest as -30 C wind hits your wet legs. Every second counts right now.",
        options: [
          {
            id: "ar_s2_a",
            label: "Duck Behind Ice Block, Strip Wet Pants & Put On Dry Spare Layer",
            subtitle: "Remove 25x wet heat drain right away + eat carbs",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 100,
            survivalScoreDelta: 95,
            conceptId: "cold_water_conduction",
            conceptTitle: "Stopping Wet Heat Loss Immediately",
            intervention: {
              exertion: 0.35,
              durationHours: 1.0,
              ambientTempChangeC: -2,
              fluidIntakeL: 0.3,
              carbIntakeG: 35,
              insulationBonusC: 42,
              wetnessChangePct: -25,
            },
            outcomeNarrative:
              "Behind an ice ridge out of the wind, you swap out the soaked pants into dry spares and eat fast carbs to fuel warming.",
            insideBodyExplanation:
              "Keeping wet clothes on in -30 C wind sucks heat out way faster than walking can make it. Getting dry behind wind cover stops the heat crash immediately.",
            causalChain: [
              "Remove wet pants -> Stops 25x water heat drain",
              "Dry layer + carbs -> Body Temp stabilizes safely",
            ],
          },
          {
            id: "ar_s2_b",
            label: "Sprint Hard in Wet Clothes to 'Run Yourself Dry'",
            subtitle: "Wind chill across wet legs + cold blood rushes to heart",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 10,
            survivalScoreDelta: 15,
            conceptId: "cold_water_conduction",
            conceptTitle: "Why 'Running Dry' Backfires in Freezing Wind",
            intervention: {
              exertion: 1.2,
              durationHours: 1.2,
              ambientTempChangeC: -2,
              insulationBonusC: 28,
              wetnessChangePct: 45,
            },
            outcomeNarrative:
              "Sprinting in wet pants freezes them stiff while cold blood returning from your legs drops your Body Temp even lower!",
            insideBodyExplanation:
              "Running opens leg blood vessels, sending icy blood from chilled skin straight back into your heart (called 'afterdrop') while wind strips heat through wet fabric.",
            causalChain: [
              "Sprint in wet legs -> Sends cold leg blood to core",
              "Freezing wind on wet fabric -> Rapid Body Temp drop",
            ],
            improvementNote: "Never try to run dry in sub-zero wet clothes—get out of the wind and swap to dry layers!",
          },
        ],
        questQuestion: {
          prompt: "Why can sprinting with freezing-cold legs sometimes make your core Body Temp drop even LOWER at first ('afterdrop')?",
          options: [
            "Exercising legs opens blood vessels, returning icy blood from cold limbs back into your heart",
            "Sprinting turns cold air into liquid nitrogen",
            "Your skin absorbs snow whenever you run",
          ],
          correctIndex: 0,
          explanation:
            "Exactly right! Cold limbs hold chilled blood. Sudden vigorous leg exercise opens those blood vessels and rushes cold blood back into your warm core.",
          bonusLabel: "Warm Core Bonus: +0.3 C Body Temp, +40 Knowledge",
          bonusVitals: { coreTemp: 0.3 },
        },
      },
      {
        id: "ar_s3",
        stageNumber: 3,
        title: "Blizzard & Shivering Fuel",
        locationLabel: "Sea Ice Km 16 · -34 C Blizzard",
        telemetryTag: "Low Visibility · Heavy Shivering",
        narrative:
          "A whiteout blizzard hides everything beyond 15 meters. Hunkered behind an ice ridge, strong shivering shakes your torso—burning up energy up to 5 times faster than sitting still.",
        vitalConditionedNotes: [
          {
            condition: (v) => v.glycogen < 35,
            message: "FUEL ALERT: Stored Energy is low—if it drops below 18%, your body won't be able to shiver!",
          },
        ],
        options: [
          {
            id: "ar_s3_a",
            label: "Curl Up Tight in Wind Trench & Eat High-Calorie Ration",
            subtitle: "Hide surface area from wind + feed your shivering muscles",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 90,
            conceptId: "shivering_thermogenesis",
            conceptTitle: "Food Is Heat: Fueling Shivering",
            intervention: {
              exertion: 0.2,
              durationHours: 2.5,
              ambientTempChangeC: -2,
              fluidIntakeL: 0.3,
              carbIntakeG: 75,
              insulationBonusC: 48,
              wetnessChangePct: -10,
            },
            outcomeNarrative:
              "Tucking knees to chest with a full stomach keeps strong shivering going until the storm clears.",
            insideBodyExplanation:
              "Curling up cuts heat-losing skin exposure by 40%. Eating 75g of carbs supplies the fast fuel your shivering muscles need to generate heat.",
            causalChain: [
              "Tucked posture -> Cuts wind-chill surface area",
              "75g ration -> Fuels continuous shivering heat",
            ],
          },
          {
            id: "ar_s3_b",
            label: "Skip Eating to Save Snacks for Later",
            subtitle: "Risk running out of sugar fuel & losing ability to shiver",
            strategyType: "conservative",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 15,
            survivalScoreDelta: 20,
            conceptId: "shivering_thermogenesis",
            conceptTitle: "When Shivering Stops From Empty Fuel",
            intervention: {
              exertion: 0.2,
              durationHours: 2.5,
              ambientTempChangeC: -2,
              insulationBonusC: 44,
            },
            outcomeNarrative:
              "Two hours into fasting, your shivering stops—not because you warmed up, but because your energy tank hit empty!",
            insideBodyExplanation:
              "Stopping shivering while still freezing is a classic warning sign of severe hypothermia and empty fuel. Without shivering, Body Temp slides fast.",
            causalChain: [
              "Fasting while shivering -> Empty sugar tank",
              "Shivering stops -> Unchecked cooling",
            ],
            improvementNote: "Never save emergency snacks while shivering in the cold—food IS heat!",
          },
        ],
        questQuestion: {
          prompt: "If someone in freezing cold suddenly STOPS shivering even though they are still freezing cold, what does it usually mean?",
          options: [
            "Danger! Their fuel or body temp is too low and hypothermia is getting worse",
            "They have instantly adapted to winter like a polar bear",
            "Their muscles have grown extra winter fur",
          ],
          correctIndex: 0,
          explanation:
            "Spot on! Shivering takes lots of energy and brain control. When shivering stops in the cold, it means hypothermia is worsening—never mistake it for warming up!",
          bonusLabel: "Thermic Fuel Bonus: +4% Stored Energy, +40 Knowledge",
          bonusVitals: { glycogen: 4 },
        },
      },
      {
        id: "ar_s4",
        stageNumber: 4,
        title: "Cold Fingers & Safe Rewarming",
        locationLabel: "Sea Ice Km 21 · -31 C",
        telemetryTag: "Storm Clearing · Numb Fingers & Toes",
        narrative:
          "The storm breaks, showing the research station's amber light 7 km ahead! Your fingers and toes feel stiff and numb because blood vessels narrowed to save warmth for your heart.",
        options: [
          {
            id: "ar_s4_a",
            label: "Keep Core Warm, Swing Arms Gently & Walk Steadily",
            subtitle: "Warm the center first · Let fingers open gently",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 90,
            conceptId: "shivering_thermogenesis",
            conceptTitle: "Safe Rewarming From the Core Out",
            intervention: {
              exertion: 0.55,
              durationHours: 2.0,
              ambientTempChangeC: 3,
              fluidIntakeL: 0.4,
              electrolyteLoad: 20,
              carbIntakeG: 30,
              insulationBonusC: 46,
            },
            outcomeNarrative:
              "Steady walking builds central warmth gradually, letting fingers thaw smoothly without sudden chill.",
            insideBodyExplanation:
              "Narrowed blood vessels in fingers keep warm blood in your chest. Warming your center slowly tells your nervous system it is safe to reopen finger circulation.",
            causalChain: [
              "Warm core first -> Safe reopening of hand & foot blood flow",
            ],
          },
          {
            id: "ar_s4_b",
            label: "Rub Snow Hard on Numb Hands & Sprint",
            subtitle: "Harms frozen skin cells + sends cold blood to heart",
            strategyType: "aggressive",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 5,
            survivalScoreDelta: 15,
            conceptId: "cold_water_conduction",
            conceptTitle: "Never Rub Frozen Skin With Snow",
            intervention: {
              exertion: 1.15,
              durationHours: 1.5,
              ambientTempChangeC: 3,
              insulationBonusC: 38,
            },
            outcomeNarrative:
              "Rubbing icy snow scratches tender skin while sprinting makes you feel chilly and lightheaded.",
            insideBodyExplanation:
              "Never rub frostbitten skin with snow—ice crystals tear delicate frozen cells! Gentle warmth inside gloves or armpits is far safer.",
            causalChain: [
              "Rubbing snow -> Damages fragile frozen skin",
              "Sudden sprint -> Cold blood rush",
            ],
          },
        ],
        questQuestion: {
          prompt: "Why do your fingers and toes get cold and pale long before your chest does in freezing weather?",
          options: [
            "Your body narrows blood vessels in hands and feet to save warm blood for your heart and brain",
            "Blood completely freezes inside fingers within 10 seconds",
            "Hands have no blood vessels at all",
          ],
          correctIndex: 0,
          explanation:
            "Exactly right! Narrowing blood vessels in fingers and toes cuts heat loss through your skin, defending your vital chest organs and brain first.",
          bonusLabel: "Circulation Bonus: +0.2 C Body Temp, +40 Knowledge",
          bonusVitals: { coreTemp: 0.2 },
        },
      },
      {
        id: "ar_s5",
        stageNumber: 5,
        title: "Final Stretch to the Beacon",
        locationLabel: "Km 21 -> Km 28 Station Door",
        telemetryTag: "-28 C · Heated Station 7 km Ahead",
        narrative:
          "Seven kilometers of wind-packed snow stand between you and the warm medical bay. Heavy tiredness tempts you to sit down on the snow for 'just a 10-minute rest.'",
        options: [
          {
            id: "ar_s5_a",
            label: "Stay Standing, Eat Final Carbs & Walk Straight to the Door",
            subtitle: "Keep internal furnace running until indoors",
            strategyType: "balanced",
            knowledgeQuality: "optimal",
            physiologyScoreDelta: 95,
            survivalScoreDelta: 95,
            conceptId: "shivering_thermogenesis",
            conceptTitle: "Finishing Strong Without Snow-Chill",
            intervention: {
              exertion: 0.6,
              durationHours: 1.8,
              ambientTempChangeC: 2,
              fluidIntakeL: 0.3,
              carbIntakeG: 35,
              insulationBonusC: 46,
            },
            outcomeNarrative:
              "Refusing to sit on the cold snow, you step inside the warm station door alert and thermally safe!",
            insideBodyExplanation:
              "Sitting directly on snow drains body heat fast while resting muscles stop generating warmth. Staying upright and fueled gets you home warm.",
            causalChain: [
              "Stay standing -> Avoids snow sucking away heat",
              "Final carbs -> Keeps muscles & brain steady",
            ],
          },
          {
            id: "ar_s5_b",
            label: "Sit Down on Snow Pack for a 30-Minute Nap",
            subtitle: "Snow drains heat fast + dangerous hypothermic drowsiness",
            strategyType: "conservative",
            knowledgeQuality: "risky",
            physiologyScoreDelta: 10,
            survivalScoreDelta: 15,
            conceptId: "cold_water_conduction",
            conceptTitle: "The Sleepiness Trap in Hypothermia",
            intervention: {
              exertion: 0.15,
              durationHours: 2.2,
              ambientTempChangeC: -2,
              insulationBonusC: 34,
            },
            outcomeNarrative:
              "Twenty minutes sitting on packed snow drains your warmth fast; you barely force stiff legs upright to stumble inside.",
            insideBodyExplanation:
              "Cold sleepiness is a dangerous brain symptom of hypothermia—combined with snow pulling heat out of your back, resting outside can turn fatal.",
            causalChain: [
              "Sitting on snow -> Rapid heat drain",
              "Stopped moving -> Heat production drops",
            ],
          },
        ],
        questQuestion: {
          prompt: "When you are freezing cold and exhausted near rescue, why is sitting down on the snow for a nap so risky?",
          options: [
            "Resting drops body heat production while cold snow pulls heat straight out of your body",
            "Snow bounces sound waves back into your ears",
            "Sleeping outdoors turns stored sugar into ice",
          ],
          correctIndex: 0,
          explanation:
            "Correct! Keeping upright and moving slowly keeps your muscles producing hundreds of watts of warmth until you reach shelter.",
          bonusLabel: "Safe Arrival Bonus: -3% Tiredness, +40 Knowledge",
          bonusVitals: { fatigue: -3 },
        },
      },
    ],
  },
];
