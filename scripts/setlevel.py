# Dev helper: python3 scripts/setlevel.py ID FIELD 'new value'  (FIELD in parts|inventory|solution|hint|intro)
import sys, re
lid, field, val = sys.argv[1], sys.argv[2], sys.argv[3]
p = 'src/levels/index.ts'; s = open(p).read()
start = s.index(f"id: '{lid}'")
nxt = s.find("    id: '", start + 5)
end = nxt if nxt != -1 else len(s)
block = s[start:end]
order = ['title', 'intro', 'goals', 'parts', 'inventory', 'hint', 'concept', 'solution']
i = block.index(f"    {field}: ")
# field ends where the next top-level field starts (4-space indent)
m = re.search(r"\n    (title|intro|goals|parts|inventory|hint|concept|solution|gravity): |\n  \},", block[i + 5:])
j = i + 5 + m.start()
block = block[:i] + f"    {field}: {val}," + block[j:]
s = s[:start] + block + s[end:]
open(p, 'w').write(s)
