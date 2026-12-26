/* Naak dil modülü (Türkçe / English). Seçim localStorage'da saklanır. */
(function (root) {
  const KEY = "naak-dil";
  function detect() {
    try {
      const s = localStorage.getItem(KEY);
      if (s === "tr" || s === "en") return s;
    } catch (e) {}
    return /^tr/i.test((navigator.language || "tr")) ? "tr" : "en";
  }
  let L = detect();

  const UI = {
    tr: {
      lead: "8 hayvan seç, tahtaya diz, rakibini alt et.",
      webglErr: "Bu tarayıcı 3D görüntüyü açamadı. Güncel bir tarayıcıda dene.",
      resume: "Maça devam et",
      vsai: "Bilgisayara karşı",
      lvlLabel: "Zorluk",
      kolay: "Kolay",
      orta: "Orta",
      zor: "Zor",
      lookb: "Hayvanları yakından incele",
      how: "Nasıl oynanır",
      langLabel: "Dil",
      soundOn: "Ses Açık",
      soundOff: "Ses Kapalı",
      soundAria: "Ses efektlerini aç veya kapat",
      venueLabel: "Mekan",
      venuePickTitle: "Mekan seç (10 mekan)",
      venuePickSub: "İstediğin mekanı seç ya da her maçta rastgele gelsin.",
      venueRand: "Rastgele",
      venuePrev: "Önceki mekan",
      venueNext: "Sonraki mekan",
      privacy: "Gizlilik Politikası",
      support: "Destek",
      privacyBody: [
        "Naak hiçbir kişisel veri toplamaz, saklamaz veya üçüncü taraflarla paylaşmaz.",
        "Uygulama tamamen çevrimdışı çalışır; reklam, analiz aracı, takipçi veya hesap kaydı içermez.",
        "Yalnızca dil tercihi, ses ayarı ve yarım kalan maç durumu cihazınızda yerel olarak saklanır. Uygulamayı sildiğinizde bu veriler de silinir."
      ],
      supportBody: [
        "Oyun kuralları için ana menüdeki «Nasıl oynanır» bölümüne göz atabilir, maç sırasında üstteki «Kurallar» butonunu kullanabilirsin.",
        "Hata bildirimi, öneri veya destek talepleri için geliştiriciyle doğrudan e-posta üzerinden iletişime geçebilirsin:"
      ],
      contactLabel: "İletişim:",
      pickSub: "8 hayvan seç, toplam en fazla 24 puan. Aynı sınıftan en fazla 3 tane olabilir.",
      pickTitleAi: "Takımını seç",
      pickTitleLocal: "{0} takımı seçiyor",
      pback: "Geri",
      prand: "Rastgele",
      pnext: "Devam",
      pnextLocal: "Sıradaki",
      pcount: "{0}/8, {1}/{2} puan",
      pts: "{0} puan",
      moves: "{0} kare yürür",
      hpLabel: "Can {0}",
      hpInline: "can {0}/{1}",
      biteStat: "ısırık {0}, zehir {1} tur × {2}",
      atkStat: "saldırı {0}",
      quit: "Menü",
      rules: "Kurallar",
      placeTitle: "Diziliş",
      placePickTarget: "Şimdi gideceği kareye dokun.",
      placePickUnit: "Yerini değiştirmek istediğin hayvana dokun.",
      reset: "Sıfırla",
      ready: "Hazırım",
      yourTurn: "Sıra sende",
      turnOf: "Sıra: {0}",
      roundLeft: "Tur {0}/{1}, {2} hak",
      aiPlaying: "Bilgisayar oynuyor.",
      pickWhiteRing: "Beyaz halkalı hayvanlarından birini seç.",
      actOrEnd: "Yürüyen hayvanınla eylem yap ya da turu bitir.",
      ability: "Yetenek",
      alwaysOn: "Hep etkin",
      abilityCd: "{0} ({1} tur)",
      abilityPassive: "Hep etkin (pasif)",
      abilityLocked: "Yeteneği kilitli",
      abilityCdWait: "{0} tur sonra hazır",
      abilityNoTarget: "Menzilde uygun hedef yok",
      abilityReady: "Kullanıma hazır",
      copyPrefix: "Taklit: ",
      defend: "Savun",
      defendPop: "Savunma",
      missPop: "Iskaladı",
      undo: "Geri al",
      endTurn: "Turu bitir",
      kills: "Yener",
      dmg: "{0} hasar",
      bleedWord: "kanama",
      poisonWord: "zehir",
      defendingNote: ", savunuyor",
      aiName: "Bilgisayar",
      youName: "Sen",
      redName: "Kırmızı",
      blueName: "Mavi",
      draw: "Berabere",
      aiWon: "Bilgisayar kazandı",
      youWon: "Kazandın",
      sideWon: "{0} kazandı",
      endSummary: "{0} Tur {1}. Ayakta kalan: {2} {3}, {4} {5}.",
      reasonAllEnemy: "Rakibin tüm hayvanları yenildi.",
      reasonAllYours: "Tüm hayvanların yenildi.",
      reasonRounds: "30 tur doldu, toplam can yüzdesine bakıldı.",
      again: "Aynı takımlarla yeniden",
      newt: "Yeni takım seç",
      ehome: "Ana menü",
      loading: "Hayvanlar geliyor",
      loadingCount: "Hayvanlar geliyor {0}/{1}",
      boardAria: "Oyun tahtası",
      animalGroupAria: "Hayvan",
      clipIdle: "Bekleme",
      clipWalk: "Yürüme",
      clipAttack: "Saldırı",
      clipRoar: "Kükreme",
      clipGuard: "Savunma",
      clipBlock: "Darbeyi karşılama",
      clipHit: "Darbe alma",
      clipDeath: "Ölme",
      clipSpawn: "Doğma",
      ok: "Tamam",
      helpList: [
        "Her turda 2 farklı hayvan oynatırsın. Başlayan taraf ilk turda 1 hayvan oynatır.",
        "Her hayvan önce yürür, sonra saldırır, yeteneğini kullanır ya da savunur. Saldırı bitişik kareye yapılır.",
        "Hasar eşleşmeye göre değişir: ağırlık, silah, deri, çeviklik ve doğadaki av ilişkisi sayılır. Hayvanını seçince rakiplere vereceğin hasar ve nedeni görünür.",
        "Savunan hayvan, sırası yeniden gelene kadar hasarın %20 ile %80 arasını keser. Kalın derili olan çok, küçük olan az keser.",
        "Güçlü hayvan çok puan tutar. Takımın 24 puanı geçemez.",
        "Uçanlar öteki hayvanların üstünden geçer. Zehirlilerin ısırığı hafiftir, zehirleri 3-5 tur can götürür. Yeniden ısırmak süreyi baştan başlatır.",
        "Tüm rakipleri yenen kazanır. 30 tur dolarsa can yüzdesi yüksek olan kazanır.",
        "Tahtayı sürükleyerek döndür, iki parmakla veya tekerlekle yakınlaştır."
      ]
    },
    en: {
      lead: "Pick 8 animals, set your formation, outsmart your rival.",
      webglErr: "This browser could not open 3D graphics. Please try an updated browser.",
      resume: "Resume match",
      vsai: "Play vs AI",
      lvlLabel: "Difficulty",
      kolay: "Easy",
      orta: "Medium",
      zor: "Hard",
      lookb: "Inspect animals up close",
      how: "How to play",
      langLabel: "Language",
      soundOn: "Sound On",
      soundOff: "Sound Off",
      soundAria: "Toggle sound effects",
      venueLabel: "Arena",
      venuePickTitle: "Choose arena (10 venues)",
      venuePickSub: "Pick your favorite arena or choose Random for a new one every match.",
      venueRand: "Random",
      venuePrev: "Previous arena",
      venueNext: "Next arena",
      privacy: "Privacy Policy",
      support: "Support",
      privacyBody: [
        "Naak does not collect, store, or share any personal data with third parties.",
        "The app works completely offline and contains no ads, analytics, trackers, or user accounts.",
        "Only your language preference, sound toggle, and in-progress match state are saved locally on your device. Deleting the app removes this data."
      ],
      supportBody: [
        "For game rules, tap \"How to play\" on the main menu or \"Rules\" during a match.",
        "For bug reports, feedback, or support inquiries, you can contact the developer directly by email:"
      ],
      contactLabel: "Contact:",
      pickSub: "Choose 8 animals, up to 24 points total. Maximum 3 from the same class.",
      pickTitleAi: "Build your team",
      pickTitleLocal: "{0} is choosing a team",
      pback: "Back",
      prand: "Random",
      pnext: "Continue",
      pnextLocal: "Next",
      pcount: "{0}/8, {1}/{2} pts",
      pts: "{0} pts",
      moves: "Moves {0} tiles",
      hpLabel: "HP {0}",
      hpInline: "HP {0}/{1}",
      biteStat: "bite {0}, venom {1}t × {2}",
      atkStat: "ATK {0}",
      quit: "Menu",
      rules: "Rules",
      placeTitle: "Formation",
      placePickTarget: "Now tap the tile to move to.",
      placePickUnit: "Tap an animal to change its position.",
      reset: "Reset",
      ready: "Ready",
      yourTurn: "Your turn",
      turnOf: "Turn: {0}",
      roundLeft: "Round {0}/{1}, {2} left",
      aiPlaying: "AI is playing.",
      pickWhiteRing: "Select one of your white-ringed animals.",
      actOrEnd: "Act with your moved animal or end your turn.",
      ability: "Ability",
      alwaysOn: "Passive",
      abilityCd: "{0} ({1}t)",
      abilityPassive: "Always active (passive)",
      abilityLocked: "Ability locked",
      abilityCdWait: "Ready in {0} turn(s)",
      abilityNoTarget: "No valid target in range",
      abilityReady: "Ready to use",
      copyPrefix: "Mimic: ",
      defend: "Defend",
      defendPop: "Defend",
      missPop: "Missed",
      undo: "Undo",
      endTurn: "End turn",
      kills: "KO",
      dmg: "{0} dmg",
      bleedWord: "bleed",
      poisonWord: "venom",
      defendingNote: ", defending",
      aiName: "AI",
      youName: "You",
      redName: "Red",
      blueName: "Blue",
      draw: "Draw",
      aiWon: "AI wins",
      youWon: "You win!",
      sideWon: "{0} wins",
      endSummary: "{0} Round {1}. Standing: {2} {3}, {4} {5}.",
      reasonAllEnemy: "All enemy animals were defeated.",
      reasonAllYours: "All your animals were defeated.",
      reasonRounds: "30 rounds reached — decided by remaining health percentage.",
      again: "Rematch with same teams",
      newt: "Pick new team",
      ehome: "Main menu",
      loading: "Loading animals",
      loadingCount: "Loading animals {0}/{1}",
      boardAria: "Game board",
      animalGroupAria: "Animal",
      clipIdle: "Idle",
      clipWalk: "Walk",
      clipAttack: "Attack",
      clipRoar: "Roar",
      clipGuard: "Guard",
      clipBlock: "Block",
      clipHit: "Hit",
      clipDeath: "Death",
      clipSpawn: "Spawn",
      ok: "Got it",
      helpList: [
        "Each turn you command 2 different animals. The starting side plays 1 animal on the first turn.",
        "Each animal moves first, then attacks, uses its ability, or defends. Attacks target an adjacent tile.",
        "Damage depends on the real-world matchup: weight, weapon, hide, agility, and predator-prey instinct. Selecting your animal previews exact damage and the key reason.",
        "A defending animal blocks 20% to 80% of incoming damage until its next turn. Thick-skinned giants block more; small animals block less.",
        "Stronger animals cost more points. Your 8-animal team cannot exceed 24 points.",
        "Flyers soar over other animals. Venomous bites deal light upfront damage, then poison for 3–5 turns. Biting again refreshes the duration.",
        "Defeat all opposing animals to win. After 30 rounds, the team with the higher remaining health percentage wins.",
        "Drag to rotate the board; pinch or scroll to zoom."
      ]
    }
  };

  const CLS_EN = { dev: "Titan", yirtici: "Predator", cevik: "Agile", ucan: "Flyer", zehirli: "Venomous" };

  const VENUES_TR = {
    rand: "Rastgele",
    avlu: "Akşam Avlusu",
    savana: "Altın Savana",
    buzul: "Kutup Buzulu",
    orman: "Zümrüt Orman",
    col: "Kızıl Çöl",
    yanardag: "Volkan Krateri",
    tapinak: "Kiraz Tapınağı",
    bataklik: "Sisli Bataklık",
    kanyon: "Kızıl Kanyon",
    harabe: "Antik Mermer"
  };
  const VENUES_EN = {
    rand: "Random",
    avlu: "Twilight Courtyard",
    savana: "Golden Savanna",
    buzul: "Arctic Glacier",
    orman: "Emerald Jungle",
    col: "Crimson Desert",
    yanardag: "Volcano Crater",
    tapinak: "Sakura Shrine",
    bataklik: "Misty Bayou",
    kanyon: "Red Canyon",
    harabe: "Marble Acropolis"
  };

  const PIP_EN = {
    poison: "Poisoned",
    held: "Locked",
    weak: "Weakened",
    lock: "Ability locked",
    defend: "Defending",
    hide: "Hidden",
    dodge: "First hit misses",
    slow: "Slowed",
    rage: "Empowered",
    bleed: "Bleeding"
  };

  const STATUS_EN = {
    "Zehirlendi": "Poisoned",
    "Yavaşladı": "Slowed",
    "Güçlendi": "Empowered",
    "Ağa takıldı": "Webbed",
    "Kilitlendi": "Locked",
    "Zayıfladı": "Weakened",
    "Gizlendi": "Hidden",
    "Yeteneği kilitli": "Ability locked"
  };

  const ANIMALS_EN = {
    fil:       { name: "Elephant", ability: "Earthquake", desc: "Damages all surrounding enemies. Less effective against flyers." },
    gergedan:  { name: "Rhino", ability: "Charge", desc: "Charges up to 3 tiles in a straight line, dealing 40% extra damage." },
    ayi:       { name: "Polar Bear", ability: "Fury", desc: "Deals up to 60% more damage as its health drops." },
    bozayi:    { name: "Grizzly Bear", ability: "Hibernation", desc: "Sleeps in place: restores 25% max HP and cures poison." },
    deve:      { name: "Camel", ability: "Endurance", desc: "Restores 6 HP at the start of each of its turns." },
    bizon:     { name: "Bison", ability: "Stampede", desc: "Pushes the target back 1 tile. Deals 40% extra damage if blocked behind. Cannot push elephants or rhinos." },
    suaygiri:  { name: "Hippo", ability: "Titan Jaws", desc: "Deals up to double damage the lower the target's health is." },
    goril:     { name: "Gorilla", ability: "Chest Beat", desc: "Boosts adjacent allies' attack by 25% for this turn and the next." },
    mors:      { name: "Walrus", ability: "Thick Blubber", desc: "Takes 20% less damage from every hit." },
    manda:     { name: "Buffalo", ability: "Horn Wall", desc: "Reflects damage back to adjacent attackers while defending. Lighter foes take more." },
    aslan:     { name: "Lion", ability: "Roar", desc: "Cuts attack of enemies within 2 tiles by 35% for 1 turn. Half effect on titans, reptiles, and insects." },
    kurt:      { name: "Wolf", ability: "Pack", desc: "Deals 15% extra damage for each ally adjacent to the target." },
    timsah:    { name: "Crocodile", ability: "Death Roll", desc: "Locks the target for 2 turns, dealing damage each turn. Holds massive titans for 1 turn. Cannot move while holding." },
    kaplan:    { name: "Tiger", ability: "Ambush", desc: "Deals 30% extra damage to an uninjured enemy." },
    jaguar:    { name: "Jaguar", ability: "Skull Bite", desc: "Ignores enemy defense. Does not work on the largest titans." },
    leopar:    { name: "Leopard", ability: "Prey Drag", desc: "Bites an enemy 2–3 tiles away in a straight line and drags it adjacent. Cannot drag animals over 200 kg." },
    puma:      { name: "Cougar", ability: "Long Leap", desc: "Leaps over all obstacles to strike an enemy 2–3 tiles away." },
    vasak:     { name: "Lynx", ability: "Keen Eye", desc: "Spots hidden enemies and is never fooled by zebra stripes." },
    sirtlan:   { name: "Hyena", ability: "Scavenger", desc: "Heals 5 to 30 HP whenever an enemy dies, based on its size." },
    porsuk:    { name: "Honey Badger", ability: "Fearless", desc: "Immune to poison, weakening, and being locked." },
    cita:      { name: "Cheetah", ability: "Sprint", desc: "Dashes up to 5 tiles in one move and can still attack afterward." },
    tilki:     { name: "Fox", ability: "Cunning", desc: "Swaps places with an ally and can still attack afterward." },
    kanguru:   { name: "Kangaroo", ability: "Double Kick", desc: "Strikes twice. The second kick ignores defense. Does not bypass titans." },
    ceylan:    { name: "Gazelle", ability: "Bound", desc: "Leaps 1 tile away from enemies right after attacking." },
    zebra:     { name: "Zebra", ability: "Dazzle Stripes", desc: "The first attack against it misses. Rattlesnake, bat, and lynx are not fooled." },
    at:        { name: "Horse", ability: "Rear Up", desc: "Rears up to strike the target and an adjacent enemy at once." },
    geyik:     { name: "Deer", ability: "Antler Lock", desc: "Strikes and locks the target in its antlers so it cannot move next turn. Cannot lock birds, tiny foes, or massive titans." },
    keci:      { name: "Mountain Goat", ability: "Headbutt", desc: "Deals 20% extra damage when attacking after moving." },
    tavsan:    { name: "Rabbit", ability: "Burrow", desc: "Tunnels underground up to 4 tiles and cannot be targeted on the enemy's next turn." },
    maymun:    { name: "Monkey", ability: "Mimic", desc: "Copies and uses the last ability used in the match." },
    kartal:    { name: "Eagle", ability: "Dive", desc: "Dives 2–4 tiles in a straight line. Longer distance deals higher damage." },
    baykus:    { name: "Owl", ability: "Silent Flight", desc: "Cannot be targeted on the enemy's next turn. Can still attack this turn." },
    yarasa:    { name: "Bat", ability: "Blood Drain", desc: "Target bleeds for 3 turns, healing the bat for the same amount. No effect on insects or reptiles." },
    sahin:     { name: "Falcon", ability: "Speed Dive", desc: "Strikes an enemy 2–3 tiles away and swoops right back." },
    akbaba:    { name: "Vulture", ability: "Carrion Scent", desc: "Gains 7% attack for every fallen animal, up to 50%." },
    pelikan:   { name: "Pelican", ability: "Swallow Carry", desc: "Scoops an adjacent ally up to 15 kg and drops it up to 3 tiles away, then can attack." },
    albatros:  { name: "Albatross", ability: "Storm Wing", desc: "Damages adjacent enemies and pushes them up to 2 tiles away. Heavy foes resist pushback." },
    kobra:     { name: "King Cobra", ability: "Potent Venom", desc: "Venom lasts 5 turns and hits hard." },
    akrep:     { name: "Scorpion", ability: "Paralyze", desc: "Deals 30% extra bite damage and locks the target's ability for 1 turn. No effect on massive titans." },
    komodo:    { name: "Komodo Dragon", ability: "Septic Bite", desc: "Venom lasts 5 turns and grows deadlier each turn." },
    tarantula: { name: "Tarantula", ability: "Web", desc: "Throws a web up to 3 tiles away: target cannot move next turn. Large foes only slow down; titans are unaffected." },
    cingirak:  { name: "Rattlesnake", ability: "Warning", desc: "Strikes first against the first enemy to step next to it each enemy turn." },
    mamba:     { name: "Black Mamba", ability: "Double Fang", desc: "Bites twice. Venom lasts 3 turns and is the deadliest." },
    engerek:   { name: "Viper", ability: "Slowing Venom", desc: "Bitten enemy can only move 1 tile on its next turn. No effect on massive titans." },
    ciyan:     { name: "Centipede", ability: "Pincer Grip", desc: "Clings to the target for 2 turns, rooting and poisoning it. Holds large animals for 1 turn." },
    ari:       { name: "Hornet", ability: "Hive Alarm", desc: "Deals 20% extra damage for each adjacent venomous ally." }
  };

  const ROAR_EN = {
    aslan: "Roar",
    kanguru: "Boxing",
    kobra: "Hiss",
    yarasa: "Screech",
    zebra: "Dazzle",
    kurt: "Howl"
  };

  const WHY_EN = {
    "İri gövdede zehir seyrelir": "Venom dilutes in a massive body",
    "Küçük gövdede zehir hızlı yayılır": "Venom spreads fast in a small body",
    "Deri kalınlığı": "Thick hide",
    "Zehre dayanıklı": "Venom resistant",
    "Kaçması": "Evasion",
    "Hedef daha iri": "Target is heavier",
    "Hedef daha küçük": "Target is smaller",
    "Kalın deriyi delemez": "Cannot pierce thick hide",
    "Silahı deriyi rahat deler": "Weapon easily pierces hide",
    "Hedef çok çevik": "Target is very agile",
    "Uçana yetişmek zor": "Hard to reach a flyer",
    "Yerdeki küçük hedefi boynuz ıskalar": "Horns miss small ground targets",
    "Yerdeki küçüğü ezer": "Crushes small ground prey",
    "Doğal avı": "Natural prey",
    "Kafatası ısırığıyla timsahgil avlar": "Hunts crocodilians with skull bites",
    "Asıl avı tavşan": "Rabbits are its prime prey",
    "Fırsat bulunca avlar": "Opportunistic prey",
    "Hızla yakaladığı av": "Prey caught with raw speed",
    "İnce yapısıyla iri hayvana saldırmaz": "Too slender to take on giants",
    "Kutupta mors avlar": "Hunts walrus in the Arctic",
    "Avı ve bal alışkanlığı": "Natural prey and hive raider",
    "Su kenarı avı": "Water's-edge ambush prey",
    "Su aygırına diş geçiremez": "Cannot bite through a hippo",
    "Nehirde timsahı kovar, ikiye biçer": "Dominates crocodiles in the river",
    "Doğada geri püskürtür": "Drives them back in the wild",
    "Avcısını boynuzlayan tek av": "Turns its horns on big-cat predators",
    "Sürüye karşı boynuzunu kullanır": "Uses horns against wolf packs",
    "Zehirli hayvan avcısı": "Notorious hunter of venomous creatures",
    "Fırsatçı avı": "Opportunistic prey",
    "Çiftesi avcının çenesini kırar": "Rear kick can shatter a predator's jaw",
    "Toynakla ezer": "Tramples snakes with hooves",
    "Ön toynağıyla ezer": "Stomps threats with front hooves",
    "Böcek ayıklamakta usta": "Skilled at picking off venomous pests",
    "Köpekgillere tekmeyle karşı koyar": "Fights off canines with powerful kicks",
    "Yılan ve küçük memeli avcısı": "Hunts snakes and small mammals",
    "Gece avı": "Nocturnal prey",
    "Havada kuş avlar": "Hunts birds mid-air",
    "Zayıf avı bitirir": "Finishes off weakened prey",
    "Tek lokmada yutar": "Swallows small prey whole",
    "Küçük avı yutar": "Snatches small prey",
    "Asıl konağı iri memeliler": "Large mammals are its prime host",
    "Emecek uygun kan yok": "No suitable blood to drain",
    "Yılan yiyen yılan": "A snake that hunts other snakes",
    "Isırıp kanamasını bekler": "Bites and wears down large prey",
    "Filler arı sürüsünden kaçar": "Elephants flee from stinging swarms",
    "Çizgiler ısıran böceğin konmasını zorlaştırır": "Stripes deter biting insects",
    "Örümcek avcısı akrabaları var": "Related to spider-hunting wasps",
    "Isı algısıyla kemirgen avlar": "Hunts rodents with heat-sensing pits",
    "Pusuda küçük memeli bekler": "Ambushes small mammals"
  };
  const WHY_EN_LC = {};
  for (const k in WHY_EN) WHY_EN_LC[k.toLowerCase()] = WHY_EN[k].charAt(0).toLowerCase() + WHY_EN[k].slice(1);

  function fmt(s, args) {
    return String(s).replace(/\{(\d+)\}/g, (_, i) => args[+i] !== undefined ? args[+i] : "");
  }
  function t(key, ...args) {
    const v = UI[L][key];
    return Array.isArray(v) ? v : fmt(v !== undefined ? v : (UI.tr[key] ?? key), args);
  }
  function cls(id) {
    if (L === "en" && CLS_EN[id]) return CLS_EN[id];
    return root.Naak ? root.Naak.CLASSES[id].name : id;
  }
  function animal(id) {
    const base = root.Naak.ANIMALS[id];
    if (L === "en" && ANIMALS_EN[id]) return { ...base, ...ANIMALS_EN[id] };
    return base;
  }
  function roar(id) {
    if (L === "en") return ROAR_EN[id] || (ANIMALS_EN[id] ? ANIMALS_EN[id].ability : "Roar");
    const r = root.NaakFigures && root.NaakFigures.REAL[id];
    return (r && r.roar) || "Kükreme";
  }
  function pip(key, trLabel) {
    return L === "en" && PIP_EN[key] ? PIP_EN[key] : trLabel;
  }
  function status(trText) {
    return L === "en" && STATUS_EN[trText] ? STATUS_EN[trText] : trText;
  }
  function why(trText) {
    if (L !== "en" || !trText) return trText;
    if (WHY_EN[trText]) return WHY_EN[trText];
    return trText.split(", ").map((p, i) => i ? (WHY_EN_LC[p] || WHY_EN[p] || p) : (WHY_EN[p] || p)).join(", ");
  }
  function endReason(trReason, isAiLoss) {
    if (/30 tur/.test(trReason)) return t("reasonRounds");
    if (/yenildi/.test(trReason)) return isAiLoss ? t("reasonAllYours") : t("reasonAllEnemy");
    return trReason;
  }
  function set(next) {
    L = next === "en" ? "en" : "tr";
    try { localStorage.setItem(KEY, L); } catch (e) {}
    document.documentElement.lang = L;
    applyDom();
    return L;
  }
  function applyDom() {
    const $ = id => document.getElementById(id);
    document.documentElement.lang = L;
    const setText = (id, key) => { const el = $(id); if (el) el.textContent = t(key); };
    setText("lead", "lead");
    setText("resume", "resume");
    setText("vsai", "vsai");
    setText("lookb", "lookb");
    setText("how", "how");
    setText("psub", "pickSub");
    setText("pback", "pback");
    setText("prand", "prand");
    setText("quit", "quit");
    setText("hhow", "rules");
    setText("lookx", "quit");
    setText("hh", "how");
    setText("hclose", "ok");
    setText("again", "again");
    setText("newt", "newt");
    setText("ehome", "ehome");
    setText("bpriv", "privacy");
    setText("bsup", "support");
    setText("lclose", "ok");
    setText("vtitle", "venuePickTitle");
    setText("vsub", "venuePickSub");
    setText("vclose", "ok");
    const vp = $("vprev"); if (vp) vp.setAttribute("aria-label", t("venuePrev"));
    const vn = $("vnext"); if (vn) vn.setAttribute("aria-label", t("venueNext"));
    const vbar = $("vbar"); if (vbar) vbar.setAttribute("aria-label", t("venueLabel"));
    const cv = $("cv"); if (cv) cv.setAttribute("aria-label", t("boardAria"));
    const lvl = $("lvl");
    if (lvl) {
      lvl.setAttribute("aria-label", t("lvlLabel"));
      lvl.querySelectorAll("button").forEach(b => { b.textContent = t(b.dataset.l); });
    }
    const langEl = $("lang");
    if (langEl) {
      langEl.setAttribute("aria-label", t("langLabel"));
      langEl.querySelectorAll("button[data-lang]").forEach(b => {
        const on = b.dataset.lang === L;
        b.className = on ? "on" : "";
        b.setAttribute("aria-pressed", on);
      });
    }
    const who2 = $("who2"); if (who2) who2.setAttribute("aria-label", t("animalGroupAria"));
    const hhow = $("hhow"); if (hhow) hhow.setAttribute("aria-label", t("how"));
    const clips = $("clips");
    if (clips) {
      const map = { Idle: "clipIdle", Walk: "clipWalk", Attack: "clipAttack", Roar: "clipRoar", Guard: "clipGuard", Block: "clipBlock", Hit: "clipHit", Death: "clipDeath", Spawn: "clipSpawn" };
      clips.querySelectorAll("button").forEach(b => { const k = map[b.dataset.c]; if (k) b.textContent = t(k); });
    }
    const hlist = $("hlist");
    if (hlist) hlist.innerHTML = t("helpList").map(s => `<li>${s}</li>`).join("");
    const yuk = $("yuk");
    if (yuk && yuk.firstElementChild && !/\d+\/\d+/.test(yuk.firstElementChild.textContent)) yuk.firstElementChild.textContent = t("loading");
  }

  function venue(id) {
    return (L === "en" ? VENUES_EN[id] : VENUES_TR[id]) || id;
  }

  root.NaakDil = { lang: () => L, set, t, cls, animal, roar, pip, status, why, endReason, venue, applyDom };
})(typeof globalThis !== "undefined" ? globalThis : window);
