import type { Part, WrittenQuestion } from '../../types';
import { makeRng } from '../../lib/rng';
import { totalPoints, written } from '../author';
import type { Family } from './family';
import * as anon from './anon';
import * as crypto from './crypto';
import * as dp from './dp';
import * as dpml from './dpml';
import * as mpc from './mpc';
import * as rsa from './rsa';

export const families: Family[] = [
  rsa.rsaBreak, rsa.rsaKeygen, rsa.rsaFromPhi, rsa.rsaMissingPrime, rsa.rsaAudit, rsa.rsaConfAuth, rsa.rsaChooseE,
  crypto.modularTools, crypto.eulerPower,
  crypto.dhShared, crypto.dhMissing, crypto.dhKnows,
  crypto.otpFeistel, crypto.shiftCiphers, crypto.hashCosts,
  mpc.otProtocol, mpc.garbledGate, mpc.garbledChain, mpc.secureCompare, mpc.compareMissing, mpc.garbledCost, mpc.simulation,
  dpml.linReg, dpml.linRegPerturb, dpml.fmSensitivity, dpml.logisticTaylor, dpml.unboundedReg,
  dp.laplace, dp.rr, dp.expMech, dp.bmi, dp.composition, dp.grr, dp.heavyHitter,
  anon.kAnon, anon.degreeAnon,
];

const familyById = new Map(families.map(f => [f.id, f]));

export function getFamily(id: string): Family {
  const family = familyById.get(id);
  if (!family) throw new Error(`Unknown question family ${id}`);
  return family;
}

// Lowers one field by a point so that five written problems add up to the exam total
function trimPoint(parts: Part[], key: string): Part[] {
  const trimmed = parts.map(p => ({ ...p, fields: p.fields.map(f => (f.key === key ? { ...f, points: f.points - 1 } : f)) }));
  if (totalPoints(trimmed) !== totalPoints(parts) - 1) throw new Error(`Cannot trim field ${key}`);
  return trimmed;
}

export function fromFamily<P>(id: string, family: Family<P>, params: P, trimKey?: string): WrittenQuestion {
  const body = family.make(params);
  const parts = trimKey ? trimPoint(body.parts, trimKey) : body.parts;
  return { ...written(id, family.topic, family.refs, { ...body, parts }), family: family.id, params };
}

// The same seed always gives the same variation
export function variation(familyId: string, seed: number): WrittenQuestion {
  const family = getFamily(familyId);
  return fromFamily(`var:${familyId}:${seed}`, family, family.random(makeRng(seed)));
}
