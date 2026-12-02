const fs = require('node:fs');
const path = require('node:path');
const readline = require('node:readline');

const filters = {
  id: (review, value) => review.id === value,
  topic: (review, value) => review.topics.includes(value),
  fun: (review, value) => review.fun_evidence.includes(value),
  source: (review, value) => review.source === value,
  method: (review, value) => review.method === value,
  stance: (review, value) => review.stance === value,
  stars: (review, value) => review.stars === Number(value),
  from: (review, value) => review.published >= value,
  to: (review, value) => review.published <= value,
  text: (review, value) => review.summary_ko.includes(value),
};

function parseOptions(args) {
  const conditions = {};
  let limit = 10;
  for (let index = 0; index < args.length; index += 2) {
    const name = args[index].replace(/^--/, '');
    const value = args[index + 1];
    if (!value || value.startsWith('--')) {
      throw new Error('검색 조건에 값을 입력해 주세요. ' + args[index]);
    }
    if (name === 'limit') {
      limit = Number(value);
      if (!Number.isInteger(limit) || limit < 1) {
        throw new Error('--limit은 1 이상의 정수입니다.');
      }
    } else if (Object.hasOwn(filters, name)) {
      conditions[name] = value;
    } else {
      throw new Error('알 수 없는 검색 조건입니다. ' + args[index]);
    }
  }
  return { conditions: Object.entries(conditions), limit };
}

async function run() {
  const args = process.argv.slice(2);
  if (args.includes('--help')) {
    console.log('node research/query.cjs --fun choices --limit 3');
    console.log('검색 조건: ' + Object.keys(filters).map(name => '--' + name).join(', '));
    console.log('--topic은 주제 언급을, --fun은 원문을 읽고 긍정 요인을 확인한 사례를 찾습니다.');
    return;
  }
  const { conditions, limit } = parseOptions(args);
  const input = fs.createReadStream(path.join(__dirname, 'reviews.jsonl'), { encoding: 'utf8' });
  const lines = readline.createInterface({ input, crlfDelay: Infinity });
  let count = 0;
  for await (const line of lines) {
    const review = JSON.parse(line);
    if (!conditions.every(([name, value]) => filters[name](review, value))) continue;
    count++;
    if (count > limit) continue;
    console.log(JSON.stringify({
      id: review.id,
      date: review.published,
      stars: review.stars,
      source: review.source,
      method: review.method,
      stance: review.stance,
      topics: review.topics,
      fun: review.fun_evidence,
      summary: review.summary_ko,
      url: review.source_url,
    }));
  }
  console.error('검색 결과 ' + count + '건, 표시 ' + Math.min(count, limit) + '건');
}

run().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
