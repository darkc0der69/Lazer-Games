/* LAZER Games Batch 5 — word & brain games. Original code and curated
   datasets written for this site; no third-party word lists or assets. */
(function(){
'use strict';
var LG=window.LG; if(!LG) return;
var M=window.LazerGameModules=window.LazerGameModules||{};
function S(x){return String(x).split(/\s+/).filter(Boolean);}
function uniq(a){var seen={},out=[];a.forEach(function(v){if(!seen[v]){seen[v]=1;out.push(v);}});return out;}

/* ---------------- Datasets (original curation) ---------------- */
/* Common 5-letter answers first, then extra valid guesses. */
var ANSWERS=S('about above actor acute admit adopt adult after again agent agree ahead alarm album alert alien align alike alive alley allow alone aloud alpha alter amber amuse angel angle angry ankle apart apple apply apron arena argue arise armor aroma array arrow ashen aside asset atlas attic audio audit avoid awake award aware awful azure bacon badge badly bagel baked baker balmy banjo barge baron basic basil basin batch bathe baton bayou beach beard beast beech beefy began begin begun beige being belly below bench berry berth beset bicep bigot bilge binge bingo biome birch birth bison black blade blame blank blast blaze bleak bleed blend bless blind blink bliss block blond blood bloom blown blues bluff blunt blush board boast bogus bonus boost booth booty booze borne bosom bossy botch bough bound bowel boxer brace braid brain brake brand brass brave bravo brawl bread break breed briar bribe brick bride brief brine bring brink brisk broad broil broke brood brook broom broth brown brush brute buddy budge buggy bugle build built bulge bulky bully bunch bunny burly burnt burst bushy busty buyer bylaw cabin cable cache cadet camel cameo canal candy canoe canon caper cargo carol carry carve caste catch cater cause cease cedar cello chain chair chalk champ chant chaos charm chart chase cheap cheat check cheek cheer chess chest chick chief child chili chill chime chimp china chirp chive choir choke chomp chord chore chose chuck chunk churn chute cider cigar civic civil claim clamp clang clash clasp class clean clear clerk click cliff climb cling cloak clock clone close cloth cloud clout clove clown clump coach coast cobra cocoa colon color comet comfy comic comma conch condo conga conic copal copay coral cords cores corgi corns corny corps costa couch cough could count court couth coven cover covet covey cower crane crate crave crawl craze creak cream creek creep creme crepe crept cress crest crick cried crier crime crimp crisp crone crony crook croon crops cross croup crowd crown crude cruel crumb crump crush crust crypt cubby cubic cumin cupid curbs curds cured curer cures curie curio curly curry curse curve curvy cusps cuter cutie cutty cyber cycle cynic');
var EXTRA=S('daily dairy daisy dance dandy dares darns darts dated dates datum daunt dawns dazed deals dealt dears death debar debit debut decal decay decks decor decoy deeds deems deeps defer deign deity delay delve demon demur denim dense dents depot depth derby desks deuce devil dials diary diced dicer dices dicey dicky dicot diddy didst diets digit dilly dingo dinky diner dines dings dingy diode dirge dirty disco dishy disks ditch ditto ditty divan dived diver dives divot dizzy docks dodgy dogma doily doing dolce doled doles dolls dolly dolor dolts domed domes donor donut eager eagle early earns earth easel eaten eater ebony eclat edict edify eerie egret eider eight eject elbow elder elect elegy elfin elide elite elope elude elves email embed ember emcee emend emery emits emmet emoji emote empty enact enemy enjoy enter entry envoy epoch equal equip erase erect erode error erupt essay ester ether ethic ethos evade event every evict evoke exact exalt exams excel exert exile exist expel extra exult eying fable facet faint fairy faith false fancy fanny farce fatal fatty fault fauna favor feast fecal feign feint fella felon femme femur fence fends feral ferry fetal fetch fetid fetus feuds fever fewer fiber fibre ficus field fiery fifth fifty fight filch filed filer files filet filly filmy filth final finch finds fined finer fines finis finny fiord fired firer fires firms firry first firth fists fisty fitly fizzy fjord flack flags flail flair flake flaky flame flank flare flash flask flats flaws flaxy flays fleas fleck fleer flees fleet flesh flews flick flics flied flier flies fling flink flint fliny flips flirt flits float flock floes flogs flood floor flops flora floss flout flown flows flubs flues fluff fluid fluke flume flung flunk fluor flush flute flyby flyer');
var WORDS5=uniq(ANSWERS.concat(EXTRA));
WORDS5=uniq(WORDS5.concat(S('great green greet grief grill grime grind gripe groan groin grope gross grout grove growl grown grows gruel gruff grump grunt guard guava guess guest guide guild guilt guise gulfs gulls gully gulps gumbo gummy gunny guppy gushy gusto gusty gutsy habit haiku hairy halve hammy handy hanks hanky happy hardy harem hares harks harms harpy harry harsh harts hasps haste hasty hatch hated hater hates hatty hauls haunt haute havoc hawed hawks hawse hayed hazed hazel hazer hazes icier icily icing icons ideal ideas idiom idled idler idles idyll igloo iglus jacks jacky jaded jades jaggy kayak kazoo kebab kedge keels keens keeps keets kefir kelps label labor laces lacks laden lader lades ladle magic maids mails maims mains major makes maker night noble noise noisy nomad nonce nones nooks nooky noons noose noosy north nosed noser noses nosey ocean ocher ochre party pasta paste queen queer quell queme quene right rigid rigor smile table under voice water young zebra ')));

var HANGMAN={
 Animals:S('elephant giraffe penguin dolphin octopus kangaroo hedgehog flamingo crocodile butterfly chameleon porcupine'),
 Food:S('pancakes spaghetti avocado broccoli chocolate strawberry sandwich pineapple mushroom cucumber blueberry croissant'),
 Places:S('library lighthouse waterfall mountain volcano desert island harbour castle museum theatre airport village'),
 Jobs:S('teacher doctor baker plumber electrician carpenter librarian musician scientist firefighter photographer gardener'),
 Nature:S('rainbow thunder lightning snowflake waterfall meadow forest glacier volcano sunrise moonlight starlight'),
 Objects:S('umbrella bicycle telescope backpack keyboard scissors lantern suitcase toothbrush sunglasses refrigerator wheelchair')
};
var ANAGRAMS=[['cat','A pet that purrs'],['dog','A pet that barks'],['sun','It lights the day'],['map','It shows places'],['egg','A hen lays it'],['bee','It makes honey'],['apple','A crunchy fruit'],['grape','It grows in bunches'],['lemon','A sour yellow fruit'],['melon','A large juicy fruit'],['peach','A soft fuzzy fruit'],['bread','Baked from flour'],['cheese','Made from milk'],['butter','Spread on toast'],['garden','Where plants grow'],['planet','Earth is one'],['rocket','It flies to space'],['bridge','It crosses a river'],['castle','A king might live here'],['dragon','A fire-breathing creature'],['wizard','He casts spells'],['pirate','He sails for treasure'],['jungle','A dense tropical forest'],['desert','A dry sandy place'],['island','Land surrounded by water'],['mountain','A very tall hill'],['rainbow','Colours after rain'],['thunder','The sound after lightning'],['blanket','It keeps you warm in bed'],['compass','It points north'],['diamond','A very hard gem'],['elephant','The largest land animal'],['giraffe','It has a very long neck'],['penguin','A flightless bird that swims'],['dolphin','A clever sea mammal'],['octopus','It has eight arms'],['kangaroo','It hops and carries a joey'],['umbrella','It keeps rain off you'],['bicycle','Two wheels and pedals'],['telescope','It makes distant things look closer'],['backpack','You carry it on your back'],['keyboard','You type on it'],['lantern','A portable lamp'],['suitcase','You pack it for a trip'],['library','A place full of books'],['hospital','Where doctors work'],['school','Where children learn'],['teacher','They help you learn'],['doctor','They help you get better'],['baker','They bake bread'],['plumber','They fix pipes'],['carpenter','They work with wood'],['musician','They play instruments'],['scientist','They do experiments'],['gardener','They look after plants'],['lighthouse','It guides ships at night'],['waterfall','Water falling over rocks'],['snowflake','A tiny piece of snow'],['butterfly','It starts life as a caterpillar'],['chocolate','A sweet treat from cocoa'],['strawberry','A red berry with seeds outside'],['pineapple','A spiky tropical fruit'],['avocado','A green fruit with a big stone'],['broccoli','A green vegetable like a tree'],['mushroom','A fungus you can eat'],['cucumber','A cool green vegetable'],['blueberry','A small blue berry'],['croissant','A flaky French pastry']];
var SENTENCES=[
 'The quick brown fox jumps over the lazy dog near the river bank.',
 'Practice makes progress when you type a little every single day.',
 'A journey of a thousand miles begins with one small careful step.',
 'The library was quiet except for the soft turning of old pages.',
 'Fresh bread and hot soup make a simple meal feel like a feast.',
 'She packed her bag with a map, a torch, and a warm woolly hat.',
 'The train rolled through green fields under a wide blue sky.',
 'Good questions often matter more than quick and easy answers.',
 'He planted tomato seeds in neat rows along the sunny garden wall.',
 'Music filled the hall while dancers spun beneath bright lights.',
 'The little boat bobbed gently on waves that sparkled in the sun.',
 'Careful reading helps you notice details that others might miss.',
 'Winter arrived with frosty mornings and smoke curling from chimneys.',
 'The chef tasted the sauce, added salt, and smiled with relief.',
 'A kind word at the right moment can change an entire afternoon.',
 'Stars appeared one by one as the last light faded from the hills.',
 'The museum guide told stories about sailors, maps, and distant ports.',
 'Regular exercise and good sleep help both body and mind stay sharp.',
 'They built a tall tower from wooden blocks and cheered when it stood.',
 'The market stalls were piled high with apples, pears, and plums.',
 'Learning a new language opens doors to people and places far away.',
 'The cat slept in a patch of sunlight beside the open window.',
 'Honest work and patience can turn a small idea into something great.',
 'Rain tapped softly on the roof while thunder rumbled far away.'];
var BEE_PUZZLES=[
 {letters:'PLASTER',centre:'A',words:S('sale tale late leap plea plate pleat petal staple plaster strap atlas pasta alps tale sale leap plate staple plaster strap atlas pasta petal pleat alert alter later traps parts tapas')},
 {letters:'COUNTRY',centre:'O',words:S('court county count corn torn tour onto corny croon outcry country court county count corn torn tour onto')},
 {letters:'GARDENS',centre:'A',words:S('garden danger grand grade anger range sand dang drag earned sander gardens garden danger grand grade anger range gander grands sang darn')},
 {letters:'DOLPHIN',centre:'O',words:S('dolphin lion loin hold polo onion dino phono pond dolphin lion loin hold polo onion')},
 {letters:'NETWORK',centre:'E',words:S('network tower token woke rent tore trek knee knew owner newer reek woken network tower token rent tore trek')},
 {letters:'BLANKET',centre:'A',words:S('blanket blank table taken latent ankle lane tank bank ballet blanket blank table taken latent ankle kale lake leak teak beak bake')},
 {letters:'CAPTURE',centre:'A',words:S('capture crater rapture carpet cater crate trace react taper apart patter repeat create accrue capture crater rapture carpet')},
 {letters:'HARVEST',centre:'A',words:S('harvest heart share earth stash vaster shaver trash start vase save star have hate heat hear hare rate tear tare rave avert harvest heart share earth stash')}
];
BEE_PUZZLES.forEach(function(p){p.words=uniq(p.words).filter(function(w){return w.length>=4&&w.indexOf(p.centre.toLowerCase())>=0&&w.split('').every(function(c){return p.letters.toLowerCase().indexOf(c)>=0;});});});
var CHAIN_WORDS=uniq(WORDS5.concat(S('apple banana orange grape lemon melon peach pear plum kiwi mango papaya olive almond walnut cashew peanut hazelnut chestnut acorn oak pine maple birch cedar willow poplar ash elm beech hazel rowan alder juniper cypress spruce larch holly fern moss algae kelp coral shell pearl amber ivory jade opal ruby sapphire emerald topaz garnet quartz crystal diamond silver copper bronze iron steel zinc nickel cobalt chrome titanium carbon oxygen hydrogen nitrogen helium neon argon lithium sodium potassium calcium magnesium sulphur chlorine iodine river mountain valley canyon plateau glacier volcano island peninsula continent ocean lake pond stream waterfall delta estuary harbour strait channel fjord lagoon atoll reef dune cliff cave tunnel bridge dam canal lock mill factory warehouse depot station airport lighthouse castle palace temple cathedral church chapel shrine tomb pyramid monument statue fountain plaza square market arcade gallery museum theatre cinema concert opera ballet circus carnival festival parade ceremony wedding birthday holiday vacation journey voyage expedition adventure quest discovery invention creation imagination inspiration motivation patience courage kindness generosity honesty integrity wisdom knowledge compassion empathy charity justice freedom liberty equality democracy republic monarchy empire kingdom county province district region territory colony village town city capital suburb hamlet farm ranch orchard vineyard garden park forest jungle desert tundra savanna prairie wetland marsh swamp moor heath peak summit ridge gorge ravine oasis spring fountain geyser')));

var QUOTES=[
 'A small step today can become a giant leap tomorrow',
 'Kindness costs nothing but means everything to someone',
 'The best time to plant a tree was years ago',
 'Curiosity is the spark that lights the fire of learning',
 'A quiet mind can hear what a busy mind will miss',
 'Good habits are built one ordinary day at a time',
 'The river carves the canyon by never giving up',
 'A smile is a curve that can set many things straight',
 'Patience turns waiting into a chance to grow stronger',
 'The stars shine brightest on the darkest of nights',
 'Every expert was once a beginner who kept going',
 'A good book is a door to a thousand different worlds',
 'Courage is not the absence of fear but action despite it',
 'The garden grows where the gardener pays attention',
 'Simple things done well often matter more than grand plans',
 'A shared joy is doubled and a shared sorrow is halved'];
var TRIVIA=[
 ['Science','What is the chemical formula for water?','H2O','CO2','O2','NaCl'],
 ['Science','Which planet is known as the Red Planet?','Mars','Venus','Jupiter','Mercury'],
 ['Science','Which force pulls objects towards Earth?','Gravity','Magnetism','Friction','Inertia'],
 ['Science','Which gas do plants absorb from the air?','Carbon dioxide','Oxygen','Nitrogen','Helium'],
 ['Science','How many bones are in a typical adult human body?','206','186','226','256'],
 ['Science','At sea level, water boils at what temperature?','100°C','90°C','80°C','120°C'],
 ['Science','Which organ pumps blood around the body?','Heart','Liver','Lung','Kidney'],
 ['Science','What is the chemical symbol for gold?','Au','Ag','Gd','Go'],
 ['Science','Roughly how fast does light travel in a vacuum?','300,000 km per second','300 km per second','3,000 km per second','30,000 km per second'],
 ['Science','What shape is a DNA molecule often described as?','Double helix','Single ring','Flat sheet','Triple cube'],
 ['Science','Which part of a cell produces most of its energy?','Mitochondria','Nucleus','Ribosome','Vacuole'],
 ['Geography','What is the capital of Japan?','Tokyo','Kyoto','Osaka','Nagoya'],
 ['Geography','Which is the largest ocean on Earth?','Pacific','Atlantic','Indian','Arctic'],
 ['Geography','The Sahara desert is mainly on which continent?','Africa','Asia','Australia','South America'],
 ['Geography','What is the capital of Canada?','Ottawa','Toronto','Vancouver','Montreal'],
 ['Geography','Which river is generally considered the longest in the world?','Nile','Amazon','Yangtze','Mississippi'],
 ['Geography','Mount Everest is part of which mountain range?','Himalayas','Andes','Alps','Rockies'],
 ['Geography','Which is the smallest continent by land area?','Australia','Europe','Antarctica','Africa'],
 ['Geography','What is the capital of Brazil?','Brasília','Rio de Janeiro','São Paulo','Salvador'],
 ['Geography','The Strait of Gibraltar separates Spain from which country?','Morocco','Algeria','Tunisia','Portugal'],
 ['Geography','What is the capital of Iceland?','Reykjavik','Akureyri','Keflavik','Höfn'],
 ['Geography','The River Danube flows into which sea?','Black Sea','Caspian Sea','Baltic Sea','Red Sea'],
 ['History','In which year did the Second World War end?','1945','1939','1941','1950'],
 ['History','In which year did humans first land on the Moon?','1969','1959','1975','1981'],
 ['History','Which Roman emperor is linked to the wall across northern Britain?','Hadrian','Caesar','Augustus','Nero'],
 ['History','Who is credited with developing movable-type printing in Europe?','Johannes Gutenberg','Leonardo da Vinci','Isaac Newton','Galileo Galilei'],
 ['History','The ancient Olympic Games began in which country?','Greece','Italy','Egypt','Turkey'],
 ['History','In which year did the Berlin Wall fall?','1989','1979','1991','1961'],
 ['History','Who was the first President of the United States?','George Washington','John Adams','Thomas Jefferson','Abraham Lincoln'],
 ['History','In which year was Magna Carta sealed?','1215','1066','1415','1216'],
 ['History','The Great Pyramid is at which site in Egypt?','Giza','Luxor','Aswan','Alexandria'],
 ['History','In which year did the Titanic sink?','1912','1905','1918','1923'],
 ['History','In which year did the First World War begin?','1914','1918','1939','1901'],
 ['Sport','How many players does a football (soccer) team field at once?','11','9','10','12'],
 ['Sport','How many rings are on the Olympic flag?','5','4','6','7'],
 ['Sport','A marathon is approximately how long?','42 kilometres','26 kilometres','32 kilometres','52 kilometres'],
 ['Sport','Wimbledon tennis is played on which surface?','Grass','Clay','Hard court','Carpet'],
 ['Sport','How many holes are in a standard round of golf?','18','9','12','24'],
 ['Sport','How many players does a rugby union team field at once?','15','11','13','7'],
 ['Sport','What is the maximum break in snooker?','147','155','140','180'],
 ['Sport','Which flag is waved to finish a motor race?','Chequered','Red','Yellow','Green'],
 ['Sport','How many stumps are in a cricket wicket?','3','2','4','5'],
 ['Sport','What is the maximum number of rounds in a world title boxing match today?','12','10','15','20'],
 ['Sport','In basketball, how many points is a shot from beyond the arc worth?','3','2','4','1'],
 ['Arts','Who painted the Mona Lisa?','Leonardo da Vinci','Michelangelo','Raphael','Rembrandt'],
 ['Arts','Who wrote Romeo and Juliet?','William Shakespeare','Charles Dickens','Jane Austen','Geoffrey Chaucer'],
 ['Arts','How many keys does a standard piano have?','88','76','96','104'],
 ['Arts','In traditional painting, which are the primary colours?','Red, yellow and blue','Red, green and blue','Orange, green and purple','Black, white and grey'],
 ['Arts','Who composed the ballet Swan Lake?','Tchaikovsky','Beethoven','Mozart','Bach'],
 ['Arts','Who wrote Pride and Prejudice?','Jane Austen','Charlotte Brontë','Emily Brontë','Mary Shelley'],
 ['Arts','How many strings does a standard violin have?','4','5','6','3'],
 ['Arts','Who painted The Starry Night?','Vincent van Gogh','Claude Monet','Pablo Picasso','Salvador Dalí'],
 ['Arts','Ballet dancers who dance on their toes wear what?','Pointe shoes','Tap shoes','Clogs','Boots'],
 ['Arts','What is the nickname of the Academy Award statuette?','Oscar','Emmy','Tony','Grammy'],
 ['Arts','A haiku traditionally has syllables in which pattern?','5-7-5','3-5-3','7-7-7','5-5-5'],
 ['Tech','What does CPU stand for?','Central Processing Unit','Computer Personal Unit','Central Program Utility','Core Processing Utility'],
 ['Tech','What does HTTP stand for?','HyperText Transfer Protocol','High Transfer Text Process','HyperText Transmission Program','Host Transfer Text Protocol'],
 ['Tech','Binary numbers are written in which base?','Base 2','Base 8','Base 10','Base 16'],
 ['Tech','Who is credited with inventing the World Wide Web?','Tim Berners-Lee','Bill Gates','Steve Jobs','Alan Turing'],
 ['Tech','How many bits are in a byte?','8','4','16','32'],
 ['Tech','What is the most common English keyboard layout called?','QWERTY','AZERTY','DVORAK','QWERTZ'],
 ['Tech','What does RAM stand for?','Random Access Memory','Rapid Access Machine','Read And Modify','Remote Access Memory'],
 ['Tech','What does URL stand for?','Uniform Resource Locator','Universal Reference Link','Uniform Retrieval Language','United Resource List'],
 ['Tech','The Python programming language is named after what?','Monty Python','A snake','Its inventor','A Greek myth'],
 ['Tech','Which company develops the Android operating system?','Google','Apple','Microsoft','Samsung'],
 ['Tech','What symbol is used in every email address?','@','#','%','&']];
var TRUEFALSE=[
 ['The Great Wall of China is visible from space with the naked eye.',false,'It is generally not visible unaided from orbit.'],
 ['Octopuses have three hearts.',true,'Two pump blood to the gills and one to the body.'],
 ['Bananas are berries in botanical terms.',true,'Botanically, bananas qualify as berries.'],
 ['The Eiffel Tower grows taller in summer.',true,'Heat makes the iron expand slightly.'],
 ['Goldfish have a three-second memory.',false,'They can remember things for months.'],
 ['Honey never spoils if stored properly.',true,'Sealed honey can last for thousands of years.'],
 ['Sharks are mammals.',false,'Sharks are fish.'],
 ['The human body is mostly water.',true,'Around 60 percent of an adult body is water.'],
 ['Lightning never strikes the same place twice.',false,'It often strikes tall places repeatedly.'],
 ['Penguins live at the North Pole.',false,'Wild penguins live mainly in the Southern Hemisphere.'],
 ['A group of flamingos is called a flamboyance.',true,'That is the collective noun.'],
 ['The Moon has its own atmosphere like Earth.',false,'It has only an extremely thin exosphere.'],
 ['Sound travels faster in water than in air.',true,'Sound moves about four times faster in water.'],
 ['Humans share about half their DNA with bananas.',true,'Many basic genes are shared across life.'],
 ['The Sahara is the largest hot desert in the world.',true,'Antarctica is larger but is a cold desert.'],
 ['Spiders are insects.',false,'Spiders are arachnids with eight legs.'],
 ['Venus is the hottest planet in the solar system.',true,'Its thick atmosphere traps heat.'],
 ['A day on Venus is longer than its year.',true,'Venus rotates extremely slowly.'],
 ['The unicorn is the national animal of Scotland.',true,'It has been a Scottish symbol for centuries.'],
 ['Carrots were originally purple.',true,'Orange carrots were bred later.'],
 ['The first oranges were green, not orange.',true,'Southeast Asian oranges often stay green.'],
 ['Wombat droppings are cube-shaped.',true,'Their intestines shape the cubes.'],
 ['Sea otters hold hands while sleeping.',true,'It helps them stay together in the water.'],
 ['The heart of a shrimp is in its head.',true,'Its heart sits in the thorax region.'],
 ['Sloths can hold their breath longer than dolphins.',true,'They can slow their heart rate underwater.'],
 ['A bolt of lightning is hotter than the surface of the Sun.',true,'It can reach about 30,000 kelvin.'],
 ['The fingerprints of koalas are very similar to humans.',true,'They are remarkably alike.'],
 ['Mammoths still walked Earth when the pyramids were built.',true,'A small population survived until about 1700 BCE.'],
 ['Oxford University is older than the Aztec Empire.',true,'Teaching began at Oxford in 1096.'],
 ['Cleopatra lived closer to the Moon landing than to the building of the Great Pyramid.',true,'The pyramid was already ancient in her time.'],
 ['The inventor of the Pringles can is buried in one.',true,'Fredric Baur requested it.'],
 ['Nintendo was founded in 1889.',true,'It originally made playing cards.'],
 ['The first computer bug was a real moth.',true,'A moth was found in Harvard Mark II in 1947.'],
 ['Scotland has more than 400 words for snow.',true,'Scots has a rich snow vocabulary.'],
 ['The dot over the letter i is called a tittle.',true,'That is its proper name.'],
 ['M&M stands for Mars and Murrie.',true,'Named for the two founders.'],
 ['The unicorn is mentioned in the Bible in some translations.',true,'Older translations used the word unicorn.'],
 ['Humans can distinguish over a trillion smells.',true,'Research suggests at least a trillion.'],
 ['A single strand of spaghetti is called a spaghetto.',true,'That is the singular form.'],
 ['The tongue is the strongest muscle in the body.',false,'It depends how strength is measured; the jaw muscle is stronger by force.'],
 ['We swallow about eight spiders a year in our sleep.',false,'That is a popular myth.'],
 ['Cracking knuckles causes arthritis.',false,'Studies have not found that link.'],
 ['Hair and nails keep growing after death.',false,'The skin shrinks, making them look longer.'],
 ['The five senses are the only senses humans have.',false,'We also have balance, proprioception and more.'],
 ['Bulls hate the colour red.',false,'They react to movement, not the colour.'],
 ['The Great Pyramid was built by slaves.',false,'Evidence points to paid Egyptian labourers.'],
 ['Vikings wore horned helmets.',false,'There is no evidence for horned battle helmets.'],
 ['Napoleon was unusually short.',false,'He was around average height for his time.']];
var REBUS=[
 ['🐝🍃','believe','Bee + leaf sounds like it'],['🐱🐶🌧️','raining cats and dogs','Very heavy rain'],['🍰🚶','piece of cake','Something easy'],
 ['🐘🏠','elephant in the room','An obvious problem nobody mentions'],['🧊🔨','break the ice','Start a conversation'],['📚🐛','bookworm','Someone who loves reading'],
 ['🌙🚶','moonwalk','A famous dance move'],['🍎👁️','apple of my eye','Someone cherished'],['🐠💧','fish out of water','Feeling out of place'],
 ['🌻','sunflower','Sun + flower'],['🧈🦋','butterfly','Butter + fly'],['🏠💼','homework','Work done at home'],
 ['🌈🐟','rainbow trout','A colourful fish'],['🐝🏠','beehive','Where bees live'],['🍯🌙','honeymoon','A trip after a wedding'],
 ['🚪🔔','doorbell','It rings at the door'],['🌟🐠','starfish','A sea creature shaped like a star'],['🐴👞','horseshoe','A shoe for a horse'],
 ['🧠⛈️','brainstorm','Thinking up ideas'],['🐢🐇','tortoise and the hare','A famous race story'],['🍕🎉','pizza party','Food plus celebration'],
 ['🚀🌙','shoot for the moon','Aim high'],['🌭','hot dog','A sausage in a bun'],['🧊🍦','ice cream','A frozen dessert'],
 ['🎂🎉','birthday party','Cake and celebration'],['🐑💤','counting sheep','Trying to fall asleep'],['🦁👑','lion king','The king of the jungle'],
 ['🐸👑','frog prince','A fairy-tale royal'],['🧙🪄','magic trick','A magician performs it'],['🏴‍☠️💰','pirate treasure','Buried gold'],
 ['🕷️🕸️','spider web','A spider builds it'],['🦉🌙','night owl','Someone awake late'],['🍓🍰','strawberry cake','A fruity dessert'],
 ['🚗💨','speeding car','Going very fast'],['☕📚','coffee and a book','A cosy combination'],['🎸🎤','rock star','A famous musician']];
var FLAGS=[
 ['🇫🇷','France','Europe'],['🇩🇪','Germany','Europe'],['🇮🇹','Italy','Europe'],['🇪🇸','Spain','Europe'],['🇵🇹','Portugal','Europe'],
 ['🇳🇱','Netherlands','Europe'],['🇧🇪','Belgium','Europe'],['🇨🇭','Switzerland','Europe'],['🇦🇹','Austria','Europe'],['🇵🇱','Poland','Europe'],
 ['🇸🇪','Sweden','Europe'],['🇳🇴','Norway','Europe'],['🇩🇰','Denmark','Europe'],['🇫🇮','Finland','Europe'],['🇮🇪','Ireland','Europe'],
 ['🇬🇷','Greece','Europe'],['🇭🇷','Croatia','Europe'],['🇮🇸','Iceland','Europe'],['🇬🇧','United Kingdom','Europe'],
 ['🇯🇵','Japan','Asia'],['🇨🇳','China','Asia'],['🇮🇳','India','Asia'],['🇹🇭','Thailand','Asia'],['🇻🇳','Vietnam','Asia'],
 ['🇰🇷','South Korea','Asia'],['🇮🇩','Indonesia','Asia'],['🇲🇾','Malaysia','Asia'],['🇵🇭','Philippines','Asia'],['🇹🇷','Turkey','Asia'],
 ['🇪🇬','Egypt','Africa'],['🇳🇬','Nigeria','Africa'],['🇰🇪','Kenya','Africa'],['🇿🇦','South Africa','Africa'],['🇲🇦','Morocco','Africa'],
 ['🇬🇭','Ghana','Africa'],['🇪🇹','Ethiopia','Africa'],['🇩🇿','Algeria','Africa'],
 ['🇨🇦','Canada','Americas'],['🇲🇽','Mexico','Americas'],['🇧🇷','Brazil','Americas'],['🇦🇷','Argentina','Americas'],['🇨🇱','Chile','Americas'],
 ['🇵🇪','Peru','Americas'],['🇨🇴','Colombia','Americas'],['🇨🇺','Cuba','Americas'],['🇯🇲','Jamaica','Americas'],['🇺🇸','United States','Americas'],
 ['🇦🇺','Australia','Oceania'],['🇳🇿','New Zealand','Oceania'],['🇫🇯','Fiji','Oceania'],['🇵🇬','Papua New Guinea','Oceania'],
 ['🇼🇸','Samoa','Oceania'],['🇹🇴','Tonga','Oceania']];
var RIDDLES=[
 ['I speak without a mouth and hear without ears. What am I?','echo','Sound bouncing back'],
 ['The more of me you take, the more you leave behind. What am I?','footsteps','Walking'],
 ['I follow you all day but vanish at night. What am I?','shadow','Cast by light'],
 ['What has hands but cannot clap?','clock','It tells time'],
 ['What has many keys but cannot open a lock?','piano','Musical keys'],
 ['What gets wetter the more it dries?','towel','Used after a bath'],
 ['What is full of holes but still holds water?','sponge','In the kitchen sink'],
 ['I am tall when I am young and short when I am old. What am I?','candle','It melts'],
 ['What can you catch but never throw?','cold','An illness'],
 ['What has a head and a tail but no body?','coin','Heads or tails'],
 ['What goes up but never comes down?','age','It only increases'],
 ['What has pages but is not a book?','calendar','Days and months'],
 ['What runs but never walks and has a mouth but never talks?','river','It flows to the sea'],
 ['What has one eye but cannot see?','needle','Thread goes through it'],
 ['What has a neck but no head?','bottle','You pour from it'],
 ['What has teeth but cannot bite?','comb','For hair'],
 ['What has legs but cannot walk?','table','Furniture'],
 ['What can fill a room without taking up space?','light','Switch it on'],
 ['What belongs to you but others use it more?','name','People call you by it'],
 ['What can you break without touching it?','promise','Words'],
 ['What is always coming but never arrives?','tomorrow','Always a day away'],
 ['What has words but never speaks?','book','You read it'],
 ['What is cut on a table but never eaten?','cards','A deck'],
 ['What has a thumb and four fingers but is not alive?','glove','Worn on a hand'],
 ['What gets bigger the more you take away?','hole','Digging'],
 ['What has an eye but cannot see and a tongue but cannot taste?','shoe','Parts of footwear'],
 ['What can travel around the world while staying in a corner?','stamp','On an envelope'],
 ['What has a ring but no finger?','telephone','It rings'],
 ['What is black when clean and white when dirty?','blackboard','Chalk'],
 ['What goes through cities and fields but never moves?','road','You travel on it'],
 ['What has many teeth and helps you eat but is not a mouth?','fork','Cutlery'],
 ['What can be cracked, made, told and played?','joke','It makes people laugh'],
 ['What is so fragile that saying its name breaks it?','silence','Quiet'],
 ['What has a bottom at the top?','leg','Your body'],
 ['What can you hold in your left hand but not your right?','right elbow','Try it'],
 ['What has branches but no fruit, trunk or leaves?','bank','A river bank'],
 ['What gets sharper the more you use it?','brain','Thinking'],
 ['What has a face and two hands but no arms or legs?','clock','On the wall'],
 ['What is always in front of you but cannot be seen?','future','Ahead in time'],
 ['What can run but never walks and has a bed but never sleeps?','river','A river bed'],
 ['What has a spine but no bones?','book','The bound edge'],
 ['What kind of band never plays music?','rubber band','It stretches'],
 ['What has four wheels and flies?','rubbish truck','Flies are insects'],
 ['What is easy to get into but hard to get out of?','trouble','Avoid it'],
 ['What has a head, a tail, is brown, and has no legs?','penny','A coin'],
 ['What can you keep after giving it to someone?','word','Your promise']];

/* ---------------- Pure logic (exported for tests) ---------------- */
function norm(s){return String(s==null?'':s).toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
function wordFeedback(guess,answer){
 guess=String(guess).toLowerCase(); answer=String(answer).toLowerCase();
 var res=[],used=[],i;
 for(i=0;i<answer.length;i++){res.push('absent');used.push(false);}
 for(i=0;i<guess.length;i++) if(guess[i]===answer[i]){res[i]='correct';used[i]=true;}
 for(i=0;i<guess.length;i++){ if(res[i]==='correct') continue;
  for(var j=0;j<answer.length;j++) if(!used[j]&&guess[i]===answer[j]){res[i]='present';used[j]=true;break;} }
 return res;
}
function scramble(word,rng){
 rng=rng||Math.random; var a=String(word).split(''),tries=0;
 do{ for(var i=a.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;} tries++; }
 while(a.join('')===word&&word.length>1&&tries<20);
 return a.join('');
}
function typingStats(target,typed,seconds){
 var correct=0; for(var i=0;i<typed.length&&i<target.length;i++) if(typed[i]===target[i]) correct++;
 var mins=Math.max(seconds,1)/60;
 return {correct:correct,accuracy:typed.length?Math.round(100*correct/typed.length):100,
  wpm:Math.round((correct/5)/mins),grossWpm:Math.round((typed.length/5)/mins)};
}
function beeScore(word,puzzle){
 word=String(word).toLowerCase();
 var pangram=puzzle.letters.toLowerCase().split('').every(function(c){return word.indexOf(c)>=0;});
 return (word.length===4?1:word.length)+(pangram?7:0);
}
function beeMax(puzzle){return puzzle.words.reduce(function(s,w){return s+beeScore(w,puzzle);},0);}
function beeRank(score,max){
 var p=max?score/max:0;
 if(p>=0.9)return 'Genius'; if(p>=0.7)return 'Amazing'; if(p>=0.5)return 'Great';
 if(p>=0.35)return 'Nice'; if(p>=0.2)return 'Solid'; if(p>=0.1)return 'Good'; if(score>0)return 'Beginner'; return 'Newbie';
}
function beeValidate(word,puzzle,found){
 word=String(word).toLowerCase().trim();
 if(word.length<4)return 'Too short — at least 4 letters.';
 if(word.indexOf(puzzle.centre.toLowerCase())<0)return 'Missing the centre letter '+puzzle.centre+'.';
 if(!word.split('').every(function(c){return puzzle.letters.toLowerCase().indexOf(c)>=0;}))return 'Uses a letter outside the ring.';
 if(found&&found.indexOf(word)>=0)return 'Already found.';
 if(puzzle.words.indexOf(word)<0)return 'Not in this puzzle’s word list.';
 return '';
}
function chainNext(lastWord,used,list,rng){
 rng=rng||Math.random;
 var need=String(lastWord).slice(-1).toLowerCase();
 var opts=list.filter(function(w){return w[0]===need&&used.indexOf(w)<0;});
 if(!opts.length)return null;
 return opts[Math.floor(rng()*opts.length)];
}
function makeCipherMap(rng){
 rng=rng||Math.random; var alpha='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),shuffled=alpha.slice(),tries=0;
 do{ for(var i=shuffled.length-1;i>0;i--){var j=Math.floor(rng()*(i+1)),t=shuffled[i];shuffled[i]=shuffled[j];shuffled[j]=t;} tries++; }
 while(shuffled.some(function(c,i){return c===alpha[i];})&&tries<50);
 var map={}; alpha.forEach(function(c,i){map[c]=shuffled[i];}); return map;
}
function cipherEncode(text,map){
 return String(text).toUpperCase().split('').map(function(c){return map[c]||c;}).join('');
}
function mathQuestion(level,rng){
 rng=rng||Math.random; level=level||1;
 var ops=level===1?['+','-']:level===2?['+','-','×']:['+','-','×','÷'];
 var op=ops[Math.floor(rng()*ops.length)],a,b,ans;
 if(op==='+'){a=2+Math.floor(rng()*(level*20));b=2+Math.floor(rng()*(level*20));ans=a+b;}
 else if(op==='-'){a=5+Math.floor(rng()*(level*25));b=1+Math.floor(rng()*a);ans=a-b;}
 else if(op==='×'){a=2+Math.floor(rng()*(level*6));b=2+Math.floor(rng()*9);ans=a*b;}
 else{b=2+Math.floor(rng()*11);ans=2+Math.floor(rng()*12);a=b*ans;}
 return {text:a+' '+op+' '+b+' = ?',answer:ans};
}
var COLOURS=[['Red','#e53935'],['Blue','#1e88e5'],['Green','#43a047'],['Yellow','#fdd835'],['Purple','#8e24aa'],['Orange','#fb8c00'],['Pink','#ec407a'],['Brown','#6d4c41']];
function stroopRound(rng){
 rng=rng||Math.random;
 var wi=Math.floor(rng()*COLOURS.length),ii;
 do{ii=Math.floor(rng()*COLOURS.length);}while(ii===wi);
 return {word:COLOURS[wi][0],ink:COLOURS[ii][0],hex:COLOURS[ii][1]};
}
function oddRound(level,rng){
 rng=rng||Math.random; level=level||1;
 var sets=[['●','○'],['■','□'],['▲','△'],['★','☆'],['♥','♡'],['◆','◇'],['b','d'],['6','9'],['M','W'],['p','q']];
 var pair=sets[Math.floor(rng()*sets.length)];
 var size=Math.min(4+level,8),total=size*size,odd=Math.floor(rng()*total),cells=[];
 for(var i=0;i<total;i++)cells.push(i===odd?pair[1]:pair[0]);
 return {size:size,cells:cells,odd:odd,base:pair[0],different:pair[1]};
}
function maskWord(word,guessed){
 return String(word).split('').map(function(c){
  if(c===' '||c==='-')return c;
  return guessed.indexOf(c.toLowerCase())>=0?c:'_';}).join(' ');
}

/* ---------------- Shared UI helpers ---------------- */
function ctxApi(ctx){
 ctx=ctx||{};
 return {
  root:ctx.root,
  setScore:function(n){try{ctx.setScore&&ctx.setScore(n);}catch(e){}},
  setStatus:function(t){try{ctx.setStatus&&ctx.setStatus(t);}catch(e){}},
  sound:function(n){try{ctx.sound&&ctx.sound(n);}catch(e){}},
  win:function(n){try{if(ctx.win)ctx.win(n);else if(ctx.gameOver)ctx.gameOver(n);}catch(e){}},
  gameOver:function(n){try{ctx.gameOver&&ctx.gameOver(n);}catch(e){}},
  best:(typeof ctx.best==='number'?ctx.best:null)
 };
}
function style(el,css){Object.keys(css).forEach(function(k){el.style[k]=css[k];});return el;}
function shell(ctx,title,how){
 var c=ctxApi(ctx),bag=LG.bag(),root=c.root;
 root.textContent='';
 var wrap=LG.h('div','g-b5'); style(wrap,{maxWidth:'640px',margin:'0 auto',padding:'8px'});
 wrap.appendChild(LG.h('h3','g-title',title));
 if(how)wrap.appendChild(LG.note(how));
 var msg=LG.h('p','g-msg',''); style(msg,{minHeight:'1.4em',fontWeight:'600'});
 var body=LG.h('div','g-body');
 wrap.appendChild(body); wrap.appendChild(msg); root.appendChild(wrap);
 if(c.best!=null)wrap.appendChild(LG.note('Best: '+c.best));
 c.setScore(0);
 return {c:c,bag:bag,root:root,wrap:wrap,body:body,
  say:function(t){msg.textContent=t;c.setStatus(t);},
  score:function(n){c.setScore(n);},
  destroy:function(){bag.destroy();root.textContent='';}};
}
function bigBtn(label,fn){var b=LG.btn(label,fn);style(b,{minHeight:'48px',minWidth:'48px',padding:'10px 16px',fontSize:'1rem',cursor:'pointer'});return b;}
function textInput(ph,type){
 var i=document.createElement('input'); i.type=type||'text'; i.setAttribute('placeholder',ph||'');
 i.setAttribute('aria-label',ph||'Answer'); i.autocomplete='off';
 style(i,{minHeight:'48px',fontSize:'16px',padding:'10px',flex:'1',minWidth:'120px',boxSizing:'border-box'});
 return i;
}
function selectOf(options,label){
 var s=document.createElement('select'); s.setAttribute('aria-label',label||'Choose');
 style(s,{minHeight:'48px',fontSize:'16px',padding:'8px'});
 options.forEach(function(o){var op=document.createElement('option');op.value=o;op.textContent=o;s.appendChild(op);});
 if(options.length)s.value=options[0];
 return s;
}
function grid(cols,gap){var g=LG.h('div','g-grid');style(g,{display:'grid',gridTemplateColumns:'repeat('+cols+',1fr)',gap:(gap||8)+'px'});return g;}
function centre(el){style(el,{textAlign:'center'});return el;}
function enterKey(bag,input,fn){bag.on(input,'keydown',function(e){if(e.key==='Enter'){e.preventDefault();fn();}});}
function optionButtons(sh,options,correct,onPick){
 var g=grid(2,8);
 LG.shuffle(options).forEach(function(opt){
  var b=bigBtn(String(opt),function(){onPick(opt,b);});
  style(b,{width:'100%'}); g.appendChild(b);
 });
 sh.body.appendChild(g); return g;
}

/* ---------------- 1. Word Guess ---------------- */
M['word-guess']=function(ctx){
 var sh=shell(ctx,'Word Guess','Guess the 5-letter word in 6 tries. Green = right place, amber = in the word, grey = not in it.');
 var answer=LG.pick(ANSWERS),guesses=[],current='',done=false,keyState={};
 var board=grid(5,6); style(board,{maxWidth:'320px',margin:'12px auto'});
 var tiles=[];
 for(var i=0;i<30;i++){var t=LG.h('div','g-tile','');style(t,{aspectRatio:'1',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'1.5rem',fontWeight:'800',border:'2px solid #888',borderRadius:'8px',textTransform:'uppercase'});tiles.push(t);board.appendChild(t);}
 sh.body.appendChild(board);
 var input=textInput('Type a 5-letter word'); input.maxLength=5;
 var guessBtn=bigBtn('Guess',function(){submit(input.value);});
 sh.body.appendChild(LG.row(input,guessBtn));
 var kb=LG.h('div','g-keys'); style(kb,{marginTop:'10px'});
 var keyBtns={};
 ['qwertyuiop','asdfghjkl','zxcvbnm'].forEach(function(rowStr){
  var r=LG.h('div',''); style(r,{display:'flex',gap:'4px',justifyContent:'center',marginBottom:'4px'});
  rowStr.split('').forEach(function(ch){
   var b=bigBtn(ch.toUpperCase(),function(){type(ch);});
   style(b,{flex:'1',padding:'10px 0',minWidth:'28px'}); keyBtns[ch]=b; r.appendChild(b);
  });
  kb.appendChild(r);
 });
 var r2=LG.h('div',''); style(r2,{display:'flex',gap:'8px',justifyContent:'center'});
 r2.appendChild(bigBtn('⌫ Delete',function(){current=current.slice(0,-1);input.value=current;paint();}));
 r2.appendChild(bigBtn('⏎ Enter',function(){submit(current||input.value);}));
 r2.appendChild(bigBtn('↻ New word',function(){restart();}));
 kb.appendChild(r2); sh.body.appendChild(kb);
 function paint(){
  tiles.forEach(function(t,idx){
   var row=Math.floor(idx/5),col=idx%5;
   if(row<guesses.length){t.textContent=guesses[row].word[col];
    var f=guesses[row].fb[col];
    t.style.background=f==='correct'?'#2e7d32':f==='present'?'#f9a825':'#616161'; t.style.color='#fff';}
   else if(row===guesses.length){t.textContent=current[col]||'';t.style.background='';t.style.color='';}
   else{t.textContent='';t.style.background='';t.style.color='';}
  });
 }
 function type(ch){if(done||current.length>=5)return;current+=ch;input.value=current;paint();}
 function submit(raw){
  if(done)return;
  var w=String(raw||'').toLowerCase().replace(/[^a-z]/g,'');
  if(w.length!==5){sh.say('Enter a 5-letter word.');sh.c.sound('bad');return;}
  if(WORDS5.indexOf(w)<0){sh.say('“'+w+'” is not in the word list — try another.');sh.c.sound('bad');return;}
  var fb=wordFeedback(w,answer); guesses.push({word:w,fb:fb});
  w.split('').forEach(function(ch,i){
   var rank={absent:0,present:1,correct:2};
   if(!keyState[ch]||rank[fb[i]]>rank[keyState[ch]])keyState[ch]=fb[i];
   var b=keyBtns[ch]; if(b){b.style.background=keyState[ch]==='correct'?'#2e7d32':keyState[ch]==='present'?'#f9a825':'#9e9e9e';b.style.color='#fff';}
  });
  current='';input.value='';paint();
  var score=Math.max(0,(7-guesses.length)*100);
  sh.score(w===answer?score:guesses.length*10);
  if(w===answer){done=true;sh.say('🎉 Correct in '+guesses.length+'! The word was '+answer.toUpperCase()+'.');sh.c.sound('win');sh.c.win(score);}
  else if(guesses.length>=6){done=true;sh.say('Out of guesses — the word was '+answer.toUpperCase()+'.');sh.c.sound('lose');sh.c.gameOver(guesses.length*10);}
  else{sh.say((6-guesses.length)+' guesses left.');sh.c.sound('click');}
 }
 function restart(){answer=LG.pick(ANSWERS);guesses=[];current='';done=false;keyState={};input.value='';
  Object.keys(keyBtns).forEach(function(k){keyBtns[k].style.background='';keyBtns[k].style.color='';});
  paint();sh.score(0);sh.say('New word — good luck!');}
 enterKey(sh.bag,input,function(){submit(input.value);});
 sh.bag.on(window,'keydown',function(e){
  if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;
  if(/^[a-zA-Z]$/.test(e.key))type(e.key.toLowerCase());
  else if(e.key==='Backspace'){current=current.slice(0,-1);input.value=current;paint();}
  else if(e.key==='Enter'&&!(e.target&&e.target.tagName==='BUTTON'))submit(current);
 });
 paint(); sh.say('Type or tap letters, then Guess.');
 return {destroy:sh.destroy};
};

/* ---------------- 2. Hangman ---------------- */
M['hangman']=function(ctx){
 var sh=shell(ctx,'Hangman','Guess the hidden word letter by letter. Six wrong guesses and the drawing is complete!');
 var catSel=selectOf(Object.keys(HANGMAN).concat(['Two players']),'Category');
 var custom=textInput('Player 1: secret word (hidden)','password');
 var startBtn=bigBtn('▶ Start',function(){start();});
 sh.body.appendChild(LG.row(catSel,startBtn));
 sh.body.appendChild(LG.row(custom));
 var art=LG.h('pre','g-art',''); style(art,{fontSize:'1.1rem',lineHeight:'1.2',textAlign:'center',minHeight:'7em'});
 var wordEl=centre(LG.h('div','g-word','')); style(wordEl,{fontSize:'1.8rem',letterSpacing:'4px',fontWeight:'800',margin:'8px 0'});
 sh.body.appendChild(art); sh.body.appendChild(wordEl);
 var letters=grid(7,6); sh.body.appendChild(letters);
 var word='',guessed=[],wrong=0,done=true;
 var STAGES=['\n\n\n\n\n_____','  ___\n  |\n  |\n  |\n  |\n__|__','  ___\n  | |\n  |\n  |\n  |\n__|__','  ___\n  | |\n  | O\n  |\n  |\n__|__','  ___\n  | |\n  | O\n  |/|\n  |\n__|__','  ___\n  | |\n  | O\n  |/|\\\n  |/\n__|__','  ___\n  | |\n  | O\n  |/|\\\n  |/ \\\n__|__'];
 function start(){
  if(catSel.value==='Two players'){
   word=custom.value.toLowerCase().replace(/[^a-z -]/g,'').trim();
   if(word.replace(/[^a-z]/g,'').length<3){sh.say('Player 1: type a secret word of at least 3 letters, then Start.');return;}
   custom.value=''; sh.say('Pass to Player 2 — guess the word!');
  }else{word=LG.pick(HANGMAN[catSel.value]);sh.say('Category: '+catSel.value);}
  guessed=[];wrong=0;done=false;sh.score(0);buildLetters();paint();
 }
 function buildLetters(){
  letters.textContent='';
  'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function(ch){
   var b=bigBtn(ch.toUpperCase(),function(){guess(ch,b);});
   style(b,{padding:'10px 0'}); b.dataset.letter=ch; letters.appendChild(b);
  });
 }
 function paint(){art.textContent=STAGES[Math.min(wrong,6)];wordEl.textContent=word?maskWord(word,guessed):'Press Start';}
 function guess(ch,btn){
  if(done||guessed.indexOf(ch)>=0)return;
  guessed.push(ch); if(btn)btn.disabled=true;
  if(word.indexOf(ch)>=0){sh.c.sound('good');if(btn)btn.style.background='#2e7d32';if(btn)btn.style.color='#fff';}
  else{wrong++;sh.c.sound('bad');if(btn)btn.style.background='#c62828';if(btn)btn.style.color='#fff';}
  paint();
  var won=word.split('').every(function(c){return c===' '||c==='-'||guessed.indexOf(c)>=0;});
  var score=Math.max(0,100-wrong*15);
  if(won){done=true;sh.score(score);sh.say('🎉 You got it: '+word.toUpperCase());sh.c.sound('win');sh.c.win(score);}
  else if(wrong>=6){done=true;wordEl.textContent=word.toUpperCase();sh.say('💀 Out of guesses — it was '+word.toUpperCase());sh.c.sound('lose');sh.c.gameOver(0);}
  else sh.say(wrong+' wrong of 6.');
 }
 sh.bag.on(window,'keydown',function(e){
  if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||''))return;
  if(/^[a-zA-Z]$/.test(e.key))guess(e.key.toLowerCase(),letters.querySelector('[data-letter="'+e.key.toLowerCase()+'"]'));
 });
 start();
 return {destroy:sh.destroy};
};

/* ---------------- 3. Anagram ---------------- */
M['anagram']=function(ctx){
 var sh=shell(ctx,'Anagram','Unscramble the letters before the timer runs out. Longer words score more.');
 var levelSel=selectOf(['Level 1 · short','Level 2 · medium','Level 3 · long'],'Level');
 var startBtn=bigBtn('▶ Start 60s',function(){start();});
 sh.body.appendChild(LG.row(levelSel,startBtn));
 var big=centre(LG.h('div','g-big','')); style(big,{fontSize:'2.4rem',fontWeight:'800',letterSpacing:'6px',margin:'14px 0',textTransform:'uppercase'});
 var timerEl=centre(LG.h('div','g-timer','')); style(timerEl,{fontSize:'1.3rem',fontWeight:'700'});
 sh.body.appendChild(timerEl); sh.body.appendChild(big);
 var input=textInput('Your word'); var go=bigBtn('Check',function(){check();});
 sh.body.appendChild(LG.row(input,go));
 var hintBtn=bigBtn('💡 Hint (−5)',function(){hint();});
 var skipBtn=bigBtn('⏭ Skip',function(){next();});
 sh.body.appendChild(LG.row(hintBtn,skipBtn));
 var pool=[],current=null,score=0,timeLeft=0,timer=null,hints=0,playing=false;
 function start(){
  var lvl=levelSel.selectedIndex||0;
  pool=ANAGRAMS.filter(function(p){return lvl===0?p[0].length<=5:lvl===1?(p[0].length>=6&&p[0].length<=8):p[0].length>=8;});
  if(!pool.length)pool=ANAGRAMS.slice();
  score=0;hints=0;timeLeft=60;playing=true;sh.score(0);
  if(timer)clearInterval(timer);
  timer=sh.bag.every(1000,function(){
   timeLeft--;timerEl.textContent='⏱ '+LG.fmtTime(timeLeft);
   if(timeLeft<=0){clearInterval(timer);playing=false;big.textContent='⏰';
    sh.say('Time! Final score '+score+'.');sh.c.sound('win');sh.c.win(score);}
  });
  timerEl.textContent='⏱ '+LG.fmtTime(timeLeft); next();
 }
 function next(){
  if(!playing)return;
  current=LG.pick(pool); big.textContent=scramble(current[0]); input.value='';
  sh.say(current[0].length+' letters — unscramble it!'); input.focus&&input.focus();
 }
 function check(){
  if(!playing||!current)return;
  if(norm(input.value)===current[0]){
   var pts=current[0].length*10; score+=pts; sh.score(score);
   sh.say('✅ +'+pts+' — '+current[0].toUpperCase()); sh.c.sound('good'); next();
  }else{sh.say('Not quite — keep trying or take a hint.');sh.c.sound('bad');}
 }
 function hint(){
  if(!playing||!current)return;
  score=Math.max(0,score-5);sh.score(score);hints++;
  sh.say('💡 '+current[1]+' (starts with '+current[0][0].toUpperCase()+')');
 }
 enterKey(sh.bag,input,check);
 sh.say('Choose a level and press Start.');
 return {destroy:sh.destroy};
};

/* ---------------- 4. Typing Racer ---------------- */
M['typing-racer']=function(ctx){
 var sh=shell(ctx,'Typing Racer','Type the sentence exactly as shown. Your speed (WPM) and accuracy are measured live.');
 var target=LG.pick(SENTENCES),startedAt=0,finished=false,timer=null;
 var textEl=LG.h('p','g-sentence',target); style(textEl,{fontSize:'1.25rem',lineHeight:'1.6',padding:'12px',border:'2px solid #888',borderRadius:'10px'});
 var stats=centre(LG.h('div','g-stats','WPM 0 · Accuracy 100%')); style(stats,{fontWeight:'700',fontSize:'1.1rem',margin:'8px 0'});
 var input=textInput('Start typing here…'); input.maxLength=target.length;
 var newBtn=bigBtn('↻ New sentence',function(){reset();});
 sh.body.appendChild(textEl); sh.body.appendChild(stats);
 sh.body.appendChild(LG.row(input)); sh.body.appendChild(LG.row(newBtn));
 function paint(){
  var typed=input.value;
  textEl.textContent='';
  for(var i=0;i<target.length;i++){
   var s=LG.h('span','',target[i]);
   if(i<typed.length)s.style.color=typed[i]===target[i]?'#2e7d32':'#c62828';
   if(i===typed.length)s.style.textDecoration='underline';
   textEl.appendChild(s);
  }
 }
 function update(){
  if(!startedAt||finished)return;
  var secs=(Date.now()-startedAt)/1000,st=typingStats(target,input.value,secs);
  stats.textContent='WPM '+st.wpm+' · Accuracy '+st.accuracy+'% · '+LG.fmtTime(secs);
  sh.score(st.wpm);
 }
 function reset(){
  target=LG.pick(SENTENCES);startedAt=0;finished=false;input.value='';input.disabled=false;input.maxLength=target.length;
  if(timer)clearInterval(timer);
  stats.textContent='WPM 0 · Accuracy 100%';paint();sh.score(0);sh.say('Type the sentence to begin.');
 }
 sh.bag.on(input,'input',function(){
  if(finished)return;
  if(!startedAt&&input.value.length){startedAt=Date.now();timer=sh.bag.every(250,update);}
  paint();update();
  if(input.value===target){
   finished=true;if(timer)clearInterval(timer);
   var secs=(Date.now()-startedAt)/1000,st=typingStats(target,input.value,secs);
   stats.textContent='🏁 WPM '+st.wpm+' · Accuracy '+st.accuracy+'% · '+LG.fmtTime(secs);
   sh.score(st.wpm);sh.say('Finished! '+st.wpm+' words per minute at '+st.accuracy+'% accuracy.');
   sh.c.sound('win');sh.c.win(st.wpm);
  }
 });
 paint(); sh.say('Type the sentence to begin.');
 return {destroy:sh.destroy};
};

/* ---------------- 5. Spelling Bee ---------------- */
M['spelling-bee']=function(ctx){
 var sh=shell(ctx,'Spelling Bee','Make words of 4+ letters using only the ring letters. Every word must include the centre letter. Find the pangram (uses all 7) for a bonus!');
 var puzzle=LG.pick(BEE_PUZZLES),found=[],score=0,current='';
 var ring=LG.h('div','g-ring'); style(ring,{display:'flex',flexWrap:'wrap',gap:'8px',justifyContent:'center',margin:'12px 0'});
 var curEl=centre(LG.h('div','g-current','')); style(curEl,{fontSize:'1.8rem',fontWeight:'800',letterSpacing:'4px',minHeight:'1.4em',textTransform:'uppercase'});
 var rankEl=centre(LG.h('div','g-rank','')); style(rankEl,{fontWeight:'700'});
 var foundEl=LG.h('p','g-found',''); style(foundEl,{lineHeight:'1.6'});
 sh.body.appendChild(ring); sh.body.appendChild(curEl); sh.body.appendChild(rankEl);
 var input=textInput('Type a word');
 var enterBtn=bigBtn('Enter',function(){submit(input.value||current);});
 var delBtn=bigBtn('⌫',function(){current=current.slice(0,-1);input.value=current;paint();});
 var shuffleBtn=bigBtn('🔀 Shuffle',function(){buildRing(true);});
 var newBtn=bigBtn('↻ New puzzle',function(){puzzle=LG.pick(BEE_PUZZLES);found=[];score=0;current='';input.value='';buildRing();paint();sh.score(0);sh.say('New puzzle — centre letter is '+puzzle.centre+'.');});
 sh.body.appendChild(LG.row(input,enterBtn,delBtn));
 sh.body.appendChild(LG.row(shuffleBtn,newBtn));
 sh.body.appendChild(foundEl);
 function buildRing(shuffleOuter){
  ring.textContent='';
  var outer=puzzle.letters.split('').filter(function(c){return c!==puzzle.centre;});
  if(shuffleOuter)outer=LG.shuffle(outer);
  var order=[puzzle.centre].concat(outer);
  order.forEach(function(ch,idx){
   var b=bigBtn(ch,function(){current+=ch.toLowerCase();input.value=current;paint();});
   style(b,{width:'56px',height:'56px',borderRadius:'50%',fontSize:'1.3rem',fontWeight:'800'});
   if(idx===0){b.style.background='#f9a825';b.style.color='#000';b.setAttribute('aria-label','Centre letter '+ch);}
   ring.appendChild(b);
  });
 }
 function paint(){
  curEl.textContent=current||'—';
  var max=beeMax(puzzle);
  rankEl.textContent='Score '+score+' / '+max+' · Rank: '+beeRank(score,max)+' · Found '+found.length+'/'+puzzle.words.length;
  foundEl.textContent=found.length?('Found: '+found.slice().sort().join(', ')):'No words found yet.';
 }
 function submit(raw){
  var w=String(raw||'').toLowerCase().trim();
  var err=beeValidate(w,puzzle,found);
  if(err){sh.say(err);sh.c.sound('bad');return;}
  found.push(w); var pts=beeScore(w,puzzle); score+=pts; sh.score(score);
  var pangram=puzzle.letters.toLowerCase().split('').every(function(c){return w.indexOf(c)>=0;});
  current='';input.value='';paint();
  if(found.length>=puzzle.words.length){sh.say('🏆 You found every word! Final score '+score+'.');sh.c.sound('win');sh.c.win(score);}
  else{sh.say((pangram?'🌟 PANGRAM! ':'✅ ')+w.toUpperCase()+' +'+pts);sh.c.sound(pangram?'win':'good');}
 }
 enterKey(sh.bag,input,function(){submit(input.value||current);});
 sh.bag.on(input,'input',function(){current=input.value.toLowerCase().replace(/[^a-z]/g,'');paint();});
 buildRing(); paint(); sh.say('Centre letter is '+puzzle.centre+' — it must be in every word.');
 return {destroy:sh.destroy};
};

/* ---------------- 6. Chain Word ---------------- */
M['chain-word']=function(ctx){
 var sh=shell(ctx,'Chain Word','Each word must start with the last letter of the previous word. No repeats! Solo: the computer replies from its word list (real words only — honour system). Two players: pass and play.');
 var modeSel=selectOf(['Solo vs computer','Two players'],'Mode');
 var startBtn=bigBtn('▶ Start',function(){start();});
 sh.body.appendChild(LG.row(modeSel,startBtn));
 var chainEl=LG.h('p','g-chain',''); style(chainEl,{fontSize:'1.15rem',lineHeight:'1.7',minHeight:'3em'});
 var turnEl=centre(LG.h('div','g-turn','')); style(turnEl,{fontWeight:'800',fontSize:'1.15rem'});
 sh.body.appendChild(turnEl); sh.body.appendChild(chainEl);
 var input=textInput('Next word');
 var goBtn=bigBtn('Play',function(){play();});
 var hintBtn=bigBtn('💡 Hint',function(){hint();});
 var giveBtn=bigBtn('🏳 Give up',function(){giveUp();});
 sh.body.appendChild(LG.row(input,goBtn));
 sh.body.appendChild(LG.row(hintBtn,giveBtn));
 var used=[],playing=false,turn=1,score=0;
 function lastLetter(){return used.length?used[used.length-1].slice(-1):null;}
 function paint(){
  chainEl.textContent=used.length?used.join(' → '):'Press Start.';
  turnEl.textContent=playing?('Next word starts with “'+lastLetter().toUpperCase()+'”'+(modeSel.value==='Two players'?' · Player '+turn:'')):'';
 }
 function start(){
  used=[LG.pick(CHAIN_WORDS)];playing=true;turn=1;score=0;input.value='';sh.score(0);paint();
  sh.say('Starting word: '+used[0].toUpperCase()+'. Your word must start with '+lastLetter().toUpperCase()+'.');
 }
 function play(){
  if(!playing){sh.say('Press Start first.');return;}
  var w=norm(input.value).replace(/ /g,'');
  if(w.length<3){sh.say('Words need at least 3 letters.');sh.c.sound('bad');return;}
  if(w[0]!==lastLetter()){sh.say('Must start with '+lastLetter().toUpperCase()+'.');sh.c.sound('bad');return;}
  if(used.indexOf(w)>=0){sh.say('Already used — no repeats!');sh.c.sound('bad');return;}
  used.push(w);input.value='';score+=w.length;sh.score(score);sh.c.sound('good');
  if(modeSel.value==='Two players'){
   turn=turn===1?2:1;paint();sh.say('Player '+turn+', your turn — start with '+lastLetter().toUpperCase()+'.');return;
  }
  var reply=chainNext(w,used,CHAIN_WORDS);
  if(!reply){playing=false;paint();sh.say('🏆 The computer has no word starting with '+lastLetter().toUpperCase()+' — you win with '+score+' points!');sh.c.sound('win');sh.c.win(score);return;}
  used.push(reply);paint();
  sh.say('Computer plays '+reply.toUpperCase()+'. Start with '+lastLetter().toUpperCase()+'.');
 }
 function hint(){
  if(!playing)return;
  var h=chainNext(used[used.length-1],used,CHAIN_WORDS);
  sh.say(h?('💡 Try “'+h+'”.'):'No hint available — you may have won!');
 }
 function giveUp(){
  if(!playing)return; playing=false;paint();
  var who=modeSel.value==='Two players'?('Player '+(turn===1?2:1)+' wins!'):'The computer wins this time.';
  sh.say('🏳 '+who+' Chain length: '+used.length+' words.');
  sh.c.sound('lose');sh.c.gameOver(score);
 }
 enterKey(sh.bag,input,play);
 start();
 return {destroy:sh.destroy};
};

/* ---------------- 7. Cipher Decoder ---------------- */
M['cipher-decoder']=function(ctx){
 var sh=shell(ctx,'Cipher Decoder','Each letter has been swapped for another. Type your guess under each cipher letter to decode the quote. Hints cost points.');
 var quote='',map={},reverse={},guesses={},hintsUsed=0,done=false;
 var cipherEl=LG.h('p','g-cipher',''); style(cipherEl,{fontSize:'1.3rem',letterSpacing:'2px',lineHeight:'1.7',fontWeight:'700',textAlign:'center'});
 var plainEl=LG.h('p','g-plain',''); style(plainEl,{fontSize:'1.3rem',letterSpacing:'2px',lineHeight:'1.7',textAlign:'center',minHeight:'2em'});
 sh.body.appendChild(cipherEl); sh.body.appendChild(plainEl);
 var mapGrid=grid(7,6); sh.body.appendChild(mapGrid);
 var hintBtn=bigBtn('💡 Hint (−10)',function(){hint();});
 var checkBtn=bigBtn('✓ Check',function(){check(true);});
 var newBtn=bigBtn('↻ New quote',function(){start();});
 sh.body.appendChild(LG.row(hintBtn,checkBtn,newBtn));
 var inputs={};
 function start(){
  quote=LG.pick(QUOTES).toUpperCase(); map=makeCipherMap(); reverse={}; guesses={}; hintsUsed=0; done=false;
  Object.keys(map).forEach(function(k){reverse[map[k]]=k;});
  cipherEl.textContent=cipherEncode(quote,map);
  buildInputs(); paint(); sh.score(100); sh.say('Decode the quote!');
 }
 function buildInputs(){
  mapGrid.textContent=''; inputs={};
  var present=uniq(cipherEncode(quote,map).replace(/[^A-Z]/g,'').split('')).sort();
  present.forEach(function(cipherLetter){
   var cell=LG.h('div',''); style(cell,{textAlign:'center'});
   var lab=LG.h('div','',cipherLetter+' →'); style(lab,{fontWeight:'800'});
   var inp=textInput(cipherLetter); inp.maxLength=1;
   style(inp,{width:'48px',minWidth:'48px',textAlign:'center',textTransform:'uppercase',fontSize:'18px'});
   inp.dataset.cipher=cipherLetter;
   sh.bag.on(inp,'input',function(){
    var v=inp.value.toUpperCase().replace(/[^A-Z]/g,'').slice(0,1); inp.value=v;
    if(v)guesses[cipherLetter]=v; else delete guesses[cipherLetter];
    paint(); check(false);
   });
   inputs[cipherLetter]=inp; cell.appendChild(lab); cell.appendChild(inp); mapGrid.appendChild(cell);
  });
 }
 function decoded(){
  return cipherEncode(quote,map).split('').map(function(c){
   if(!/[A-Z]/.test(c))return c;
   return guesses[c]||'·';
  }).join('');
 }
 function paint(){plainEl.textContent=decoded();}
 function scoreNow(){return Math.max(10,100-hintsUsed*10);}
 function check(manual){
  if(done)return;
  if(decoded()===quote){
   done=true;sh.score(scoreNow());sh.say('🎉 Decoded! “'+quote.toLowerCase()+'”');sh.c.sound('win');sh.c.win(scoreNow());
  }else if(manual){
   var right=Object.keys(guesses).filter(function(k){return guesses[k]===reverse[k];}).length;
   sh.say(right+' of '+Object.keys(inputs).length+' letters correct so far.');
  }
 }
 function hint(){
  if(done)return;
  var unknown=Object.keys(inputs).filter(function(k){return guesses[k]!==reverse[k];});
  if(!unknown.length)return;
  var k=LG.pick(unknown); guesses[k]=reverse[k]; inputs[k].value=reverse[k]; hintsUsed++;
  sh.score(scoreNow()); paint(); sh.say('💡 '+k+' is really '+reverse[k]+'.'); check(false);
 }
 start();
 return {destroy:sh.destroy};
};

/* ---------------- 8. Trivia Quiz ---------------- */
M['trivia-quiz']=function(ctx){
 var sh=shell(ctx,'Trivia Quiz','Ten offline questions. Build a streak for bonus points!');
 var cats=['All categories'].concat(uniq(TRIVIA.map(function(q){return q[0];})));
 var catSel=selectOf(cats,'Category');
 var startBtn=bigBtn('▶ Start quiz',function(){start();});
 sh.body.appendChild(LG.row(catSel,startBtn));
 var qEl=LG.h('p','g-question',''); style(qEl,{fontSize:'1.25rem',fontWeight:'700',lineHeight:'1.5',minHeight:'3em'});
 var progEl=centre(LG.h('div','g-progress','')); style(progEl,{fontWeight:'700'});
 sh.body.appendChild(progEl); sh.body.appendChild(qEl);
 var optsWrap=LG.h('div',''); sh.body.appendChild(optsWrap);
 var questions=[],idx=0,score=0,streak=0,answered=false;
 function start(){
  var pool=catSel.value==='All categories'?TRIVIA:TRIVIA.filter(function(q){return q[0]===catSel.value;});
  questions=LG.shuffle(pool).slice(0,10); idx=0;score=0;streak=0;sh.score(0);show();
 }
 function show(){
  answered=false; optsWrap.textContent='';
  if(idx>=questions.length){
   qEl.textContent='🏁 Quiz complete!'; progEl.textContent='';
   sh.say('Final score '+score+' out of '+(questions.length*10)+' plus streak bonuses.');
   sh.c.sound('win'); sh.c.win(score); return;
  }
  var q=questions[idx];
  progEl.textContent='Question '+(idx+1)+' of '+questions.length+' · '+q[0]+' · Streak 🔥'+streak;
  qEl.textContent=q[1];
  var g=grid(1,8);
  LG.shuffle([q[2],q[3],q[4],q[5]]).forEach(function(opt){
   var b=bigBtn(opt,function(){pick(opt,b,q);}); style(b,{width:'100%',textAlign:'left'}); g.appendChild(b);
  });
  optsWrap.appendChild(g);
 }
 function pick(opt,btn,q){
  if(answered)return; answered=true;
  var buttons=optsWrap.querySelectorAll('button');
  buttons.forEach(function(b){b.disabled=true;if(b.textContent===q[2]){b.style.background='#2e7d32';b.style.color='#fff';}});
  if(opt===q[2]){
   streak++; var pts=10+(streak>=3?5:0); score+=pts; sh.score(score);
   sh.say('✅ Correct! +'+pts+(streak>=3?' (streak bonus!)':'')); sh.c.sound('good');
  }else{
   streak=0; btn.style.background='#c62828'; btn.style.color='#fff';
   sh.say('❌ It was: '+q[2]); sh.c.sound('bad');
  }
  sh.bag.after(1400,function(){idx++;show();});
 }
 sh.say('Pick a category and press Start.');
 return {destroy:sh.destroy};
};

/* ---------------- 9. True or False ---------------- */
M['true-false']=function(ctx){
 var sh=shell(ctx,'True or False','Rapid-fire statements — you have 60 seconds. Streaks earn bonus points. Keys: T and F, or ← →.');
 var startBtn=bigBtn('▶ Start 60s',function(){start();});
 sh.body.appendChild(LG.row(startBtn));
 var timerEl=centre(LG.h('div','g-timer','')); style(timerEl,{fontSize:'1.3rem',fontWeight:'700'});
 var stmtEl=LG.h('p','g-statement','Press Start!'); style(stmtEl,{fontSize:'1.35rem',fontWeight:'700',lineHeight:'1.5',minHeight:'3.5em',textAlign:'center'});
 sh.body.appendChild(timerEl); sh.body.appendChild(stmtEl);
 var trueBtn=bigBtn('✔ TRUE',function(){answer(true);});
 var falseBtn=bigBtn('✘ FALSE',function(){answer(false);});
 style(trueBtn,{flex:'1',background:'#2e7d32',color:'#fff',fontSize:'1.2rem'});
 style(falseBtn,{flex:'1',background:'#c62828',color:'#fff',fontSize:'1.2rem'});
 var row=LG.h('div',''); style(row,{display:'flex',gap:'10px'}); row.appendChild(trueBtn); row.appendChild(falseBtn);
 sh.body.appendChild(row);
 var deck=[],current=null,score=0,streak=0,timeLeft=0,timer=null,playing=false,correctCount=0,total=0;
 function start(){
  deck=LG.shuffle(TRUEFALSE);score=0;streak=0;correctCount=0;total=0;timeLeft=60;playing=true;sh.score(0);
  if(timer)clearInterval(timer);
  timer=sh.bag.every(1000,function(){
   timeLeft--;timerEl.textContent='⏱ '+LG.fmtTime(timeLeft);
   if(timeLeft<=0)finish();
  });
  timerEl.textContent='⏱ '+LG.fmtTime(timeLeft); next();
 }
 function next(){
  if(!deck.length)deck=LG.shuffle(TRUEFALSE);
  current=deck.pop(); stmtEl.textContent=current[0];
 }
 function answer(val){
  if(!playing||!current)return;
  total++;
  if(val===current[1]){
   correctCount++;streak++;var pts=10+(streak>=3?5:0);score+=pts;sh.score(score);
   sh.say('✅ Correct! '+current[2]);sh.c.sound('good');
  }else{
   streak=0;sh.say('❌ '+(current[1]?'That was TRUE. ':'That was FALSE. ')+current[2]);sh.c.sound('bad');
  }
  next();
 }
 function finish(){
  playing=false;if(timer)clearInterval(timer);
  stmtEl.textContent='⏰ Time up!';
  sh.say('You scored '+score+' — '+correctCount+' of '+total+' correct.');
  sh.c.sound('win');sh.c.win(score);
 }
 sh.bag.on(window,'keydown',function(e){
  var k=(e.key||'').toLowerCase();
  if(k==='t'||e.key==='ArrowLeft')answer(true);
  else if(k==='f'||e.key==='ArrowRight')answer(false);
 });
 return {destroy:sh.destroy};
};

/* ---------------- 10. Emoji Rebus ---------------- */
M['emoji-rebus']=function(ctx){
 var sh=shell(ctx,'Emoji Rebus','What phrase or thing do the emojis show? Type your guess or tap an option. Ten rounds.');
 var startBtn=bigBtn('▶ Start',function(){start();});
 sh.body.appendChild(LG.row(startBtn));
 var emojiEl=centre(LG.h('div','g-emoji','')); style(emojiEl,{fontSize:'3.2rem',margin:'14px 0',minHeight:'1.3em'});
 var progEl=centre(LG.h('div','g-progress','')); style(progEl,{fontWeight:'700'});
 sh.body.appendChild(progEl); sh.body.appendChild(emojiEl);
 var input=textInput('Type your guess');
 var goBtn=bigBtn('Guess',function(){guess(input.value);});
 var hintBtn=bigBtn('💡 Hint (−5)',function(){if(current) {score=Math.max(0,score-5);sh.score(score);sh.say('💡 '+current[2]);}});
 sh.body.appendChild(LG.row(input,goBtn,hintBtn));
 var optsWrap=LG.h('div',''); style(optsWrap,{marginTop:'10px'}); sh.body.appendChild(optsWrap);
 var deck=[],current=null,round=0,score=0,answered=false;
 function start(){deck=LG.shuffle(REBUS).slice(0,10);round=0;score=0;sh.score(0);next();}
 function next(){
  answered=false;optsWrap.textContent='';input.value='';
  if(round>=deck.length){
   emojiEl.textContent='🏁';progEl.textContent='';
   sh.say('Finished! Final score '+score+'.');sh.c.sound('win');sh.c.win(score);return;
  }
  current=deck[round];
  progEl.textContent='Round '+(round+1)+' of '+deck.length;
  emojiEl.textContent=current[0];
  var wrong=LG.shuffle(REBUS.filter(function(r){return r[1]!==current[1];})).slice(0,3).map(function(r){return r[1];});
  var g=grid(2,8);
  LG.shuffle(wrong.concat([current[1]])).forEach(function(opt){
   var b=bigBtn(opt,function(){guess(opt);}); style(b,{width:'100%'}); g.appendChild(b);
  });
  optsWrap.appendChild(g);
  sh.say('What does this show?');
 }
 function guess(raw){
  if(answered||!current)return;
  if(norm(raw)===norm(current[1])){
   answered=true;score+=10;sh.score(score);
   sh.say('✅ Yes — '+current[1]+'!');sh.c.sound('good');
   sh.bag.after(1100,function(){round++;next();});
  }else{sh.say('Not that — try again or take a hint.');sh.c.sound('bad');}
 }
 enterKey(sh.bag,input,function(){guess(input.value);});
 sh.say('Press Start.');
 return {destroy:sh.destroy};
};

/* ---------------- 11. Odd One Out ---------------- */
M['odd-one-out']=function(ctx){
 var sh=shell(ctx,'Odd One Out','Find the one symbol that is different. Grids grow and the clock ticks — ten rounds.');
 var startBtn=bigBtn('▶ Start',function(){start();});
 sh.body.appendChild(LG.row(startBtn));
 var timerEl=centre(LG.h('div','g-timer','')); style(timerEl,{fontSize:'1.2rem',fontWeight:'700'});
 sh.body.appendChild(timerEl);
 var boardWrap=LG.h('div',''); sh.body.appendChild(boardWrap);
 var round=0,score=0,current=null,startedAt=0,timer=null,playing=false;
 function start(){
  round=0;score=0;playing=true;sh.score(0);startedAt=Date.now();
  if(timer)clearInterval(timer);
  timer=sh.bag.every(250,function(){
   timerEl.textContent='⏱ '+LG.fmtTime((Date.now()-startedAt)/1000)+' · Round '+(round+1)+' of 10';
  });
  next();
 }
 function next(){
  boardWrap.textContent='';
  if(round>=10){
   playing=false;if(timer)clearInterval(timer);
   var secs=Math.round((Date.now()-startedAt)/1000);
   timerEl.textContent='🏁 Finished in '+LG.fmtTime(secs);
   sh.say('Final score '+score+' in '+secs+' seconds.');sh.c.sound('win');sh.c.win(score);return;
  }
  current=oddRound(1+Math.floor(round/3));
  var g=grid(current.size,4); style(g,{maxWidth:'420px',margin:'10px auto'});
  current.cells.forEach(function(sym,idx){
   var b=bigBtn(sym,function(){pick(idx,b);});
   style(b,{fontSize:'1.5rem',padding:'8px 0',minWidth:'36px'});
   b.setAttribute('aria-label','Cell '+(idx+1));
   g.appendChild(b);
  });
  boardWrap.appendChild(g);
  sh.say('Tap the different one!');
 }
 function pick(idx,btn){
  if(!playing||!current)return;
  if(idx===current.odd){
   score+=10+round*2;sh.score(score);btn.style.background='#2e7d32';btn.style.color='#fff';
   sh.say('✅ Found it!');sh.c.sound('good');
   round++; sh.bag.after(450,next);
  }else{
   score=Math.max(0,score-3);sh.score(score);btn.style.background='#c62828';btn.style.color='#fff';
   sh.say('That one matches the rest — keep looking. (−3)');sh.c.sound('bad');
  }
 }
 sh.say('Press Start.');
 return {destroy:sh.destroy};
};

/* ---------------- 12. Stroop Test ---------------- */
M['stroop']=function(ctx){
 var sh=shell(ctx,'Stroop Test','Tap the COLOUR of the ink, not the word it spells! You have 45 seconds.');
 var startBtn=bigBtn('▶ Start 45s',function(){start();});
 sh.body.appendChild(LG.row(startBtn));
 var timerEl=centre(LG.h('div','g-timer','')); style(timerEl,{fontSize:'1.2rem',fontWeight:'700'});
 var wordEl=centre(LG.h('div','g-stroop','')); style(wordEl,{fontSize:'3rem',fontWeight:'900',margin:'16px 0',minHeight:'1.3em',textTransform:'uppercase'});
 sh.body.appendChild(timerEl); sh.body.appendChild(wordEl);
 var btnGrid=grid(4,8); sh.body.appendChild(btnGrid);
 COLOURS.forEach(function(pair,idx){
  var b=bigBtn(pair[0],function(){pick(pair[0]);});
  style(b,{width:'100%'}); b.dataset.colour=pair[0];
  btnGrid.appendChild(b);
 });
 sh.body.appendChild(LG.note('Keyboard: press 1–8 for the colour buttons in order.'));
 var current=null,score=0,streak=0,timeLeft=0,timer=null,playing=false,correct=0,total=0;
 function start(){
  score=0;streak=0;correct=0;total=0;timeLeft=45;playing=true;sh.score(0);
  if(timer)clearInterval(timer);
  timer=sh.bag.every(1000,function(){
   timeLeft--;timerEl.textContent='⏱ '+LG.fmtTime(timeLeft);
   if(timeLeft<=0)finish();
  });
  timerEl.textContent='⏱ '+LG.fmtTime(timeLeft); next();
 }
 function next(){
  current=stroopRound();
  wordEl.textContent=current.word; wordEl.style.color=current.hex;
 }
 function pick(name){
  if(!playing||!current)return;
  total++;
  if(name===current.ink){
   correct++;streak++;var pts=10+(streak>=5?5:0);score+=pts;sh.score(score);
   sh.say('✅ +'+pts+' · Streak 🔥'+streak);sh.c.sound('good');
  }else{
   streak=0;score=Math.max(0,score-5);sh.score(score);
   sh.say('❌ The ink was '+current.ink+'. (−5)');sh.c.sound('bad');
  }
  next();
 }
 function finish(){
  playing=false;if(timer)clearInterval(timer);wordEl.textContent='⏰';wordEl.style.color='';
  sh.say('Time! Score '+score+' — '+correct+' of '+total+' correct.');
  sh.c.sound('win');sh.c.win(score);
 }
 sh.bag.on(window,'keydown',function(e){
  var n=parseInt(e.key,10);
  if(n>=1&&n<=COLOURS.length)pick(COLOURS[n-1][0]);
 });
 sh.say('Press Start, then tap the ink colour.');
 return {destroy:sh.destroy};
};

/* ---------------- 13. Math Sprint ---------------- */
M['math-sprint']=function(ctx){
 var sh=shell(ctx,'Math Sprint','Answer as many sums as you can in 60 seconds. Higher levels, bigger numbers!');
 var levelSel=selectOf(['Level 1 · + −','Level 2 · + − ×','Level 3 · + − × ÷'],'Level');
 var startBtn=bigBtn('▶ Start 60s',function(){start();});
 sh.body.appendChild(LG.row(levelSel,startBtn));
 var timerEl=centre(LG.h('div','g-timer','')); style(timerEl,{fontSize:'1.2rem',fontWeight:'700'});
 var qEl=centre(LG.h('div','g-sum','')); style(qEl,{fontSize:'2.6rem',fontWeight:'900',margin:'14px 0',minHeight:'1.3em'});
 sh.body.appendChild(timerEl); sh.body.appendChild(qEl);
 var input=textInput('Answer'); input.type='number'; input.setAttribute('inputmode','numeric');
 var goBtn=bigBtn('Check',function(){check();});
 sh.body.appendChild(LG.row(input,goBtn));
 var pad=grid(3,6); style(pad,{maxWidth:'280px',margin:'10px auto'});
 ['1','2','3','4','5','6','7','8','9','⌫','0','⏎'].forEach(function(k){
  var b=bigBtn(k,function(){
   if(k==='⌫')input.value=input.value.slice(0,-1);
   else if(k==='⏎')check();
   else input.value+=k;
  });
  style(b,{fontSize:'1.3rem'}); pad.appendChild(b);
 });
 sh.body.appendChild(pad);
 var current=null,score=0,streak=0,timeLeft=0,timer=null,playing=false,correct=0,total=0;
 function start(){
  score=0;streak=0;correct=0;total=0;timeLeft=60;playing=true;sh.score(0);input.value='';
  if(timer)clearInterval(timer);
  timer=sh.bag.every(1000,function(){
   timeLeft--;timerEl.textContent='⏱ '+LG.fmtTime(timeLeft);
   if(timeLeft<=0)finish();
  });
  timerEl.textContent='⏱ '+LG.fmtTime(timeLeft); next();
 }
 function next(){
  current=mathQuestion((levelSel.selectedIndex||0)+1);
  qEl.textContent=current.text; input.value=''; input.focus&&input.focus();
 }
 function check(){
  if(!playing||!current||input.value==='')return;
  total++;
  if(parseInt(input.value,10)===current.answer){
   correct++;streak++;var pts=10+(streak>=5?5:0);score+=pts;sh.score(score);
   sh.say('✅ +'+pts+' · Streak 🔥'+streak);sh.c.sound('good');next();
  }else{
   streak=0;sh.say('❌ Not quite — try again.');sh.c.sound('bad');input.value='';
  }
 }
 function finish(){
  playing=false;if(timer)clearInterval(timer);qEl.textContent='⏰';
  sh.say('Time! Score '+score+' — '+correct+' correct answers.');
  sh.c.sound('win');sh.c.win(score);
 }
 enterKey(sh.bag,input,check);
 sh.say('Choose a level and press Start.');
 return {destroy:sh.destroy};
};

/* ---------------- 14. Flag Quiz ---------------- */
M['flag-quiz']=function(ctx){
 var sh=shell(ctx,'Flag Quiz','Which country does this flag belong to? Ten rounds — filter by region if you like.');
 var regions=['All regions'].concat(uniq(FLAGS.map(function(f){return f[2];})));
 var regionSel=selectOf(regions,'Region');
 var startBtn=bigBtn('▶ Start',function(){start();});
 sh.body.appendChild(LG.row(regionSel,startBtn));
 var progEl=centre(LG.h('div','g-progress','')); style(progEl,{fontWeight:'700'});
 var flagEl=centre(LG.h('div','g-flag','')); style(flagEl,{fontSize:'5rem',margin:'10px 0',minHeight:'1.3em'});
 sh.body.appendChild(progEl); sh.body.appendChild(flagEl);
 var optsWrap=LG.h('div',''); sh.body.appendChild(optsWrap);
 var deck=[],current=null,round=0,score=0,streak=0,answered=false;
 function start(){
  var pool=regionSel.value==='All regions'?FLAGS:FLAGS.filter(function(f){return f[2]===regionSel.value;});
  deck=LG.shuffle(pool).slice(0,10);round=0;score=0;streak=0;sh.score(0);next();
 }
 function next(){
  answered=false;optsWrap.textContent='';
  if(round>=deck.length){
   flagEl.textContent='🏁';progEl.textContent='';
   sh.say('Finished! Final score '+score+'.');sh.c.sound('win');sh.c.win(score);return;
  }
  current=deck[round];
  progEl.textContent='Flag '+(round+1)+' of '+deck.length+' · '+current[2]+' · Streak 🔥'+streak;
  flagEl.textContent=current[0];
  var wrong=LG.shuffle(FLAGS.filter(function(f){return f[1]!==current[1];})).slice(0,3).map(function(f){return f[1];});
  var g=grid(2,8);
  LG.shuffle(wrong.concat([current[1]])).forEach(function(opt){
   var b=bigBtn(opt,function(){pick(opt,b);}); style(b,{width:'100%'}); g.appendChild(b);
  });
  optsWrap.appendChild(g);
  sh.say('Which country is this?');
 }
 function pick(opt,btn){
  if(answered||!current)return; answered=true;
  optsWrap.querySelectorAll('button').forEach(function(b){
   b.disabled=true;
   if(b.textContent===current[1]){b.style.background='#2e7d32';b.style.color='#fff';}
  });
  if(opt===current[1]){
   streak++;var pts=10+(streak>=3?5:0);score+=pts;sh.score(score);
   sh.say('✅ '+current[1]+'! +'+pts);sh.c.sound('good');
  }else{
   streak=0;btn.style.background='#c62828';btn.style.color='#fff';
   sh.say('❌ That was '+current[1]+'.');sh.c.sound('bad');
  }
  sh.bag.after(1300,function(){round++;next();});
 }
 sh.say('Press Start.');
 return {destroy:sh.destroy};
};

/* ---------------- 15. Riddle Flipper ---------------- */
M['riddle-flipper']=function(ctx){
 var sh=shell(ctx,'Riddle Flipper','Read the riddle, make a guess, then flip the card to reveal the answer and mark yourself honestly.');
 var startBtn=bigBtn('▶ Start',function(){start();});
 sh.body.appendChild(LG.row(startBtn));
 var progEl=centre(LG.h('div','g-progress','')); style(progEl,{fontWeight:'700'});
 var card=LG.h('div','g-card'); style(card,{border:'3px solid #888',borderRadius:'16px',padding:'24px',margin:'12px auto',maxWidth:'480px',minHeight:'140px',display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center',cursor:'pointer',transition:'transform .3s'});
 var cardText=LG.h('p','g-card-text','Press Start'); style(cardText,{fontSize:'1.3rem',lineHeight:'1.6',margin:'0'});
 card.appendChild(cardText);
 sh.body.appendChild(progEl); sh.body.appendChild(card);
 var input=textInput('Your guess (optional)');
 var checkBtn=bigBtn('Check guess',function(){checkGuess();});
 var hintBtn=bigBtn('💡 Hint',function(){if(current)sh.say('💡 '+current[2]);});
 sh.body.appendChild(LG.row(input,checkBtn,hintBtn));
 var flipBtn=bigBtn('🔄 Flip / reveal',function(){flip();});
 var gotBtn=bigBtn('✅ I got it',function(){mark(true);});
 var missedBtn=bigBtn('❌ I missed it',function(){mark(false);});
 style(gotBtn,{background:'#2e7d32',color:'#fff'}); style(missedBtn,{background:'#c62828',color:'#fff'});
 sh.body.appendChild(LG.row(flipBtn,gotBtn,missedBtn));
 var deck=[],current=null,round=0,score=0,streak=0,revealed=false,marked=false;
 function start(){deck=LG.shuffle(RIDDLES).slice(0,10);round=0;score=0;streak=0;sh.score(0);next();}
 function next(){
  revealed=false;marked=false;input.value='';
  if(round>=deck.length){
   cardText.textContent='🏁 All riddles done!';progEl.textContent='';
   sh.say('Final score '+score+'.');sh.c.sound('win');sh.c.win(score);return;
  }
  current=deck[round];
  progEl.textContent='Riddle '+(round+1)+' of '+deck.length+' · Streak 🔥'+streak;
  cardText.textContent='🤔 '+current[0];
  card.style.transform='rotateY(0deg)';
  sh.say('Guess, then flip the card.');
 }
 function flip(){
  if(!current||revealed)return;
  revealed=true;
  card.style.transform='rotateY(360deg)';
  cardText.textContent='💡 Answer: '+current[1];
  sh.c.sound('click');
  sh.say('Did you get it? Mark yourself below.');
 }
 function checkGuess(){
  if(!current||revealed)return;
  var g=norm(input.value),a=norm(current[1]);
  if(g&& (g===a||a.indexOf(g)>=0||g.indexOf(a)>=0)){
   sh.say('🎉 That’s it! Flip the card and mark yourself.');sh.c.sound('good');
  }else{sh.say('Not quite — try a hint, or flip to reveal.');sh.c.sound('bad');}
 }
 function mark(got){
  if(!current||marked)return;
  if(!revealed){sh.say('Flip the card first!');return;}
  marked=true;
  if(got){streak++;var pts=10+(streak>=3?5:0);score+=pts;sh.score(score);sh.say('✅ +'+pts);sh.c.sound('good');}
  else{streak=0;sh.say('❌ No points — next riddle!');sh.c.sound('bad');}
  sh.bag.after(900,function(){round++;next();});
 }
 sh.bag.on(card,'click',flip);
 enterKey(sh.bag,input,checkGuess);
 sh.say('Press Start.');
 return {destroy:sh.destroy};
};

/* ---------------- Exports for tests ---------------- */
window.LazerGamesB5={
 ids:['word-guess','hangman','anagram','typing-racer','spelling-bee','chain-word','cipher-decoder','trivia-quiz','true-false','emoji-rebus','odd-one-out','stroop','math-sprint','flag-quiz','riddle-flipper'],
 data:{answers:ANSWERS,words5:WORDS5,hangman:HANGMAN,anagrams:ANAGRAMS,sentences:SENTENCES,
  beePuzzles:BEE_PUZZLES,chainWords:CHAIN_WORDS,quotes:QUOTES,trivia:TRIVIA,trueFalse:TRUEFALSE,
  rebus:REBUS,flags:FLAGS,riddles:RIDDLES,colours:COLOURS},
 logic:{norm:norm,wordFeedback:wordFeedback,scramble:scramble,typingStats:typingStats,
  beeScore:beeScore,beeMax:beeMax,beeRank:beeRank,beeValidate:beeValidate,
  chainNext:chainNext,makeCipherMap:makeCipherMap,cipherEncode:cipherEncode,
  mathQuestion:mathQuestion,stroopRound:stroopRound,oddRound:oddRound,maskWord:maskWord}
};
})();
