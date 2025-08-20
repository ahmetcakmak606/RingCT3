import {Point} from "@noble/secp256k1";
const EC = require("elliptic").ec;
const secp256k1 = new EC("secp256k1");
export type Scalar = bigint;

export class LongTermPublicKey {
  public x_1: bigint;
  public x_2: bigint;
  //[(x1+x2) (mod n)]*G = x1*G + x2*G,
}
export class LongTermSecretKey {
  public x_1: bigint;
  public x_2: bigint;
}
export class LongTermKeyPair {
  public privateKey: LongTermSecretKey;
  public publicKey: LongTermPublicKey; 
}

export class UserKeyPair {
  public privateKey: OneTimeSKGen;
  public publicKey: OneTimePKGen;
}

export class OneTimePKGen {
  public R_ot: bigint[]; //must valid //what is R_ot type? bigint array or bigint?
  public pk: bigint[]; //must valid //what is R_ot type? bigint array or bigint?
}

export class OneTimeSKGen {
  public sk: any;
}

export class Mint {
  public C: any;
  public kappa: any;
}

export class Ask {
  public sk: any;
  public kappa: any;
  public amount: any;
}

export class Act {
  public pk: Point;
  public C: Point;
}

export class AccountGen {
  public ask: Ask;
  public act: Act;
}
export class Outputs {
  public ltpk: any;
  public amount: any;
}
export class Spend {
  public A_out: Outputs[];
  public pi_range: any;
  public pi_ring: any;
  public keyImage: Point[];
  //public Ck_out: Outputs[];
  public message: string;
  public private_message: string;
}
export class Verify {
  public result: any;
}

export class Pi_Ring{
  public B_1: any;
  public B_2: any;
  public A: any;
  public S_1: any;
  public S_2: any;
  public S_3: any;
  public T_1: any;
  public T_2: any;
  public tau_x: bigint;
  public mu: bigint;
  public z_alpha_1: bigint;
  public z_alpha_2: bigint;
  public z_sk: bigint[];
  public z_delta: bigint;
  public l: any;
  public r: any;
  public t: bigint;
}