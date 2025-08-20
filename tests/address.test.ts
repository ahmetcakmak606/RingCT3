import * as assert from "assert";
import { expect } from "chai";
// import { isBN } from "../src/common"; // isBN function doesn't exist
import { describe } from "mocha";
import * as address from "../src/address";
import {
  AccountGen,
  LongTermKeyPair,
  Mint,
  OneTimePKGen,
  OneTimeSKGen,
} from "../src/types";

describe("addressfunctions", function () {
  it("LongTermKeyPair", function () {
   let lTKP = address.longTermKeyGen();
    console.log("________________________");
    console.log("Public KEY");
    console.log("X_1:",lTKP.publicKey.x_1);
    expect(typeof lTKP.publicKey.x_1).equal('bigint');
    console.log("X_2:",lTKP.publicKey.x_2); 
    expect(typeof lTKP.publicKey.x_2).equal('bigint');

    console.log("________________________");
    console.log("Private KEY");
    console.log("X_1",lTKP.privateKey.x_1);
    expect(typeof lTKP.privateKey.x_1).equal('bigint');
    
    console.log("X_2",lTKP.privateKey.x_2);
    expect(typeof lTKP.privateKey.x_2).equal('bigint');
  
  });
   it("oneTimePKGen", function () {
   let lTKP = address.longTermKeyGen();
    console.log("________________________");
    console.log("Public KEY");
    console.log("X_1:",lTKP.publicKey.x_1);
    expect(typeof lTKP.publicKey.x_1).equal('bigint');
    console.log("X_2:",lTKP.publicKey.x_2); 
    expect(typeof lTKP.publicKey.x_2).equal('bigint');

    console.log("________________________");
    console.log("Private KEY");
    console.log("X_1",lTKP.privateKey.x_1);
    expect(typeof lTKP.privateKey.x_1).equal('bigint');
    
    console.log("X_2",lTKP.privateKey.x_2);
    expect(typeof lTKP.privateKey.x_2).equal('bigint');
  
    console.log("====oTPKgen====");
    console.log("________________________");
    let oTPKgen:OneTimePKGen = address.oneTimePKGen(lTKP.publicKey);
    console.log("PK_x:",oTPKgen.pk[0]);
    expect(typeof oTPKgen.pk[0]).equal('bigint');
    console.log("PK_y:", oTPKgen.pk[1]);
    expect(typeof oTPKgen.pk[1]).equal('bigint');
    console.log("R_ot_x:", oTPKgen.R_ot[0]);
    expect(typeof oTPKgen.R_ot[0]).equal('bigint');
    console.log("R_ot_y:", oTPKgen.R_ot[1]);
    expect(typeof oTPKgen.R_ot[1]).equal('bigint');
    
   });
   it("test_oneTimeSKGen", function () {
     let lTKP = address.longTermKeyGen();
     console.log("________________________");
     console.log("Public KEY");
     console.log("X_1:", lTKP.publicKey.x_1);
     expect(typeof lTKP.publicKey.x_1).equal('bigint');
     console.log("X_2:", lTKP.publicKey.x_2);
     expect(typeof lTKP.publicKey.x_2).equal('bigint');

     console.log("________________________");
     console.log("Private KEY");
     console.log("X_1", lTKP.privateKey.x_1);
     expect(typeof lTKP.privateKey.x_1).equal('bigint');

     console.log("X_2", lTKP.privateKey.x_2);
     expect(typeof lTKP.privateKey.x_2).equal('bigint');

     console.log("====oTPKgen====");
     console.log("________________________");
     let oTPKgen: OneTimePKGen = address.oneTimePKGen(lTKP.publicKey);
     console.log("PK_x:", oTPKgen.pk[0]);
     expect(typeof oTPKgen.pk[0]).equal('bigint');
     console.log("PK_y:", oTPKgen.pk[1]);
     expect(typeof oTPKgen.pk[1]).equal('bigint');
     console.log("R_ot_x:", oTPKgen.R_ot[0]);
     expect(typeof oTPKgen.R_ot[0]).equal('bigint');
     console.log("R_ot_y:", oTPKgen.R_ot[1]);
     expect(typeof oTPKgen.R_ot[1]).equal('bigint');
     let oTSKgen: OneTimeSKGen = address.oneTimeSKGen(oTPKgen, lTKP.privateKey);
       console.log("====oTSKgen====");
       console.log("________________________");
      console.log("R_ot_y:", oTSKgen.sk);
      expect(typeof oTPKgen.R_ot[1]).equal('bigint');
   });
});

function test_LongTermKeyPair(): void {
  let lTKP: LongTermKeyPair = null;
  lTKP = address.longTermKeyGen();
  assert.notEqual(lTKP, null);
}
function test_oneTimePKGen(): void {
  let lTKP: LongTermKeyPair = null;
  let oTPKgen: OneTimePKGen = null;
  lTKP = address.longTermKeyGen();
  oTPKgen = address.oneTimePKGen(lTKP.publicKey);
  assert.notEqual(lTKP, null);
  assert.notEqual(oTPKgen, null);
}
function test_oneTimeSKGen(): void {
  let lTKP: LongTermKeyPair = null;
  let oTPKgen: OneTimePKGen = null;
  let oTSKgen: OneTimeSKGen = null;
  lTKP = address.longTermKeyGen();
  oTPKgen = address.oneTimePKGen(lTKP.publicKey);
  oTSKgen = address.oneTimeSKGen(oTPKgen, lTKP.privateKey);
  assert.notEqual(lTKP, null);
  assert.notEqual(oTPKgen, null);
  assert.notEqual(oTSKgen, null);
}
function test_mint(): void {
  let amount: number = 1000.5;
  let _mint: Mint = null;
  _mint = address.mint(amount);
  assert.notEqual(_mint, null);
}
function test_accountGen(): void {
  let lTKP: LongTermKeyPair = null;
  let oTPKgen: OneTimePKGen = null;
  let oTSKgen: OneTimeSKGen = null;
  lTKP = address.longTermKeyGen();
  oTPKgen = address.oneTimePKGen(lTKP.publicKey);
  oTSKgen = address.oneTimeSKGen(oTPKgen, lTKP.privateKey);
  assert.notEqual(lTKP, null);
  assert.notEqual(oTPKgen, null);
  assert.notEqual(oTSKgen, null);

  let amount: number = 1000.5;
  let _mint: Mint = null;
  _mint = address.mint(amount);
  assert.notEqual(_mint, null);
  let _accountGen: AccountGen = null;
  _accountGen = address.accountGen(oTSKgen, oTPKgen, _mint, amount);
  assert.notEqual(_accountGen, null);
}
function test_addressGen(): void {
  let lTKP: LongTermKeyPair = null;
  let oTPKgen: OneTimePKGen = null;
  lTKP = address.longTermKeyGen();
  oTPKgen = address.oneTimePKGen(lTKP.publicKey);
  assert.notEqual(lTKP, null);
  assert.notEqual(oTPKgen, null);

  let _address: string = null;
  _address = address.addressGen(oTPKgen);
  assert.notEqual(_address, null);
}
function runTests(): void {
 // test_LongTermKeyPair();
 // test_oneTimePKGen();
  //test_oneTimeSKGen();
  // test_mint();
  // test_accountGen();
  // test_addressGen();
}
//runTests();
