import * as assert from "assert";
import * as common from "./common";
import { hashToScalar, hashToScalarFromGroup, RandomHex } from "./crypto";
import { mod } from "./secp256k1";
import { g, g_c, h_c, Gi } from "./constants";
import { Point } from "@noble/secp256k1";
import {
  LongTermKeyPair,
  LongTermSecretKey,
  LongTermPublicKey,
  OneTimePKGen,
  OneTimeSKGen,
  Mint,
  AccountGen,
  Act,
  Ask,
} from "./types";

const Base58 = require("bs58");
const EC = require("elliptic").ec;
const secp256k1 = new EC("secp256k1");

//    const ltpk = common.arrayIndexToCurvePoint(Gi,0).mul(x_1), g.mul(x_2)]

export function longTermKeyGen(): LongTermKeyPair {
  let ltsk: LongTermSecretKey = new LongTermSecretKey();
  ltsk.x_1 = hashToScalar(RandomHex(32));
  ltsk.x_2 = hashToScalar(RandomHex(32));

  let ltpk: LongTermPublicKey = new LongTermPublicKey();
  ltpk.x_1 = g.multiply(ltsk.x_1).x; //must Valid
  ltpk.x_2 = g.multiply(ltsk.x_2).y; //must Valid

  let LTKG: LongTermKeyPair = new LongTermKeyPair();
  LTKG.privateKey = ltsk;
  LTKG.publicKey = ltpk;
  return LTKG;
}

export function oneTimePKGen(ltpk: LongTermPublicKey): OneTimePKGen {
  let r_ot = hashToScalar(RandomHex(32));
  let R_ot = g.multiply(r_ot);
  let R_ot_x = R_ot.x;
  let R_ot_y = R_ot.y;
  // Use modular arithmetic to ensure valid scalars
  const scalar = mod(ltpk.x_2 * r_ot);
  const hashScalar = hashToScalarFromGroup(g.multiply(scalar));
  let pk_x = ltpk.x_1 + g.multiply(hashScalar).x;
  let pk_y = ltpk.x_1 + g.multiply(hashScalar).y;

  let PKReturn: OneTimePKGen = new OneTimePKGen();
  PKReturn.R_ot = [R_ot_x, R_ot_y];
  PKReturn.pk = [pk_x, pk_y];
  return PKReturn;
}

export function oneTimeSKGen(
  otpk: OneTimePKGen,
  ltsk: LongTermSecretKey
): OneTimeSKGen {
  let otsk: OneTimeSKGen = new OneTimeSKGen();
  // Note: This verification logic needs to be properly implemented
  // For now, we'll skip the verification and proceed with key generation
  
  // Use proper scalar arithmetic for key generation
  const scalar = mod(otpk.R_ot[0] * ltsk.x_2);
  const hashScalar = hashToScalarFromGroup(g.multiply(scalar));
  otsk.sk = mod(ltsk.x_1 + hashScalar);
  return otsk;
}

export function mint(amount: any): Mint {
  let _mint: Mint = new Mint();
  let kappa = hashToScalar(RandomHex(32));
  let C = g_c.multiply(kappa).add(h_c.multiply(amount));
  // article also assigns kappa as ck and uses them interchangeably. We keep kappa only
  _mint.C = C;
  _mint.kappa = kappa;
  return _mint;
}

export function accountGen(
  otsk: OneTimeSKGen,
  otpk: OneTimePKGen,
  _mint: Mint,
  amount: any
): AccountGen {
  let accountGen: AccountGen = new AccountGen();
  if (_mint.C != g_c.multiply(_mint.kappa).add(h_c.multiply(amount))) {
    //throw new Error("Invalid Input");
    console.log("Invalid Input");
    return accountGen;
  }
  let act: Act = new Act();
  let ask: Ask = new Ask();
  act.pk = new Point(otpk.pk[0], otpk.pk[1]);
  act.C = _mint.C;
  ask.amount = amount;
  ask.kappa = _mint.kappa;
  ask.sk = otsk.sk;
  accountGen.act = act;
  accountGen.ask = ask;
  return accountGen;
}

/**
 * Generate stealth address
 * address = base58_encode(one time public key + checksum)
 * @param {string} one time public key
 * @returns {string} base58-check format for  address
 */
export function addressGen(otpk: OneTimePKGen): string {
  const hash = common.fastHash(otpk.pk[0].toString() + otpk.pk[1].toString());//must valid 
  const addrHex = otpk.pk[0].toString(16) + otpk.pk[1].toString(16) + hash.slice(0, 8);
  return Base58.encode(common.hextobin(addrHex));
}
