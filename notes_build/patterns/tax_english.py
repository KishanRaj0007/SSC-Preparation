"""English sub-patterns.

The instruction line fixes the chapter (`first` rules). Grammar points (spotting errors, improvement), voice and
narration types need the answer, not only the wording: english_tags.py reads the answer / explanation and writes
those tags, so their patterns here carry no rule of their own.
"""
from taxbase import S as _S, Tax

T = Tax("ENGLISH")


def S(*a, **k):
    if not k.get("last") and len(a) > 2:
        k.setdefault("first", True)
    return _S(*a, **k)


def four(words: str) -> str:
    """Every option is one of these words."""
    return r'\[(?:\{"key": "\w+", "text": "[^\w"]*(?:' + words + r')[^\w"]*"\}(?:, )?){3,5}\]'


OPT = r'\[\{"key"'
PREP = (r"in|on|at|by|to|for|of|off|with|from|into|onto|upon|over|under|about|above|below|across|after|against|along|among|amongst|around|before|behind|beneath|beside|besides|"
        r"between|beyond|down|during|except|inside|near|out|outside|past|since|through|throughout|till|until|toward|towards|up|within|without|out of|due to|like|as|than|next to|according to|away|forth|back|ahead|aside")
CONJ = (r"and|but|or|nor|yet|so|for|because|since|as|although|though|even though|even if|if|unless|until|till|when|whenever|while|whereas|where|wherever|whether|that|than|lest|once|before|after|"
        r"however|therefore|thus|hence|moreover|furthermore|nevertheless|nonetheless|otherwise|besides|also|instead|consequently|meanwhile|despite|in spite of|as well as|provided|so that|in order to|"
        r"neither|either|not only|both|still|then|likewise|similarly|accordingly|indeed|again|further|rather|due to|as if|as though|such|because of|in case|else|only|finally|firstly|secondly")
DET = (r"a|an|the|this|that|these|those|some|any|no|none|every|each|all|both|either|neither|much|many|more|most|few|a few|the few|little|a little|the little|less|least|several|enough|other|another|others|"
       r"such|what|which|who|whom|whose|whoever|whichever|whatever|where|when|why|how|it|its|it's|he|she|they|we|you|i|me|him|her|them|us|my|your|his|their|our|mine|yours|hers|theirs|ours|"
       r"himself|herself|itself|themselves|myself|ourselves|yourself|one|ones|oneself|someone|anyone|everyone|nobody|somebody|something|anything|everything|nothing|there|no article|x|lot|a lot of|plenty|many a|no one|own|same|half|whole|single|one of|not|never|ever")
AUX = (r"is|are|am|was|were|be|been|being|has|have|had|having|do|does|did|done|doing|will|would|shall|should|can|could|may|might|must|ought|need|dare|used to|to be|will be|would be|has been|have been|had been|"
       r"is being|are being|was being|were being|will have|would have|can be|could be|may be|might be|must be|should be|shall be|cannot|to have|not be|did not|do not|does not")
STEM = r'"text": "(?:to |is |are |was |were |has |have |had |be |been |being |will |will be |has been |have been |had been |would |would be )*([a-z]{3,})[a-z]{0,5}"'
FORMS = STEM + r'[^\]]*"text": "[a-z ]*\b\1[a-z]{0,5}"[^\]]*"text": "[a-z ]*\b\1'
VERB = [four(AUX), FORMS, r'(?:"text": "(?:to|is|are|was|were|has|have|had|be|been|being|will|would|shall|having|did|does|do|can|could|should|must|may|might) (?:not )?[a-z]+(?: [a-z]+)?"[^\]]*){3}']

VOICE = r"(?:active|passive).{0,3}(?:/|voice|form|and|\()|voice of|change the voice|(?:active|passive) (?:to|into) (?:active|passive)|\bvoice\b.{0,40}(?:sentence|structure)"
NARR = r"(?:direct|indirect|reported)[ /]{0,3}(?:direct|indirect)?.{0,3}(?:speech|narration|form)|\bnarration\b"
PJ = (r"jumbled|rearrange|re-arrange|logical (?:order|sequence)|(?:correct|proper|right|best|meaningful) (?:order|sequence)|(?:order|sequence) of (?:the )?(?:sentences|parts)|coherent paragraph|sequence from the given|most logical order|"
      r"numbered 1 and 6|numbered s1 and s6")
PASSAGE = r"passage|comprehension"
HEAD = r"(?:read|in|from|given|following) (?:the |a )?(?:given |following |above )?(?:passage|comprehension)|passage is given|passage carefully|comprehension:"
CLOZE = r"words have been (?:left out|deleted|omitted|removed)|word has been deleted|blank (?:no|number|num)\b|blank n[o0]|blank numbered|fill in (?:each|the) (?:numbered )?blanks? with (?:words|the help)|numbered blanks?|deleted\. fill|blank \(?\d"
ERR = (r"sentence (?:with|that|in which).{0,40}(?:appropriate use|correct(?:ly)? uses?|appropriate usage)|correct use of (?:the )?(?:future|past|present|article|prep)|(?:contains?|has|have|having|identify|find|with|spot|detect|there is).{0,40}(?:an? |the |any |no )?(?:grammatical(?:ly)? |possible |usage )?errors?\b|grammatically (?:in)?correct (?:sentence|part|segment|option)|"
       r"error(?:s)? (?:in|of)|erroneous|part (?:of the sentence )?(?:that )?(?:is|has) (?:incorrect|wrong|an error)")
IMP = (r"improve|substitute (?:for )?the (?:underlined|bold|highlighted|italici[sz]ed|bracketed|given) (?:segment|part|phrase|words?|group|portion)|(?:replace|correct|rectify|rectification|rephrase).{0,60}(?:underlined|highlighted|bold|bracketed|italici[sz]ed)|"
       r"underlined.{0,60}(?:needs? to be|replaced|substitut|corrected)|no improvement|no substitution|no correction required")
NOTG = HEAD + r"|synonym|antonym|idiom|one[- ]word|spel[lt]|opposite in|similar in meaning"

T.chapter("para-jumbles", "eng-parajumble", [
    S("eng-pj-fixed", "First and last sentence fixed (S1–S6)", r"(?:1st|first) and (?:the )?last (?:part|sentence)|numbered 1 and 6|numbered s1|while the first|first sentence.{0,40}(?:fixed|given|correct)|s1[:.].{0,900}s6",
      d="Only the middle parts are shuffled.", a="Read the last line first; the part just before it must lead to it."),
    S("eng-pj-parts", "Parts of one sentence", PJ, r"parts? of (?:a |the )?sentence|sentence.{0,60}(?:parts|segments|fragments)|jumbled parts|jumbled (?:words|segments)|meaningful sentence|given (?:words|phrases|parts)|rearrange the parts",
      d="Phrases P Q R S make one sentence.", a="Find the subject, then its verb; a preposition or ‘that/which’ phrase must follow the noun it describes."),
    S("eng-pj-sentences", "Sentences of a paragraph", PJ, none=r"cloze|passive voice|\bdictionary",
      d="Shuffled sentences make a paragraph.", a="Start with the sentence that has no pronoun or linker. Join noun → pronoun, cause → effect, general → example."),
    S("eng-pj-other", "Other para jumbles", last=True, d="Remaining rearrangement questions.", a="Fix one sure pair and drop options that break it."),
])

T.chapter("active-passive-voice", "eng-voice", [
    S("eng-voice-imperative", "Voice: orders & requests", d="Orders, requests, advice.", a="Let + object + be + V3; ‘Please’ becomes ‘You are requested to’."),
    S("eng-voice-question", "Voice: questions", d="Questions in active or passive.", a="Keep the question form: helping verb + subject + V3. ‘Who’ becomes ‘By whom’."),
    S("eng-voice-modal", "Voice: modals & future", d="will, can, may, must, should, ought to.", a="Modal + be + V3 (perfect: modal + have been + V3)."),
    S("eng-voice-continuous", "Voice: continuous tenses", d="is / was doing.", a="is/are/was/were + being + V3."),
    S("eng-voice-perfect", "Voice: perfect tenses", d="has / have / had done.", a="has/have/had + been + V3."),
    S("eng-voice-simple", "Voice: simple present & past", d="does / did, V1 / V2.", a="is/are/am + V3 for present; was/were + V3 for past."),
    S("eng-voice-special", "Voice: infinitives, two objects, ‘it is said’", d="Infinitive, gerund, reporting verbs and other special forms.", a="to + V1 becomes to be + V3; ‘People say that’ becomes ‘It is said that’."),
    S("eng-voice-any", "Voice (type not settled)", VOICE, none=HEAD, last=True, d="Active/passive questions not yet sorted by tense.", a="Object becomes subject; the tense stays the same."),
])

T.chapter("direct-indirect-speech", "eng-narration", [
    S("eng-narr-question", "Narration: questions", d="Reported questions.", a="asked + if/whether or the wh-word, then statement order. No question mark."),
    S("eng-narr-command", "Narration: orders, requests & advice", d="Imperatives.", a="ordered/requested/advised + object + to + V1; ‘don’t’ becomes ‘not to’."),
    S("eng-narr-exclaim", "Narration: exclamations, wishes & greetings", d="Hurrah, alas, good morning, may you live long.", a="exclaimed with joy/sorrow that …; wished; prayed that … might."),
    S("eng-narr-todirect", "Narration: indirect to direct", d="Rebuild the speaker's exact words.", a="Reverse the tense and pronoun change, and restore now, today, here."),
    S("eng-narr-modal", "Narration: statements with modals", d="will, can, may, must inside the quotes.", a="will → would, can → could, may → might; would, could, should, might stay."),
    S("eng-narr-present", "Narration: no tense change", d="Reporting verb in the present, or a universal truth.", a="‘says/will say’ or a universal truth: tense stays; change only the pronouns."),
    S("eng-narr-statement", "Narration: statements", d="Ordinary statements with a tense shift.", a="Move one tense back; now → then, today → that day, tomorrow → the next day, ago → before."),
    S("eng-narr-any", "Narration (type not settled)", NARR, none=[r"active.{0,3}passive", HEAD], last=True, d="Speech questions not yet sorted by type.", a="Check reporting verb, tense, pronouns, time words in that order."),
])

CL = [PASSAGE + r"|blank \(?n|numbered blank|blank \(?\d"]
T.chapter("cloze-test", "eng-cloze", [
    S("eng-cloze-prep", "Cloze: prepositions", CLOZE, CL + [four(PREP)], none=r"voice", d="All options are prepositions.", a="Look at the word before the blank for a fixed pair (depend on, aware of)."),
    S("eng-cloze-link", "Cloze: connectors", CLOZE, CL + [four(CONJ)], d="Conjunctions and linking adverbs.", a="Decide whether the two sides agree, contrast, or give cause and effect."),
    S("eng-cloze-det", "Cloze: articles, pronouns & determiners", CLOZE, CL + [four(DET)], d="a/an/the, which/who, few/little.", a="Check whether the noun is countable, singular, and already mentioned."),
    S("eng-cloze-verb", "Cloze: verb & word forms", CLOZE, CL + [r"|".join(f"(?:{v})" for v in VERB[:1]) + r"|" + VERB[2]], d="Tense, helping verbs.", a="Match the tense of nearby verbs and the number of the subject."),
    S("eng-cloze-form", "Cloze: forms of the same word", CLOZE, CL + [FORMS], d="Same root in noun, verb, adjective or tense forms.", a="Decide the part of speech needed by the blank."),
    S("eng-cloze-vocab", "Cloze: vocabulary in context", CLOZE, CL, none=r"synonym|antonym|one[- ]word|(?:active|passive) voice", d="Choose the word with the right meaning.", a="Read the whole sentence, guess your own word, then pick the nearest option."),
    S("eng-cloze-other", "Other cloze questions", last=True, d="Remaining cloze questions.", a="Read the whole passage once before answering."),
])


def tail(words: str) -> str:
    """The words occur in the question itself: the last sentence before the options."""
    return r"(?:" + words + r")[^\[]{0,170}" + OPT


T.chapter("reading-comprehension", "eng-rc", [
    S("eng-rc-vocab", "RC: word meaning in the passage", PASSAGE, [tail(r"synonym|antonym|meaning of|nearest in meaning|opposite (?:in|of|to)|similar (?:in )?meaning|the word|the phrase|the term|\bmeans\b|the expression|one word")], none=CLOZE,
      d="Synonym, antonym or phrase taken from the passage.", a="Go back to the line and replace the word with each option."),
    S("eng-rc-theme", "RC: main idea, title & theme", [PASSAGE, r"\btitle\b|main (?:idea|theme)|central"], [tail(r"title|theme|main (?:idea|point|purpose|argument|objective)|central (?:idea|theme|argument|contrast|message)|mainly (?:about|discuss|deals)|primar(?:y|ily)|gist|best summar|passage is (?:about|an?\b)|passage (?:deals|talks|discuss)|moral")], none=CLOZE,
      d="Best title, central idea, purpose.", a="Join the first and last paragraphs; reject options that cover only one paragraph."),
    S("eng-rc-tone", "RC: tone, attitude & type of text", PASSAGE, [tail(r"\btone\b|attitude|author(?:'s|’s)? (?:style|view|opinion|feels)|style of|(?:news item|narrative|descriptive|editorial)")], none=CLOZE,
      d="How the writer feels; kind of passage.", a="Note the adjectives; extreme words are rarely right."),
    S("eng-rc-not", "RC: true / not true / except", PASSAGE + r"|suggested by", [tail(r"\bnot\b|except|incorrect|\bfalse\b|\btrue\b|correct statement|statements?")], none=CLOZE,
      d="Pick the true, false or missing statement.", a="Check each option against its own line; the unmentioned one is ‘NOT’."),
    S("eng-rc-infer", "RC: inference", PASSAGE + r"|author|implied", [tail(r"infer|impl(?:y|ies|ied)|suggest|conclude|conclusion|assum|deduce|understand from|according to the author|believes?")], none=CLOZE,
      d="What follows from the text without being stated.", a="Choose the smallest step from the text; reject outside knowledge."),
    S("eng-rc-reason", "RC: reasons & effects", PASSAGE, [tail(r"\bwhy\b|because|reason|\bcause|result|consequence|effect|impact|led to|due to|in order to|purpose")], none=CLOZE,
      d="Why something happened or what it caused.", a="Look for because, so, due to, as a result near the key word."),
    S("eng-rc-detail", "RC: direct detail", PASSAGE, none=[CLOZE, PJ, r"active/passive|direct/indirect|segment that contains"],
      d="Fact stated in the passage.", a="Search for the name, number or key noun and read one line either side."),
    S("eng-rc-other", "RC: question without its passage", last=True, d="Questions whose passage is missing in the source.", a="Skip unless the passage is shown."),
])

T.chapter("idioms-phrases", "eng-idiom", [
    S("eng-idiom-fill", "Idiom that fits the sentence", r"idiom", r"_{2,}|fill|appropriate idiom|(?:substitute|replace|can be used).{0,120}(?:underlined|group of words|italici|segment|phrase)|idiom.{0,60}(?:for|to replace|that can) (?:the|substitute|replace)", none=r"meaning of the|best expresses the meaning|correct meaning",
      d="Choose the idiom for a blank or for underlined words.", a="Get the plain meaning of the sentence first, then match."),
    S("eng-idiom-sentence", "Meaning of an idiom in a sentence", r"idiom|underlined phrase|phrase", r"(?:underlined|highlighted|italici[sz]ed|bold|bracketed) (?:idiom|phrase|word|expression|group)|in the (?:given|following) sentence|idiom.{0,30}(?:underlined|highlighted)", none=r"improve|error|synonym|antonym|one[- ]word|substitute the|voice|passage",
      d="Idiom used in a sentence; give its meaning.", a="The mood of the sentence shows whether the idiom is positive or negative."),
    S("eng-idiom-meaning", "Meaning of a given idiom", r"idiom|proverb|phrasal verb|meaning of the (?:given )?phrase|expresses the meaning", none=r"improve|error|synonym|antonym|one[- ]word|passage|voice|meaning of the (?:given )?word|best substitute of",
      d="Idiom alone; choose its meaning.", a="Do not take the words literally; drop the literal option first."),
    S("eng-idiom-other", "Other idiom questions", last=True, d="Remaining idiom questions.", a="Use the context."),
])

OWS = r"^(?!.*spel[lt]).*(?:one[- –]{1,3}word (?!is|which|in )|can be substituted for|means the same as the group|single word|group of words|word for the (?:given|following)|best substitute of the (?:phrase|words))"
T.chapter("one-word-substitution", "eng-ows", [
    S("eng-ows-cide", "Killing, fear, mania & disease (-cide, -phobia, -mania)", OWS, [r"\bkill|murder|\bfear\b|dread|obsess|mania|phobia|cide\b|disease|disorder|inability to|abnormal|medical|inflammation"], d="-cide killing, -phobia fear, -mania craze.", a="Learn the first half: homi (man), regi (king), hydro (water), claustro (closed space)."),
    S("eng-ows-govt", "Government, rule & belief (-cracy, -archy, -ism, -theist)", OWS, [r"govern|\brule\b|ruled|\bstate\b.{0,30}(?:law|rule)|\bgod\b|religio|believ|belief|doctrine|cracy\b|archy\b|theis"], d="Forms of rule and belief.", a="-cracy/-archy = rule; mono one, olig few, auto self, pluto rich."),
    S("eng-ows-study", "Studies & sciences (-logy)", OWS, [r"\bstudy\b|science of|branch of|scientific|\bart of\b|logy\b"], d="Names of subjects.", a="Root + -logy: ornitho (birds), entomo (insects), etymo (words)."),
    S("eng-ows-place", "Places & containers", OWS, [r"\bplace\b|\broom\b|building|\bhouse\b|\barea\b|\bwhere\b|enclosure|container|shelter|\bland\b|kept"], d="Where people, animals or things are kept.", a="Birds aviary, bees apiary, fish aquarium, grain granary, dead bodies mortuary."),
    S("eng-ows-group", "Collections & groups", OWS, [r"collection|\bgroup of (?!words)|number of|\bset of|\bherd|\bflock|series of|assembl|crowd|bunch|\blist\b"], d="Collective nouns.", a="Learn by type: animals, people, things."),
    S("eng-ows-person", "People: character & profession", OWS, [r"\bone who\b|person|someone|somebody|\bman who|woman|\bwho\b|\bpeople\b|\bchild\b|expert|specialist"], d="A person who …", a="amb both, omni all, phil love, mis hate, -vorous eating."),
    S("eng-ows-quality", "Things & qualities (that which …)", OWS, d="That which cannot be …, an act, a state, a speech.", a="in-/im-/il-/ir- = cannot: inaudible, illegible, invincible."),
    S("eng-ows-other", "Other one-word questions", last=True, d="Remaining substitutions.", a="Break the options into roots."),
])


def vocab(kind, word, form):
    base = rf"{word}"
    NV = [HEAD] + ([r"antonym|opposite"] if kind == "synonym" else [])
    T.chapter(f"{kind}s", f"eng-{kind}", [
        S(f"eng-{kind}-blank", f"{kind.capitalize()} to fill the blank", base, r"fill (?:in )?the|_{3,}|bracket", none=NV, d=f"Use the {kind} of the bracketed word in the blank.", a="Check that the word also fits the grammar of the sentence."),
        S(f"eng-{kind}-context", f"{kind.capitalize()} of a word in a sentence", base, r"underlined|highlighted|bold|italici|(?:given|following) sentence|in the sentence|context|capital|sentences? with", none=NV, d="The word is used in a sentence.", a="A word may have two meanings; use the one in the sentence."),
        S(f"eng-{kind}-pair", f"{kind.capitalize()} pairs", base, r"\bpairs?\b|set of|not a (?:synonym|antonym)", none=NV, d="Choose the pair of words.", a=f"Both words must be {form} and of the same part of speech."),
        S(f"eng-{kind}-word", f"{kind.capitalize()} of a given word", base, none=NV, d="The word stands alone.", a="Use root, prefix and tone (positive/negative) to drop options."),
        S(f"eng-{kind}-other", f"Other {kind} questions", last=True, d="Remaining questions.", a="Use the tone of the word."),
    ])


vocab("synonym", r"synonym|similar in meaning|similar meaning|same meaning|(?:best )?express(?:es)? the meaning of the given word|nearest in meaning|meaning of the (?:given |underlined |highlighted |following |bold )?word|closest in meaning|similar to the (?:given|underlined)", "close in meaning")
vocab("antonym", r"antonym|opposite in (?:the )?meaning|opposite meaning|opposite of|opposite to|word opposite|meaning opposite", "opposite")

T.chapter("spelling", "eng-spelling", [
    S("eng-spell-sentence", "Spelling inside a sentence", r"spel[lt]", r"sentences?\b|passage|paragraph", none=r"voice|segment that contains a grammatical", d="Find or fix the wrong spelling in a sentence.", a="Read each long word syllable by syllable."),
    S("eng-spell-wrong", "Find the wrongly spelt word", r"mis-?spel[lt]|(?:incorrect|wrong|inappropriate|not correct)(?:ly)?.{0,20}(?:spel[lt]|word)|spel[lt]\w* (?:incorrect|wrong)|spelling error|(?:not|error).{0,20}spel[lt]", r"spel[lt]", d="Three words are right, one is wrong.", a="Check doubles (accommodate), ie/ei, -ance/-ence, -able/-ible."),
    S("eng-spell-correct", "Find the correctly spelt word", r"spel[lt]", none=r"dispel|passage|voice", d="Three words are wrong, one is right.", a="Compare two options at a time and look at the letters that differ."),
    S("eng-spell-other", "Other spelling questions", last=True, d="Remaining spelling questions.", a="Compare letter by letter."),
])

GRAMMAR = [
    ("sva", "Subject–verb agreement", "Singular / plural verb for the real subject.", "Find the head noun; ignore ‘of …’, ‘along with …’. each/every/neither take a singular verb; with or/nor the nearer subject decides."),
    ("tense", "Tense & verb form", "Wrong tense, wrong V2/V3, did + V1.", "Use the time word: since/for → perfect, yesterday → simple past, by the time → past perfect."),
    ("cond", "Conditionals, wishes & modals", "if, unless, wish, had better, would rather.", "If + present → will; If + V2 → would + V1; If + had V3 → would have V3."),
    ("nonfinite", "Infinitive, gerund & participle", "to do / doing / done.", "look forward to, used to (accustomed), avoid, enjoy take -ing; let, make, had better take V1."),
    ("prep", "Prepositions", "Wrong, missing or extra preposition.", "No preposition after discuss, enter, comprise, reach, resemble; learn fixed pairs (superior to, married to)."),
    ("article", "Articles & determiners", "a, an, the; much/many; few/little.", "Sound decides a/an; ‘the’ for unique things and superlatives; many + plural, much + uncountable."),
    ("noun", "Nouns: number & possession", "Uncountable nouns, one of + plural, ’s.", "furniture, information, advice, luggage, scenery have no plural; one of the + plural noun."),
    ("pronoun", "Pronouns & relative clauses", "Case, agreement, who/which/whom.", "After a preposition use me/him; reflexive needs its own subject; who for subject, whom for object."),
    ("adj", "Adjectives, adverbs & comparison", "Adjective or adverb; -er/-est.", "An adverb describes a verb; never more + -er; ‘than any other’ inside the same group; senior/junior + to."),
    ("conj", "Conjunctions & parallel structure", "Wrong linker, broken pair, unequal parts.", "no sooner … than, hardly … when, not only … but also, although … yet; keep the same form on both sides."),
    ("order", "Word order, tags & redundancy", "Inversion, question tags, repeated meaning.", "After never/hardly/not only the helping verb comes first; return back, repeat again are wrong."),
    ("vocab", "Wrong word or phrase", "Confused words and idiomatic phrases.", "Check meaning: lose/loose, advise/advice, beside/besides; fixed phrases cannot be changed."),
]


def grammar(chapter, parent, key, label, any_, none, extra):
    T.chapter(chapter, parent, [S(f"eng-{key}-{g}", f"{label}: {n}", d=d, a=a) for g, n, d, a in GRAMMAR] + extra + [
        S(f"eng-{key}-any", f"{label} (point not settled)", any_, none=none, last=True, d="Grammar point not yet sorted.", a="Check subject–verb, tense, preposition, article in that order."),
    ])


grammar("sentence-improvement", "eng-sentence-improvement", "imp", "Improvement", IMP, NOTG + r"|(?:active|passive) voice",
        [S("eng-imp-none", "Improvement: no change needed", d="The given part is already right.", a="If you cannot name the rule that is broken, choose ‘No improvement’.")])
grammar("spotting-errors", ("eng-error-core", "Spotting errors", "Find the part of a sentence that breaks a grammar rule.", "Check subject–verb, tense, preposition, article in that order."), "err", "Error", ERR, NOTG + r"|(?:active|passive) voice",
        [S("eng-err-none", "Error: no error", d="The sentence is correct.", a="Check verb, preposition and article once each, then mark ‘No error’.")])

BLANK = r"^[^\w]*select the correct option[^\w]|blank|_{3,}|(?:^|[ \n])_{1,2}(?:$|[ \n.,])|fill in|homonym|homophone"
NB = r"underlined|improve|replace|substitute|error|" + NOTG + r"|(?:active|passive) voice|blank n|jumbled"
T.chapter("fill-in-the-blanks", ("eng-fib", "Fill in the blanks", "One blank, four options.", "Read the whole sentence before the options."), [
    S("eng-fib-homonym", "Homonyms & homophones", r"homonym|homophone", d="Same sound or spelling, different meaning.", a="Replace the word by its meaning in each sentence."),
    S("eng-fib-prep", "Blank: prepositions", BLANK, four(PREP), none=NB, parent="eng-preposition", d="All options are prepositions.", a="Learn the fixed pair with the word before the blank."),
    S("eng-fib-link", "Blank: connectors", BLANK, four(CONJ), none=NB, d="Conjunctions.", a="Find whether the clauses agree, contrast, or show cause."),
    S("eng-fib-det", "Blank: articles, pronouns & determiners", BLANK, four(DET), none=NB, d="a/an/the, who/which, few/little.", a="Check the noun after the blank."),
    S("eng-fib-verb", "Blank: tense & helping verbs", BLANK, [VERB[0] + r"|" + VERB[2] + r"|correct tense|form of the verb|verb form"], none=NB, d="Verb phrases differ by tense or number.", a="Use the time word and the subject."),
    S("eng-fib-form", "Blank: forms of the same word", BLANK, FORMS, none=NB, d="Same root in different forms.", a="Decide the part of speech."),
    S("eng-fib-vocab", "Blank: vocabulary", BLANK, none=NB, d="Choose the word with the right meaning.", a="Look for the clue word: contrast (but, although) or support (and, because)."),
    S("eng-fib-other", "Other blanks", last=True, d="Remaining questions.", a="Read the whole sentence first."),
])
