import type { Element } from './elements';

export interface Question {
  ask: string;
  answer: string;
}

// symbol | question | answer, in order of atomic number.
const RAW = `
H|How much of you is hydrogen?|About 6 of every 10 atoms. By weight it is only 10%, because hydrogen is so light.
He|Where does the helium in a balloon come from?|Deep underground. Uranium and thorium make it as they slowly fall apart.
Li|Which soft drink used to have lithium in it?|7UP. Until about 1950 it came with a lithium salt, which doctors also use to steady people’s mood.
Be|What does beryllium taste like?|Sweet, so chemists first called it glucinium. Don’t check: it is very toxic.
B|What colour does boron turn a fire?|Bright green. Chemists use that to check whether boron is there.
C|What happens if you set fire to a diamond?|It burns. At about 850 °C it turns into carbon dioxide and leaves nothing behind.
N|How cold is liquid nitrogen?|196 degrees below zero. A cup of it on your desk would boil without any heating.
O|What colour is liquid oxygen?|Pale blue. And it sticks to a strong magnet.
F|Why did it take so long to get pure fluorine?|It attacked everything, the chemists included. Some of them died before Henri Moissan managed it in 1886.
Ne|Are all neon signs full of neon?|No, only the orange-red ones. Many other colours come from argon with a little mercury.
Na|Why were street lamps orange for so long?|They were full of sodium vapour, which gives off almost nothing but yellow-orange light.
Mg|Why can’t water put out burning magnesium?|The metal tears the oxygen out of the water and burns even harder.
Al|What did Napoleon III serve his best guests on?|Aluminium plates, the story goes. Everybody else had to make do with gold.
Si|How much of the ground under you is silicon?|About 28% of the Earth’s crust, by weight. Only oxygen has a bigger share.
P|What was the man who found phosphorus looking for?|Gold, in buckets of old urine. In 1669 he got something that glowed in the dark instead.
S|What colour is burning sulfur?|Blue. On the Ijen volcano in Indonesia it runs downhill at night like blue lava.
Cl|A pool smells strongly of chlorine. Is it clean?|Not really. The smell comes from chlorine that has already met sweat and urine.
Ar|What does the name argon mean?|Lazy, in Greek. It makes up almost 1% of the air and does practically nothing.
K|Are bananas radioactive?|A little, thanks to potassium. So are you: about 4,000 potassium atoms fall apart in your body every second.
Ca|How much calcium are you carrying around?|About a kilo. 99% of it is in your bones and teeth.
Sc|Who described scandium before anybody had found it?|Mendeleev. He left a gap for it in his table in 1871, and it turned up eight years later.
Ti|Why do surgeons like titanium?|Bone grows right onto it, so a new hip or tooth becomes a part of you.
V|Which animals fill their blood with vanadium?|Sea squirts. They collect it from sea water, and nobody is quite sure why.
Cr|What do rubies and emeralds have in common?|A trace of chromium. It makes one of them red and the other one green.
Mn|What are the black lumps on the Pacific sea floor?|Rocks full of manganese. They grow a few millimetres in a million years.
Fe|Where did the iron in Tutankhamun’s dagger come from?|Space. It was made from a meteorite, at a time when iron was worth more than gold.
Co|Why is cobalt named after a goblin?|German miners blamed the kobolds when an ore gave them poison gas instead of silver.
Ni|How much nickel is in an American nickel?|Only a quarter. The rest of the coin is copper.
Cu|Who has blue blood because of copper?|Octopuses, crabs and many spiders. Their blood carries oxygen with copper instead of iron.
Zn|What happens the moment a human egg is fertilised?|It throws out billions of zinc atoms. With the right dye, they look like sparks under a microscope.
Ga|Why must gallium stay away from aeroplanes?|It creeps into aluminium and makes it crumble like a biscuit.
Ge|What was the first transistor made of?|Germanium, in 1947. Silicon only took over later.
As|Why was green wallpaper dangerous in the 1800s?|The colour was often made with arsenic. In damp rooms it could make people ill.
Se|What is selenium named after?|The Moon, selene in Greek. Its neighbour tellurium had already taken the Earth.
Br|What can only bromine and mercury do at 20 °C?|Be liquid. Every other element we can test is a solid or a gas.
Kr|What did people measure one metre with in 1960?|The orange light of krypton. Until 1983, one metre was exactly 1,650,763.73 of its waves.
Rb|What happened when rubidium got colder than space?|About 2,000 atoms began to move as one. That was in 1995, and it won a Nobel Prize.
Sr|Which village gave strontium its name?|Strontian, in Scotland. It is the only element named after a place in Britain.
Y|Which village has four elements named after it?|Ytterby, near Stockholm: yttrium, ytterbium, terbium and erbium.
Zr|Why does nuclear fuel sit in tubes of zirconium?|Neutrons fly straight through it, so the reaction can keep going.
Nb|What did Americans call niobium for about 150 years?|Columbium. Chemists only agreed on one name around 1950.
Mo|What did people mistake molybdenum for?|Lead. Its name still comes from the Greek word for it.
Tc|Why did nobody find technetium until 1937?|It falls apart too fast, so there is almost none left on Earth. It was the first element that people made.
Ru|Which lands gave ruthenium its name?|Ruthenia, an old Latin name for the lands of Ukraine, Belarus and western Russia.
Rh|How expensive did rhodium get in 2021?|Over 900 dollars a gram, more than 15 times the price of gold.
Pd|How much hydrogen fits into a piece of palladium?|900 times its own volume. It soaks up the gas like a sponge.
Ag|Why do silver spoons turn black?|Sulfur, from the air and from food. So don’t eat a boiled egg with the good silver.
Cd|What stopped the first nuclear reactor, in 1942?|Rods covered in cadmium. It swallows neutrons, and without them the reaction dies.
In|How soft is indium?|You can dent it with a fingernail. And it sticks to glass.
Sn|What does a bar of tin do when you bend it?|It screams. You hear the crystals inside snap into a new position.
Sb|What was the everlasting pill?|A ball of antimony against constipation. It came out again, got washed and was passed on.
Te|Why do people who work with tellurium smell?|Even a tiny amount gives you garlic breath, and it can last for weeks.
I|Why is there iodine in your salt?|Your thyroid needs it. Without it, a lump can grow on your neck.
Xe|What kind of spacecraft flies on xenon?|A patient one. NASA’s Dawn visited two worlds between Mars and Jupiter on about 400 kilos of it.
Cs|What would happen if you picked up some caesium?|It would melt in your hand, then catch fire from the sweat on it.
Ba|How did a shoemaker from Bologna amaze Europe around 1603?|He baked a stone, and then it glowed in the dark. It was barium ore.
La|What does the name lanthanum mean?|Hidden, from Greek. It sat unnoticed inside cerium for 36 years.
Ce|How rare is the rare earth cerium?|Not rare at all. The ground holds about as much of it as copper.
Pr|What does the name praseodymium mean?|Green twin. Neodymium is the new twin. Until 1885, chemists thought they were one element.
Nd|How much can a neodymium magnet lift?|More than a thousand times its own weight. Mind your fingers.
Pm|How much promethium is there in the Earth’s crust?|About half a kilo, in all of it. It falls apart as fast as it forms.
Sm|Who is samarium named after?|Vasili Samarsky, a Russian mining officer. He was the first person to get an element.
Eu|Why did colour TV get so much better in the 1960s?|Europium. It gave screens a strong red for the first time.
Gd|When does gadolinium stop being a magnet metal?|At about 20 °C. It sticks to a magnet on a cold day and falls off on a warm one.
Tb|How do you turn a window into a loudspeaker?|With a terbium alloy. A magnetic field makes it stretch and shrink, and that shakes the glass.
Dy|What does the name dysprosium mean?|Hard to get, in Greek. The man who found it needed more than 30 tries.
Ho|What is holmium better at than any other element?|Magnetism. No other natural atom is a stronger magnet.
Er|What is in rose-coloured glasses?|Often erbium. A little of it turns glass a soft pink.
Tm|How do you get pure thulium?|With patience. For his 1911 sample, the chemist Charles James repeated the same step 15,000 times.
Yb|How precise is an ytterbium clock?|If one had started at the Big Bang, it would be less than a second off by now.
Lu|Which capital is hidden in lutetium?|Paris. The Romans called it Lutetia.
Hf|How did hafnium help people come back from the Moon?|It was in the nozzle of the engine that brought the Apollo crews home.
Ta|Why is tantalum named after a man who was always thirsty?|Tantalus stood in water but could not drink. The metal lies in acid and does not take in any.
W|How hot must tungsten get before it melts?|3,422 °C, hotter than any other metal. That is more than half as hot as the surface of the Sun.
Re|What was special about finding rhenium in 1925?|It was the last one that lasts. Every element found after it is radioactive.
Os|How heavy is a one-litre carton of osmium?|22.6 kilos. No other natural element packs so much into so little space.
Ir|Why is a grey metal named after the rainbow?|Iridium salts come in many colours, so it got its name from Iris, the rainbow goddess.
Pt|What weighed exactly one kilogram until 2019?|A cylinder of platinum and iridium in a vault near Paris. Now a kilo is a number in physics.
Au|How much gold have people dug up so far?|About 220,000 tonnes. All of it would fit in a cube 23 metres wide.
Hg|Can a cannonball float?|On mercury it can. The liquid is 1.7 times as heavy as iron.
Tl|How did an Agatha Christie novel save a child in 1977?|A nurse was reading it and recognised the signs of thallium poisoning.
Pb|What do plumbers have to do with lead?|The Romans made water pipes from it and called it plumbum. In Romanian it is still plumb.
Bi|Is bismuth radioactive?|Yes, but half of it needs a billion times the age of the universe to fall apart.
Po|What does half a gram of polonium do all by itself?|It heats itself to 500 °C. Soviet Moon rovers used it to keep warm at night.
At|What does a piece of astatine look like?|Nobody knows. It would boil away from its own heat before you could look.
Rn|How did a man set off a nuclear plant’s alarm on his way in?|In 1984, Stanley Watras brought the radiation from home. His basement was full of radon.
Fr|Who found francium?|Marguerite Perey, in 1939. She had started out as Marie Curie’s lab assistant.
Ra|Why are Marie Curie’s notebooks kept in lead boxes?|They are full of radium and will stay radioactive for more than a thousand years.
Ac|What does actinium do in the dark?|It glows pale blue, because its radiation lights up the air around it.
Th|What was special about Doramad toothpaste?|It had radioactive thorium in it. In Germany in the 1930s, that was a selling point.
Pa|How do you get 127 grams of protactinium?|From 60 tonnes of nuclear waste. A British lab did it in 1961, and the whole world used it for years.
U|What did people make from uranium before reactors?|Green glass for the dinner table. It still glows under UV light.
Np|Why do uranium, neptunium and plutonium come in that order?|They follow the planets: Uranus, Neptune, Pluto. Pluto lost its job. Plutonium did not.
Pu|Why is plutonium’s symbol Pu and not Pl?|It was a joke. Americans say “pee-yoo” when something stinks.
Am|Where did the world first hear about americium?|On a children’s radio quiz in 1945. A boy asked about new elements, and the scientist gave it away.
Cm|What is curium doing on Mars?|It helps rovers to look into rocks. Its radiation shows what they are made of.
Bk|How much berkelium have people made so far?|Not much more than a gram, in over 50 years.
Cf|How much does a gram of californium cost?|About 27 million dollars. It starts up reactors and helps to find oil.
Es|Where was einsteinium found?|In the dust of the first hydrogen bomb, in 1952. It stayed secret for three years.
Fm|Why is fermium, number 100, a border?|It is the heaviest one a reactor can make. After it, you have to shoot atoms at each other.
Md|How many atoms did it take to discover mendelevium?|Seventeen. In 1955 they were made about one at a time.
No|How long did people argue about who found nobelium?|More than 30 years. Teams in Sweden, the USA and the Soviet Union all claimed it.
Lr|What do chemists still argue about with lawrencium?|Where it belongs. Some put it under yttrium, others give that place to actinium.
Rf|What did the Soviet Union call rutherfordium?|Kurchatovium, after the father of its atomic bomb. The world only settled on one name in 1997.
Db|How long does an atom of dubnium last?|Usually less than a day. For an element this heavy, that is a long life.
Sg|How could you write to Glenn Seaborg using only elements?|Seaborgium, lawrencium, berkelium, californium, americium: his name, lab, town, state and country.
Bh|Why is it bohrium and not nielsbohrium?|That was the plan. But no other element uses a first name, so Niels had to go.
Hs|What can you learn from a handful of hassium atoms?|That they react with oxygen, just like osmium. Chemists tested it in 2001.
Mt|How often was Lise Meitner nominated for a Nobel Prize?|At least 48 times, and she never got one. She got an element instead.
Ds|How long did the first atom of darmstadtium last?|Less than a thousandth of a second. That was enough to prove it was there.
Rg|It sits below gold. Is roentgenium golden too?|Probably not. Calculations say silvery, but nobody has seen more than a few atoms.
Cn|Would copernicium be a solid metal?|Probably not. Calculations say it is a liquid that a cup of hot tea could boil.
Nh|How long did it take to make three atoms of nihonium?|Nine years. The Japanese team kept shooting zinc at bismuth until 2012.
Fl|What do you get if you shoot calcium at plutonium?|Flerovium, if you are patient. In 1998 it took 40 days to get one atom.
Mc|Which element is said to power UFOs?|Number 115, according to a man from Las Vegas in 1989. The real one is gone in less than a second.
Lv|What was wrong with the first livermorium, in 1999?|It did not exist. The data had been made up. The real one was made in 2000.
Ts|What held up the discovery of tennessine?|Customs. The rare berkelium it is made from crossed the Atlantic five times because of missing papers.
Og|How much oganesson have people made so far?|Five atoms, maybe six. Each one was gone in about a thousandth of a second.
`;

/** One question per element, for the blackboard. The answer is never the thing that the card already tells. */
export const QUESTIONS: Record<string, Question> = Object.fromEntries(
  RAW.trim().split('\n').map((row) => {
    const [symbol, ask, answer] = row.split('|') as [string, string, string];
    return [symbol, { ask, answer }];
  }),
);

export const questionAbout = (e: Element): Question => QUESTIONS[e.symbol]!;
