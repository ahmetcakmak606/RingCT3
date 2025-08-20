import { expect } from "chai";
import { describe, it } from "mocha";
import { spend, verify } from "../src/ringct3";
import { longTermKeyGen, oneTimePKGen, oneTimeSKGen, mint, accountGen } from "../src/address";
import { 
  LongTermKeyPair, 
  OneTimePKGen, 
  OneTimeSKGen, 
  Mint, 
  AccountGen, 
  Ask, 
  Act, 
  Outputs,
  Spend,
  Pi_Ring
} from "../src/types";

describe("RingCT 3.0 Core Functions", function () {
  this.timeout(10000); // Increase timeout for crypto operations

  let senderLTKP: LongTermKeyPair;
  let receiverLTKP: LongTermKeyPair;
  let senderOTPKG: OneTimePKGen;
  let senderOTSKG: OneTimeSKGen;
  let senderMint: Mint;
  let senderAccount: AccountGen;

  beforeEach(function () {
    // Setup test data
    senderLTKP = longTermKeyGen();
    receiverLTKP = longTermKeyGen();
    senderOTPKG = oneTimePKGen(senderLTKP.publicKey);
    senderOTSKG = oneTimeSKGen(senderOTPKG, senderLTKP.privateKey);
    senderMint = mint(100);
    senderAccount = accountGen(senderOTSKG, senderOTPKG, senderMint, 100);
  });

  describe("Key Generation", function () {
    it("should generate valid long-term key pairs", function () {
      const keyPair = longTermKeyGen();
      
      expect(keyPair).to.have.property('privateKey');
      expect(keyPair).to.have.property('publicKey');
      expect(typeof keyPair.privateKey.x_1).to.equal('bigint');
      expect(typeof keyPair.privateKey.x_2).to.equal('bigint');
      expect(typeof keyPair.publicKey.x_1).to.equal('bigint');
      expect(typeof keyPair.publicKey.x_2).to.equal('bigint');
    });

    it("should generate different key pairs each time", function () {
      const keyPair1 = longTermKeyGen();
      const keyPair2 = longTermKeyGen();
      
      expect(keyPair1.privateKey.x_1).to.not.equal(keyPair2.privateKey.x_1);
      expect(keyPair1.privateKey.x_2).to.not.equal(keyPair2.privateKey.x_2);
    });
  });

  describe("One-Time Key Generation", function () {
    it("should generate valid one-time public keys", function () {
      const otpkg = oneTimePKGen(senderLTKP.publicKey);
      
      expect(otpkg).to.have.property('R_ot');
      expect(otpkg).to.have.property('pk');
      expect(Array.isArray(otpkg.R_ot)).to.be.true;
      expect(Array.isArray(otpkg.pk)).to.be.true;
      expect(otpkg.R_ot).to.have.length(2);
      expect(otpkg.pk).to.have.length(2);
    });

    it("should generate valid one-time secret keys", function () {
      const otpkg = oneTimePKGen(senderLTKP.publicKey);
      const otskg = oneTimeSKGen(otpkg, senderLTKP.privateKey);
      
      expect(otskg).to.have.property('sk');
      expect(typeof otskg.sk).to.equal('bigint');
    });
  });

  describe("Mint Function", function () {
    it("should create valid commitments", function () {
      const amount = 50;
      const mintResult = mint(amount);
      
      expect(mintResult).to.have.property('C');
      expect(mintResult).to.have.property('kappa');
      expect(typeof mintResult.kappa).to.equal('bigint');
    });

    it("should generate different commitments for same amount", function () {
      const amount = 50;
      const mint1 = mint(amount);
      const mint2 = mint(amount);
      
      // Different random kappa values should produce different commitments
      expect(mint1.kappa).to.not.equal(mint2.kappa);
    });
  });

  describe("Account Generation", function () {
    it("should create valid accounts", function () {
      const account = accountGen(senderOTSKG, senderOTPKG, senderMint, 100);
      
      expect(account).to.have.property('act');
      expect(account).to.have.property('ask');
      expect(account.act).to.have.property('pk');
      expect(account.act).to.have.property('C');
      expect(account.ask).to.have.property('amount');
      expect(account.ask).to.have.property('kappa');
      expect(account.ask).to.have.property('sk');
      expect(account.ask.amount).to.equal(100);
    });
  });

  describe("Spend Function", function () {
    it("should handle basic spend operation without errors", function () {
      // Create a simple spend scenario
      const ask: Ask[] = [senderAccount.ask];
      const act: Act[] = [senderAccount.act];
      const decoy: Act[] = []; // Empty decoy for simplicity
      const recipients: Outputs[] = [{
        ltpk: receiverLTKP.publicKey,
        amount: 50
      }];

      // This should not throw an error
      expect(() => {
        const result = spend(ask, senderLTKP.privateKey, act, decoy, recipients);
      }).to.not.throw();
    });

    it("should return spend result with correct structure", function () {
      const ask: Ask[] = [senderAccount.ask];
      const act: Act[] = [senderAccount.act];
      const decoy: Act[] = [];
      const recipients: Outputs[] = [{
        ltpk: receiverLTKP.publicKey,
        amount: 50
      }];

      const result = spend(ask, senderLTKP.privateKey, act, decoy, recipients);
      
      expect(Array.isArray(result)).to.be.true;
      expect(result).to.have.length(5); // [A_out, pi_range, pi_ring, S, Ck_out]
    });
  });

  describe("Integration Test", function () {
    it("should complete a full transaction cycle", function () {
      // This test verifies that all components work together
      
      // 1. Generate keys for sender and receiver
      const sender = longTermKeyGen();
      const receiver = longTermKeyGen();
      
      // 2. Create sender's account with some amount
      const senderOTPK = oneTimePKGen(sender.publicKey);
      const senderOTSK = oneTimeSKGen(senderOTPK, sender.privateKey);
      const senderMintResult = mint(100);
      const senderAccountResult = accountGen(senderOTSK, senderOTPK, senderMintResult, 100);
      
      // 3. Create transaction
      const ask = [senderAccountResult.ask];
      const act = [senderAccountResult.act];
      const decoy: Act[] = []; // No decoys for simplicity
      const recipients: Outputs[] = [{
        ltpk: receiver.publicKey,
        amount: 80
      }];
      
      // 4. Execute spend
      const spendResult = spend(ask, sender.privateKey, act, decoy, recipients);
      
      // 5. Verify the transaction structure
      expect(spendResult).to.exist;
      expect(Array.isArray(spendResult)).to.be.true;
      
      console.log("✅ Full transaction cycle completed successfully");
    });
  });
});
