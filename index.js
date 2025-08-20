import crypto from "crypto";
import * as secp from "@noble/secp256k1";


let a = BigInt(5)
let b = BigInt(6)

let c = a*b
export function mod(a, b = BigInt(21)) {
    const result = a % b;
    return result >= BigInt(0) ? result : b + result;
  }

console.log(mod(c))


