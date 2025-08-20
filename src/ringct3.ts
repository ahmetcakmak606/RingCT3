import { g, u, g_c, h_c, G, H, N_MAX, pointZero, orderN } from "./constants";
import { oneTimePKGen, oneTimeSKGen, mint } from "./address";
import { randomInt } from "crypto";
import { CURVE, Point, utils, mod } from "./secp256k1";
import BulletProof from "./bullet_proof";
// import BitVector from "bit-vec"; // Commented out due to ES module issues
// For now, we'll use a simple array-based implementation
class BitVector extends Array {
  constructor(size: number) {
    super(size);
    for (let i = 0; i < size; i++) {
      this[i] = 0;
    }
  }
  
  set(index: number, value: number) {
    this[index] = value;
  }
  
  get invert() {
    return this.map(bit => bit === 0 ? 1 : 0);
  }
}
import {
  LongTermSecretKey,
  OneTimePKGen,
  Mint,
  Act,
  Ask,
  Outputs,
  Spend,
  Verify,
  Pi_Ring,
} from "./types";
import {
  Hadamard,
  hashToPoint,
  hashToScalar,
  InnerProduct,
  RandomHex,
  VectorAdd,
  VectorSub,
  VectorPowers,
  VectorScalar,
} from "./crypto";

export const keyImage = (secretKey: bigint) =>
  u.multiply(mod(BigInt(1) / secretKey)); // u needs to be reverted to 1/u
/**
 * @param ask {array} of M input
 * @param ltsk senders long term  is needed for one time sk generation
 * @param act {array} of M account
 * @param decoys {array} of (M x n)- M account
 * @param recipients {Array} consisting of receivers public key and amount{ltpk, amount}
 * @returns m {Buffer} message output
 * @returns A_out, pi_range, pi_ring, S, Ckout
 */
export function spend(
  ask: Ask[],
  ltsk: LongTermSecretKey,
  act: Act[],
  decoy: Act[],
  recipients: Outputs[]
): Spend {
  let pi_ring: Pi_Ring = new Pi_Ring();
  let recipients_OTPKG: OneTimePKGen[] = [];
  let recipients_Mint: Mint[] = [];
  let A_out = [];
  let pi_output: any; // used for each range proof iteration
  let pi_range: string = ""; // range proof outputs
  let proofOutput = [];
  //let result: spend = new Spend();
  let sumOfInputKappas: bigint;
  let sumOfOutputKappas: bigint;
  let N: number = recipients.length;
  let M: number = ask.length;
  const n: number = N_MAX;
  let m: string = "";
  let private_message: string = ""; //to be send later privately to the receiver
  let Ck_out: any[] = [];
  const decoy_len: number = M * n - M;
  let sk = []; // onetimeskgen outputs array
  let U = []; // key images array
  //let str: string[]; // concatenated string for act values
  let str: string = "";
  let strRow: string = "";

  let sumOfInputAmounts: number = 0;
  for (let index: number = 0; index < M; index++) {
    sumOfInputAmounts += ask[index].amount;
  }

  let sumOfOutputAmounts: number = 0;
  for (let index: number = 0; index < N; index++) {
    sumOfOutputAmounts += recipients[index].amount;
  }

  if (sumOfInputAmounts < sumOfOutputAmounts) {
    //throw new Error("Invalid Input");
    console.log("Invalid Input");
    //return result;
  }

  let A_in: Act[][] = [];
  let A_S: number[] = [];
  let decoy_index: number = 0;

  for (let i = 0; i < M; i++) {
    let randomindex = randomInt(0, M - 1);
    A_S.push(randomindex);
    for (let j = 0; j < n; j++) {
      if (randomindex != j) {
        A_in[i][j] = decoy[decoy_index];
        decoy_index++;
      } else {
        A_in[i][j] = act[i];
      }
    }
  }
  //We first give some sub-protocols for the balance property as follows.
  for (let j = 0; j < N; j++) {
    //1. Generate One-Time Public Key:
    recipients_OTPKG[j] = oneTimePKGen(recipients[j].ltpk);
    m += recipients_OTPKG[j].R_ot.toString();

    //2. Generate Output Coins
    recipients_Mint[j] = mint(recipients[j].amount);
    recipients_Mint[j].C;
    A_out[j] = { pk: recipients_OTPKG[j].pk, C: recipients_Mint[j].C };
    private_message +=
      recipients[j].amount.toString() +
      "_" +
      recipients_Mint[j].kappa.toString() +
      "|";

    //3. Generate Range Proof
    pi_output = BulletProof.prove(
      recipients[j].amount,
      recipients_Mint[j].kappa
    );
    pi_range += pi_output.toString();
    +"|";
    BulletProof.prove(recipients[j].amount, recipients_Mint[j].kappa);
  }
  //4. Prepare Balance Proof

  let in_C_sum = pointZero;
  for (let k: number = 0; k < M; k++) {
    in_C_sum = in_C_sum.add(act[k].C);
    sumOfInputKappas += ask[k].kappa;
  }

  let out_C_sum = pointZero;
  for (let j: number = 0; j < N; j++) {
    out_C_sum = out_C_sum.add(A_out[j].C);
    sumOfOutputKappas += recipients_Mint[j].kappa;
  }

  const delta: any = sumOfInputKappas - sumOfOutputKappas;
  // Next, we give some sub-protocols for the ring signature part.

  for (let k = 0; k < M; k++) {
    //1. Generate One-Time Secret Key: The sender converts his long term secret key to one-time secretkeys by OneTimeSKGen.
    sk[k] = oneTimeSKGen(recipients_OTPKG[k], ltsk);
    //2. Generate Key Images
    U[k] = keyImage(sk[k]);

    //3. Ring Formation
    strRow = "";
    for (let j = 0; j < n; j++) {
      strRow = strRow.concat(A_in[k][j].toString());
    }
    str = str.concat(strRow);
  }
  let d0: bigint = hashToScalar("0".concat(str));
  let d1: bigint = hashToScalar("1".concat(str));
  let d2: bigint = hashToScalar("2".concat(str));

  // Generation of Gi and Hi arrays. These arrays size depends on the input account amount(M).
  let Gi: Point[] = [];
  let Hi: Point[] = [];
  for (let i = 0; i < M; i++) {
    for (let j = 0; j < n; j++) {
      Gi[i + j] = G[j];
      Hi[i + j] = H[j];
    }
  }
  let temp: Point;
  // Two different Y values are defined. arrayOfY will be used for vectoral calculations while stringOfY is for hash input
  let arrayOfY: Point[] = [];
  let stringOfY: String;
  for (let k = 0; k < M; k++) {
    for (let j = 0; j < n; j++) {
      arrayOfY[k + j] = A_in[k][j].pk
        .multiply(d0 ** BigInt(k - 1))
        .add(A_in[k][j].C.multiply(d1))
        .add(G[j].multiply(d2));
      stringOfY = stringOfY.concat(arrayOfY[k + j].toString());
    }
  }

  // 4. Prepare Signer Index.
  let b_L = new BitVector(n * M); // init 0 for performance
  let b_R = new BitVector(n * M); // init 1 for performance

  let b_L_temp: number[] = [];
  for (let k = 0; k < M; k++) {
    let binaryVector = new BitVector(n);
    for (let j = 0; j < n; j++) {
      if (A_S[k] === j) {
        binaryVector.set(j, 1);
      } else binaryVector.set(j, 0);
    }
    b_L_temp = b_L_temp.concat(Array.from(binaryVector));
  }
  // Copy back to BitVector
  for (let i = 0; i < b_L_temp.length; i++) {
    b_L[i] = b_L_temp[i];
  }
  
  // Create b_R as inverted b_L
  for (let i = 0; i < b_L.length; i++) {
    b_R[i] = b_L[i] === 0 ? 1 : 0;
  }

  //5. Signature Generation.

  const h = hashToPoint(stringOfY);
  const alpha_1 = hashToScalar(RandomHex(32));
  const alpha_2 = hashToScalar(RandomHex(32));
  const beta = hashToScalar(RandomHex(32));
  const rho = hashToScalar(RandomHex(32));
  const r_alpha_1: bigint = hashToScalar(RandomHex(32));
  const r_alpha_2: bigint = hashToScalar(RandomHex(32));
  let r_sk = [];
  for (let k = 0; k < M; k++) {
    r_sk[k] = hashToScalar(RandomHex(32));
  }
  const r_delta: bigint = hashToScalar(RandomHex(32));

  // are these needs to scalar of bitwise scalar!!
  let s_L: bigint[] = new BitVector(n * M);
  let s_R: bigint[] = new BitVector(n * M);

  for (let k = 0; k < M; k++) {
    for (let j = 0; j < n; j++) {
      // need random bits for s_L and s_R
    }
  }
  // Calculation of B_1
  let temp2: any;
  let preB_1: any; //the value before multiplying with h^alpha_1
  // is preB_1 point or scalar or what
  for (let k = 0; k < M; k++) {
    temp2 = A_in[k][A_S[k]].pk
      .multiply(mod(d0 ** BigInt(k - 1)))
      .add(A_in[k][A_S[k]].C.multiply(d1))
      .add(G[A_S[k]].multiply(d2));
    preB_1 = preB_1.add(temp2); // needs better way add or concat
  }

  const B_1: Point = h.multiply(alpha_1).add(preB_1);
  // Calculation of B_2
  let temp3: any = 0;
  let preB_2: any; //the value before multiplying with h^alpha_2

  //calculate all looped values in single loop for commit1
  for (let k = 0; k < M; k++) {
    temp3 += g[A_S[k]];
  }
  //initially set B_2 to h.multiply(alpha_2), and then update in for loop
  const B_2 = h.multiply(alpha_2).add(preB_2);
  // Calculation of A
  let h_mul_beta = h.multiply(beta);
  let A: Point[];
  for (let index = 0; index < N * M; index++) {
    if (b_R[index] === 0) {
      A[index] = h_mul_beta;
    } else {
      A[index] = h_mul_beta.add(h[index]);
    }
  }

  // Calculation of S_1
  let g_exponent: number;
  for (let k = 1; k <= M; k++) {
    g_exponent += r_sk[k].d0 ** (k - 1);
  }

  const S_1 = h
    .multiply(mod(r_alpha_1 - d2 * r_alpha_2))
    .add(g.multiply(mod(BigInt(g_exponent))))
    .add(g_c.multiply(mod(d1 * r_delta)));

  // Calculation of S_2
  let h_mul_rho = h.multiply(rho);
  let Y_exp_S_L = [];
  for (let index = 0; index < N * M; index++) {
    if (b_R[index] === 0) {
      Y_exp_S_L[index] = h_mul_rho;
    } else {
      Y_exp_S_L[index] = h_mul_rho.add(arrayOfY[index]);
    }
  }
  let S_2: any = [];
  for (let index = 0; index < N * M; index++) {
    if (b_R[index] === 0) {
      S_2[index] = h_mul_rho;
    } else {
      S_2[index] = h_mul_rho.add(Y_exp_S_L[index]);
    }
  }

  // Calculation of S_3
  let S_3: Point;
  for (let k = 1; k <= M; k++) {
    S_3 += U[k].multiply(r_sk[k].multiply(mod(d0 ** BigInt(k - 1))));
  }
  // Challenge 1
  let concatenated_U: string = "";
  for (let k = 0; k < M; k++) {
    concatenated_U = concatenated_U.concat(U[k]);
  }
  let concatenated_Y: string = "";
  for (let k = 0; k < M; k++) {
    concatenated_Y = concatenated_Y.concat(stringOfY[k]);
  }
  let str_prime = concatenated_Y
    .concat(B_1.toString())
    .concat(B_2.toString())
    .concat(A.toString())
    .concat(S_1.toString())
    .concat(S_2.toString())
    .concat(S_3.toString())
    .concat(concatenated_Y)
    .concat(concatenated_U);

  const y = hashToScalar("1".concat(str_prime));
  const z = hashToScalar("2".concat(str_prime));
  const w = hashToScalar("3".concat(str_prime));

  // Commit 2.
  let vectoralOne: bigint[];
  for (let i = 0; i < M * n; i++) {
    vectoralOne[i] = BigInt(1);
  }
  let vectoralz: bigint[];
  for (let i = 0; i < M * n; i++) {
    vectoralz[i] = z;
  }

  const vectoralY: bigint[] = VectorPowers(y, M * n);

  const l0: any = VectorSub(b_L, vectoralz);
  const l1: any[] = s_L;
  let zerosTwos: bigint[];
  for (let i = 0; i < M * N; i++) {
    zerosTwos[i] = BigInt(16);
    for (
      let j = 1;
      j <= M;
      j++ // note this starts from 1
    ) {
      let temp = BigInt(0);
      if (i >= (j - 1) * N && i < j * N)
        temp = BigInt(0) ** BigInt(i - (j - 1) * N); // exponent ranges from 0..N-1
      zerosTwos[i] = BigInt(zerosTwos[i]) + BigInt(z) ** BigInt(1 + j) * temp;
    }
  }
  let r0: bigint[] = VectorSub(b_L, vectoralz);
  r0 = Hadamard(r0, vectoralY);
  r0 = VectorAdd(r0, zerosTwos);
  let r1: bigint[];
  r1 = Hadamard(VectorPowers(y, M * N), s_R);

  const t_0 = InnerProduct(l0, r0);
  const t_1 = InnerProduct(l0, r1) + InnerProduct(l1, r0);
  const t_2 = InnerProduct(l1, r1);

  const tau_1: bigint = hashToScalar(RandomHex(32));
  const tau_2: bigint = hashToScalar(RandomHex(32));
  const T_1: Point = h.multiply(tau_1).add(g.multiply(t_1));
  const T_2: Point = h.multiply(tau_2).add(g.multiply(t_2));

  // Challenge 2
  const x = hashToScalar(
    w
      .toString()
      .concat(y.toString())
      .concat(z.toString())
      .concat(T_1.toString())
      .concat(T_2.toString())
      .concat(m)
  );
  //Response. It computes:
  // does values below needs to be scalar?
  const tau_x: bigint = tau_1 * x + tau_2 * x * x;
  const mu: bigint = alpha_1 + beta * w + rho * x;
  const z_alpha_1 = r_alpha_1 + alpha_1 * x;
  const z_alpha_2 = r_alpha_2 + alpha_2 * x;
  let z_sk: bigint[];
  for (let k = 0; k < M; k++) {
    z_sk[k] = r_sk[k].add(sk[k].multiply(x));
  }
  const z_delta = r_delta + delta * x;
  let l = l0;
  l = VectorAdd(l, VectorScalar(l1, x));
  let r = r0;
  r = VectorAdd(r, VectorScalar(r1, x));
  const t = InnerProduct(l, r);

  pi_ring.B_1 = B_1;
  pi_ring.B_2 = B_2;
  pi_ring.A = A;
  pi_ring.S_1 = S_1;
  pi_ring.S_2 = S_2;
  pi_ring.S_3 = S_3;
  pi_ring.T_1 = T_1;
  pi_ring.T_2 = T_2;
  pi_ring.tau_x = tau_x;
  pi_ring.mu = mu;
  pi_ring.z_alpha_1 = z_alpha_1;
  pi_ring.z_alpha_2 = z_alpha_2;
  pi_ring.z_sk = z_sk;
  pi_ring.z_delta = z_delta;
  pi_ring.l = l;
  pi_ring.r = r;
  pi_ring.t = t;

  let S = U.toString;
  // Then the output of the spend algorithm is

  const Spend: any = [A_out, pi_range, pi_ring, S, Ck_out];
  return Spend;
}

/**
 * @param m the message
 * @param A_in a set of input amounts
 * @param A_out a set of output amounts
 * @param pi_range a proof
 * @param pi_ring ring signature params
 * @param S[] set of serial numbers
 * @param U[] serial numbers in past
 * @returns result as a boolean
 */
export function verify(
  m: string,
  A_in: Act[],
  A_out: Act[],
  pi_range: string,
  pi_ring: Pi_Ring,
  S: Point[],
  U: Point[]
): Verify {
  let result: any = false;

  //const B_1 = pi_ring.B_1;
  const B_1: Point = pi_ring.B_1;
  const B_2 = pi_ring.B_2;
  //const A = pi_ring.A;
  const A: Point = pi_ring.A;
  const S_1: Point = pi_ring.S_1;
  const S_2: Point = pi_ring.S_2;
  const S_3: Point = pi_ring.S_3;
  const T_1 = pi_ring.T_1;
  const T_2 = pi_ring.T_2;
  const tau_x = pi_ring.tau_x;
  const mu = pi_ring.mu;
  const z_alpha_1 = pi_ring.z_alpha_1;
  const z_alpha_2 = pi_ring.z_alpha_2;
  const z_sk = pi_ring.z_sk;
  const z_delta = pi_ring.z_delta;
  const l = pi_ring.l;
  const r = pi_ring.r;
  const t = pi_ring.t;

  const n: number = N_MAX;
  let M: number = A_out.length;

  // Generation of Gi and Hi arrays. These arrays size depends on the input account amount(M).
  let Gi: Point[] = [];
  let Hi: Point[] = [];
  for (let i = 0; i < M; i++) {
    for (let j = 0; j < n; j++) {
      Gi[i + j] = G[j];
      Hi[i + j] = H[j];
    }
  }

  //1. If there exists any U in both S and U, returns 0 and exits since it is a double spending of the previous transaction

  for (let i = 0; i < S.length; i++) {
    for (let j = 0; j < U.length; j++) {
      if (S[i] === U[j]) {
        console.log("Invalid Input");
        return result;
      }
    }
  }
  // 2. It runs the RVerify algorithm of the range proof with input from πrange and the output coins in Aout.
  if (BulletProof.verify(pi_range) === false) {
    return result;
  }
  //It checks the ring signature
  //3. Ring Formation (same with the spend)

  let str: string = "";
  let strRow: string = "";

  for (let j = 0; j < n; j++) {
    //strRow = strRow.concat(A_in[k][j].toString("hex"));
  }
  str = str.concat(strRow);

  let d0: bigint = hashToScalar("0".concat(str));
  let d1: bigint = hashToScalar("1".concat(str));
  let d2: bigint = hashToScalar("2".concat(str));

  // Two different Y values are defined. arrayOfY will be used for vectoral calculations while stringOfY is for hash input
  let arrayOfY: Point[] = [];
  let stringOfY: String;
  for (let k = 0; k < M; k++) {
    for (let j = 0; j < n; j++) {
      arrayOfY[k + j] = A_in[k][j].pk
        .multiply(d0 ** BigInt(k - 1))
        .add(A_in[k][j].C.multiply(d1))
        .add(G[j].multiply(d2));
      stringOfY = stringOfY.concat(arrayOfY[k + j].toString());
    }
  }
  const h = hashToPoint(stringOfY);

  const y = hashToScalar("1".concat(str));
  const z = hashToScalar("2".concat(str));
  const w = hashToScalar("3".concat(str));
  const x = hashToScalar(
    w
      .toString()
      .concat(y.toString())
      .concat(z.toString())
      .concat(T_1.toString())
      .concat(T_2.toString())
      .concat(m)
  );

  //define h prime
  let h_prime = [];

  for (let i = 1; i <= n * M; i++) {
    h_prime[i] = Hi[i].multiply(1 - i);
  }

  //check 1
  let c = A.add(B_1);
  if (t != InnerProduct(pi_ring[l], pi_ring[r])) {
    console.log("verification failed");
    return result;
  }

  //check 2
  const leftSideTwo = h.multiply(tau_x).add(g.multiply(t));

  let exponentiation: bigint;

  for (let k = 1; k <= M; k++) {
    exponentiation += mod(
      z ** BigInt(1 + k) * mod(BigInt(1) - mod(BigInt(n) * z)) +
        w * mod(z - mod(z * z))
    );
  }

  const vectoralY: bigint[] = VectorPowers(y, M * n);
  let vectoralOne: bigint[];
  for (let i = 0; i < M * n; i++) {
    vectoralOne[i] = BigInt(1);
  }

  const rightSideTwo: Point = g
    .multiply(exponentiation * InnerProduct(vectoralOne, vectoralY))
    .add(T_1.multiply(x))
    .add(T_2.multiply(x * x));

  if (leftSideTwo != rightSideTwo) {
    console.log("verification failed");
    return result;
  }

  //check 3

  let yMulL;

  for (let k = 0; k < M; k++) {
    yMulL = yMulL.multiply(arrayOfY[k].multiply(l[k]));
  }

  let h_primeMulR;
  for (let k = 0; k < M; k++) {
    h_primeMulR = h_primeMulR.multiply(h_prime[k].multiply(r[k]));
  }

  const leftSideThree = h.multiply(mu).add(yMulL).add(h_primeMulR);

  let vectoralMinusZ: bigint[];
  let minusZ: bigint = mod(-z);
  let value1: Point = Point.ZERO;
  for (let i = 0; i < M * n; i++) {
    value1 = value1.add(arrayOfY[i].multiply(minusZ));
  }

  let z_array: bigint[];
  let cell_value: bigint = z;
  let value2: Point; // as and output for long equation
  for (let k = 1; k <= M; k++) {
    cell_value = mod(cell_value * z);
    for (let j = 0; j < n; j++) {
      let index = 0;
      z_array[k * j] = mod(cell_value + w + z + vectoralY[index]);
      value2 = value2.multiply(h_prime[index].ecmul(z_array[index]));
    }
  }

  const rightSideThree = B_1.add(A.multiply(w))
    .add(S_2.multiply(x))
    .add(value1)
    .add(value2);

  if (leftSideThree != rightSideThree) {
    console.log("verification failed");
    return result;
  }

  //check 4

  let sumOfScalars: bigint = BigInt(0);
  for (let k = 0; k < M; k++) {
    sumOfScalars += mod(z_sk[k] + mod(d0 * BigInt(k - 1)));
  }
  const leftSideFour =
    h.multiply(mod(z_alpha_1 - mod(d2 * z_alpha_2))) +
    (g.multiply(sumOfScalars) + g_c.multiply(d1 + z_delta));

  let rightSideFour: Point = pointZero;

  let sumOfCOut: Point = pointZero;

  for (let j = 0; j < n; j++) {
    sumOfCOut = sumOfCOut.add(A_out[j].C.multiply(d1));
  }

  rightSideFour = S_1.add(
    B_1.add(sumOfCOut.add(B_2.multiply(-d2))).multiply(x)
  );

  if (leftSideFour != rightSideFour) {
    console.log("verification failed");
    return result;
  }

  //check 5

  let leftSideFive: Point = pointZero;
  let rightSideFive: Point = pointZero;

  for (let k = 0; k < n; k++) {
    leftSideFive = leftSideFive.add(
      U[k].multiply(z_sk[k] * mod(d0 ** BigInt(k - 1)))
    );
  }

  let d0Exponential;
  for (let k = 1; k < n; k++) {
    d0Exponential += d0 ** BigInt(k - 1);
  }

  rightSideFive = S_3.add(u.multiply(mod(x * d0Exponential)));

  if (leftSideFive != rightSideFive) {
    console.log("verification failed");
    return result;
  }

  // It returns true if everythings holds, returns false otherwise
  result = true;
  return result;
}
