import { keccak256 } from "js-sha3";
import { bytesToHex } from "./common";
import { g_c, h_c, orderN } from "./constants";
import * as assert from "assert";
import * as crypto from "crypto";
import { CURVE, Point, utils, mod } from "./secp256k1";
import * as secp256k1 from "@noble/secp256k1";

// H1-2-4-5 from article. Takes any input and returns scalar value

export const hashToScalar = (data: any): bigint => {
  return secp256k1.utils.mod(BigInt("0x" + keccak256(data)));
};

// H3 from the article. Takes any input and returns a value inside of finite field
export const hashToPoint = (data: any): Point => {
  return g_c.multiply(hashToScalar(data));
};

///H6
export const hashToScalarFromGroup = (data: Point): bigint => {
  return secp256k1.utils.mod(
    BigInt("0x" + keccak256(data.x.toString().concat(data.y.toString())))
  );
};

/**
 * Random a hex string with size bytes,
 * a common private key (length 64) = 32 bytes
 * @returns {string}
 */
export function RandomHex(n: number): string {
  let result = crypto.randomBytes(n).toString("hex");
  if (n && result.length * 4 > n) {
    return result.slice(0, n / 4);
  }
  if (result.length % 2 === 1) {
    result = "0" + result;
  }

  if (n % 2 === 1) n++;
  return result;
}

/**
 * Gets random bytes as Uint8Array
 */
function randomBytes(size: number): Uint8Array {
  return crypto.randomBytes(size);
}

/**
 * Gets random bit string
 */
export function randomBits(size: number): string {
  const bytes = randomBytes(Math.ceil(size / 8));
  const bits = [...bytes].map((n) => dec2bin(n, 8)).join("");
  return bits.substr(0, size);
}

/**
 * Generate a random bigint for cryptographic operations
 */
export function randomBI(): bigint {
  return hashToScalar(RandomHex(32));
}
// not tested yet
function dec2bin(n: number, arg1: number): any {
  return (n >>> 0).toString(2);
}

export function VectorPowers(x: bigint, size: number) :bigint[]{
  let result: bigint []= [];

  for (let i = 0; i < size; i++) {
    result[i] = x ** BigInt(i);
  }
  return result;
}

/* Multiply a scalar and a vector */
export function VectorScalar(a: bigint[], x: bigint) {
  let result: bigint[] = [];
  for (let i = 0; i < a.length; i++) {
    result[i] = a[i] * x;
  }
  return result;
}

/* Add two vectors */
export function VectorAdd(a: bigint[], b: bigint[]):bigint[] {
  assert(a.length === b.length, "Incompatible sizes of vector input");

  let result: any = [];
  for (let i = 0; i < a.length; i++) {
    result[i] = mod(a[i] + b[i]);
  }
  return result;
}

/* Substract two vectors */
export function VectorSub(a: bigint[], b: bigint[]): bigint[]{
  assert(a.length === b.length, "Incompatible sizes of vector input");

  let result: any = [];
  for (let i = 0; i < a.length; i++) {
    result[i] = mod(a[i] - b[i]);
  }
  return result;
}

/* Given two scalar arrays, construct the inner product */

export function InnerProduct(a: bigint[], b: bigint[]): bigint {
  assert(a.length === b.length, "Incompatible sizes of vector input");

  let result = BigInt(0);
  for (let i = 0; i < a.length; i++) {
    result = mod(result+(a[i]*b[i]));
  }
  return mod(result);
}

export function PointScalarInnerProduct(Gi: bigint[], bi: bigint[]): bigint {
  assert(Gi.length === bi.length, "Incompatible sizes of vector input");

  let result = BigInt(0);
  for (let i = 0; i < Gi.length; i++) {
    result = result+(Gi[i]*bi[i]);
  }
  return result;
}

/* Given two scalar arrays, construct the Hadamard product */

export function Hadamard(a: bigint[], b: bigint[]): bigint[] {
  assert(a.length === b.length, "Incompatible sizes of vector input");

  let result: bigint[] = [];
  for (let i = 0; i < a.length; i++) {
    result[i] = mod(a[i] * b[i]);
  }
  return result;
}

/**
 * Calculate vector commitment
 * return Gi*a[i] + Hi*b[i]
 * @param {secp256k1.curve.point}
 * @param {secp256k1.curve.point}
 * @param {Array<biginteger>} a
 * @param {Array<biginteger>} b
 * @returns {secp256k1.curve.point}
 */

export function twoVectorPCommitWithGens(
  Gi: any,
  Hi: any,
  a: any,
  b: any
): bigint {
  let commitment;

  for (let i = 0; i < Gi.length; i++) {
    const modA = a[i].umod(BigInt(orderN));
    const modB = b[i].umod(BigInt(orderN));

    if (modA.toString(16).length) {
      commitment = commitment
        ? commitment.add(Gi[i].mul(modA))
        : Gi[i].mul(modA);
    }

    if (modB.toString(16).length) {
      commitment = commitment
        ? commitment.add(Hi[i].mul(modB))
        : Hi[i].mul(modB);
    }
  }

  return commitment;
}

export function PointMultiplier(Gi: bigint[], bi: bigint[]): bigint {
  assert(Gi.length === bi.length, "Incompatible sizes of vector input");

  //let result = Point.ZERO;
  let result;
  for (let i = 0; i < Gi.length; i++) {
    result = result+(Gi[i]+bi[i]);
  }
  return result;
}
