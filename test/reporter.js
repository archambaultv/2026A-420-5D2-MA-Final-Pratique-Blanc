/**
 * L'affichage des tests : une ligne par test, le message d'erreur sans la
 * pile d'appels, puis le total.
 */
const INDENT = '      ';

/** Le message utile d'un échec, indenté. */
function reason(error) {
  const message = String(error?.cause?.message ?? error?.message ?? error);
  return message
    .split('\n')
    .filter((line) => line.trim() !== '')
    .slice(0, 12)
    .map((line) => INDENT + line)
    .join('\n');
}

export default async function* reporter(source) {
  let passed = 0;
  let total = 0;

  for await (const { type, data } of source) {
    // Ce que le code testé écrit (console.log, console.error).
    if (type === 'test:stdout' || type === 'test:stderr') {
      yield data.message;
      continue;
    }
    if (type !== 'test:pass' && type !== 'test:fail') continue;

    // Une suite (describe) ou un fichier : on n'affiche que son titre, ou
    // l'erreur de sa préparation (before).
    const isSuite = data.details?.type === 'suite';
    const isFile = data.nesting === 0 && !isSuite;
    if (isSuite || isFile) {
      const failureType = data.details?.error?.failureType;
      if (type === 'test:fail' && failureType !== 'subtestsFailed') {
        yield `\n✖ ${data.name}\n${reason(data.details.error)}\n`;
      }
      continue;
    }

    total += 1;
    if (type === 'test:pass') {
      passed += 1;
      yield `  ✔ ${data.name}\n`;
    } else {
      yield `  ✖ ${data.name}\n${reason(data.details.error)}\n`;
    }
  }

  yield `\n${passed} sur ${total} tests réussis.\n`;
}
