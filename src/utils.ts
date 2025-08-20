import { getRandomBytesSync } from "ethereum-cryptography/random";
import { sha256 } from "ethereum-cryptography/sha256";
import { Scalar, bn128 } from "ffjavascript";
import { buildBn128 } from "wasmcurves";

//const { bn128 } = require('ffjavascript');

export type Scalar = bigint;
export type Point = [bigint, bigint];
export interface KeyPair {
  privateKey: Scalar;
  publicKey: Point;
}

let altbn128: any = buildBn128();
//let add = altbn128.G1.add(G1.timesFr(G1.g, Fr.random()), G1.timesFr(G1.g, Fr.random()));

console.log(
  altbn128.G1.add(
    altbn128.G1.timesFr(altbn128.G1.g, altbn128.Fr.random()),
    altbn128.G1.timesFr(altbn128.G1.g, altbn128.Fr.random())
  )
);
/**
 * Computes exponent mul Base8
 * @param exponent exponent
 * @returns Point
 */
function ecMulBase(exponent: Scalar): Point {
 const add = altbn128.G1.add(altbn128.G1.timesFr(altbn128.G1.g, altbn128.Fr.random()), altbn128.G1.timesFr(altbn128.G1.g, altbn128.Fr.random()));
 return add;
}

/**
 * Compute scalar point multiplication
 * @param point BabyJub point
 * @param exponent exponent
 * @returns Multiplication result point
 */
function ecMul(point: Point, exponent: Scalar): Point {
// Note: babyjub is not imported, this needs to be implemented properly
// For now, return a placeholder
return [BigInt(0), BigInt(0)];
}
/**
 * Compute point addition
 * @param point1 First BabyJub point
 * @param point2 Second BabyJub point
 * @returns Addition result point
 */
function ecAdd(point1: Point, point2: Point): Point {
  // Note: babyjub is not imported, this needs to be implemented properly
  // For now, return a placeholder
  return [point1[0] + point2[0], point1[1] + point2[1]];
}

function ecSub(point1: Point, point2: Point): Point {
  // Note: babyjub is not imported, this needs to be implemented properly
  // For now, return a placeholder
  return [point1[0] - point2[0], point1[1] - point2[1]];
}


function buildBn128() {
  throw new Error("Function not implemented.");
}
