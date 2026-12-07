#!/usr/bin/env python3
"""Tests of capabilities.py's check of what a face lacks (T.C8, ADR-0025 part 5): a
capability one face of its kind has and another lacks fails, unless a numbered change
names that face or scope.csv has a row for it; an admin's capability the portal or the
catalog console has and the CLI's — fails without a row.

    python3 -m unittest discover -s scripts -p 'test_*.py'

The model is stood in for: nothing is read from spec/.
"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import capabilities  # noqa: E402


def cap(key, who='person', changes='', **faces):
    """a row of capabilities.csv: — on every app and face but those given"""
    c = {col: '' for col in capabilities.CAP_COLS}
    c.update({f: '—' for f, _ in capabilities.APPS + capabilities.FACES})
    c.update(key=key, capability=key, who=who, changes=changes, **faces)
    return c


def change(where, status='approved'):
    """a row of a Changes table, as change_rows() gives it"""
    return {'apps': where, 'status': status, 'title': '', 'today': '', 'target': ''}


SCOPED = {'scope': 'later', 'status': 'approved', 'why': 'a reason'}


def parity(caps, scope=None, rows=None):
    capabilities.problems.clear()
    capabilities.check_parity(caps, scope or {}, rows or {})
    found = list(capabilities.problems)
    capabilities.problems.clear()
    return found


class TestTC8TheCheckReportsWhatAFaceLacks(unittest.TestCase):
    def test_built_on_the_web_and_missing_on_the_phone_app_fails(self):
        """T.C8: built on the web, no on the phone app, nothing answers for it: the report names the capability and both faces"""
        found = parity([cap('resume-title', web='built', phone='no')])
        self.assertEqual(len(found), 1, found)
        self.assertTrue(found[0].startswith('capabilities.csv resume-title: '), found[0])
        self.assertIn('Web (built) has it', found[0])
        self.assertIn('Phone lacks it (no)', found[0])

    def test_partial_counts_as_having_it(self):
        """T.C8: partial on Android TV, no on the Samsung TV app"""
        found = parity([cap('zap', androidtv='partial', samsung='no')])
        self.assertEqual(len(found), 1, found)
        self.assertIn('Android TV (partial) has it and Samsung TV lacks it', found[0])

    def test_one_problem_for_each_face_that_lacks_it(self):
        """T.C8: every face that has it is named once, every face that lacks it has its own line"""
        found = parity([cap('filters', web='built', phone='partial', androidtv='no', samsung='no')])
        self.assertEqual(len(found), 2, found)
        self.assertIn('Web (built) and Phone (partial) have it and Android TV lacks it', found[0])
        self.assertIn('Samsung TV lacks it', found[1])

    def test_a_numbered_change_that_names_the_face_answers_for_it(self):
        """T.C8: a change of the capability whose Where names the face that lacks it"""
        c = cap('resume-title', web='built', phone='no', changes='9.C1')
        self.assertEqual(parity([c], rows={'9.C1': change('Web, Phone app')}), [])
        self.assertEqual(parity([c], rows={'9.C1': change('Phone app (iOS)')}), [])

    def test_a_change_that_names_another_face_or_is_withdrawn_does_not(self):
        """T.C8: the change has to name that face, and not be withdrawn"""
        c = cap('resume-title', web='built', phone='no', changes='9.C1')
        self.assertEqual(len(parity([c], rows={'9.C1': change('Web, Android TV')})), 1)
        self.assertEqual(len(parity([c], rows={'9.C1': change('Phone app', 'withdrawn')})), 1)
        self.assertEqual(len(parity([c], rows={})), 1, 'a change that is in no Changes table names no face')

    def test_a_row_of_scope_answers_for_it(self):
        """T.C8: a recorded exception passes"""
        c = cap('find-tv-app', androidtv='built', samsung='no')
        self.assertEqual(parity([c], scope={'find-tv-app': SCOPED}), [])

    def test_faces_of_different_kinds_are_not_compared(self):
        """T.C8: a viewer app against the portal, the console or the CLI, and the operator's resources against none"""
        self.assertEqual(parity([cap('a', web='built', portal='no', catalog='no', cli='no', resource='no')]), [])
        self.assertEqual(parity([cap('b', who='admin', portal='built', cli='no', changes='9.C2', web='no')],
                                rows={'9.C2': change('CLI, Server')}), [])
        self.assertEqual(parity([cap('c', who='operator', resource='built', cli='no')]), [])

    def test_the_admins_faces_are_one_kind(self):
        """T.C8: built in the catalog console and no on the CLI"""
        found = parity([cap('edit-title', who='admin', catalog='built', cli='no')])
        self.assertEqual(len(found), 1, found)
        self.assertIn('Catalog console (built) has it and CLI lacks it (no)', found[0])

    def test_not_meant_or_not_checked_is_not_lacking(self):
        """T.C8: only no lacks it; — and ? are not compared"""
        self.assertEqual(parity([cap('downloads', web='built', phone='built', androidtv='—', samsung='?')]), [])

    def test_an_admins_capability_the_cli_is_not_meant_for(self):
        """T.C8: the portal or the catalog console has it, built, partial or no, and the CLI's —, without a row"""
        for has in ('built', 'partial', 'no'):
            found = parity([cap('invite-person', who='admin', portal=has)])
            self.assertEqual(len(found), 1, (has, found))
            self.assertIn(f'Portal ({has}) has it and CLI lacks it (—)', found[0])
        self.assertEqual(parity([cap('invite-person', who='admin', portal='built')],
                                scope={'invite-person': SCOPED}), [], 'a recorded exception passes')

    def test_only_an_admins(self):
        """T.C8: — on the CLI is not reported for a person's, an operator's or the system's capability"""
        for who in ('person', 'operator', 'system', 'addon'):
            self.assertEqual(parity([cap('x', who=who, portal='built', catalog='built')]), [], who)
        self.assertEqual(parity([cap('y', who='admin', portal='—', catalog='—', resource='built')]), [])


if __name__ == '__main__':
    unittest.main()
