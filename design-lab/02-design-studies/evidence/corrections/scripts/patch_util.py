# Exact-string patch helper for the Phase 2 corrections pass: each old string must occur exactly once. Run patch scripts from design-lab/.
def patch(path, pairs):
    s = open(path, encoding='utf-8').read()
    for a, b in pairs:
        n = s.count(a)
        assert n == 1, (path, a[:80], n)
        s = s.replace(a, b)
    open(path, 'w', encoding='utf-8').write(s)
    print(path, len(pairs), 'edits')
