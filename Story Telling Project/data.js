// =============================================
// THE FOUR-YEAR FAIRYTALE — GAME DATA
// =============================================

const CHAPTERS = [
  {
    year: 1,
    title: "Chapter I",
    name: "The Unknown Forest",
    theme: "Freshman Year",
    hudLabel: "🌲 Freshman Year",
    bgClass: "freshman-bg",
    transitionBg: "linear-gradient(135deg, #0d2a06, #1a4d0a)",
    quote: '"Every great journey begins with a single step into the unknown."',
    particleColor: "#4aff7a",
    treeFill: "#2d5a1b",
    mapX: 80, mapY: 340,
  },
  {
    year: 2,
    title: "Chapter II",
    name: "The Forked Path",
    theme: "Sophomore Year",
    hudLabel: "🍂 Sophomore Year",
    bgClass: "sophomore-bg",
    transitionBg: "linear-gradient(135deg, #2a1506, #4d3a0a)",
    quote: '"The road divides, and you must choose — every choice is its own adventure."',
    particleColor: "#ffb84a",
    treeFill: "#7a5a1b",
    mapX: 290, mapY: 265,
  },
  {
    year: 3,
    title: "Chapter III",
    name: "The Mountain of Pressure",
    theme: "Junior Year",
    hudLabel: "⛰️ Junior Year",
    bgClass: "junior-bg",
    transitionBg: "linear-gradient(135deg, #060d2a, #0a1a4d)",
    quote: '"The summit is steep, but the view from the top makes every struggle worthwhile."',
    particleColor: "#4a8fff",
    treeFill: "#1a2d5a",
    mapX: 510, mapY: 195,
  },
  {
    year: 4,
    title: "Chapter IV",
    name: "The Gate to Your Destiny",
    theme: "Senior Year",
    hudLabel: "🏰 Senior Year",
    bgClass: "senior-bg",
    transitionBg: "linear-gradient(135deg, #08031a, #2a0a4d)",
    quote: '"The gate stands open. What lies beyond is everything you have worked for."',
    particleColor: "#d04aff",
    treeFill: "#3a1a5a",
    mapX: 720, mapY: 120,
  },
];

// ---- SCENARIOS: [year][playerIndex % scenariosPerYear] ----
const SCENARIOS = {
  1: [ // Freshman Year
    {
      scene: "💻",
      title: "Startup Idea",
      text: "Your friend texts you at 1am: 'bro what if we made a website where soccer fans can look up stats and talk to each other??' It's kinda a fire ngl. But I can't code",
      choices: [
        {
          icon: "⚽",
          text: "Let's do it:  build the soccer site. We learn how to coding, figure it out as we go.",
          effects: { ambition: +12, academics: +5, social: -5, wellbeing: -7 },
          tags: ["+Ambition", "+Academics", "-Social", "-Well-being"]
        },
        {
          icon: "📚",
          text: "Nah not right now: focus on your classes, meet people, figure out high school first.",
          effects: { academics: +14, social: +8, wellbeing: +5, ambition: -5 },
          tags: ["+Academics", "+Social", "+Well-being", "-Ambition"]
        }
      ]
    },
    {
      scene: "🤝",
      title: "Volunteer Sign-Ups",
      text: "There's a table at lunch with a bunch of clubs trying to get you to volunteer. Octagon Club runs Stanford concessions on game days. Red Cross and El Camino Hospital need help. Steel City Codes wants people to teach kids to code. Little Grass Foundation needs soccer coaches. Or you could just go home and study.",
      choices: [
        {
          icon: "🏟️",
          text: "Octagon Club: run concessions at Stanford games. Lowkey sounds fun plus you get to be on campus.",
          effects: { social: +10, ambition: +6, wellbeing: +5, academics: -5 },
          tags: ["+Social", "+Ambition", "+Well-being", "-Academics"]
        },
        {
          icon: "🏥",
          text: "Red Cross / El Camino Hospital: actual volunteering, looks great on apps, feels cool too.",
          effects: { wellbeing: +12, social: +8, ambition: +5, academics: -6 },
          tags: ["+Well-being", "+Social", "+Ambition", "-Academics"]
        },
        {
          icon: "🖥️",
          text: "Steel City Codes: teach little kids how to code. You're basically a TA now.",
          effects: { ambition: +12, academics: +5, social: +6, wellbeing: -5 },
          tags: ["+Ambition", "+Academics", "+Social", "-Well-being"]
        },
        {
          icon: "⚽",
          text: "Little Grass Foundation: coach soccer on weekends. kids are cute and you love the sport.",
          effects: { social: +12, wellbeing: +10, ambition: +5, academics: -7 },
          tags: ["+Social", "+Well-being", "+Ambition", "-Academics"]
        },
        {
          icon: "📚",
          text: "Skip all of it: you literally just started high school, let you breathe and focus on grades.",
          effects: { academics: +15, wellbeing: -4, social: -6, ambition: -3 },
          tags: ["+Academics", "-Social", "-Well-being"]
        }
      ]
    }
  ],

  2: [ // Sophomore Year
    {
      scene: "🚗",
      title: "License...",
      text: "Half your friends just got their licenses and someone already has a plan — get food at In-N-Out after the football game. The move is technically illegal since nobody has had their license for a year yet, but honestly when has that ever stopped anyone.",
      choices: [
        {
          icon: "🍔",
          text: "Get the license and pull up to In-N-Out after the game. You only live once fr.",
          effects: { social: +14, wellbeing: -10, academics: -8, ambition: +3 },
          tags: ["+Social", "+Ambition", "-Well-being", "-Academics"]
        },
        {
          icon: "📚",
          text: "Nope: not getting the license yet. Focus on school and let someone else be the designated driver.",
          effects: { academics: +12, wellbeing: +6, social: -8, ambition: -4 },
          tags: ["+Academics", "+Well-being", "-Social", "-Ambition"]
        }
      ]
    },
    {
      scene: "🌸",
      title: "Weekend Plans",
      text: "Okay so this weekend is packed. There's a birthday party slash sleepover on Friday. Saturday someone organized a Yogurtland run. Sunday is Taco Bell after the swim meet which is literally a tradition at this point. And your friend in the groupchat is asking if you wanna create mvconfessions — the school gossip account.",
      choices: [
        {
          icon: "🎂",
          text: "Go to the birthday party/sleepover:  it's literally your friend's birthday, you have to go.",
          effects: { social: +12, wellbeing: +8, academics: -7, ambition: 0 },
          tags: ["+Social", "+Well-being", "-Academics"]
        },
        {
          icon: "🍦",
          text: "Yogurtland run: catch up with friends + sweet treat.",
          effects: { social: +10, wellbeing: +10, academics: -5, ambition: +3 },
          tags: ["+Social", "+Well-being", "-Academics", "+Ambition"]
        },
        {
          icon: "🌮",
          text: "Taco Bell after the swim meet: the tradition. $5 and yummmmmyy.",
          effects: { social: +9, wellbeing: +7, academics: -4, ambition: 0 },
          tags: ["+Social", "+Well-being", "-Academics"]
        },
        {
          icon: "📚",
          text: "Skip everything: stay home, get ahead on homework and catch up on Suits.",
          effects: { academics: +14, wellbeing: -5, social: -10, ambition: +3 },
          tags: ["+Academics", "+Ambition", "-Social", "-Well-being"]
        }
      ]
    }
  ],

  3: [ // Junior Year
    {
      scene: "💼",
      title: "Getting a J*b",
      text: "Junior year and you actually need money. Options: work at Kumon, get a job at Mr. Sun, sell fake designer shoes as if they're real, or ask your Dad.",
      choices: [
        {
          icon: "📝",
          text: "Kumon: help kids with their homework and have them pay you under the table to give them A's. Too easy.",
          effects: { ambition: +10, academics: +5, social: +3, wellbeing: -8 },
          tags: ["+Ambition", "+Academics", "+Social", "-Well-being"]
        },
        {
          icon: "☀️",
          text: "Mr. Sun: get an actual job with real hours. Adulting but make it junior year.",
          effects: { ambition: +10, social: +5, academics: -8, wellbeing: -10 },
          tags: ["+Ambition", "+Social", "-Academics", "-Well-being"]
        },
        {
          icon: "👜",
          text: "Buy fake designer from Pandabuy and resell it for real prices #hustler.",
          effects: { ambition: +12, social: +4, academics: -5, wellbeing: -12 },
          tags: ["+Ambition", "+Social", "-Academics", "-Well-being"]
        },
        {
          icon: "🏠",
          text: "Dad can you raise my allowance again pls, you love me...right?",
          effects: { academics: +10, wellbeing: +6, ambition: -8, social: -3 },
          tags: ["+Academics", "+Well-being", "-Ambition", "-Social"]
        }
      ]
    },
    {
      scene: "🌫️",
      title: "mvconfessions",
      text: "Your friend made an mvconfessions account and it's blowing up. People are posting about literally everyone. Run it?",
      choices: [
        {
          icon: "🙅",
          text: "Do it: youre the new Gossip Girl",
          effects: { wellbeing: +12, ambition: +8, social: -6, academics: +3 },
          tags: ["+Well-being", "+Ambition", "+Academics", "-Social"]
        },
        {
          icon: "🤐",
          text: "You stay out of it: don't post, don't say anything, just watch the chaos unfold.",
          effects: { wellbeing: +3, social: 0, academics: 0, ambition: 0 },
          tags: ["~Neutral"]
        },
        {
          icon: "📚",
          text: "Mute the groupchat and go study: drama is not your problem right now.",
          effects: { academics: +12, wellbeing: -4, social: -8, ambition: +5 },
          tags: ["+Academics", "+Ambition", "-Social", "-Well-being"]
        }
      ]
    }
  ],

  4: [ // Senior Year
    {
      scene: "🏰",
      title: "College Apps",
      text: "Okay so college apps are due soon and you have three very different options in front of you. Your college counselor has been emailing you about essay editing sessions every Tuesday. Someone in your class swears they paid some random person online like $200 to write theirs. And your other friend is like 'bro just become a day trader and skip the whole thing.'",
      choices: [
        {
          icon: "✍️",
          text: "Go to the counselor sessions: write your own essays and get them edited.",
          effects: { academics: +15, ambition: +10, wellbeing: -8, social: -3 },
          tags: ["+Academics", "+Ambition", "-Well-being", "-Social"]
        },
        {
          icon: "💸",
          text: "Pay some freshman year nerd to write them for you.",
          effects: { ambition: -5, academics: +3, wellbeing: -14, social: -4 },
          tags: ["-Ambition", "-Well-being", "-Social", "+Academics"]
        },
        {
          icon: "📈",
          text: "Skip the apps and become a day trader: forget college, you're going to be rich fr #TJR.",
          effects: { ambition: +8, academics: -10, social: +5, wellbeing: -6 },
          tags: ["+Ambition", "+Social", "-Academics", "-Well-being"]
        }
      ]
    },
    {
      scene: "🌅",
      title: "The Time Capsule",
      text: "Last week of school. Someone put a box outside the office and you're supposed to write a note to your freshman self and put it in. You actually pick up a pen. Four years happened. What do you even say?",
      choices: [
        {
          icon: "✨",
          text: "Write about actually showing up: every dumb club meeting, every late night, it all added up in the end.",
          effects: { ambition: +8, wellbeing: +8, social: +5, academics: +5 },
          tags: ["+All Stats"]
        },
        {
          icon: "⚽",
          text: "Write about doing what you actually love: soccer, coding, not just what looks good.",
          effects: { ambition: +12, wellbeing: +10, social: +5, academics: 0 },
          tags: ["+Ambition", "+Well-being", "+Social"]
        },
        {
          icon: "😮‍💨",
          text: "Write 'chill out brotienshake, your GPA is not your whole personality' and fold it up.",
          effects: { wellbeing: +15, social: +5, academics: -3, ambition: +3 },
          tags: ["+Well-being", "+Social", "+Ambition"]
        }
      ]
    }
  ]
};

// ---- RANDOM EVENTS ----
const RANDOM_EVENTS = [
  {
    star: "💀",
    title: "You Cooked Yourself",
    text: "You pulled two all-nighters in a row and now you're sitting in class and literally cannot read the words on the board. You slept through your alarm, missed first period, and your mom is texting you. Wups.",
    effects: { academics: -8, wellbeing: -12 },
    effectText: "📚 Academics -8 | 💚 Well-being -12"
  },
  {
    star: "🌟",
    title: "Wait You Actually Won??",
    text: "Your teacher submitted something you made to a school competition without telling you. You found out because someone texted you 'omg did you see the announcements??' You placed top 10. Kinda crazy.",
    effects: { academics: +10, ambition: +8 },
    effectText: "📚 Academics +10 | 🔥 Ambition +8"
  },
  {
    star: "🤝",
    title: "Random New Friend",
    text: "You sat next to some random person in the library because it was the only open seat. You ended up talking for an hour and they became your new study buddy.",
    effects: { social: +10, wellbeing: +6 },
    effectText: "🤝 Social +10 | 💚 Well-being +6"
  },
  {
    star: "💔",
    title: "That Grade Was NOT It",
    text: "You got your test back and the score is bad. Like actually bad. No curve, no extra credit, You just sat there for a second and your chest hurts. Okay. That happened.",
    effects: { academics: -10, wellbeing: -8, ambition: +5 },
    effectText: "📚 Academics -10 | 💚 Well-being -8 | 🔥 Ambition +5"
  },
  {
    star: "✨",
    title: "Someone Actually Helped",
    text: "Your counselor called you in and just... talked to you. Not about college apps, just about how you're doing. It was kinda awkward but also exactly what you needed to hear.",
    effects: { wellbeing: +12, ambition: +8 },
    effectText: "💚 Well-being +12 | 🔥 Ambition +8"
  },
  {
    star: "🎉",
    title: "You're Lowkey Famous Rn",
    text: "Something you posted or made got shared around school and now people you've never talked to are coming up to you in the hall. It'll last a week but honestly? It's a great week.",
    effects: { social: +15, wellbeing: +5, academics: -3 },
    effectText: "🤝 Social +15 | 💚 Well-being +5 | 📚 Academics -3"
  },
  {
    star: "😤",
    title: "Groupchat Is Popping Off",
    text: "Something happened and now the whole friend group is in drama. Sides got picked, the lunch table is awkward, and someone just left the groupchat without saying anything. Rough two weeks.",
    effects: { social: -10, wellbeing: -8 },
    effectText: "🤝 Social -10 | 💚 Well-being -8"
  },
  {
    star: "💡",
    title: "You Had an Idea at 2am",
    text: "You were literally about to fall asleep and then something just clicked. You grabbed your phone and typed out this whole idea. You don't know if it's good yet but you couldn't stop thinking about it.",
    effects: { ambition: +12, academics: +5, wellbeing: -3 },
    effectText: "🔥 Ambition +12 | 📚 Academics +5 | 💚 Well-being -3"
  },
];

// ---- ENDINGS ----
function determineEnding(stats) {
  const { academics, social, ambition, wellbeing } = stats;
  const total = (academics + social + ambition + wellbeing) / 4;
  const top = Math.max(academics, social, ambition, wellbeing);

  // Burned out
  if (wellbeing < 30 && academics > 65) {
    return {
      title: "The One Who Almost Broke",
      emoji: "🔥",
      story: "Your grades were actually incredible but you were running on like 4 hours of sleep and pure hatred for most of it. People saw the GPA, not the part where you crashed out in your car. Now go sleep for a 14 hours."
    };
  }
  // Balanced
  if (academics >= 50 && social >= 50 && ambition >= 50 && wellbeing >= 50) {
    return {
      title: "Somehow Had It Together",
      emoji: "⚖️",
      story: "Okay genuinely how did you do it. Good grades, actual friends, goals, and you didn't have a breakdown? That's rare. People like you are annoyingly hard to find. Whatever comes next — you're ready."
    };
  }
  // Social star
  if (social === top && social > 70) {
    return {
      title: "Everyone Knows You",
      emoji: "🌟",
      story: "You knew literally everyone. You were the one who remembered birthdays, showed up to things, kept the group chat alive. Your diploma is great but honestly your real graduation gift is the friends and connections you made for life."
    };
  }
  // Risk taker
  if (ambition === top && ambition > 70) {
    return {
      title: "The One With the Crazy Ideas",
      emoji: "🚀",
      story: "You were always pitching something — the website, the side hustle, the thing nobody thought would work. Half of it flopped. The other half might actually go somewhere. Either way you're unstopable."
    };
  }
  // Resilient
  if (wellbeing === top || (wellbeing >= 60 && total >= 50)) {
    return {
      title: "Stayed Sane When Everyone Else Didn't",
      emoji: "🌿",
      story: "You watched people around you burn out while you just kept going at your own pace. People called you lazy, but it was sustainable. You graduate feeling like an actual human being and happy."
    };
  }
  // Scholar
  if (academics === top && academics > 65) {
    return {
      title: "That Kid Who Always Did the Reading",
      emoji: "📚",
      story: "Every assignment, every test, every extra credit, you did it. Teachers knew your name, not because you were loud, but because your work was always there. That kind of consistency is hard to find."
    };
  }
  // Default
  return {
    title: "You Figured It Out as You Went",
    emoji: "🗺️",
    story: "Honestly? Four years is a lot and you didn't have it all figured out and that was fine. You showed up, you made some choices, some of them were great and some of them were a little questionable. But you're here."
  };
}

const PLAYER_AVATARS = ["🧙", "🦸", "🧝", "🦊"];
const PLAYER_COLORS = ["#4a9eff", "#ff7a4a", "#ffe04a", "#a04aff"];
