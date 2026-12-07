import { readFile, writeFile, rename, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const file = new URL('content/profile.json', import.meta.url);
const temp = new URL('.certificate-' + randomUUID() + '.tmp', file);
const prompt = createInterface({input: stdin, output: stdout});
async function required(label) {
  let value = '';
  while (!value) value = (await prompt.question(label + ': ')).trim();
  return value;
}
try {
  const title = await required('Certificate title');
  const issuer = await required('Issuer');
  const date = await required('Date shown on your certificate');
  const url = (await prompt.question('Public verification URL (press Enter to skip): ')).trim();
  if (url) {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) throw Error('Enter an HTTPS verification URL without credentials.');
  }
  const profile = JSON.parse(await readFile(file, 'utf8'));
  profile.certificates.unshift({title, issuer, date, ...(url && {url})});
  await writeFile(temp, JSON.stringify(profile,null,2)+'\n',{flag:'wx'});
  await rename(temp, file);
  console.log('Added certificate to content/profile.json. Review the change and commit it to publish.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  prompt.close();
  await unlink(temp).catch(error => { if (error.code !== 'ENOENT') throw error; });
}
