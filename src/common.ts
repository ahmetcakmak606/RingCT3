/* eslint-disable no-prototype-builtins */
import { keccak256 as Hash, sha3_256 as sha3 } from "js-sha3";
import * as _ from "lodash";
import * as isBoolean from "lodash/isBoolean";
import * as isString from "lodash/isString";
import * as isNumber from "lodash/isNumber";
import * as isObject from "lodash/isObject";
import * as isNull from "lodash/isNull";
import * as isFinite from "lodash/isFinite";
import * as utf8 from "utf8";
import * as assert from "assert";
import * as Web3 from "web3";
//import { Point } from "./types";




// const atob = require('atob') || window.atob;
const EC = require("elliptic").ec;

const secp256k1 = new EC("secp256k1");
/**
 * hextobin converts string to Buffer
 * @param {string} hex Hex string wants to conver to buffer
 * @returns {Buffer} Buffer
 */
export const hextobin = (hex: string): Uint8Array => {
  // assert(hex.length % 2 === 0, 'Hex string has invalid length!');
  const res = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length / 2; ++i) {
    res[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return res;
};

/**
 * bintohex converts Buffer to hex string
 * @param {Buffer} bin Buffer wants to conver to hex string
 * @returns {string} Hex string of input buffer
 */
export const bintohex = (bin: Buffer): string => {
  const out = [];
  for (let i = 0; i < bin.length; ++i) {
    out.push(`0${bin[i].toString(16)}`.slice(-2));
  }
  return out.join("");
};

/**
 * validHex Test out the input hex is valid
 * @param {*} hex
 * @returns {boolean} true - is valid hex and false if not
 */
export const validHex = (hex: string): boolean => {
  const exp = new RegExp(`[0-9a-fA-F]{${hex.length}}`);
  return exp.test(hex);
};

/**
 * fastHash hashs a hex string using keccak256
 * @param {string} input Hex-string want to hash
 * @returns {string} keccak256 of input
 */
export const fastHash = (input: string) => Hash(input);

/**
 * bconcat makes a buffer from a buffer list
 * @param {array} arr List Buffer want to concat
 * @returns {Buffer} concated buffer
 */
export const bconcat = (arr: Array<Buffer>): Buffer => {
  arr = arr.map((item) => {
    const res = Buffer.isBuffer(item) ? item : new Buffer([item]);
    return res;
  });

  return Buffer.concat(arr);
};


/**
 * Returns true if object is BigNumber, otherwise false
 *
 * @method isBigNumber
 *
 * @param {Object} object
 *
 * @returns {Boolean}
 */
export const isBigNumber = (object: Object): boolean =>
  object && object.constructor && object.constructor.name === "BigNumber";

/** burda kaldım....
 * Checks if the given string is an address
 *
 * @method isAddress
 *
 * @param {String} address the given HEX address
 *
 * @param {Number} chainId to define checksum behavior
 *
 * @returns {Boolean}
 */
export const isAddress = (address: string, chainId: number = null): boolean => {
  // check if it has the basic requirements of an address
  if (!/^(0x)?[0-9a-f]{40}$/i.test(address)) {
    return false;
    // If it's ALL lowercase or ALL upppercase
  }
  if (
    /^(0x|0X)?[0-9a-f]{40}$/.test(address) ||
    /^(0x|0X)?[0-9A-F]{40}$/.test(address)
  ) {
    return true;
    // Otherwise check each case
  }
  return checkAddressChecksum(address, chainId);
};

/**
 * Removes prefix from address if exists.
 *
 * @method stripHexPrefix
 *
 * @param {string} string
 *
 * @returns {string} address without prefix
 */
export const stripHexPrefix = (string: string): string =>
  string.startsWith("0x") || string.startsWith("0X") ? string.slice(2) : string;

/**
 * Checks if the given string is a checksummed address
 *
 * @method checkAddressChecksum
 *
 * @param {String} address the given HEX address
 *
 * @param {number} chain where checksummed address should be valid.
 *
 * @returns {Boolean}
 */
export const checkAddressChecksum = (
  address: string,
  chainId: number = null
): boolean => {
  const stripAddress: string = stripHexPrefix(address).toLowerCase();
  const prefix: string = chainId != null ? `${chainId.toString()}0x` : "";

  const keccakHashStr: string = Hash(prefix + stripAddress);
  let keccakHashNum: Buffer = Buffer.from(keccakHashStr);
  const keccakHash: string = keccakHashNum.toString("hex").replace(/^0x/i, "");
  // const keccakHash  = Hash(prefix + stripAddress)
  //     .toString('hex')
  //     .replace(/^0x/i, '');

  for (let i = 0; i < stripAddress.length; i++) {
    const output =
      parseInt(keccakHash[i], 16) >= 8
        ? stripAddress[i].toUpperCase()
        : stripAddress[i];
    if (stripHexPrefix(address)[i] !== output) {
      return false;
    }
  }
  return true;
};

/**
 * Should be called to pad string to expected length
 *
 * @method leftPad
 *
 * @param {String} string to be padded
 * @param {Number} chars that result string should have
 * @param {String} sign, by default 0
 *
 * @returns {String} left aligned string
 */
export const leftPad = (
  string: any,
  chars: number,
  sign: string = "0"
): string => {
  const hasPrefix =
    /^0x/i.test(string.toString()) || typeof string === "number";

  string = string.toString(16).replace(/^0x/i, "");

  const padding =
    chars - string.length + 1 >= 0 ? chars - string.length + 1 : 0;

  return (
    (hasPrefix ? "0x" : "") + new Array(padding).join(sign || "0") + string
  );
};

/**
 * Should be called to pad string to expected length
 *
 * @method rightPad
 *
 * @param {String} string to be padded
 * @param {Number} chars that result string should have
 * @param {String} sign, by default 0
 *
 * @returns {String} right aligned string
 */
export const rightPad = (
  string: any,
  chars: number,
  sign: string = "0"
): string => {
  const hasPrefix = /^0x/i.test(string) || typeof string === "number";
  string = string.toString(16).replace(/^0x/i, "");

  const padding =
    chars - string.length + 1 >= 0 ? chars - string.length + 1 : 0;

  return (
    (hasPrefix ? "0x" : "") + string + new Array(padding).join(sign || "0")
  );
};

/**
 * Should be called to get hex representation (prefixed by 0x) of utf8 string
 *
 * @method utf8ToHex
 *
 * @param {String} value
 *
 * @returns {String} hex representation of input string
 */
export const utf8ToHex = (value: string): string => {
  value = utf8.encode(value);
  let hex = "";

  /* eslint-disable no-control-regex */
  // remove \u0000 padding from either side
  value = value.replace(/^(?:\u0000)*/, "");
  value = value.split("").reverse().join("");
  value = value.replace(/^(?:\u0000)*/, "");
  value = value.split("").reverse().join("");
  /* eslint-enable no-control-regex */

  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    // if (code !== 0) {
    const n = code.toString(16);
    hex += n.length < 2 ? `0${n}` : n;
    // }
  }

  return `0x${hex}`;
};

/**
 * Should be called to get utf8 from it's hex representation
 *
 * @method hexToUtf8
 *
 * @param {String} hex
 *
 * @returns {String} ascii string representation of hex value
 */
export const hexToUtf8 = (hex: string): string => {
  if (!isHexStrict(hex))
    throw new Error(`The parameter "${hex}" must be a valid HEX string.`);

  let string = "";
  let code = 0;
  hex = hex.replace(/^0x/i, "");

  // remove 00 padding from either side
  hex = hex.replace(/^(?:00)*/, "");
  hex = hex.split("").reverse().join("");
  hex = hex.replace(/^(?:00)*/, "");
  hex = hex.split("").reverse().join("");

  const l = hex.length;

  for (let i = 0; i < l; i += 2) {
    code = parseInt(hex.substr(i, 2), 16);
    // if (code !== 0) {
    string += String.fromCharCode(code);
    // }
  }

  return utf8.decode(string);
};



/**
 * Convert a byte array to a hex string
 *
 * @method bytesToHex
 *
 * @param {Array} bytes //Uint8Array e çevirdim
 *
 * @returns {String} the hex string
 */
export const bytesToHex = (bytes: Uint8Array): string => {
  const hex = [];

  for (let i = 0; i < bytes.length; i++) {
    hex.push((bytes[i] >>> 4).toString(16));
    hex.push((bytes[i] & 0xf).toString(16));
  }

  return `0x${hex.join("").replace(/^0+/, "")}`;
};

/**
 * Convert a hex string to a byte array  // ANY kullandım sonra yorumlayacağım
 *
 * @method hexToBytes
 *
 * @param {String} hex
 *
 * @returns {Array} the byte array
 */
export const hexToBytes = (hex: any): any => {
  hex = hex.toString(16);
  hex = hex.replace(/^0x/i, "");
  hex = hex.length % 2 ? `0${hex}` : hex;

  const bytes = [];
  for (let c = 0; c < hex.length; c += 2) {
    bytes.push(parseInt(hex.substr(c, 2), 16));
  }

  return bytes;
};


/**
 * Check if string is HEX, requires a 0x in front
 *
 * @method isHexStrict
 *
 * @param {String} hex to be checked
 *
 * @returns {Boolean}
 */
export const isHexStrict = (hex: string): boolean =>
  (isString(hex) || isNumber(hex)) && /^(-)?0x[0-9a-f]*$/i.test(hex);

/**
 * Check if string is HEX
 *
 * @method isHex
 *
 * @param {String} hex to be checked
 *
 * @returns {Boolean}
 */
export const isHex = (hex: string): boolean =>
  (isString(hex) || isNumber(hex)) && /^(-0x|0x)?[0-9a-f]*$/i.test(hex);

/**
 * Returns true if given string is a valid Ethereum block header bloom.
 *
 * TODO UNDOCUMENTED
 *
 * @method isBloom
 *
 * @param {String} bloom encoded bloom filter
 *
 * @returns {Boolean}
 */
export const isBloom = (bloom: string): boolean => {
  if (!/^(0x)?[0-9a-f]{512}$/i.test(bloom)) {
    return false;
  }
  if (
    /^(0x)?[0-9a-f]{512}$/.test(bloom) ||
    /^(0x)?[0-9A-F]{512}$/.test(bloom)
  ) {
    return true;
  }
  return false;
};

/**
 * Returns true if given string is a valid log topic.
 *
 * TODO UNDOCUMENTED
 *
 * @method isTopic
 *
 * @param {String} topic encoded topic
 *
 * @returns {Boolean}
 */
export const isTopic = (topic: string): boolean => {
  if (!/^(0x)?[0-9a-f]{64}$/i.test(topic)) {
    return false;
  }
  if (/^(0x)?[0-9a-f]{64}$/.test(topic) || /^(0x)?[0-9A-F]{64}$/.test(topic)) {
    return true;
  }
  return false;
};


const _elementaryName = function (name: string) {
  if (name.startsWith("int[")) {
    return "int256" + name.slice(3);
  }
  if (name === "int") {
    return "int256";
  }
  if (name.startsWith("uint[")) {
    return "uint256" + name.slice(4);
  }
  if (name === "uint") {
    return "uint256";
  }
  if (name.startsWith("fixed[")) {
    return "fixed128x128" + name.slice(5);
  }
  if (name === "fixed") {
    return "fixed128x128";
  }
  if (name.startsWith("ufixed[")) {
    return "ufixed128x128" + name.slice(6);
  }
  if (name === "ufixed") {
    return "ufixed128x128";
  }
  return name;
};




/**
 * Decimal to binary
 * @param {number} val
 * @returns {array} array include 0, 1
 */
export const d2b = (val: number): Array<number> => {
  let i = 0;
  const amountb = [];
  while (val !== 0) {
    amountb[i] = val & 1;
    i++;
    val >>= 1;
  }
  while (i < 64) {
    amountb[i] = 0;
    i++;
  }
  return amountb;
};


export const DEPOSIT_FEE_WEI: Number = 1000000000000000;

export const FEE_WEI: Number = 1000000000000000;

//export const padLeft:any = Web3.utils.padLeft;

export function arrayIndexToCurvePoint(numberarr: any, index: any): any {
  return new secp256k1.curve.point(numberarr[index]);
}
