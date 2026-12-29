#!/usr/bin/env python3
"""Tests of inventory.py's names for the constants, and of the check that
counts an id given to more than one thing in the code.

    python3 -m unittest discover -s scripts -p 'test_*.py'

The repositories are stood in for: nothing is read from git.
"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import capabilities  # noqa: E402
import inventory  # noqa: E402


class FakeRepo:
    """a repository of these files, path to text"""

    def __init__(self, name, files):
        self.name = name
        self._files = files
        self.files = list(files)

    def code(self, *exts):
        return [f for f in self.files if f.endswith(exts)]

    def text(self, path):
        return self._files[path]


def constants_of(repo):
    inventory.rows.clear()
    inventory.clashes.clear()
    inventory.constants(repo)
    return {r['id']: (r['value'], r['where']) for r in inventory.rows.values()}


class ConstantNames(unittest.TestCase):
    def test_files_of_one_name_in_two_packages_are_named_by_their_directory(self):
        got = constants_of(FakeRepo('catalog', {
            'internal/chapters/backfill.go': 'package chapters\n\nconst (\n\tDefaultRate = 120\n\tDefaultRecords = 3600\n)\n',
            'internal/captions/backfill.go': 'package captions\n\nconst (\n\tDefaultRate = 600\n)\n',
            'internal/rest/limits.go': 'package rest\n\nconst MaxBody = 1 << 20\nconst PageSize = 50\n',
        }))
        self.assertEqual(got['constant:catalog:chapters/backfill.DefaultRate'], ('120', 'internal/chapters/backfill.go:4'))
        self.assertEqual(got['constant:catalog:captions/backfill.DefaultRate'], ('600', 'internal/captions/backfill.go:4'))
        self.assertNotIn('constant:catalog:backfill.DefaultRate', got, 'the clashing short name names neither')
        self.assertIn('constant:catalog:backfill.DefaultRecords', got, 'a name only one of them holds keeps its short id')
        self.assertIn('constant:catalog:limits.PageSize', got, 'every other id stays as it is')
        self.assertEqual(inventory.clashes, [])

    def test_twins_of_one_file_in_one_package_keep_the_one_name(self):
        got = constants_of(FakeRepo('app', {
            'shared/src/androidMain/kotlin/app/player/PlayerScreen.android.kt': 'const val SAVE_EVERY_MS = 10_000\n',
            'shared/src/iosMain/kotlin/app/player/PlayerScreen.ios.kt': 'const val SAVE_EVERY_MS = 10_000\n',
        }))
        self.assertEqual(list(got), ['constant:app:PlayerScreen.SAVE_EVERY_MS'])
        self.assertEqual(inventory.clashes, [])

    def test_a_clash_that_is_left_is_written_and_counted(self):
        constants_of(FakeRepo('app', {
            'app/src/one/Limits.kt': 'object A {\n    const val MAX = 5\n}\nobject B {\n    const val MAX = 7\n}\n',
        }))
        self.assertEqual(len(inventory.clashes), 1)
        rows = list(inventory.rows.values()) + inventory.clashes
        self.assertEqual(capabilities.clashing(rows), ['constant:app:Limits.MAX'])

    def test_no_clash_where_every_id_is_one_rows(self):
        self.assertEqual(capabilities.clashing([{'id': 'a'}, {'id': 'b'}]), [])


def routes_of(repo):
    inventory.rows.clear()
    inventory.go_routes(repo)
    return sorted(r['name'] for r in inventory.rows.values())


class RoutePaths(unittest.TestCase):
    def test_a_path_put_together_from_constants_and_literals_is_read_whole(self):
        got = routes_of(FakeRepo('svc', {
            'internal/http/shapes.go': 'package http\n\nconst rungs = "(high|low)"\n\nconst (\n\tdescriptorPath = "/.well-known/descriptor.json"\n)\n',
            'internal/http/router.go': 'package http\n\nfunc routes(r chi.Router) {\n'
                                       '\tr := chi.NewRouter()\n'
                                       '\tconst one = "/things/" + named\n'
                                       '\tr.Get(one, a)\n'
                                       '\tr.Post(one+"/publish", a)\n'
                                       '\tr.Get(descriptorPath, a)\n'
                                       '\tq := "{quality:" + rungs + "}"\n'
                                       '\tr.Method(http.MethodGet, "/play/"+q+"/init.mp4", a)\n'
                                       '\tfor _, ext := range exts {\n'
                                       '\t\tr.Get("/fonts/{id}."+ext, a)\n'
                                       '\t}\n'
                                       '\trow, err := tx.Get(name)\n'
                                       '}\n'
                                       'func entry(f font) {\n\text := "bin"\n}\n',
            'internal/http/names.go': 'package http\n\nconst named = `{name:[a-z]+\\.[a-z]+}`\n',
        }))
        self.assertEqual(got, [
            'GET /.well-known/descriptor.json',
            'GET /fonts/{id}.',
            'GET /play/{quality:(high|low)}/init.mp4',
            'GET /things/{name:[a-z]+\\.[a-z]+}',
            'POST /things/{name:[a-z]+\\.[a-z]+}/publish',
        ])


class Tabs(unittest.TestCase):
    def test_the_items_of_a_tabs_list_are_tabs_and_a_select_options_are_not(self):
        inventory.rows.clear()
        inventory.tabs(FakeRepo('console', {
            'src/Person.tsx': "const TABS: Tab[] = ['account', 'rights'];\n"
                              '<Tabs\n  items={TABS.map((t) => ({ value: t, label: words[t] }))}\n/>\n'
                              '<Select\n  options={[\n    { value: \'user\', label: words.user },\n  ]}\n/>\n',
            'src/Item.tsx': 'const sections = [\n'
                            "  { value: 'overview', label: 'overview' },\n"
                            "  ...(x ? [{ value: 'tracks', label: <L rows={item.tracks} /> }] : []),\n"
                            '];\n<Tabs items={sections} value={tab} />\n',
            'src/Settings.tsx': "<Tabs\n  items={[\n    { value: 'apps', label: 'apps' },\n  ]}\n  value={tab}\n/>\n",
        }))
        self.assertEqual({r['name']: r['where'] for r in inventory.rows.values()}, {
            'Person account': 'src/Person.tsx:1', 'Person rights': 'src/Person.tsx:1',
            'Item overview': 'src/Item.tsx:2', 'Item tracks': 'src/Item.tsx:3',
            'Settings apps': 'src/Settings.tsx:3',
        })


class NamedVariables(unittest.TestCase):
    def test_a_variable_named_by_a_constant_or_looked_up_is_read(self):
        inventory.rows.clear()
        inventory.env_vars(FakeRepo('worker', {
            'src/worker/mounts.py': 'VARIABLE = "MEDIA_VOLUMES"\n\n\ndef volumes():\n    return os.environ.get(VARIABLE)\n',
            'internal/names/roots.go': 'func volumes(lookup func(string) (string, bool)) {\n\tv, set := lookup("OTHER_VOLUMES")\n}\n',
        }))
        self.assertEqual(sorted(r['name'] for r in inventory.rows.values() if r['kind'] == 'env'),
                         ['MEDIA_VOLUMES', 'OTHER_VOLUMES'])


class VariableValues(unittest.TestCase):
    def test_a_variable_set_is_not_read_and_a_default_under_a_place_says_so(self):
        inventory.rows.clear()
        inventory.env_vars(FakeRepo('worker', {
            'src/worker/apart.py': 'os.environ["TMPDIR"] = tmp\nif os.environ["HELD_DIR"] == tmp:\n    pass\n',
            'internal/config/config.go': 'c.Root = envDefault(filepath.Join(share, "media"), "MEDIA_DIR")\n',
        }))
        self.assertEqual({r['name']: r['value'] for r in inventory.rows.values() if r['kind'] == 'env'},
                         {'HELD_DIR': '', 'MEDIA_DIR': '…/media'})


class ApprovedReport(unittest.TestCase):
    """issue 629: approved changes that a main's commits or tests already name"""

    def test_issue629_numbers_both_spellings_and_boundaries(self):
        self.assertEqual(inventory.change_numbers('feat 9.C16 and 9_C16, A_C3; Test9_C1, 19.C5, xA_C4, 9.C12x'),
                         {'9.C16', 'A.C3', '9.C1', '19.C5', '9.C12'})
        self.assertEqual(inventory.change_numbers('11.C10'), {'11.C10'})
        self.assertEqual(inventory.change_numbers('9.C123'), {'9.C123'})

    def test_issue629_parse_log(self):
        raw = '\x1eabc1234\x1ffix: one (9.C16)\n\nbody\n\x1edef5678\x1ftwo\n'
        self.assertEqual(inventory.parse_log(raw), [('abc1234', 'fix: one (9.C16)\n\nbody'), ('def5678', 'two')])

    def test_issue629_lists_only_approved_rows_with_commits_and_tests(self):
        repos = [{'name': 'api', 'commits': [('a1', 'x\n\nbody names 9.C16'), ('a2', 'for 9.C17'), ('a3', 'for 9.C99')],
                  'tests': [('x_test.go', 'func Test9_C16(t *T) {}\n'), ('y_test.go', 'nothing')]}]
        found = inventory.approved_mentions({'9.C16': 'approved', '9.C17': 'built'}, repos)
        self.assertEqual(found, {'9.C16': {'api': {'commits': [('a1', 'x')], 'tests': [('x_test.go', 'func Test9_C16(t *T) {}')]}}})
        out = inventory.format_approved_report(found)
        self.assertIn('9.C16', out)
        self.assertIn('api commit a1 x', out)
        self.assertIn('api test x_test.go', out)
        self.assertIn('mark each built', out)

    def test_issue629_nothing_found(self):
        self.assertIn('no approved change', inventory.format_approved_report({}))


if __name__ == '__main__':
    unittest.main()
