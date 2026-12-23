"""Parse saved public leaderboard pages. Run from repo root with source folder and observation date."""
import html
import json
import re
import sys
from pathlib import Path
from datetime import date

folder = Path(sys.argv[1])
day = date.fromisoformat(sys.argv[2]).isoformat()


def read(name):
    return (folder / name).read_text(encoding='utf8')


def clean(s):
    return ' '.join(html.unescape(re.sub('<[^>]+>', ' ', s)).split())


def daily():
    page = read('daily')
    assert all(x in clean(page) for x in ('Total points (max 100)', 'Avg cost per prompt', 'Avg time per prompt'))
    for row in re.findall(r'<tr\b.*?</tr>', page, re.S):
        cells = [clean(s) for s in re.findall(r'<td\b.*?</td>', row, re.S)]
        if not cells or not cells[0].isdigit():
            continue
        rank, label, score, price, duration, _, tool = cells[:7]
        name, effort = re.fullmatch(r'(.+?)(?: \((\w+)\))?', label).groups()
        minutes, seconds = map(int, duration.split(':'))
        assert 0 <= seconds < 60
        agent = re.sub(r'^.*?(?:ago|today|yesterday) ', '', tool, flags=re.I)
        yield dict(name=name, effort=effort, agent=agent, score=float(score),
                   cost=float(price.split()[0].removeprefix('$')), seconds=minutes*60+seconds)


def terminal():
    page = read('terminal').replace('\\"', '"')
    pos = page.index('"leaderboard_id"')
    assert 'Terminal-Bench 4.1' in page[pos-6000:pos]
    rows, _ = json.JSONDecoder().raw_decode(page[page.rindex('"rows":[', 0, pos)+7:])
    assert len({row['leaderboard_id'] for row in rows}) == 1
    for row in rows:
        if row['status'] != 'display':
            continue
        m, v = row['metadata'], row['metrics']
        assert v['n_trials'] > 0 and abs(v['accuracy']-100*v['successes']/v['n_trials']) < .06
        yield dict(name=m['model_display']['label'], agent=m['agent_display']['label'],
                   effort=m['reasoning_effort'], score=v['accuracy'], margin=v['accuracy_ci95_half_width'],
                   trials=v['n_trials'], total=v['total_cost_usd'], seconds=v['avg_trial_duration_sec'],
                   cost=round(v['total_cost_usd']/v['n_trials'], 6))


def releases():
    page = read('aa')
    count = int(re.search(r'(\d+) of [\d,]+ releases', clean(page))[1])
    seen = 0
    for item in re.findall('<li[ >].*?</li>', page, re.S):
        if 'truncate text-sm font-medium' not in item:
            continue
        name = clean(re.search('<p [^>]*truncate text-sm font-medium.*?</p>', item, re.S)[0])
        text = clean(item)
        score, price = re.search(' Intelligence (.*?) Cost / task (.*?) Context ', text).groups()
        def bounds(s):
            if s == '—':
                return None, None
            nums = [float(k.replace('$','')) for k in s.split()[-1].split('–')]
            return nums[0], nums[-1]
        low, high = bounds(score)
        cheap, dear = bounds(price)
        seen += 1
        assert low is None or 0 <= low <= high
        assert cheap is None or 0 <= cheap <= dear
        yield dict(name=name, score=high, low=low, cost=cheap, upper=dear, openWeights='Open weights' in text)
    assert seen == count


output = {}
for source in (daily, terminal, releases):
    rows = list(source())
    assert rows and all(r['name'] and (r['score'] is None or 0 <= r['score'] <= 100)
                        and (r['cost'] is None or r['cost'] >= 0) for r in rows)
    print(source.__name__, len(rows), 'rows,', sum(r['score'] is not None for r in rows), 'scored')
    output[source.__name__] = rows
file = Path('boards-data.js')
prefix = 'const boardData = '
previous = json.loads(file.read_text(encoding='utf8')[len(prefix):].strip()[:-1]) if file.exists() else {}
for key, rows in list(output.items()):
    prior = previous.get(key, {})
    if prior and len(rows) < len(prior['rows']) * .9:
        raise ValueError(f'{key}: investigate missing rows before replacing published data')
    stamp = prior['date'] if prior.get('rows') == rows else day
    output[key] = dict(date=stamp, rows=rows)
parts = []
for name, board in output.items():
    records = ',\n'.join(json.dumps(r, ensure_ascii=False) for r in board['rows'])
    parts.append(f'"{name}": {{"date":"{board["date"]}","rows":[\n{records}\n]}}')
if output == previous:
    sys.exit(0)
file.write_text(prefix + '{\n' + ',\n'.join(parts) + '\n};\n', encoding='utf8')
