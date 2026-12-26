/* =====================================================================
   VYBORA content — quiz questions, identities, reports and daily vibes.
   You can edit the words here freely. Keep the structure (commas, quotes,
   brackets) the same, and keep the "for fun" spirit of the app.
   ===================================================================== */
window.VYBORA_CONTENT = {

  /* The four energies. Each core-quiz answer adds one point to one energy. */
  energies: [
    { id: "curious",    name: "Curious",    color: "#5ad1ff", loves: "new experiences, freedom and discovery" },
    { id: "driven",     name: "Driven",     color: "#ffb547", loves: "goals, impact and making things happen" },
    { id: "warm",       name: "Warm",       color: "#ff7ac8", loves: "people, belonging and care" },
    { id: "insightful", name: "Insightful", color: "#a78bff", loves: "ideas, understanding and meaning" }
  ],

  /* Core quiz. Answer order = energy order above (Curious, Driven, Warm, Insightful).
     The app shuffles the answers on screen, so the order here doesn't matter to players. */
  questions: [
    ["When a new opportunity appears, you usually…", ["Jump in and explore", "Make a bold plan", "Ask who you can bring along", "Research every possibility"]],
    ["Your ideal free day looks like…", ["A spontaneous adventure", "Creating or building something", "Time with your favorite people", "Learning something fascinating"]],
    ["In a group, you often become the…", ["Explorer who suggests new things", "Person who gets things moving", "Connector who brings people together", "Thoughtful problem-solver"]],
    ["What motivates you most?", ["Freedom and discovery", "Making an impact", "Belonging and connection", "Understanding the world"]],
    ["Choose a place that feels like you.", ["A winding mountain trail", "A bright creative studio", "A lively café with friends", "A quiet observatory"]],
    ["When plans change, you…", ["See where the detour leads", "Quickly find a new direction", "Check how everyone feels", "Pause and rethink the options"]],
    ["Which compliment means the most?", ["You make life an adventure", "You make things happen", "You make people feel welcome", "You see what others miss"]],
    ["Pick a symbol.", ["Compass", "Spark", "Constellation", "Crystal"]],
    ["Your strongest energy is…", ["Curious", "Driven", "Warm", "Insightful"]],
    ["What would you like more of?", ["New experiences", "Meaningful achievements", "Deeper relationships", "Fresh ideas"]]
  ],

  /* The 12 identities. Each one is a pair of energies: (strongest, second strongest).
     Order matters — don't reorder this list:
      0 Curious+Driven   1 Curious+Warm    2 Curious+Insightful
      3 Driven+Curious   4 Driven+Warm     5 Driven+Insightful
      6 Warm+Curious     7 Warm+Driven     8 Warm+Insightful
      9 Insightful+Curious  10 Insightful+Driven  11 Insightful+Warm   */
  archetypes: [
    {
      name: "THE PIONEER", symbol: "⚡", traits: "Bold • Independent • Inventive",
      short: "You prefer making your own path. You are energized by possibilities and aren't afraid to try a different approach.",
      superpower: "Going first. While everyone is still waiting for a sign, you're already testing the idea and learning from it.",
      hidden: "You're braver about failure than most people realize — you treat a flop as data, not a verdict.",
      growth: "Not every idea needs to launch today. Picking one bold move and finishing it will multiply your impact.",
      friends: "You're the friend who says, \"Let's try that new place\" — and somehow it becomes everyone's favorite.",
      love: "You fall for people who can keep up with your plans and still give you room to roam. Shared adventures are your love language.",
      work: "You thrive on fresh projects, startup energy and the freedom to experiment. Rigid routines drain you fast.",
      recharge: "A solo trip, a new route home, or an afternoon building something nobody asked for.",
      careers: ["Founder", "Product designer", "Travel content creator", "Field researcher"],
      aesthetic: "Sunrise gradients, trail maps and sneakers with stories.",
      affirmation: "I don't need a perfect map to start the journey."
    },
    {
      name: "THE SPARK", symbol: "☼", traits: "Optimistic • Playful • Uplifting",
      short: "You bring momentum and lightness. You help ordinary moments feel exciting and full of potential.",
      superpower: "Turning a dull day into a memory. Your energy is contagious in the best way.",
      hidden: "You notice when someone is quiet, and you pull them into the fun without making it awkward.",
      growth: "Your joy is real, and so are your off days. You don't have to be \"on\" for everyone all the time.",
      friends: "You're the group's hype starter — first to suggest the gala, first to laugh, first to cheer.",
      love: "You love playful, spontaneous romance: inside jokes, surprise food trips and dancing in the kitchen.",
      work: "You shine in creative, people-facing roles where energy and ideas move fast.",
      recharge: "Music up, windows down, and a last-minute plan with your favorite people.",
      careers: ["Events host", "Social media creator", "Brand ambassador", "Kids' entertainer"],
      aesthetic: "Confetti colors, film photos and a playlist for every mood.",
      affirmation: "My light is a gift, and I'm allowed to rest it too."
    },
    {
      name: "THE EXPLORER", symbol: "✧", traits: "Curious • Adventurous • Open-minded",
      short: "You find possibility in the unfamiliar. Your energy is at its best when you're discovering new paths and collecting fresh experiences.",
      superpower: "Curiosity without fear. You can walk into a new place, hobby or idea and feel at home.",
      hidden: "You collect knowledge everywhere you go. Your random facts are secretly a superpower.",
      growth: "Depth can be an adventure too. Staying with one passion a little longer can reveal whole new worlds.",
      friends: "You're the friend with the best recommendations: hidden cafés, strange documentaries and perfect sunset spots.",
      love: "You want a partner who's also a co-explorer — someone who says yes to the unknown with you.",
      work: "You do best where learning never stops: research, travel, media, or roles that change often.",
      recharge: "Wandering with no fixed plan, a new book, or a long walk somewhere you've never been.",
      careers: ["Travel writer", "UX researcher", "Documentary maker", "Tour guide"],
      aesthetic: "Old maps, mountain mist and a backpack full of souvenirs.",
      affirmation: "Every new path teaches me something about myself."
    },
    {
      name: "THE VISIONARY", symbol: "✦", traits: "Ambitious • Imaginative • Focused",
      short: "You look beyond what's here today. You love turning bold ideas into something real and meaningful.",
      superpower: "Seeing the finished picture before anyone else does — and pulling everyone toward it.",
      hidden: "You're more patient than you look. You'll work quietly for months on a dream you believe in.",
      growth: "Share the vision early. Letting people help shape it makes it stronger and lighter to carry.",
      friends: "You're the friend who believes in everyone's dreams — sometimes before they do.",
      love: "You want a partner who dreams big with you and celebrates every milestone together.",
      work: "You thrive when you can lead, plan the future and watch your ideas become real.",
      recharge: "Vision boards, quiet planning sessions and \"what if\" talks with someone who gets it.",
      careers: ["Creative director", "Entrepreneur", "Architect", "Film director"],
      aesthetic: "Night skies, clean notebooks and city lights from above.",
      affirmation: "What I can imagine, I can begin."
    },
    {
      name: "THE BUILDER", symbol: "▣", traits: "Practical • Persistent • Reliable",
      short: "You like turning plans into progress. You find satisfaction in creating things that last.",
      superpower: "Follow-through. When you say it'll get done, people relax — because it will.",
      hidden: "You show love through action: fixing things, showing up early, remembering what people need.",
      growth: "Asking for help isn't a weakness. Letting others build with you makes the work lighter and more fun.",
      friends: "You're the dependable one — the friend who brings the extension cord, the umbrella and the plan B.",
      love: "Steady, loyal and consistent. You build trust one kept promise at a time.",
      work: "You shine in roles with clear goals and visible results — projects, operations, craft and making.",
      recharge: "A finished to-do list, a tidy space, and a hands-on hobby like cooking or DIY.",
      careers: ["Engineer", "Project manager", "Chef", "Small business owner"],
      aesthetic: "Wood, concrete, warm lights and tools that last.",
      affirmation: "Small steps, done consistently, build big things."
    },
    {
      name: "THE STRATEGIST", symbol: "⬡", traits: "Analytical • Intentional • Resourceful",
      short: "You enjoy seeing the bigger picture and finding a smart route forward. You turn complexity into clear next steps.",
      superpower: "Untangling messes. You see patterns and shortcuts that others miss.",
      hidden: "Under the calm logic, you care a lot — your plans are often built to protect the people you love.",
      growth: "Not everything needs to be optimized. Sometimes the scenic route is the whole point.",
      friends: "You're the friend people call before big decisions, because you ask the questions nobody else thinks of.",
      love: "You show love by thinking ahead: planning the perfect date, remembering details, solving problems quietly.",
      work: "You thrive in roles full of puzzles: strategy, data, finance, law and systems.",
      recharge: "Puzzle games, a good podcast and a well-organized weekend.",
      careers: ["Data analyst", "Lawyer", "Game designer", "Business strategist"],
      aesthetic: "Chess boards, minimal desks and color-coded calendars.",
      affirmation: "I can find a way — and enjoy the journey too."
    },
    {
      name: "THE DREAMER", symbol: "☾", traits: "Hopeful • Sensitive • Imaginative",
      short: "You see beauty in possibilities. Your inner world is rich, and you enjoy imagining what could be.",
      superpower: "Imagination with heart. You can picture a kinder, more beautiful version of almost anything.",
      hidden: "Your sensitivity is a strength — you pick up on moods and meanings that others overlook.",
      growth: "Give your dreams a first small step. One page, one sketch or one message can make them real.",
      friends: "You're the friend who sends the thoughtful message at exactly the right time.",
      love: "Romantic and deep. You love meaningful conversations, handwritten notes and slow dances.",
      work: "You thrive in creative and caring spaces where imagination and empathy matter.",
      recharge: "Rainy days, journaling, music and time to daydream without guilt.",
      careers: ["Illustrator", "Novelist", "Counselor", "Music producer"],
      aesthetic: "Moonlight, fairy lights, poetry books and soft pastels.",
      affirmation: "My dreams are seeds, and I'm allowed to plant them."
    },
    {
      name: "THE CONNECTOR", symbol: "❋", traits: "Warm • Social • Encouraging",
      short: "You bring people together. Your energy shines when you create belonging, shared memories and genuine connections.",
      superpower: "Making people feel like they belong. You remember names, stories and birthdays.",
      hidden: "You're a natural organizer — the gatherings everyone loves usually happen because of you.",
      growth: "Save some of that warmth for yourself. Your needs matter as much as everyone else's.",
      friends: "You're the glue of the group chat — the one who checks in and turns \"we should hang out\" into a real date.",
      love: "Affectionate and generous. You love quality time, family dinners and being each other's biggest fan.",
      work: "You thrive in roles built on relationships: community, customer care, teaching and people work.",
      recharge: "A long catch-up kwentuhan, a shared meal, or a call with someone who really gets you.",
      careers: ["Community manager", "Teacher", "Customer success lead", "Event planner"],
      aesthetic: "Long tables, warm lamps, group photos and home-cooked food.",
      affirmation: "The love I give is the love I deserve too."
    },
    {
      name: "THE GUIDE", symbol: "✿", traits: "Supportive • Patient • Insightful",
      short: "You notice what people need and help them move forward. Your strength is making others feel seen.",
      superpower: "Listening so well that people hear themselves more clearly.",
      hidden: "You see potential in people long before they see it in themselves.",
      growth: "You don't have to fix everything for everyone. Sometimes simply being there is enough.",
      friends: "You're the friend people text at 2 a.m. — calm, honest and never judgmental.",
      love: "Gentle and attentive. You love emotional safety, deep talks and growing together.",
      work: "You thrive in roles that help others grow: mentoring, coaching, health and education.",
      recharge: "Quiet mornings, nature walks and time with people who take care of you back.",
      careers: ["Mentor", "Nurse", "Life coach", "Guidance teacher"],
      aesthetic: "Greenery, sunlight through windows, tea and handwritten letters.",
      affirmation: "I can care for others and still protect my peace."
    },
    {
      name: "THE INNOVATOR", symbol: "⌘", traits: "Curious • Experimental • Future-minded",
      short: "You enjoy connecting unexpected ideas. You are energized by testing new approaches and imagining what's next.",
      superpower: "Connecting dots nobody else connects — turning \"what if\" into \"what's next\".",
      hidden: "You're secretly great at learning from mistakes. Each failed experiment makes the next one smarter.",
      growth: "Finish a version and share it. Your ideas deserve to meet the real world.",
      friends: "You're the friend with the wildest ideas at 1 a.m. — and the one who actually tries some of them.",
      love: "You want a partner who's curious about your ideas and brave enough to try new things together.",
      work: "You thrive in labs, tech, design and anywhere new solutions are welcome.",
      recharge: "Tinkering, learning a new tool, or deep-diving into a topic for hours.",
      careers: ["Inventor", "Software developer", "Scientist", "Startup product lead"],
      aesthetic: "Neon on dark, blueprints, gadgets and sketchbooks full of arrows.",
      affirmation: "My strange ideas might be tomorrow's solutions."
    },
    {
      name: "THE CREATOR", symbol: "✺", traits: "Expressive • Original • Imaginative",
      short: "You turn feelings and ideas into things others can experience. Making something uniquely yours is your superpower.",
      superpower: "Turning what's inside you into something others can see, hear or feel.",
      hidden: "You have a strong inner compass. You know when something is \"right\" even before you can explain why.",
      growth: "Done is better than perfect. Share the work before it feels finished — people will love it.",
      friends: "You're the friend who makes the birthday video, designs the barkada shirt and captions everything perfectly.",
      love: "Expressive and devoted. You show love through things you made, playlists and creative surprises.",
      work: "You thrive where originality is valued: design, media, writing, crafts and the arts.",
      recharge: "Making something just for fun, with no audience and no deadline.",
      careers: ["Graphic designer", "Writer", "Filmmaker", "Fashion designer"],
      aesthetic: "Paint-splashed hands, bold typography and a camera roll full of ideas.",
      affirmation: "My voice is original, and the world needs it."
    },
    {
      name: "THE SAGE", symbol: "◈", traits: "Thoughtful • Curious • Observant",
      short: "You love understanding how things work. You notice details, ask meaningful questions and bring perspective.",
      superpower: "Perspective. You can step back, see the whole story and say the thing that makes everything click.",
      hidden: "You're funnier than people expect — your quiet observations land perfectly.",
      growth: "Your thoughts are valuable out loud. Share them before you're 100% sure.",
      friends: "You're the friend people trust for honest, thoughtful advice and the best book recommendations.",
      love: "Loyal and deep. You love slow conversations, learning together and a partner who respects your quiet.",
      work: "You thrive in roles that need careful thinking: research, writing, teaching and analysis.",
      recharge: "Libraries, cafés, documentaries and long, uninterrupted thinking time.",
      careers: ["Researcher", "Editor", "Professor", "Historian"],
      aesthetic: "Old books, warm coffee, rainy windows and soft jazz.",
      affirmation: "My quiet mind holds powerful wisdom."
    }
  ],

  /* Vibe Match duos, keyed by the two people's strongest energies (lowest number first). */
  duos: {
    "0-0": { name: "The Adventure Duo", click: "You both say yes to new things. Life together feels like one long side quest.", clash: "Who's planning? With two free spirits, the details can slip.", tip: "Take turns being the \"planner of the week\".", idea: "Pick a place neither of you has been to and explore it with no fixed plan." },
    "0-1": { name: "The Trailblazers", click: "One brings ideas, the other brings momentum. Together you actually go places.", clash: "One wants to wander; the other wants to arrive. Pace can become a sore spot.", tip: "Agree on the destination, then let the explorer choose the route.", idea: "Start a tiny side project together — a pop-up, a page, or a 30-day challenge." },
    "0-2": { name: "The Good-Times Duo", click: "Fun and heart in one package. Every hangout becomes a story worth retelling.", clash: "One craves new places; the other craves familiar faces. Balance novelty and comfort.", tip: "Alternate: one new adventure, then one cozy night in.", idea: "A food crawl where each of you picks one new spot and one old favorite." },
    "0-3": { name: "The Discovery Duo", click: "You feed each other's curiosity. Your conversations go deep and wide.", clash: "One jumps in; the other wants to understand first. Patience is your bridge.", tip: "Let one scout and the other study — then compare notes.", idea: "A museum, bookstore or documentary night with a friendly debate afterward." },
    "1-1": { name: "The Power Duo", click: "Ambition times two. When you share a goal, you're unstoppable.", clash: "Two captains, one ship. You both like to lead.", tip: "Split the leadership: each of you owns a different part of the plan.", idea: "Set a shared 30-day goal and celebrate with a treat when you hit it." },
    "1-2": { name: "The Dream Team", click: "One makes it happen; the other makes it meaningful. You balance results and relationships.", clash: "One may push too hard, the other may give too much. Check in with each other.", tip: "Pair every big push with a real pause together.", idea: "Plan a surprise for someone you both love." },
    "1-3": { name: "The Masterminds", click: "Strategy meets execution. You think it through, then you get it done.", clash: "One wants to act now; the other wants more information. Set a decision deadline.", tip: "Give the thinker a day to plan, then let the doer run with it.", idea: "An escape room, a board game night, or planning a dream trip together." },
    "2-2": { name: "The Heart Duo", click: "Pure warmth. You feel safe, seen and cared for together.", clash: "You may both avoid hard talks just to keep the peace.", tip: "Kind honesty is still kindness. Say the small things early.", idea: "Cook a family recipe together or plan a cozy movie night." },
    "2-3": { name: "The Soul Duo", click: "Deep talks and gentle understanding. You get each other without many words.", clash: "One processes out loud; the other processes in silence. Make room for both.", tip: "Ask each other: \"Do you want advice, or just a listener?\"", idea: "A sunrise walk, then a café with phones away and one big question to talk about." },
    "3-3": { name: "The Brain Trust", click: "Two thoughtful minds. You love learning, analyzing and sharing quiet moments.", clash: "You can overthink together. Not everything needs a conclusion.", tip: "Schedule some spontaneous fun — yes, really.", idea: "Learn a new skill side by side, then teach each other one thing." }
  },

  /* Daily Vibe pools. The app picks one item from each list per day, per identity. */
  daily: {
    words: ["Bold", "Gentle", "Curious", "Focused", "Playful", "Grounded", "Magnetic", "Calm", "Fearless", "Creative", "Steady", "Bright", "Patient", "Spontaneous", "Clear", "Generous", "Brave", "Cozy", "Sharp", "Hopeful", "Free", "Kind", "Electric", "Wise", "Balanced", "Daring", "Soft", "Radiant", "Fresh", "Rooted", "Lucky"],
    tips: [
      [ // Curious
        "Follow the thing that makes you wonder today — curiosity is your compass.",
        "Say yes to one small new thing. Your energy grows when life feels fresh.",
        "Ask one more question than usual. The answer might open a door.",
        "Change one routine today, even a tiny one. Newness recharges you.",
        "Notice something you've walked past a hundred times. Wonder is everywhere."
      ],
      [ // Driven
        "Pick your one big win for today and protect time for it.",
        "Momentum loves you. Start with the hardest five minutes.",
        "Progress over perfection — ship the small version today.",
        "Your focus is magnetic today. Spend it on what truly matters.",
        "Celebrate a finished task before you start the next one."
      ],
      [ // Warm
        "Someone would love to hear from you today. Reach out first.",
        "Your kindness is contagious — share it, and keep some for yourself.",
        "Make space for a real conversation today, even a short one.",
        "Let someone take care of you for a change.",
        "A small gesture — a snack, a message, a thank-you — will mean a lot today."
      ],
      [ // Insightful
        "Give yourself quiet time to think. Your best ideas arrive in calm moments.",
        "Trust the pattern you've been noticing. Your intuition is sharp today.",
        "Write your thoughts down — clarity loves paper.",
        "Share one insight out loud today. Someone needs your perspective.",
        "Learn something just because it interests you."
      ]
    ],
    moves: [
      "Send a voice message to someone you miss.",
      "Do the task you've been avoiding for just 10 minutes.",
      "Try a food you've never tasted.",
      "Write down three things you're proud of this week.",
      "Take a different route today and notice one new thing.",
      "Give someone a sincere, specific compliment.",
      "Drink a glass of water before your coffee.",
      "Clean one small corner of your space.",
      "Ask someone, \"What's been making you happy lately?\"",
      "Say no to one thing that drains you.",
      "Learn one new word in another language.",
      "Take a 15-minute walk without your phone.",
      "Finish something small and celebrate it.",
      "Share an idea you've been keeping to yourself.",
      "Plan something to look forward to this weekend.",
      "Thank someone who helped you recently.",
      "Play a song that makes you feel unstoppable.",
      "Write the first sentence of something new.",
      "Unfollow one account that makes you feel bad.",
      "Stretch for five minutes when you wake up.",
      "Ask for help with one thing.",
      "Spend ten minutes learning something random.",
      "Photograph something beautiful you'd normally ignore.",
      "Reply to the message you've been putting off.",
      "Treat yourself to something small and sweet.",
      "Make a tiny plan for a big dream.",
      "In one conversation today, listen more than you talk.",
      "Rest without guilt for 20 minutes.",
      "Tidy your phone's home screen.",
      "Tell someone what you appreciate about them.",
      "Say yes to one unexpected invitation."
    ],
    colors: ["Lavender", "Sunset orange", "Ocean blue", "Mint green", "Gold", "Rose pink", "Midnight navy", "Sky blue", "Cream", "Emerald", "Coral", "Silver", "Lilac", "Sunflower yellow", "Forest green", "Ruby red"],
    checks: [
      "What made you smile today?",
      "What's one thing you want more of this week?",
      "Who do you feel most like yourself around?",
      "What would you try if you knew you couldn't fail?",
      "What's a small win you haven't celebrated yet?",
      "What is your body asking you for right now?",
      "Which of your habits makes you proudest?",
      "What's something you've learned recently?",
      "What would make tomorrow 1% better?",
      "Who deserves a thank-you from you?",
      "What's a dream you've been too shy to say out loud?",
      "What drains your energy, and can you do less of it?",
      "What's the kindest thing you did this week?",
      "Where do you feel most at peace?",
      "What song matches your mood today?",
      "If today had a title, what would it be?",
      "What's one fear you're slowly outgrowing?",
      "What do you need to hear today?",
      "Which memory always cheers you up?",
      "What are you looking forward to?",
      "What would you tell your younger self?",
      "What does \"success\" mean to you this month?",
      "Who inspires you lately, and why?",
      "What's one boundary you're proud of?",
      "What tiny adventure could you have this week?",
      "What would your ideal Sunday look like?",
      "What's one thing you can let go of today?",
      "Which compliment do you still remember?",
      "What makes you feel brave?",
      "What would you create if you had a free day?",
      "How did you take care of yourself today?"
    ]
  },

  /* Quiz packs. Each answer points to one result (0 = first result in the list).
     Whether a pack needs VYBORA+ is set in config.js. */
  packs: [
    {
      id: "barkada",
      title: "Your Barkada Role",
      blurb: "What role do you play in your friend group?",
      cardLabel: "BARKADA ROLE",
      symbol: "👯",
      isNew: true,
      questions: [
        { q: "The barkada says, \"Let's go out this weekend!\" You…", options: [["Make a poll and lock in the date", 0], ["Reply \"GAME!!!\" with ten emojis", 1], ["Ask who's free and who needs a ride", 3], ["Send a meme about how this plan will never happen", 4]] },
        { q: "At the hangout, you're usually…", options: [["Taking photos of everyone", 5], ["Keeping track of the time and the bill", 0], ["Deep in a heart-to-heart in the corner", 2], ["Starting the dancing or the karaoke", 1]] },
        { q: "A friend is going through a breakup. You…", options: [["Listen for hours and let them vent", 2], ["Show up with food and tissues", 3], ["Make them laugh until they forget for a while", 4], ["Hype them up: \"Their loss!\"", 1]] },
        { q: "Your camera roll is mostly…", options: [["Group photos and candid shots", 5], ["Screenshots of plans, maps and receipts", 0], ["Memes, ready to send", 4], ["Selfies with friends, everyone smiling", 1]] },
        { q: "The trip plan falls apart last minute. You…", options: [["Have a backup plan in two minutes", 0], ["Make sure nobody gets left behind or stressed", 3], ["Say, \"This will be a funny story later\"", 4], ["Ask everyone how they really feel about it", 2]] },
        { q: "Someone's birthday is coming. Your move:", options: [["Make a video or photo collage of memories", 5], ["Organize the surprise and collect the ambag", 0], ["Plan the loudest greeting in the group chat", 1], ["Write a heartfelt message they'll keep forever", 2]] },
        { q: "In the group chat, you're known for…", options: [["Asking \"Nakauwi na kayo?\" after every hangout", 3], ["Reacting to everything with hearts", 1], ["Posting throwback photos at random times", 5], ["Replying with the perfect meme", 4]] },
        { q: "Your friends would describe you as…", options: [["The one who makes things happen", 0], ["The one who keeps the memories", 5], ["The one with snacks and a first-aid kit", 3], ["The one who gives the best advice", 2]] }
      ],
      results: [
        {
          name: "THE PLANNER", symbol: "📋", tagline: "Group-chat admin energy", traits: "Organized • Reliable • Decisive",
          desc: "Without you, \"gala soon\" would stay \"soon\" forever. You set the date, book the place and make the budget make sense.",
          power: "Turning \"someday\" into an actual date, place and budget.",
          need: "A Hype Person who gets everyone excited about your plans.",
          signature: "\"Final na 'to: Saturday, 3 PM. Who's in?\"",
          tip: "Let someone else plan once in a while — you deserve to just show up."
        },
        {
          name: "THE HYPE PERSON", symbol: "📣", tagline: "Captain of the cheer squad", traits: "Loud-hearted • Fun • Supportive",
          desc: "You make every win feel huge and every hangout feel like a party. Your energy is the barkada's battery.",
          power: "Making everyone feel like a celebrity.",
          need: "A Planner who turns your energy into real plans.",
          signature: "\"OMG CONGRATS!!! 🎉🎉🎉\" — within three seconds.",
          tip: "Your hype is healing — and it's okay to ask for some back."
        },
        {
          name: "THE LISTENER", symbol: "💬", tagline: "The 2 a.m. safe space", traits: "Calm • Wise • Trustworthy",
          desc: "People tell you things they've never told anyone. You listen without judging and give advice that actually helps.",
          power: "Being the safe space everyone trusts.",
          need: "A Comedian to lighten the heavy days.",
          signature: "\"Call mo 'ko. I'm here.\"",
          tip: "Listeners need listeners too. Share your own stories."
        },
        {
          name: "THE CARETAKER", symbol: "🧺", tagline: "The barkada's nanay or tatay", traits: "Caring • Prepared • Protective",
          desc: "You bring the extra jacket, the snacks and the \"text me when you get home\". Everyone feels safer because you're there.",
          power: "Making sure everyone is fed, safe and home.",
          need: "A Memory Keeper who reminds everyone how much you do for them.",
          signature: "\"Nakauwi ka na? Text me ha.\"",
          tip: "Let the barkada take care of you sometimes."
        },
        {
          name: "THE COMEDIAN", symbol: "😂", tagline: "Chief of chaos and memes", traits: "Witty • Spontaneous • Fearless",
          desc: "Your timing is perfect. You turn awkward moments into inside jokes and keep the group chat alive with memes.",
          power: "Turning any disaster into the group's favorite story.",
          need: "A Listener for the moments when jokes aren't enough.",
          signature: "A meme reply to literally everything.",
          tip: "It's okay to be serious sometimes. Your friends love the real you too."
        },
        {
          name: "THE MEMORY KEEPER", symbol: "📸", tagline: "\"One more shot!\"", traits: "Sentimental • Creative • Observant",
          desc: "You document everything — the photos, the dates, the stories. Years from now, everyone will thank you for the memories.",
          power: "Keeping the barkada's history alive.",
          need: "A Planner who creates more adventures worth capturing.",
          signature: "\"Throwback! Look how young we were 😭\"",
          tip: "Hand someone else the camera — you belong in the photos too."
        }
      ]
    }
  ],

  /* Identity card styles. "premium: true" means VYBORA+ only. */
  themes: [
    { id: "midnight", name: "Midnight", premium: false, bg: ["#241442", "#080714"], border: "#9b6cff", label: "#cdb4ff", title: "#ffffff", text: "#ddcfff", accent: "#cdb4ff", muted: "#a99abd", glow: "#9b6cff", light: false },
    { id: "aurora",   name: "Aurora",   premium: true,  bg: ["#0b4a4f", "#24124f", "#080714"], border: "#5ef2d0", label: "#b8fff0", title: "#ffffff", text: "#d9fff7", accent: "#7ff7dc", muted: "#9cc9c2", glow: "#5ef2d0", light: false },
    { id: "gold",     name: "Gold",     premium: true,  bg: ["#2e2412", "#0b0905"], border: "#e9c46a", label: "#f6dfa0", title: "#fff6dc", text: "#f1e6c8", accent: "#e9c46a", muted: "#b9a77a", glow: "#e9c46a", light: false },
    { id: "sakura",   name: "Sakura",   premium: true,  bg: ["#fff3f8", "#ffd3e6"], border: "#e25596", label: "#c2407e", title: "#3a1530", text: "#5a2a48", accent: "#c2407e", muted: "#9a6a85", glow: "#ff9ac8", light: true },
    { id: "ocean",    name: "Ocean",    premium: true,  bg: ["#053a63", "#01101f"], border: "#4cc9f0", label: "#a9e8ff", title: "#ffffff", text: "#d3f3ff", accent: "#4cc9f0", muted: "#8fb9cc", glow: "#4cc9f0", light: false },
    { id: "mono",     name: "Mono",     premium: true,  bg: ["#ffffff", "#ececec"], border: "#111111", label: "#333333", title: "#111111", text: "#2a2a2a", accent: "#111111", muted: "#6b6b6b", glow: "#bbbbbb", light: true }
  ],

  sizes: [
    { id: "feed",   name: "Feed 4:5",   w: 1080, h: 1350, premium: false },
    { id: "story",  name: "Story 9:16", w: 1080, h: 1920, premium: true },
    { id: "square", name: "Square 1:1", w: 1080, h: 1080, premium: true }
  ]
};
