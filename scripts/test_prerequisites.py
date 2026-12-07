#!/usr/bin/env python3
"""Tests of what the prerequisites ask of an outside identity provider (P.C1):
every claim of a person's rights that the specification's table On the
account and in the token names, with its type, and the time of the sign-in.

    python3 -m unittest discover -s scripts -p 'test_*.py'
"""
import os
import re
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def section(path, heading):
    """the lines under a heading, up to the next heading of its level or higher"""
    with open(os.path.join(ROOT, path), encoding='utf-8') as f:
        lines = f.read().split('\n')
    level = len(heading) - len(heading.lstrip('#'))
    start = lines.index(heading) + 1
    out = []
    for line in lines[start:]:
        m = re.match(r'(#+) ', line)
        if m and len(m.group(1)) <= level:
            break
        out.append(line)
    return out


def table(lines):
    """the rows of the first table in the lines, without its header, as cells"""
    rows = [line for line in lines if line.startswith('|')]
    return [[c.strip() for c in row.strip('|').split('|')] for row in rows[2:]]


def claims():
    """the claims of the specification's table, each with the type it gives"""
    out = {}
    for row in table(section('spec/portal/people.md', '### On the account and in the token')):
        name = re.fullmatch(r'`([a-z_]+)`', row[0])
        assert name, row
        out[name.group(1)] = row[3]
    return out


def external():
    """the bullets of what an outside identity provider must offer, one string a bullet"""
    lines = section('docs/prerequisites.md', '### Identity')
    at = next(i for i, line in enumerate(lines) if '**What an external provider must offer**' in line)
    bullets = []
    for line in lines[at + 1:]:
        if re.match(r'\s*- ', line):
            bullets.append(line.strip())
        elif line.strip() and bullets:
            bullets[-1] += ' ' + line.strip()
    return bullets


class TestPC1ThePrerequisitesNameEveryClaim(unittest.TestCase):
    def test_every_claim_with_its_type(self):
        """P.C1: each claim of the table, the five rights, is named for an outside provider, in a bullet that gives its type"""
        bullets = external()
        self.assertEqual(sorted(claims()), ['downloads', 'libraries', 'max_height', 'max_rating', 'max_streams'])
        for claim, kind in claims().items():
            naming = [b for b in bullets if b.startswith(f'- `{claim}`,')]
            self.assertEqual(len(naming), 1, f'one bullet names {claim}: {bullets}')
            self.assertIn(kind.replace('`', '').lower(), naming[0].replace('`', '').lower(),
                          f'{claim}: the type the table gives, {kind!r}')

    def test_the_time_of_the_sign_in(self):
        """P.C1: the time of the sign-in, auth_time, in the access token, kept by a renewed token"""
        naming = [b for b in external() if '`auth_time`' in b]
        self.assertEqual(len(naming), 1, 'one bullet names auth_time')
        self.assertIn('access token', naming[0])
        self.assertIn('renewed token', naming[0])


if __name__ == '__main__':
    unittest.main()
