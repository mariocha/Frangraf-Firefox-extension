let transqrip = {};
let dictionaryReady = null;

function isFrenchDocument() {
  const lang = (document.documentElement.lang || "").toLowerCase();
  return lang.startsWith("fr");
}

async function charjTr() {
  if (dictionaryReady) return dictionaryReady;

  dictionaryReady = (async () => {
    try {
      const response = await fetch("https://www.frangraf.org/DataJS/transqr.txt", {
        cache: "no-cache"
      });
      if (!response.ok) {
        throw new Error(`Failed to load dictionary: ${response.status} ${response.statusText}`);
      }
      const data = await response.text();
      transqrip = data.split('\n').reduce(processLine, {});
      console.log("TRansqrip bien charjé");
    } catch (error) {
      console.error("Ereur TRansQ:", error);
      transqrip = {};
    }
  })();

  return dictionaryReady;
}

function processLine(acc, ligne) {
  const [original, equivalent] = ligne.split(',');
  if (original && equivalent) {
    acc[original.trim()] = equivalent.trim();
  }
  return acc;
}
function omoEnt_S(text) {
	const wordlist = new Set([
		'adhèrent', 'affluent', 'confluent', 'content', 'convergent', 'couvent',
		'déférent', 'différent', 'divergent', 'équivalent', 'évident', 'excellent',
		'ferment', 'influent', 'indifférent', 'négligent', 'parent', 'pressent',
		'prévalent', 'président', 'résident', 'talent', 'somnolent', 'urgent',
		'violent', 'résilient', 'référent'
	]);

	const excludedPatterns = [
		/\w*is$/i,
//		/\w*ions$/i,
		/(?<!t)\w*us$/i,
		/\w*ers$/i,
		/\w*ours$/i,
		/\w*és$/i,
		/\w*ées$/i
	];

	const excludedWords = new Set([
		"alors", "es", "seras", "très", "james", "fils", "pas", "pays", "sens", "dos", "hors",
		"propos", "sans", "dans", "néanmoins", "deviens", "moins", "as", "uns", "les", "ses", "mes", "des"
	]);

	const tokenRegex = /[A-Za-zÀ-ÖØ-öø-ÿœŒ'-]+|[.,!?;:]/gu;
	const stopperRegex = /^[.,!?;:]$/;

	function normalize(word) {
		return word.toLowerCase().replace(/œ/g, "oe");
	}

	function looksPlural(word) {
		return /s$/i.test(normalize(word));
	}

	function isExcludedWord(word) {
		const w = normalize(word);
		return excludedWords.has(w) || excludedPatterns.some(p => p.test(w));
	}

	const tokens = [...text.matchAll(tokenRegex)];
	let result = "";
	let cursor = 0;
	let contextWords = [];

	for (const match of tokens) {
		const token = match[0];
		const index = match.index;

		result += text.slice(cursor, index);
		cursor = index + token.length;

		if (stopperRegex.test(token)) {
			result += token;
			contextWords = [];
			continue;
		}

		const normalized = normalize(token);

		if (!wordlist.has(normalized)) {
			result += token;
			contextWords.push(token);
			continue;
		}

		const followingText = text.slice(cursor).trimStart();
		const localContext = contextWords.slice(-4);
		const effectiveContext = localContext.filter(word => !isExcludedWord(word));

		// NEW: block conversion if directly preceded (in effective context) by 'au' or 'du'
		const prevWord = effectiveContext.length
			? normalize(effectiveContext[effectiveContext.length - 1])
			: "";
		const blockedByPreposition = prevWord === "au" || prevWord === "du" || prevWord === "un" || prevWord === "le" || prevWord.startsWith("l'");

		let shouldChange = false;
		if (!blockedByPreposition && !/^(de|des)\b/i.test(followingText)) {
			shouldChange = effectiveContext.some(looksPlural);
		}

		if (shouldChange) {
			result += token.slice(0, -2);
		} else {
			result += token;
		}

		contextWords = [];
	}

	result += text.slice(cursor);

//	replace En fait, au fait
const etreForms = [
	'suis','es','est','sommes','êtes','sont',
	'étais','était','étions','étiez','étaient',
	'fus','fut','fûmes','fûtes','furent',
	'serai','seras','sera','serons','serez','seront',
	'sois','soit','soyons','soyez','soient',
	'être','été','étant'
];

const agirForms = [
	'agis','agit','agissons','agissez','agissent',
	'agissais','agissait','agissions','agissiez','agissaient',
	'agîmes','agîtes','agirent',
	'agirai','agiras','agira','agirons','agirez','agiront',
	'agisse','agisses','agissions','agissiez','agissent',
	'agir','agi','agissant'
];

const trigger = [...etreForms, ...agirForms].join('|');

result = result
	// "En fait" => "An fèt" always
	.replace(/\bEn fait\b/g, 'An fèt')
	// "au fait" => "au fèt" always
	.replace(/\bau fait\b/gi, 'au fèt')

// "en fait" => "an fèt" if punctuation comes immediately
	// OR after one word (e.g. "en fait oui,")
	.replace(/\ben fait\b(?=\s*(?:\S+\s*)?[.,!?;:])/g, 'an fèt')

	// "en fait" => "an fèt" if preceded by être/agir forms
	.replace(
		new RegExp(`\\b(?:${trigger})\\s+en fait\\b`, 'g'),
		m => m.replace(/en fait$/, 'an fèt')
	);

 // 2b. Replace "cent" after "la|une|dis|onze|douze" with "sène"
		result = result.replace(
/(\b(?:la|une|dis|onze|douze|vint|trante|qarante|sinqante|soisante|soisante-dis|qatre-vint|qatre-vint-dis)\s+)(cent)\b(?![a-zA-Zà-üÀ-Ü])/giu,
			(_, prefix) => prefix + 'sène'
		);

	return result.replace('viole coup', 'violent coup');
}
function omog_fil(texte) {
  //console.log("⏳ omog_fil.js charjé");

  // --- mots à ignorer dans le calcul de proximité ---
  const stopWords = new Set([
    "de","du","des","d","en","à","au","aux",
    "le","la","les","un","une",
    "pour","par","avec","sans","sur","sous",
    "dans","chez","vers","très"
  ]);

  const wordPartPatterns = [
    "\\bamplifi\\p{L}*", "\\bentrela\\p{L}*", "\\p{L}*attach\\p{L}*", "\\p{L}*arrachée\\p{L}*", "\\bama\\b", "\\p{L}*branch\\p{L}*", "\\bbrod\\p{L}*", "\\bchain\\p{L}*", "\\bdénud\\p{L}*", "(^|[^\\p{L}])électri\\p{L}*(?=$|[^\\p{L}])",
    "\\bfile\\p{L}*", "\\bfilé\\p{L}*", "\\bfilè\\p{L}*", "\\bfila\\p{L}*",
    "\\bisol\\p{L}*", "\\blié\\p{L}*", "\\bliè\\p{L}*", "\\blia\\p{L}*",
    "\\blong\\p{L}*", "\\bnoué\\p{L}*", "\\bnouè\\p{L}*", "\\bnoua\\p{L}*",
    "\\bpasse\\p{L}*", "\\bpassé\\p{L}*", "\\bpendou\\p{L}*", "\\btournicot\\p{L}*", "\\bperpendiqu\\p{L}*",
    "\\bpes\\p{L}*", "(?<!\\p{L})soud\\p{L}*", "\\bcass\\p{L}*", "\\bconduc\\p{L}*", "\\bconnec\\p{L}*",
    "\\bcous\\p{L}*", "\\bcoud\\p{L}*", "\\bcoup(?![lL])\\p{L}*", "\\bcout\\p{L}*", "\\bcroi\\p{L}*", "\\bsoupl\\p{L}*",
    "\\btiss\\p{L}*", "\\btien\\p{L}*", "(?<!\\p{L})toil\\p{L}*", "\\btram\\p{L}*", "\\btrès\\p{L}*",
    "\\brenou\\p{L}*", "\\bsecou\\p{L}*", "\\bactual\\p{L}*",
    "\\bblanc\\p{L}*", "\\bjaune\\p{L}*", "\\brouge\\p{L}*", "\\bbleu\\p{L}*", "\\bnoir\\p{L}*",
    "\\bbrun\\p{L}*", "\\borange\\p{L}*", "\\bmauve\\p{L}*", "\\bindigo\\p{L}*", "\\bgris\\p{L}*", "\\bécru\\p{L}*",
    "\\bpastel\\p{L}*", "\\blavande\\p{L}*", "\\blaiton\\p{L}*", "\\blilas\\p{L}*", "\\bvert\\p{L}*", "\\bviolet\\p{L}*", "\\bmarine\\p{L}*",
    "\\btype\\p{L}*", "\\bassort\\p{L}*",
    "\\bkilomètre\\p{L}*", "\\bmètr\\p{L}*", "\\bpied\\p{L}*", "\\bverge\\p{L}*", "\\bmince\\p{L}*", "\\bténu\\p{L}*", "\\btendu\\p{L}*", "\\bfin\\b", "\\bfins\\b", "\\braide\\p{L}*", "\\bdentère\\p{L}*", "\\bnoeud\\p{L}*", "\\bmarionnèt\\p{L}*", "\\bdiamètr\\p{L}*", "\\bpantin\\p{L}*", "\\bmoquette\\p{L}*", "\\bnavette\\p{L}*", "\\babordable\\p{L}*", "\\bmaille\\p{L}*", "\\bbouche\\b", "\\bde mayonnaise\\b"
  ];

  const wordPartRegexes = wordPartPatterns.map(p => new RegExp(p, "iu"));
  const tokens = texte.match(/\p{L}+|[^\p{L}\s]+|\s+/gu) || [];
  const MAX_SCOPE = 7;

  function matchSignal(word) {
    return wordPartRegexes.some(rx => rx.test(word));
  }

  function isStopWord(w) {
    return stopWords.has(w.toLowerCase());
  }

  const isPunct = (t) => {
    if (!/^[^\p{L}\s]+$/u.test(t)) return false;
    if (
      t === "'" || t === "’" ||
      t === "«" || t === "»" ||
      t === "‹" || t === "›"
    ) return false;
    return true;
  };

  const isSoftSkip = (t) =>
    t === "'" || t === "’" ||
    t === "«" || t === "»" ||
    t === "‹" || t === "›" ||
    /^[Ff]is$/u.test(t);

  for (let i = 0; i < tokens.length; i++) {
    if (!/^[Ff]ils$/u.test(tokens[i])) continue;

    // segment start/end between punctuation
    let left = i - 1;
    while (left >= 0 && !isPunct(tokens[left])) left--;
    const start = left + 1;

    let right = i + 1;
    while (right < tokens.length && !isPunct(tokens[right])) right++;
    const end = right;

    let before = [];
    let after = [];

    // collect up to 7 valid words before
    for (let k = i - 1; k >= start && before.length < MAX_SCOPE; k--) {
      if (isSoftSkip(tokens[k])) continue;
      if (/^\p{L}+$/u.test(tokens[k]) && !isStopWord(tokens[k])) {
        before.push(tokens[k]); // nearest first
      }
    }

    // collect up to 7 valid words after
    for (let k = i + 1; k < end && after.length < MAX_SCOPE; k++) {
      if (isSoftSkip(tokens[k])) continue;
      if (/^\p{L}+$/u.test(tokens[k]) && !isStopWord(tokens[k])) {
        after.push(tokens[k]); // nearest first
      }
    }

    // weighted score (before stronger than after)
    let score = 0;

    before.forEach((w, idx) => {
      if (matchSignal(w)) score += 3 / (idx + 1);
    });

    after.forEach((w, idx) => {
      if (matchSignal(w)) score += 2 / (idx + 1);
    });

const replacement = score > 0
  ? (tokens[i][0] === "F" ? "Fil" : "fil")
  : (tokens[i][0] === "F" ? "Fis" : "fis");

//console.log({ token: tokens[i], score, replacement });
tokens[i] = replacement;
  }

  let result = tokens.join('');
  result = result.replace('coupe-fis', 'qoupe-fil');
  result = result.replace('Coupe-fis', 'Qoupe-fil');
  result = result.replace('Fil-èmé', 'Fis-èmé');

  return result;
}
///////////////////////
const appliquerRegleS = (mot) => {
// mo don le 's' es qonservé
	const exceptionsTerminaux = ['ons', 'ais', 'eins', 'ends', 'onds', 'épands', 'ès', 'iens', 'is', 'ois', 'ors', 'os', 'ours', 'ps', 'us', 'âtes', 'âmes', 'ûmes' ];

// mo devan qonservé le 's' final é qi seron trèté si o transqr, sinon tel qel.
	const exceptionsMots = ['abstins', 'adjoins', 'ailleurs', 'ains', 'alias', 'alentours', 'apens', 'appartins', 'as', 'astreins', 'atlas', 'atteins', 'auxquelles', 'auxquels', 'blues', 'boss', 'boys', 'cégeps', 'celles', 'cens', 'certes', 'ces', 'confins', 'consens', 'contins', 'contrains', 'convins', 'crains', 'criss', 'dans', 'défens', 'dépeins', 'dépens', 'des', 'détritus', 'elles', 'encens','endos', 'enfreins', 'entretins', 'envers', 'es', 'éteins', 'étreins', 'feins', 'gars', 'geins', 'gens', 'gonzales', 'guet-apens', 'hamadryas', 'hamas', 'hélas', 'hypocras', 'hypospadias', 'ils', 'intervins', 'jadis', 'james', 'joins', 'laos', 'lars', 'legs', 'les', 'lesquelles', 'lesquels', 'leurs', 'lys', 'maintins', 'mais', 'maïs', 'maracas', 'mars', 'mens', 'mercedes', 'mes', 'messieurs', 'miss', 'moeurs', 'mœurs', 'moins', 'mrs', 'ms', 'néanmoins', 'news', 'nounours', 'obtins', 'oeufs', 'œufs', 'oins', 'pancréas', 'pays', 'peins', 'plains', 'plexiglas', 'plexus', 'plusieurs', 'poids', 'prévins', 'quelques', 'redevins', 'rejoins', 'repeins', 'repens', 'reps', 'ressens', 'ressors', 'restreins', 'retins', 'revins', 'sans', 'sas', 'sens', 'ses', 'soutins', 'souvins', 'stups', 'suspens', 'teins', 'tes', 'tétras', 'texas', 'tins', 'tournevis', 'toutes', 'trans', 'trésors', 'trips', 'vins', 'volontiers', 'houmous', 'contresens', 'tapas'
];

    if (mot.toLowerCase() === 's') {
        return mot;
    }
    if (exceptionsMots.includes(mot.toLowerCase())) {
console.log(mot)
        return mot;
    }
    if (exceptionsTerminaux.some(suffixe => mot.endsWith(suffixe))) {
//console.log(mot)
        return mot;
    }
    if (mot.endsWith('s')) {
        return mot.slice(0, -1);
    }
//console.log(mot)
    return mot;
};
/////////////////////////////////////// fin regleS   ///

const traiterTexte = (texte) => {
// mo  PA o diqo, PA trètè.
	const specialWords = new Set([
 'Augias','Anaïs', 'Bacon', 'Berger', 'Banner', 'Barber', 'Benjamin', 'Benoit', 'Blanchet', 'Camus', 'Clémence', 'Colt', 'CRS', 'Demers', 'Douglas', 'Drolet', 'Écher', 'Emmaüs', 'Faubert', 'Fides', 'Fraser', 'Germain', 'Harper', 'Huard', 'Jean', 'Jonas', 'Laurier', 'Léger', 'Louis', 'Luis', 'Marcel', 'Matthias', 'Mathias', 'Neils', 'Nives', 'Pierre', 'Robert', 'Rousseau', 'Sauvé', 'Sylvie', 'Violet', 'Virginie', 'Cervantes', 'QS',
'Écosse', 'Gaulle', 'Laos', 'Paris', 'Londres', 'Phoenix', 'Quimper', 'Reims', 'Suède', 'Suez', 'Vegas', 'Kansas', 'Vienne','Dallas',
'blues', 'Hells', 'hamas', 'Kinks', 'Mater', 'MTS', 'Pilates', 'Pot', 'nounours', 'nineties', 'sixties', 'seventies', 'heighties', 'Saens', 'SS', 'Scanners', 'trans', 'VUS', 'BS', 'VHS', '.com', 'mail-coach', 'fis', 'Fis', 'Obies'
]);

// Supprimer tous les soft hyphens du texte
texte = texte.replace(/\u00AD/g, '');

const tokens = texte.match(/[\p{L}À-ÿ]+(?:[\p{L}À-ÿ]+)*(?:'[^\s\p{P}]*)?|[^\p{L}\s]+|\s+/gu);
	if (!tokens) return texte;

let result = tokens
  .map((token) => {
    if (/^[\p{L}À-ÿ]+(?:[\p{L}À-ÿ]+)*(?:'[^\s\p{P}]*)?$/u.test(token)) {
		if (token.includes("'") || token.includes("’")) { // si une apostrophe est présente
    // Détection de laquelle est présente
    const apostrophe = token.includes("'") ? "'" : "’";
    const [avantApostrophe, apresApostrophe] = token.split(apostrophe);
    const motAvant = appliquerRegleS(avantApostrophe.toLowerCase());
    const motApres = appliquerRegleS(apresApostrophe.toLowerCase());
    const motAvantFinal = transqrip[motAvant] || motAvant;
    const motApresFinal = transqrip[motApres] || motApres;
    const resultat = motAvantFinal + apostrophe + motApresFinal;
    return restorMajS(token, resultat);
		} else if (!specialWords.has(token)) { // Regular word handling
			const motApresRegle = appliquerRegleS(token.toLowerCase());//.normalize("NFC"));
			const finalTranscrit = transqrip[motApresRegle] || motApresRegle;
			return restorMajS(token, finalTranscrit);
		}
	  }
	// Preserve punctuation and spaces without modification
//console.log(token)
	  return token;
    })
    .join('');

// Post-process to replace 'ò ' with 'òz ' if followed by a vowel
		result = result.replace(/ò\s+([aeiouyéè])/gi, 'òz $1');

// Post-process to replace 'deu ' with 'deu-z ' if followed by a vowel
//		result = result.replace(/deu\s+([aeiouyéè])/gi, 'deu-z $1');

// // Post-process to replace 'plu ' with 'plus ' if followed by numbers
//const allowed = //^(san|mil|un|deu|troi|qatre|sinq|sis|sèt|huit|neuf|\d+|\p{L}*zéro)$/iu;

//result = result.replace(
//  /\bplu\b|(?<=\b[aàAÀ]\s)plu/giu,
//  (match, offset, string) => {
//   // Handle 'à plu', 'À plu', 'a plu', or 'A plu' (with or without accent, any case)
//    if (
//     offset > 1 &&
//      /[aàAÀ] /.test(string.slice(offset - 2, offset))
//    ) {
//      if (match === match.toUpperCase()) return 'PLUS';
//      if (match[0] === 'P') return 'Plus';
//      return 'plus';
//    }

//    // Otherwise, check next 3 words for allowed list
//    const after = string.slice(offset + match.length);
//    const words = after.match(/([\p{L}\d-]+)/gu) || [];
//    if (words.slice(0, 3).some(word => allowed.test(word))) {
//      if (match === match.toUpperCase()) return 'PLUS';
//      if (match[0] === 'P') return 'Plus';
//      return 'plus';
//    }
//    return match; // No replacement if none matches
//  }
//);

// Post-process pour enlevé '(s)' à 'a(s)' si présédé par 'tu'
//console.log(result)
		result = result.replace(/(\b(?:tu|qi|i)\b(?:\s+\w+){0,2}\s+a|\b(?:tu|i)\b(?:\s+\w+){0,2}['’]a|\bt\b(?:\s+\w+){0,2}['’]a)\(s\)/gi, '$1');
//console.log(result)

// Post-process pour enlevé '(s)' à 'vi(s)' si présédé par 'je ou tu'
		result = result.replace(/(\b(?:je|tu)\b(?:\s+\w+){0,2}\s+vi)\(s\)/gi, '$1');
//console.log(result)

// Post-process pour ranplasé 'présan' en 'près' si pluriel devant
result = result.replace(
  /\b((?:\w+\s+){0,2})(présan)\b/gi,
  (match, before, word) => {

    // vérifier s’il y a un mot pluriel dans les 0–2 mots avant
    if (!/\b\w+s\b/i.test(before)) return match;

    let replacement = 'près';

    // --- gestion de la casse ---
    if (word === word.toUpperCase()) {
      replacement = replacement.toUpperCase();
    } else if (word[0] === word[0].toUpperCase()) {
      replacement = replacement.charAt(0).toUpperCase() + replacement.slice(1);
    }

    return before + replacement;
  }
);

// to replace les exepsion
	  result = result.replace('tan an tan', "tan-z an tan");
	  result = result.replace('gè-apan', 'gèt-apan');
	  result = result.replace('nor-es', 'nor-est');
	  result = result.replace('sud-es', 'sud-est');
	  result = result.replace("l'es", "l'est");
	  result = result.replace('porc-épic', 'porq-épiq');
	  result = result.replace('dres code', 'qode vestimantère');
	  result = result.replace('va-i', 'va-z-i');
	  result = result.replace('alon-i', 'alon-z-i');
	  result = result.replace('alé-i', 'alé-z-i');
	  result = result.replace('mè-an', 'mè-z-an');
	  result = result.replace('e-qouriel', 'qouriel');
	  result = result.replace('deu ané', 'deu-z ané');
	  result = result.replace('troi ané', 'troi-z ané');
	  result = result.replace(/([éÉ]ta)-([uU]ni)/g, '$1-z-$2');
	  result = result.replace(/ta-uni(?=\w+)/gi, 'ta-z-uni');
	  result = result.replace('best-sèlé', 'best-seller');
	  result = result.replace('Big Bin', 'Big Ben');
	  result = result.replace(/\bbo-ar\b/i, 'bo-z-ar');
	  result = result.replace(/vi\(s\)-à-vi\(s\)(?=[.,!?]?)/g, 'vi-z-à-vi');
	  result = result.replace('North Fas', 'North Face');
	  result = result.replace('qromozome I', 'qromozome Y');
	  result = result.replace('ms-do', 'ms-dos');
	  result = result.replace('Buenos Ère', 'Buenos Aires');
	  result = result.replace('pa taï', 'pad taï');
//console.log(result)
		return result;
};

function restorMajS(original, transcrit) {
    if (original === original.toUpperCase()) {
        return transcrit.toUpperCase();
    }
    if (original[0] === original[0].toUpperCase()) {
        return transcrit.charAt(0).toUpperCase() + transcrit.slice(1);
    }
//console.log(transcrit)
    return transcrit;
}
function createContextBuffer(size = 4) {
//console.log("context charjé")
  const buf = [];
  return {
    push(word) {
      buf.push(word.toLowerCase());
      if (buf.length > size) buf.shift();
    },
    prev(n = 1) {
      return buf[buf.length - n];
    }
  };
}

function omog_ion(texte) {
//console.log("⏳ omog_ion.js charjé");

  const TOKENIZER = /\p{L}+|\d+|\s+|[^\p{L}\d\s]+/gu;

  const wordlist = [
    'adopsion', 'afeqsion', 'atansion', 'axepsion', 'dasion', 'dézafeqsion', 'dézersion', 'dézinfeqsion', 'déteqsion', 'dilasion', 'diqsion', 'édision', 'egzansion', 'exanpsion', 'egzéqusion', 'exepsion', 'infeqsion', 'injeqsion', 'inspeqsion', 'intansion', 'invansion', 'mansion', 'nosion', 'objeqsion', 'opsion', 'perséqusion', 'porsion', 'qonplèsion', 'qontraqsion', 'qontansion', 'rasion', 'réédision', 'réfraqsion', 'relasion', 'rétraqsion', 'translasion', 'traqsion'
  ];

  const tokens = texte.match(TOKENIZER);
  const ctx = createContextBuffer();

  for (let i = 0; i < tokens.length; i++) {
    let t = tokens[i];

    if (/^\p{L}+$/u.test(t)) {

      const lower = t.toLowerCase();

      // précédé de "nous"
      if (
        wordlist.includes(lower) &&
        ctx.prev() === "nous"
      ) {
        tokens[i] = t.slice(0, -4) + "tion";
      }

      ctx.push(lower);
    }
  }

  return tokens.join("");
}
//////////////////////////// fin omog_ion
function omog_fier(texte) {
  // 1. Replace "me/te/se/nous/vous/'i/i fier" with "fié"
  texte = texte.replace(/\b(me|te|se|nous|vous|'i|i)\s+fier\b(?!\s+de)/giu, (_, p1) => `${p1} fié`);

// 2. Replace "sans" after je/tu/me/te with "san"
texte = texte.replace(
  /(\b(?:je|tu|me|te)\s+(?:\w+\s+)?)(sans)\b(?![a-zA-Zà-üÀ-Ü])/giu,
  (_, prefix) => prefix + 'san'
);

// 3. Replace "as" by "a" when preceded by tu/toi/t'en, or followed by -tu
texte = texte.replace(
  /\b(?:\w+\s+){0,3}(?:tu|toi|t['’]an)\b(?:\s+\w+){0,3}\s+(?:[ldjmtcqt]')?as\b(?![a-zA-Zà-üÀ-Ü])|\b(?:[ldjmtcqt]')?as-tu\b/giu,
  match => match.replace(/\b([ldjmtcqt]')?as\b/, (_, p = '') => `${p}a`)
);

  // 4. Transform "boxé" into "boxeur" when preceded as specified
  const preced = [
    'le', 'l', 'un', 'une', 'du', 'les', 'des', 'ce', 'ces', 'o', 'ò',
    'père de', 'mon', 'ton', 'son', 'mes', 'tes', 'ses', 'nos', 'vos', 'leur'
  ];
  texte = texte.replace(new RegExp(`(?:^|\\s)(${preced.join('|')})(?:\\s+[\\p{L}]+)?\\s+boxé`, 'giu'),
    match => match.replace(/boxé/giu, 'boxeur')
  );

  // 5. One pass for "bus" replacement rules
  const exceptions = [ 'le', 'la', 'de', 'un', 'du', 'les', 'des', 'an', 'par','mon', 'ton', 'son', 'mes', 'tes', 'ses', 'nos', 'vos', 'leur' ];
  const numberWords = [ 'deu','troi','qatre','sinq','sis','sèt','huit','nef','dis', '2', '3', '4', '5', '6', '7', '8', '9' ];
  texte = texte.replace(/\b(bus)\b/giu, (match, bus, offset, string) => {
    const before = string.slice(0, offset);
    const words = before.match(/\b(\p{L}+|\d+\w*)\b/gu) || [];
    const last3 = words.slice(-3).map(w => w.toLowerCase());
    if (last3.some(w => exceptions.includes(w))) return match;
    if (last3.some(w => numberWords.some(nw => w.endsWith(nw)))) return match;
    return 'bu';
  });

  // 6. "lis" → "li" for je/tu lines (one pass)
  texte = texte.replace(/\b(?:\w+\s)?(?:je|tu)\s(?:\w+\s)?\blis\b/giu,
    match => match.replace(/\blis\b/, 'li')
  );

  // 7. Combined specific replacements: single-pass
const endMap = {
  'ché el': '...',
  'ché els': '...',
  'ché eu': '...',
  'qote es': '...'
};

texte = texte.replace(/\b(ché el|ché els|ché eu|qote es)\b/g, m => endMap[m] ?? m);

  // 8. e-il → e-t-il (one pass)
  texte = texte.replace(/([eéèiou]|es)-(il|ils|el|els|on)\b/gi, '$1-t-$2');

  // 9. One pass for numbers + "san" to "sènt"
  texte = texte.replace(
    /(\d+)\s*san\b(?!\s*(mètre|santimètre|milimètre|nanomètre|pié|pouse))/g,
    '$1 sènt'
  );
	texte = texte.replace('sènt-papié', 'san-papié');
//console.log(texte)

  return texte;
}
////////////////////////
if (document.documentElement.lang === 'fr') {
  console.log("Paje en fransè.");
      charjTr().then(() => {
        document.querySelectorAll('*').forEach(processNode);
      });
  };

// ------------ Parcours sécurisé du DOM ------------

const allowedTags = [
  'P', 'SPAN', 'DIV', 'LI', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
  'A', 'LABEL', 'STRONG', 'EM', 'B', 'I', 'TD', 'TH', 'CAPTION'
];
const excludedTags = [
  'SCRIPT', 'STYLE', 'INPUT', 'BUTTON', 'SELECT', 'OPTION', 'TEXTAREA',
  'NOSCRIPT'
];

function isNodeAllowed(node) {
  return (
    node &&
    node.nodeType === Node.ELEMENT_NODE &&
    allowedTags.includes(node.tagName) &&
    !excludedTags.includes(node.tagName)
  );
}

function shouldSkipElement(node) {
  if (!node || node.nodeType !== Node.ELEMENT_NODE) return true;
  if (node.hasAttribute('contenteditable') || node.getAttribute('aria-hidden') === 'true') return true;
  if (excludedTags.includes(node.tagName)) return true;
  return false;
}

function transformText(text) {
  let result = text.normalize("NFC");
  result = omoEnt_S(result);
  result = omog_fil(result);
  result = traiterTexte(result);
  result = omog_ion(result);
  result = omog_fier(result);
  return result;
}

function processNode(node) {
  if (!isNodeAllowed(node) || shouldSkipElement(node)) return;
  node.childNodes.forEach(processChild);
}

function processChild(child) {
  if (child.nodeType === Node.TEXT_NODE) {
    processTextNode(child);
    return;
  }

  if (child.nodeType === Node.ELEMENT_NODE) {
    processNode(child);
  }
}

function processTextNode(textNode) {
  if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return;
  if (textNode.__frangrafProcessed) return;

  const parent = textNode.parentElement;
  if (!parent || shouldSkipElement(parent)) return;
  if (!textNode.textContent || !textNode.textContent.trim()) return;

  textNode.__frangrafProcessed = true;
  const original = textNode.textContent;
  const transformed = transformText(original);

  if (transformed !== original) {
    textNode.textContent = transformed;
  }
}

function scanDocument() {
  const selector = allowedTags.map(t => t.toLowerCase()).join(',');
  document.querySelectorAll(selector).forEach(processNode);
}

function observeDocument() {
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          processTextNode(node);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          if (!shouldSkipElement(node)) {
            if (allowedTags.includes(node.tagName)) processNode(node);
            node.querySelectorAll?.(allowedTags.map(t => t.toLowerCase()).join(',')).forEach(processNode);
          }
        }
      });
    }
  });

  if (document.body) {
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }
}

async function init() {
  if (!isFrenchDocument()) return;
  await charjTr();
  scanDocument();
  observeDocument();
}

init();
