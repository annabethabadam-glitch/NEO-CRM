import test from 'node:test';
import assert from 'node:assert/strict';
import { formatUSD, STAGE_PROBABILITY, getInitials } from '../src/utils/format.ts';
import { parseSimpleContactsCsv } from '../src/utils/csv.ts';

test('formatUSD formats USD currency amounts cleanly', () => {
  assert.equal(formatUSD(0), '$0');
  assert.equal(formatUSD(24000), '$24,000');
  assert.equal(formatUSD(12500, true), '$12.5k');
  assert.equal(formatUSD(8000, true), '$8k');
});

test('STAGE_PROBABILITY maps closed stages accurately', () => {
  assert.equal(STAGE_PROBABILITY['Closed Won'], 1);
  assert.equal(STAGE_PROBABILITY['Closed Lost'], 0);
  assert.ok(STAGE_PROBABILITY['Negotiation'] > STAGE_PROBABILITY['Qualified']);
});

test('getInitials extracts up to two uppercase initials', () => {
  assert.equal(getInitials('Elena Vance'), 'EV');
  assert.equal(getInitials('Amara Okafor'), 'AO');
  assert.equal(getInitials('NEO'), 'N');
});

test('parseSimpleContactsCsv parses header and rows into Lead contacts', () => {
  const sample = [
    'Name,Company,Email,Phone,Role',
    'Adaobi Obi,Apex Cloud,adaobi@apex.io,+1 555 0100,CEO',
    'Sam Lee,PixelWorks,sam@pixel.co,+1 555 0200,Founder',
  ].join('\n');

  const parsed = parseSimpleContactsCsv(sample);
  assert.equal(parsed.length, 2);
  assert.equal(parsed[0].name, 'Adaobi Obi');
  assert.equal(parsed[0].company, 'Apex Cloud');
  assert.equal(parsed[0].status, 'Lead');
  assert.deepEqual(parsed[0].tags, ['CSV-Import']);
  assert.equal(parsed[1].email, 'sam@pixel.co');
});
